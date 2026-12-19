"""Inline data.js + app.js into one self-contained HTML file that runs offline from anywhere (email it, USB, phone)."""
from pathlib import Path
d = Path(__file__).parent
html = (d / "index.html").read_text()
for js in ("data.js", "data2.js", "app.js"):
    html = html.replace(f'<script src="{js}"></script>', "<script>\n" + (d / js).read_text().replace("</script>", "<\\/script>") + "\n</script>")
html = html.replace('<link rel="manifest" href="manifest.webmanifest">\n', "")
icon = (d / "icon.svg").read_text().strip().replace('"', "'").replace("#", "%23")
html = html.replace('href="icon.svg"', f'href="data:image/svg+xml,{icon}"')
(d / "Kathakaar-offline.html").write_text(html)
print("wrote Kathakaar-offline.html", len(html) // 1024, "KB")
