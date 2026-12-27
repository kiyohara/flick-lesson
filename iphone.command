#!/usr/bin/env python3
"""同じ Wi-Fi の iPhone に public/ を配信し、Mac に QR コードを表示する。"""
import argparse
import errno
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import re
import subprocess
import sys
from urllib.request import urlopen

ROOT = Path(__file__).resolve().parent
PORT = 8891


def wifi_address():
    ports = subprocess.check_output(["/usr/sbin/networksetup", "-listallhardwareports"], text=True)
    match = re.search(r"Wi-Fi[^\n]*\n[^\n]*?\b(en\d+)\b", ports)
    result = match and subprocess.run(["/usr/sbin/ipconfig", "getifaddr", match[1]],
                                      capture_output=True, text=True)
    if not result or not result.stdout.strip():
        sys.exit("Mac を iPhone と同じ Wi-Fi につないでから、もう一度起動してください。")
    return result.stdout.strip()


def qr_page(url):
    try:
        png = subprocess.check_output(["/usr/bin/swift", ROOT / "scripts/qr.swift", url],
                                      text=True, timeout=60).strip()
        image = f'<img alt="QRコード" src="data:image/png;base64,{png}">'
    except (OSError, subprocess.SubprocessError):
        image = "<p>QR コードを生成できませんでした。下の URL を開いてください。</p>"
    return f"""<!doctype html><html lang="ja"><meta charset="utf-8"><title>flick-lesson</title>
<style>body{{font-family:sans-serif;text-align:center;margin:8vh 16px}}img{{width:320px}}</style>
<h1>iPhone のカメラで読み取ってください</h1>{image}<p><a href="{url}">{url}</a></p></html>""".encode()


class Handler(SimpleHTTPRequestHandler):
    def do_GET(self):
        if self.path != "/qr":
            return super().do_GET()
        self.send_response(200)
        self.send_header("Content-Type", "text/html; charset=utf-8")
        self.send_header("Content-Length", str(len(self.server.qr)))
        self.end_headers()
        self.wfile.write(self.server.qr)

    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--no-open", action="store_true", help="Mac のブラウザを開かない")
    show = not parser.parse_args().no_open
    address = wifi_address()
    url = f"http://{address}:{PORT}/"
    try:
        server = ThreadingHTTPServer((address, PORT), partial(Handler, directory=ROOT / "public"))
    except OSError as error:
        if error.errno != errno.EADDRINUSE:
            raise
        try:
            running = b"<title>flick-lesson</title>" in urlopen(url + "qr", timeout=5).read()
        except OSError:
            running = False
        if not running:
            sys.exit(f"ポート {PORT} は別のプログラムが使用中です。")
        print(f"すでに配信中です。 {url}")
        if show:
            subprocess.run(["/usr/bin/open", url + "qr"])
        return
    server.qr = qr_page(url)
    print(f"iPhone で開く URL: {url}\nQR コード: {url}qr\n終了は control + C", flush=True)
    if show:
        subprocess.run(["/usr/bin/open", url + "qr"])
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass


if __name__ == "__main__":
    main()
