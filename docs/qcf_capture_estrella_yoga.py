#!/usr/bin/env python3
"""Captura Yoga 1024×768 — cartes amb art ESTRELLA."""
from __future__ import annotations

import threading
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
OUT = Path("/cursor/stores/self/media/cartes-entremaliades-estrella-3x2-yoga-1024.webp")


def start_server():
    server = ThreadingHTTPServer(
        ("127.0.0.1", 0), partial(SimpleHTTPRequestHandler, directory=str(ROOT))
    )
    port = server.server_port
    threading.Thread(target=server.serve_forever, daemon=True).start()
    return server, port


def main():
    server, port = start_server()
    base = f"http://127.0.0.1:{port}"
    try:
        with sync_playwright() as p:
            browser = p.chromium.launch()
            page = browser.new_context(viewport={"width": 1024, "height": 768}).new_page()
            page.goto(f"{base}/index.html", wait_until="networkidle")
            page.locator('[data-action="start"]').click()
            page.locator('[data-hotspot="library"]').click(force=True)
            page.locator('[data-hotspot="cards"]').click(force=True)
            page.locator('[data-action="qcf-open"]').click()
            page.locator('[data-action="qcf-prep-begin"]').click()
            page.wait_for_selector(".qcf-mesa-stage", timeout=15000)
            page.wait_for_selector(".qcf-card-art", timeout=10000)
            page.wait_for_timeout(500)
            page.screenshot(path=str(OUT), type="webp")
            browser.close()
    finally:
        server.shutdown()
    print(OUT)


if __name__ == "__main__":
    main()