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
MIN = {"hook": 3.2, "job": 9.0, "stats": 6.0, "list": 6.0, "steps": 6.5, "skills": 5.5,
       "companies": 7.5, "skillmap": 7.0, "title": 4.0, "cta": 6.0}
STING = os.path.join(ROOT, "brand", "intro_eruption.mp4")
STING_FROM = 2.9  # the logo-resolve part of the intro is used as the outro
AUDIO = (".m4a", ".mp3", ".wav", ".aac", ".ogg", ".opus", ".mp4", ".mov")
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
    parts = [sc.get(k) for k in ("kicker", "title", "company", "role", "sub") if sc.get(k)]
    for k in ("chips", "jd", "items"):
        for it in sc.get(k, []):
            if isinstance(it, dict):
                head = (str(it["count"]) if 1900 <= it["count"] <= 2100 else f"{it['count']:,}") if "count" in it else ""
                parts.append(head + (" " if head else "") + " - ".join(
                    str(v) for kk, v in it.items() if kk in ("t", "d", "name", "ind", "k", "v", "l") and v))
            else:
                parts.append(str(it))
    return " · ".join(strip(p).replace("\n", " ").replace("|", "/") for p in parts)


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
        fixed = json.load(open(timing))["durs"] if os.path.exists(timing) else None
        t, rows = 0.0, []
        for k, sc in enumerate(v["scenes"]):
            words = len(sc.get("vo", "").split())
            sc["dur"] = fixed[k] if fixed else round(max(MIN[sc["type"]], words / WPS + 0.7), 1)
            rows.append((t, t + sc["dur"], sc))
            t += sc["dur"]
        spec = {"id": v["id"], "pill": day["pill"], "foot": v.get("foot", ""), "palette": v.get("palette"),
                "coverAt": v.get("coverAt", 2.6), "scenes": v["scenes"]}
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
        for src, dst in (("video.mp4", f"{name}.mp4"), ("cover.jpg", f"{name}_cover.jpg")):
            if os.path.exists(os.path.join(work, src)):
                shutil.copy2(os.path.join(work, src), os.path.join(P["03_Visuals"], dst))
    research = os.path.join(P["_source"], "research.md")
    if os.path.exists(research):
        shutil.copy2(research, os.path.join(P["01_Research"], "research.md"))
    checklist(date, day, P)


def render_one(n, name, v, work):
    sh("node", os.path.join(ROOT, "engine", "render.mjs"), os.path.join(work, "spec.json"))
    raw, tmp = os.path.join(work, "video.mp4"), os.path.join(work, "tmp.mp4")
    if os.path.exists(STING):
        sh("ffmpeg", "-y", "-loglevel", "error", "-i", raw, "-ss", str(STING_FROM), "-i", STING, "-filter_complex",
           "[0:v]fps=30,format=yuv420p,setsar=1[a];[1:v]fps=30,scale=1080:1920,format=yuv420p,setsar=1[b];"
           "[0:a]aresample=48000[x];[1:a]aresample=48000,afade=t=in:d=0.3[y];"
           "[a][x][b][y]concat=n=2:v=1:a=1[v][au]", "-map", "[v]", "-map", "[au]",
           "-c:v", "libx264", "-crf", "18", "-preset", "medium", "-c:a", "aac", "-movflags", "+faststart", tmp)
        os.replace(tmp, raw)
    print(f"rendered reel {n} {name}")


def checklist(date, day, P):
    lines = [f"# Zero Job Update: {day['date']}", "",
             "## 1. Verify (before anything else)", "- [ ] Open `01_Research/research.md`, click every link and tick the jobs that are still open",
             "- [ ] Closed job? Tell Claude \"replace job N\" and it swaps it and re-renders", "",
             "## 2. Record (Hinglish)", "Scripts are in `02_Scripts/`. Save recordings in `04_Voiceover/`:", ""]
    for n, name, v in reel_names(day):
        lines.append(f"- [ ] Reel {n} {v['label']}: `{n}-1.m4a … {n}-{len(v['scenes'])}.m4a` (or one take `{n}.m4a`)")
    lines += ["", "## 3. Auto-edit", "- [ ] Optional: put a background track in `05_Music/` (`music.mp3` for all, or `3-music.mp3` for reel 3)",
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


def mix(date, only=None):
    d, P, day = load_day(date)
    VOICE = "highpass=f=80,lowpass=f=12000,acompressor=threshold=-20dB:ratio=3:attack=5:release=60:makeup=2"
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
            sh("ffmpeg", "-y", "-loglevel", "error", "-i", single, "-af", VOICE, "-ar", "48000", "-ac", "2", vo)
            mode = f"one take ({L:.1f}s, scenes x{scale:.2f})"

        if [round(x, 1) for x in durs] != [round(x, 1) for x in olddurs] or not os.path.exists(os.path.join(work, "video.mp4")):
            json.dump({"durs": durs}, open(os.path.join(work, "timing.json"), "w"))
            print(f"reel {n}: re-timing visuals to your voice ({mode})…")
            build(date, only=v["id"], render=True)
        video = os.path.join(work, "video.mp4")
        total = dur(video)
        music = find_music(P["05_Music"], n)
        out = os.path.join(P["06_Final"], f"{name}_FINAL.mp4")
        cmd = ["ffmpeg", "-y", "-loglevel", "error", "-i", video, "-i", vo]
        if music:
            cmd += ["-stream_loop", "-1", "-i", music]
            fc = (f"[1:a]volume=1.0,asplit=2[vo][key];"
                  f"[2:a]volume=0.22,afade=t=out:st={max(total - 3.5, 0):.2f}:d=1.5[m];"
                  f"[m][key]sidechaincompress=threshold=0.02:ratio=10:attack=15:release=350[duck];"
                  f"[0:a][vo][duck]amix=inputs=3:normalize=0:duration=first,loudnorm=I=-14:TP=-1.5:LRA=11[a]")
        else:
            fc = "[0:a][1:a]amix=inputs=2:normalize=0:duration=first,loudnorm=I=-14:TP=-1.5:LRA=11[a]"
        sh(*cmd, "-filter_complex", fc, "-map", "0:v", "-map", "[a]", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k",
           "-ar", "48000", "-movflags", "+faststart", "-t", f"{total:.3f}", out)
        print(f"reel {n}: ✔ {out} ({mode}{', music: ' + os.path.basename(music) if music else ''})")


# ---------- pack ----------
def pack(date):
    d, P, day = load_day(date)
    name = f"ZeroJobUpdate_{date}"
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
