#!/usr/bin/env python3
"""Captures balda normal + debug (1280); comprova sense title tooltips al DOM."""
from __future__ import annotations

import json
import threading
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
MEDIA = Path("/cursor/stores/self/media/llibres-xiuxiuegen")


def serve():
    server = ThreadingHTTPServer(
        ("127.0.0.1", 0), partial(SimpleHTTPRequestHandler, directory=str(ROOT))
    )
    port = server.server_port
    threading.Thread(target=server.serve_forever, daemon=True).start()
    return server, f"http://127.0.0.1:{port}"


def enter_shelf(page, base: str, debug: bool = False) -> None:
    q = "?lxDebug=1" if debug else ""
    page.goto(f"{base}/index.html?v=llibres9{q}", wait_until="networkidle")
    page.locator('[data-action="start"]').click()
    page.locator('[data-hotspot="library"]').click(force=True)
    page.locator('[data-hotspot="ladder"]').click(force=True)
    page.wait_for_selector(".lx-stage--shelf", timeout=10000)


def snap(page, name: str, vp: dict) -> None:
    page.set_viewport_size(vp)
    page.wait_for_timeout(200)
    page.screenshot(path=str(MEDIA / name), type="webp")


def main() -> int:
    MEDIA.mkdir(parents=True, exist_ok=True)
    server, base = serve()
    try:
        with sync_playwright() as p:
            browser = p.chromium.launch()
            page = browser.new_context(viewport={"width": 1280, "height": 800}).new_page()
            enter_shelf(page, base, debug=False)
            titles = page.evaluate(
                "() => [...document.querySelectorAll('.lx-stage--shelf title')].map(t => t.textContent)"
            )
            hits = page.evaluate(
                """() => ({
                  polys: document.querySelectorAll('.lx-stage--shelf polygon[data-lx-spine]').length,
                  debugCls: document.querySelector('.lx-stage--shelf')?.classList.contains('lx-stage--debug'),
                })"""
            )
            snap(page, "balda-normal-1280.webp", {"width": 1280, "height": 800})
            snap(page, "balda-normal-1920.webp", {"width": 1920, "height": 1080})
            enter_shelf(page, base, debug=True)
            snap(page, "balda-debug-1280.webp", {"width": 1280, "height": 800})
            browser.close()
        out = {
            "ok": hits["polys"] == 3 and not hits["debugCls"] and len(titles) == 0,
            "titles_in_normal": titles,
            "hits": hits,
        }
        print(json.dumps(out, indent=2))
        return 0 if out["ok"] else 1
    finally:
        server.shutdown()


if __name__ == "__main__":
    raise SystemExit(main())