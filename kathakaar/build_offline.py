"""Inline data.js + app.js into one self-contained HTML file that runs offline from anywhere (email it, USB, phone)."""
from pathlib import Path
d = Path(__file__).parent
import subprocess, sys
# 1. the small index the first screen uses (module titles, counts): always rebuilt from the data files, so it never goes stale
subprocess.run(["node", str(d / "build_index.js")], check=True)
html = (d / "index.html").read_text()
# 2. the web app loads most files on demand (need() in app.js); this single file must carry EVERY file, in this order (dependencies first).
#    KK.inline tells app.js that everything is already here, so its loader does nothing and makes no network requests.
#    A new data file: add it here, to sw.js (REST, bump the cache name), and to app.js's need() lists (or to index.html if the first screen needs it).
ORDER = ['logo.js', 'icons.js', 'data.js', 'data2.js', 'data-methods2.js', 'data-writers2.js', 'data-writers3.js', 'data3.js', 'data-modules.js', 'data-index.js', 'data-mod-story.js', 'data-mod-novel.js', 'data-mod-film.js', 'data-mod-radio.js', 'data-mod-micro.js', 'data-mod-tv.js', 'data-mod-doc.js', 'data-mod-creative.js', 'data-mod-poetry.js', 'data-mod-copy.js', 'data-mod-reels.js', 'data-mod-viral.js', 'data-money.js', 'data-psych.js', 'ex-story.js', 'ex-novel.js', 'ex-film.js', 'ex-radio.js', 'ex-micro.js', 'ex-tv.js', 'ex-doc.js', 'data-mod-content.js', 'ex-content.js', 'data-mod-short.js', 'ex-short.js', 'data-mod-standup.js', 'ex-standup.js', 'data-mod-indian.js', 'ex-indian.js', 'data-mod-lang.js', 'data-mod-grammar.js', 'ex-grammar.js', 'data-grammar.js', 'data-mod-society.js', 'ex-society.js', 'ex-lang.js', 'data-lang-lens.js', 'ex-creative.js', 'ex-poetry.js', 'ex-copy.js', 'ex-reels.js', 'ex-viral.js', 'data-hi.js', 'data-beats.js', 'data-arabic.js', 'data-saathi.js', 'i18n.js', 'data-top100.js', 'data-research-hi.js', 'data-quotes.js', 'data-compass.js', 'data-trial.js', 'app.js']
a, b = html.index("<!-- scripts:"), html.index("<!-- /scripts -->") + len("<!-- /scripts -->")
inline = lambda js: "<script>\n" + (d / js).read_text().replace("</script>", "<\\/script>") + "\n</script>"
html = html[:a] + "<script>window.KK = window.KK || {}; KK.inline = true;</script>\n" + "\n".join(inline(js) for js in ORDER) + html[b:]
missing = [f.name for f in d.glob("*.js") if f.name not in ORDER and f.name not in ("sw.js", "build_index.js")]
if missing: sys.exit("build_offline.py: add these files to ORDER: " + ", ".join(missing))
html = html.replace('<link rel="manifest" href="manifest.webmanifest">\n', "")
html = html.replace('<link rel="stylesheet" href="fonts/fonts.css">\n', "")  # single file uses device fonts to stay small
import base64
for name, mime in (("img/logo-emblem.jpg","image/jpeg"),("img/logo-full.jpg","image/jpeg"),("img/icon-192.jpg","image/jpeg"),("img/icon-64.png","image/png"),("img/icon-192.png","image/png"),("img/kqd-mark-a.png","image/png"),("img/kqd-mark-b.png","image/png"),("img/kqd-mark-c.png","image/png"),("img/kqd-fav-64.png","image/png")):
    uri = f"data:{mime};base64," + base64.b64encode((d / name).read_bytes()).decode()
    html = html.replace(name, uri)
# the signature tune: opening, sound logo, level-up and the tap/page-turn note sprite are small enough to carry inside the file; the full theme and the closing chime stay online-only (app.js hides them here)
for name in ("audio/kqd-opening.mp3", "audio/kqd-mark.mp3", "audio/kqd-levelup.mp3", "audio/kqd-sfx.mp3"):
    html = html.replace(f'"{name}"', '"data:audio/mpeg;base64,' + base64.b64encode((d / name).read_bytes()).decode() + '"')
(d / "KagazQalamDawaat-offline.html").write_text(html)
print("wrote KagazQalamDawaat-offline.html", len(html) // 1024, "KB")
