#!/usr/bin/env python3
"""Captures flux farina 3 escenes."""
from __future__ import annotations

import json
import threading
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
MEDIA = Path("/cursor/stores/bc-74a35695-b8d9-435d-bdac-5be89ddcd6ff/media/llibres-xiuxiuegen")
STORE_KEY = "nostre-llibres-xiuxiuegen-v2"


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
            page = p.chromium.launch().new_context(
                viewport={"width": 1280, "height": 800}
            ).new_page()
            page.emulate_media(reduced_motion="no-preference")
            page.goto(f"{base}/index.html?v=llibres25", wait_until="networkidle")
            page.evaluate(
                f"""() => localStorage.setItem({json.dumps(STORE_KEY)}, JSON.stringify({{
                  dracTorradaComplete: true,
                  dracComplete: true,
                  dracRedNext: 'farina'
                }}))"""
            )
            page.goto(f"{base}/index.html?v=llibres25", wait_until="networkidle")
            page.locator('[data-action="start"]').click()
            page.locator('[data-hotspot="library"]').click(force=True)
            page.locator('[data-hotspot="ladder"]').click(force=True)
            page.wait_for_selector(".lx-stage--shelf", timeout=10000)
            page.evaluate(
                "() => { if (f2.lx) { f2.lx.introDone=true; f2.lx.introPending=false; } }"
            )
            page.locator('[data-lx-spine="vermell"]').click(force=True)
            page.wait_for_selector(".lx-stage--drac-farina-amagada", timeout=8000)
            page.screenshot(
                path=str(MEDIA / "v3-drac-farina-amagada-1280.webp"), type="webp"
            )
            page.locator('[data-lx-drac-farina]').click(force=True)
            page.wait_for_selector(".lx-stage--drac-farina-descoberta", timeout=8000)
            page.screenshot(
                path=str(MEDIA / "v3-drac-farina-descoberta-1280.webp"), type="webp"
            )
            page.wait_for_selector(".lx-stage--drac-farina-sorpresa", timeout=12000)
            page.screenshot(
                path=str(MEDIA / "v3-drac-farina-sorpresa-1280.webp"), type="webp"
            )
            print(json.dumps({"ok": True}, indent=2))
            return 0
    finally:
        server.shutdown()


if __name__ == "__main__":
    raise SystemExit(main())