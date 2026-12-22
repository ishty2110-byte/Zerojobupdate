"""Slow-network test server for perf.js: serves a folder like `python3 -m http.server`, but
- every response waits LATENCY ms first (one round trip) and all responses SHARE one download pipe of KBPS kbit/s
  (so the service worker's downloads compete with the page's, as on a real phone);
- answers with an ETag and 304 Not Modified like Netlify (Cache-Control: max-age=0, must-revalidate);
- with --gzip, text files are gzip-compressed when the browser asks (Netlify serves brotli/gzip; brotli is ~10-15% smaller still).
usage: python3 perfserve.py DIR PORT [--gzip] [--kbps 1600] [--latency 150]"""
import gzip, os, sys, threading, time
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer

args = sys.argv[1:]
DIR, PORT = args[0], int(args[1])
GZ = "--gzip" in args
KBPS = float(args[args.index("--kbps") + 1]) if "--kbps" in args else 1600.0
LAT = float(args[args.index("--latency") + 1]) if "--latency" in args else 150.0
RATE = KBPS * 1000 / 8  # bytes per second, shared by every connection
lock, state = threading.Lock(), {"t": 0.0}
TEXT = (".js", ".html", ".css", ".json", ".webmanifest", ".svg")
_gz = {}


def pace(n):
    """reserve n bytes of the shared pipe and sleep until they would have arrived"""
    with lock:
        now = time.monotonic(); start = max(now, state["t"]); state["t"] = start + n / RATE; until = state["t"]
    d = until - time.monotonic()
    if d > 0: time.sleep(d)


class H(SimpleHTTPRequestHandler):
    def log_message(self, *a): pass

    def end_headers(self):
        self.send_header("Cache-Control", "public, max-age=0, must-revalidate")  # what Netlify sends
        super().end_headers()

    def do_GET(self):
        time.sleep(LAT / 1000)
        path = self.translate_path(self.path)
        if os.path.isdir(path): path = os.path.join(path, "index.html")
        if not os.path.isfile(path): return super().do_GET()
        st = os.stat(path); tag = '"%x-%x"' % (int(st.st_mtime), st.st_size)
        if self.headers.get("If-None-Match") == tag:
            self.send_response(304); self.send_header("ETag", tag); self.end_headers(); return
        body = open(path, "rb").read(); enc = None
        if GZ and path.endswith(TEXT) and "gzip" in (self.headers.get("Accept-Encoding") or ""):
            key = (path, os.path.getmtime(path))
            if key not in _gz: _gz[key] = gzip.compress(body, 6)
            body, enc = _gz[key], "gzip"
        self.send_response(200)
        self.send_header("Content-Type", self.guess_type(path))
        self.send_header("Content-Length", str(len(body))); self.send_header("ETag", tag)
        if enc: self.send_header("Content-Encoding", enc)
        self.end_headers()
        try:
            for i in range(0, len(body), 8192):
                chunk = body[i:i + 8192]; pace(len(chunk)); self.wfile.write(chunk)
        except (BrokenPipeError, ConnectionResetError):
            pass


ThreadingHTTPServer.daemon_threads = True
ThreadingHTTPServer(("127.0.0.1", PORT), partial(H, directory=DIR)).serve_forever()
