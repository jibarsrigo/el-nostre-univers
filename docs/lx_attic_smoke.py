#!/usr/bin/env python3
"""Smoke: ladder → ELS LLIBRES QUE XIUXIUEGEN (prestatge)."""
from __future__ import annotations

import json
import threading
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]


def main() -> int:
    server = ThreadingHTTPServer(
        ("127.0.0.1", 0), partial(SimpleHTTPRequestHandler, directory=str(ROOT))
    )
    port = server.server_port
    threading.Thread(target=server.serve_forever, daemon=True).start()
    base = f"http://127.0.0.1:{port}"
    try:
        with sync_playwright() as p:
            page = p.chromium.launch().new_context(viewport={"width": 1024, "height": 768}).new_page()
            page.goto(f"{base}/index.html", wait_until="networkidle")
            page.locator('[data-action="start"]').click()
            page.locator('[data-hotspot="library"]').click(force=True)
            page.locator('[data-hotspot="ladder"]').click(force=True)
            page.wait_for_selector(".lx-stage--shelf", timeout=8000)
            title = page.locator(".f2-heading h2").inner_text()
            has_q = page.locator(".lx-intro-q, .f2-story").filter(has_text="QUI HA ESTERNUDAT?").count()
            page.wait_for_timeout(1300)
            has_q_after = page.locator(".lx-intro-q").count()
            key_nodes = page.evaluate(
                """() => ({
                  props: document.querySelectorAll('.bib-forest-key-prop,[data-bib-forest-key]').length,
                  chestPrompt: document.querySelectorAll('.bib-forest-chest-prompt').length,
                  hide: typeof f2 !== 'undefined' ? f2.bibForestHide : null,
                })"""
            )
            out_path = Path("/cursor/stores/self/media/llibres-xiuxiuegen-prestatge-smoke.webp")
            page.screenshot(path=str(out_path), type="webp")
            out = {
                "ok": "ELS LLIBRES" in title
                and key_nodes["props"] == 0
                and key_nodes["chestPrompt"] == 0,
                "title": title,
                "intro_q": has_q_after,
                "key_nodes": key_nodes,
                "screenshot": str(out_path),
            }
            print(json.dumps(out, indent=2))
            return 0 if out["ok"] else 1
    finally:
        server.shutdown()


if __name__ == "__main__":
    raise SystemExit(main())