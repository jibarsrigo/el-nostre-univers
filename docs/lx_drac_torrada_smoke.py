#!/usr/bin/env python3
"""Smoke: torrada 4 escenes intacta (llibres23)."""
from __future__ import annotations

import json
import threading
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
STORE_KEY = "nostre-llibres-xiuxiuegen-v2"


def main() -> int:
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
            page.evaluate(f"localStorage.removeItem({json.dumps(STORE_KEY)})")
            page.goto(f"{base}/index.html?v=llibres25", wait_until="networkidle")
            page.locator('[data-action="start"]').click()
            page.locator('[data-hotspot="library"]').click(force=True)
            page.locator('[data-hotspot="ladder"]').click(force=True)
            page.wait_for_selector(".lx-stage--shelf", timeout=10000)
            page.evaluate(
                "() => { if (f2.lx) { f2.lx.introDone=true; f2.lx.introPending=false; } }"
            )
            page.locator('[data-lx-spine="vermell"]').click(force=True)
            page.wait_for_selector(".lx-stage--drac-abans", timeout=8000)
            page.locator('[data-lx-pan]').click(force=True)
            page.wait_for_selector(".lx-stage--drac-pa", timeout=6000)
            page.wait_for_selector(".lx-stage--drac-estornut", timeout=8000)
            page.wait_for_selector(".lx-stage--drac-despres", timeout=10000)
            store = page.evaluate(
                f"() => JSON.parse(localStorage.getItem({json.dumps(STORE_KEY)}) || '{{}}')"
            )
            out = {
                "ok": store.get("dracComplete") is True
                and store.get("dracTorradaComplete") is True
                and store.get("dracRedNext") == "farina",
                "view": page.evaluate("() => f2.lx?.view"),
                "store": store,
            }
            print(json.dumps(out, indent=2, ensure_ascii=False))
            return 0 if out["ok"] else 1
    finally:
        server.shutdown()


if __name__ == "__main__":
    raise SystemExit(main())