#!/usr/bin/env python3
"""Captura 4:5 @ scale 0.85 + mesures @ 1024×768."""
from __future__ import annotations

import json
import threading
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
OUT = Path(
    "/cursor/stores/self/media/cartes-entremaliades-vertical-45-scale8075-yoga-1024.webp"
)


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
            page.wait_for_selector(".qcf-cards--row", timeout=15000)
            page.wait_for_timeout(400)
            dims = page.evaluate(
                """() => {
                const cards = [...document.querySelectorAll('.qcf-card')].map((el, i) => {
                  const r = el.getBoundingClientRect();
                  return { index: i, width: r.width, height: r.height, ratio: r.width / r.height };
                });
                const row = document.querySelector('.qcf-cards--row');
                const mat = document.querySelector('.qcf-mat');
                const rr = row.getBoundingClientRect();
                const mm = mat.getBoundingClientRect();
                return {
                  cards,
                  rowWidth: rr.width,
                  rowHeight: rr.height,
                  matWidth: mm.width,
                  matHeight: mm.height,
                  rowToMat: rr.width / mm.width
                };
            }"""
            )
            page.screenshot(path=str(OUT), type="webp")
            browser.close()
    finally:
        server.shutdown()
    print(OUT)
    print(json.dumps(dims, indent=2))


if __name__ == "__main__":
    main()