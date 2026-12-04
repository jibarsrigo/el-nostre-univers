#!/usr/bin/env python3
"""Vídeo curt balda amb vida ambiental (tres FX)."""
from __future__ import annotations

import threading
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
MEDIA = Path("/cursor/stores/bc-74a35695-b8d9-435d-bdac-5be89ddcd6ff/media/llibres-xiuxiuegen")
OUT = MEDIA / "v3-balda-vida-ambient.webm"


def main() -> int:
    MEDIA.mkdir(parents=True, exist_ok=True)
    server = ThreadingHTTPServer(
        ("127.0.0.1", 0), partial(SimpleHTTPRequestHandler, directory=str(ROOT))
    )
    port = server.server_port
    threading.Thread(target=server.serve_forever, daemon=True).start()
    base = f"http://127.0.0.1:{port}"
    try:
        with sync_playwright() as p:
            browser = p.chromium.launch()
            context = browser.new_context(
                viewport={"width": 1280, "height": 800},
                record_video_dir=str(MEDIA),
                record_video_size={"width": 1280, "height": 800},
            )
            page = context.new_page()
            page.emulate_media(reduced_motion="no-preference")
            page.goto(f"{base}/index.html?v=llibres16", wait_until="networkidle")
            page.locator('[data-action="start"]').click()
            page.locator('[data-hotspot="library"]').click(force=True)
            page.locator('[data-hotspot="ladder"]').click(force=True)
            page.wait_for_selector(".lx-stage--shelf", timeout=10000)
            page.evaluate(
                """() => {
                  if (typeof f2 !== 'undefined' && f2.lx) {
                    f2.lx.introDone = true;
                    f2.lx.introPending = false;
                  }
                  if (typeof render === 'function' && state.place === 'attic') render();
                  if (typeof lxShelfLifeSync === 'function') lxShelfLifeSync();
                }"""
            )
            page.wait_for_timeout(28_000)
            path = page.video.path() if page.video else None
            context.close()
            browser.close()
            if path:
                src = Path(path)
                if src.exists():
                    src.replace(OUT)
                    print(f"saved {OUT}")
                    return 0
            print("no video")
            return 1
    finally:
        server.shutdown()


if __name__ == "__main__":
    raise SystemExit(main())