#!/usr/bin/env python3
"""Vis nettsiden lokalt: python3 scripts/forhandsvis.py [port]

/predictions/ vises fra predictions-site/, som på den ekte siden.
PHP kjøres ikke. Kontaktskjemaet får et liksom-svar og sender ingen e-post.
"""
import http.server
import json
import sys
from pathlib import Path

ROT = Path(__file__).resolve().parent.parent


class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROT), **kwargs)

    def translate_path(self, path):
        if path.split("?")[0].split("#")[0].startswith("/predictions/"):
            path = path.replace("/predictions/", "/predictions-site/", 1)
        return super().translate_path(path)

    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def do_POST(self):
        self.rfile.read(int(self.headers.get("Content-Length") or 0))
        funnet = self.path.lstrip("/") == "send-mail.php"
        svar = json.dumps({"status": "ok"} if funnet else {"status": "error"}).encode()
        self.send_response(200 if funnet else 404)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(svar)))
        self.end_headers()
        self.wfile.write(svar)
        if funnet:
            print("Kontaktskjema testet. Ingen e-post ble sendt.")


if __name__ == "__main__":
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 8000
    print("Åpne http://localhost:%d (stopp med Ctrl+C)" % port, flush=True)
    try:
        http.server.ThreadingHTTPServer(("127.0.0.1", port), Handler).serve_forever()
    except KeyboardInterrupt:
        pass
