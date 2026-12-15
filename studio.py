"""Zero Job Update Studio: one folder per day, laid out like an editing pipeline.

  python3 studio.py build 2026-12-15 [--only v2-xylem] [--no-render]   visuals, scripts, captions, checklist
  python3 studio.py mix   2026-12-15 [--only v2-xylem]                 your voiceover + music -> finished reels
  python3 studio.py pack  2026-12-15                                   zip of the finished day

Day folder: studio/<date>/
  00_CHECKLIST.md        today's to-do list
  01_Research/           sources + verify boxes
  02_Scripts/            Hinglish VO scripts (per-scene table)
  03_Visuals/            silent motion-graphics videos + covers
  04_Voiceover/          DROP YOUR RECORDINGS HERE
  05_Music/              optional background track(s)
  06_Final/              finished reels (visuals + your VO + music), ready to post
  07_Captions/           Instagram + YouTube text
  _source/               day.json + render specs (the content source; edit day.json, then build)
"""
import glob
import json
import os
import re
import shutil
import subprocess
import sys
from concurrent.futures import ThreadPoolExecutor

ROOT = os.path.dirname(os.path.abspath(__file__))
STUDIO = os.path.join(ROOT, "studio")
WPS = 2.9  # Hinglish words per second at an energetic reel pace
MIN = {"hook": 3.2, "job": 9.0, "gig": 8.0, "next": 5.5, "stats": 6.0, "list": 6.0, "steps": 6.5, "skills": 5.5,
       "companies": 7.5, "skillmap": 7.0, "title": 4.0, "cta": 6.0}
STING = os.path.join(ROOT, "brand", "intro_eruption.mp4")
STING_FROM = 2.9  # the logo-resolve part of the intro is used as the outro
AUDIO = (".m4a", ".mp3", ".wav", ".aac", ".ogg", ".opus", ".mp4", ".mov")
sys.path.insert(0, os.path.join(ROOT, "engine"))
FOLDERS = ["01_Research", "02_Scripts", "03_Visuals", "04_Voiceover", "05_Music", "06_Final", "07_Captions", "_source"]


# ---------- helpers ----------
def sh(*cmd):
    subprocess.run(cmd, check=True)


def dur(path):
    out = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", path],
                         capture_output=True, text=True, check=True)
    return float(out.stdout.strip())


def ts(t):
    return f"{int(t // 60)}:{t % 60:04.1f}"


def strip(s):
    return re.sub(r"<[^>]+>", "", s).replace("*", "").replace("_", "").replace("~", "").replace("[[", "").replace("]]", "")


def on_screen(sc):
    parts = [sc.get(k) for k in ("kicker", "big", "title", "tag", "company", "role", "sub") if sc.get(k)]
    if sc.get("pay"):
        parts.append(f"₹{sc['pay'][0]}k–{sc['pay'][1]}k approx")
    for r in sc.get("rows", []):
        parts.append(f"{r[1]}: {r[2]}")
    for k in ("chips", "jd", "items"):
        for it in sc.get(k, []):
            if isinstance(it, dict):
                head = (str(it["count"]) if 1900 <= it["count"] <= 2100 else f"{it['count']:,}") if "count" in it else ""
                parts.append(head + (" " if head else "") + " - ".join(
                    str(v) for kk, v in it.items() if kk in ("n", "t", "d", "name", "ind", "k", "v", "l") and v))
            else:
                parts.append(str(it))
    return " · ".join(strip(p).replace("\n", " ").replace("|", "/") for p in parts)


def caption_chunks(scenes, durs, speech=None):
    """Karaoke captions from the VO text. Word times are spread over each scene's speech window
    (estimated at build; measured from your clips at mix), weighted by word length."""
    caps, t0 = [], 0.0
    for k, sc in enumerate(scenes):
        D = durs[k]
        s, e = speech[k] if speech else (0.25, max(0.6, D - 0.45))
        toks = [w for w in re.split(r"\s+", strip(sc.get("vo", ""))) if w]
        if not toks:
            t0 += D
            continue
        wts = [len(re.sub(r"[^\w]", "", w)) + 2.5 for w in toks]
        cur, words = t0 + s, []
        for w, wt in zip(toks, wts):
            d = (e - s) * wt / sum(wts)
            words.append({"w": w.rstrip(",.;:").strip('"'), "a": round(cur, 3), "b": round(cur + d, 3)})
            cur += d
        chunk, chars = [], 0
        for i, w in enumerate(words):
            chunk.append(w)
            chars += len(w["w"])
            if len(chunk) == 3 or chars > 15 or re.search(r"[,.?!;:]$", toks[i]) or i == len(words) - 1:
                caps.append({"a": chunk[0]["a"], "b": chunk[-1]["b"], "words": chunk})
                chunk, chars = [], 0
        for a, b in zip(caps, caps[1:]):  # hold each chunk until the next one (no flicker)
            if 0 < b["a"] - a["b"] < 0.35:
                a["b"] = b["a"]
        t0 += D
    return caps


def reel_names(day):
    """v1-fresher-jobs -> (1, '1-fresher-jobs')"""
    out = []
    for i, v in enumerate(day["videos"], 1):
        out.append((i, f"{i}-{re.sub(r'^v\d+-', '', v['id'])}", v))
    return out


def day_paths(date):
    d = os.path.join(STUDIO, date)
    return d, {f: os.path.join(d, f) for f in FOLDERS}


def load_day(date):
    d, P = day_paths(date)
    src = os.path.join(P["_source"], "day.json")
    if not os.path.exists(src):
        sys.exit(f"No content yet: create {src} (ask Claude: \"make the Zero Job Update package for {date}\").")
    return d, P, json.load(open(src, encoding="utf-8"))


# ---------- build ----------
def build(date, only=None, render=True):
    d, P, day = load_day(date)
    for f in P.values():
        os.makedirs(f, exist_ok=True)
    todo = []
    for n, name, v in reel_names(day):
        if only and v["id"] != only:
            continue
        work = os.path.join(P["_source"], v["id"])
        os.makedirs(work, exist_ok=True)
        timing = os.path.join(work, "timing.json")  # written by `mix` to fit your real recording
        tj = json.load(open(timing)) if os.path.exists(timing) else {}
        fixed = tj.get("durs")
        t, rows = 0.0, []
        for k, sc in enumerate(v["scenes"]):
            words = len(sc.get("vo", "").split())
            sc["dur"] = fixed[k] if fixed else round(max(MIN[sc["type"]], words / WPS + 0.7), 1)
            rows.append((t, t + sc["dur"], sc))
            t += sc["dur"]
        caps = caption_chunks(v["scenes"], [sc["dur"] for sc in v["scenes"]], tj.get("speech")) \
            if v.get("captions", day.get("captions", True)) else []
        spec = {"id": v["id"], "pill": v.get("pill", day.get("pill", "")), "foot": v.get("foot", ""), "palette": v.get("palette"),
                "coverAt": v.get("coverAt", 2.6), "caps": caps, "scenes": v["scenes"]}
        json.dump(spec, open(os.path.join(work, "spec.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)

        md = [f"# Reel {n}: {v['label']} (Hinglish VO)", "",
              f"Visual length **{t:.0f}s** + 2.6s logo outro.", "",
              "**Best: record one clip per row** and name them "
              f"`{n}-1.m4a`, `{n}-2.m4a`, … in `04_Voiceover/`. `studio.py mix` then fits each scene to your clip exactly.",
              f"Or record one take as `{n}.m4a`, and the scenes are stretched evenly to fit it.", "",
              "| Clip | Time | On screen | Bolo (VO) |", "|---|---|---|---|"]
        for k, (a, b, sc) in enumerate(rows, 1):
            md.append(f"| `{n}-{k}` | {ts(a)}–{ts(b)} | {on_screen(sc)} | {sc.get('vo', '')} |")
        md += ["", "## Full VO (one take)", "", "\n\n".join(sc.get("vo", "") for _, _, sc in rows), ""]
        open(os.path.join(P["02_Scripts"], f"{name}_VO.md"), "w", encoding="utf-8").write("\n".join(md))

        so = v["social"]
        open(os.path.join(P["07_Captions"], f"{name}.txt"), "w", encoding="utf-8").write(
            f"=== INSTAGRAM CAPTION ===\n{so['ig_caption']}\n\n{' '.join(so['hashtags'])}\n\n"
            f"=== YOUTUBE SHORTS ===\nTitle: {so['yt_title']}\n\nDescription:\n{so['yt_desc']}\n\n{' '.join(so['hashtags'])}\n")
        todo.append((n, name, v, work))
        print(f"reel {n} {name}: {t:.1f}s, {len(rows)} scenes")

    if render:
        with ThreadPoolExecutor(max_workers=2) as ex:
            list(ex.map(lambda j: render_one(*j), todo))
    for n, name, v, work in todo:  # publish whatever renders exist into 03_Visuals
        if os.path.exists(os.path.join(work, "cover.jpg")):
            shutil.copy2(os.path.join(work, "cover.jpg"), os.path.join(P["03_Visuals"], f"{name}_cover.jpg"))
        if os.path.exists(os.path.join(work, "video.mp4")):
            preview(work, os.path.join(P["03_Visuals"], f"{name}.mp4"), os.path.join(P["03_Visuals"], "stems"), name)
    research = os.path.join(P["_source"], "research.md")
    if os.path.exists(research):
        shutil.copy2(research, os.path.join(P["01_Research"], "research.md"))
    checklist(date, day, P)


def render_one(n, name, v, work):
    sh("node", os.path.join(ROOT, "engine", "render.mjs"), os.path.join(work, "spec.json"))
    import audio
    audio.make_stems(work, v.get("mood", "bright"))
    raw, tmp = os.path.join(work, "video.mp4"), os.path.join(work, "tmp.mp4")
    if os.path.exists(STING):
        sh("ffmpeg", "-y", "-loglevel", "error", "-i", raw, "-ss", str(STING_FROM), "-i", STING, "-filter_complex",
           "[0:v]fps=30,format=yuv420p,setsar=1[a];[1:v]fps=30,scale=1080:1920,format=yuv420p,setsar=1[b];"
           "[0:a]aresample=48000[x];[1:a]aresample=48000,afade=t=in:d=0.3[y];"
           "[a][x][b][y]concat=n=2:v=1:a=1[v][au]", "-map", "[v]", "-map", "[au]",
           "-c:v", "libx264", "-crf", "18", "-preset", "medium", "-c:a", "aac", "-movflags", "+faststart", tmp)
        os.replace(tmp, raw)
    print(f"rendered reel {n} {name}")


def preview(work, out, stems_dir, name):
    """03_Visuals: the motion graphics with music + sound effects (no voice), plus stems for CapCut users."""
    video, sfx, music = (os.path.join(work, f) for f in ("video.mp4", "sfx.wav", "music.wav"))
    if not os.path.exists(sfx):
        shutil.copy2(video, out)
        return
    sh("ffmpeg", "-y", "-loglevel", "error", "-i", video, "-i", sfx, "-i", music, "-filter_complex",
       "[2:a]volume=0.5[m];[0:a][1:a][m]amix=inputs=3:normalize=0:duration=first,loudnorm=I=-14:TP=-1.5:LRA=11[a]",
       "-map", "0:v", "-map", "[a]", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-movflags", "+faststart", out)
    os.makedirs(stems_dir, exist_ok=True)
    for f in ("music", "sfx"):
        sh("ffmpeg", "-y", "-loglevel", "error", "-i", os.path.join(work, f + ".wav"), "-c:a", "aac", "-b:a", "192k",
           os.path.join(stems_dir, f"{name}_{f}.m4a"))


def checklist(date, day, P):
    lines = [f"# Zero Job Update: {day.get('name', day['date'])}", "",
             "## 1. Verify (before anything else)", "- [ ] Open `01_Research/research.md`, click every link and tick the jobs that are still open",
             "- [ ] Closed job? Tell Claude \"replace job N\" and it swaps it and re-renders", "",
             "## 2. Record (Hinglish)", "Scripts are in `02_Scripts/`. Save recordings in `04_Voiceover/`:", ""]
    for n, name, v in reel_names(day):
        lines.append(f"- [ ] Reel {n} {v['label']}: `{n}-1.m4a … {n}-{len(v['scenes'])}.m4a` (or one take `{n}.m4a`)")
    lines += ["", "Captions on screen follow the script. Small changes are fine; if you change a lot, tell Claude so it can update the captions.",
              "", "## 3. Auto-edit (music + sound effects are already in)",
              "- [ ] Optional: your own background track in `05_Music/` (`music.mp3` for all, or `3-music.mp3` for reel 3) replaces the built-in one",
              f"- [ ] Run `python3 studio.py mix {date}` (or ask Claude \"mix today's reels\")",
              "- [ ] Watch each file in `06_Final/`", "", "## 4. Post"]
    for n, name, v in reel_names(day):
        lines.append(f"- [ ] Reel {n}: `06_Final/{name}_FINAL.mp4` · caption `07_Captions/{name}.txt` · cover `03_Visuals/{name}_cover.jpg` (IG ☐ YT ☐)")
    open(os.path.join(os.path.dirname(P["01_Research"]), "00_CHECKLIST.md"), "w", encoding="utf-8").write("\n".join(lines) + "\n")


# ---------- mix ----------
def find_vo(vodir, n):
    files = [f for f in os.listdir(vodir) if f.lower().endswith(AUDIO)] if os.path.isdir(vodir) else []
    per = {}
    for f in files:
        m = re.fullmatch(rf"{n}[-_ ](\d+)\.\w+", f)
        if m:
            per[int(m.group(1))] = os.path.join(vodir, f)
    single = next((os.path.join(vodir, f) for f in files if re.fullmatch(rf"{n}\.\w+", f)), None)
    return per, single


def find_music(mdir, n):
    files = sorted(f for f in os.listdir(mdir) if f.lower().endswith(AUDIO)) if os.path.isdir(mdir) else []
    own = [f for f in files if f.startswith(f"{n}-")]
    shared = [f for f in files if not re.match(r"\d+-", f)]
    pick = (own or shared or [None])[0]
    return os.path.join(mdir, pick) if pick else None


def speech_bounds(path, L):
    """(start, end) of speech in a clip, from ffmpeg silencedetect."""
    out = subprocess.run(["ffmpeg", "-hide_banner", "-i", path, "-af", "silencedetect=noise=-35dB:d=0.15", "-f", "null", "-"],
                         capture_output=True, text=True).stderr
    st = [float(x) for x in re.findall(r"silence_start: ([\d.]+)", out)]
    en = [float(x) for x in re.findall(r"silence_end: ([\d.]+)", out)]
    s = en[0] if st and st[0] < 0.05 and en else 0.0
    e = st[-1] if st and (len(en) < len(st)) else L
    return (round(min(s, L * 0.5), 3), round(max(e, s + 0.3), 3))


def mix(date, only=None):
    d, P, day = load_day(date)
    VOICE = "aresample=48000,highpass=f=80,lowpass=f=12000,acompressor=threshold=-20dB:ratio=3:attack=5:release=60:makeup=2"
    for n, name, v in reel_names(day):
        if only and v["id"] != only:
            continue
        work = os.path.join(P["_source"], v["id"])
        per, single = find_vo(P["04_Voiceover"], n)
        scenes = v["scenes"]
        if not per and not single:
            print(f"reel {n}: no voiceover in 04_Voiceover yet, skipped")
            continue
        old = json.load(open(os.path.join(work, "spec.json")))["scenes"]
        olddurs = [s["dur"] for s in old]
        vo = os.path.join(work, "vo.wav")
        if per:
            missing = [k for k in range(1, len(scenes) + 1) if k not in per]
            if missing:
                print(f"reel {n}: missing clips {', '.join(f'{n}-{k}' for k in missing)}, skipped")
                continue
            lens = [dur(per[k]) for k in range(1, len(scenes) + 1)]
            speech = [speech_bounds(per[k], lens[k - 1]) for k in range(1, len(scenes) + 1)]
            durs = [round(max(2.2, L + (0.25 if k == 0 else 0.4)), 2) for k, L in enumerate(lens)]
            parts = []
            for k, D in enumerate(durs, 1):
                part = os.path.join(work, f"vo_{k}.wav")
                sh("ffmpeg", "-y", "-loglevel", "error", "-i", per[k], "-af", f"{VOICE},apad=whole_dur={D}",
                   "-ar", "48000", "-ac", "2", "-t", str(D), part)
                parts.append(part)
            lst = os.path.join(work, "vo.txt")
            open(lst, "w").writelines(f"file '{p}'\n" for p in parts)
            sh("ffmpeg", "-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", lst, "-c", "copy", vo)
            mode = "per-scene clips"
        else:
            L = dur(single)
            scale = (L + 0.5) / sum(olddurs)
            durs = [round(x * scale, 2) for x in olddurs] if abs(scale - 1) > 0.04 else olddurs
            s0 = speech_bounds(single, L)
            speech = [(0.1, max(0.5, x - 0.3)) for x in durs]  # one take: speech assumed to fill each scene
            speech[0] = (min(s0[0], durs[0] / 2), speech[0][1])
            sh("ffmpeg", "-y", "-loglevel", "error", "-i", single, "-af", VOICE, "-ar", "48000", "-ac", "2", vo)
            mode = f"one take ({L:.1f}s, scenes x{scale:.2f})"

        old_tj = json.load(open(os.path.join(work, "timing.json"))) if os.path.exists(os.path.join(work, "timing.json")) else {}
        if [round(x, 1) for x in durs] != [round(x, 1) for x in olddurs] or old_tj.get("speech") != [list(x) for x in speech] \
                or not os.path.exists(os.path.join(work, "video.mp4")):
            json.dump({"durs": durs, "speech": [list(x) for x in speech]}, open(os.path.join(work, "timing.json"), "w"))
            print(f"reel {n}: re-timing visuals to your voice ({mode})…")
            build(date, only=v["id"], render=True)
        video = os.path.join(work, "video.mp4")
        total = dur(video)
        own = find_music(P["05_Music"], n)
        music = own or os.path.join(work, "music.wav")
        sfx = os.path.join(work, "sfx.wav")
        out = os.path.join(P["06_Final"], f"{name}_FINAL.mp4")
        cmd = ["ffmpeg", "-y", "-loglevel", "error", "-i", video, "-i", vo, "-i", sfx]
        cmd += (["-stream_loop", "-1"] if own else []) + ["-i", music]
        vis = dur(sfx)  # music ends with the visuals, before the logo sting
        fc = (f"[1:a]volume=1.0,asplit=2[vo][key];"
              f"[2:a]volume=0.7[fx];"
              f"[3:a]atrim=0:{vis:.2f},volume={0.22 if own else 0.3},afade=t=out:st={max(vis - 2, 0):.2f}:d=2[m];"
              f"[m][key]sidechaincompress=threshold=0.02:ratio=8:attack=15:release=350[duck];"
              f"[0:a][vo][fx][duck]amix=inputs=4:normalize=0:duration=first,loudnorm=I=-14:TP=-1.5:LRA=11[a]")
        sh(*cmd, "-filter_complex", fc, "-map", "0:v", "-map", "[a]", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k",
           "-ar", "48000", "-movflags", "+faststart", "-t", f"{total:.3f}", out)
        print(f"reel {n}: ✔ {out} ({mode}, music: {os.path.basename(own) if own else 'built-in'})")


# ---------- pack ----------
def pack(date):
    d, P, day = load_day(date)
    name = "ZeroJobUpdate_" + re.sub(r"[^\w-]+", "-", day.get("name", date)).strip("-")
    zipbase = os.path.join(d, name)
    tmp = os.path.join(d, "_pack", name)
    shutil.rmtree(os.path.join(d, "_pack"), ignore_errors=True)
    for f in ["01_Research", "02_Scripts", "03_Visuals", "06_Final", "07_Captions"]:
        if os.path.isdir(P[f]) and os.listdir(P[f]):
            shutil.copytree(P[f], os.path.join(tmp, f))
    shutil.copy2(os.path.join(d, "00_CHECKLIST.md"), tmp)
    shutil.make_archive(zipbase, "zip", os.path.join(d, "_pack"))
    shutil.rmtree(os.path.join(d, "_pack"))
    print("packed", zipbase + ".zip")


if __name__ == "__main__":
    a = sys.argv[1:]
    if len(a) < 2 or a[0] not in ("build", "mix", "pack"):
        sys.exit(__doc__)
    only = a[a.index("--only") + 1] if "--only" in a else None
    {"build": lambda: build(a[1], only, "--no-render" not in a), "mix": lambda: mix(a[1], only),
     "pack": lambda: pack(a[1])}[a[0]]()
