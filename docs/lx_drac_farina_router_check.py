#!/usr/bin/env python3
"""Farina: 3 arts 200; rotació torrada↔farina activa."""
from __future__ import annotations

import json
import threading
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

import urllib.request

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
STORE_KEY = "nostre-llibres-xiuxiuegen-v2"


def http_status(url: str) -> int | None:
    try:
        with urllib.request.urlopen(url) as r:
            return r.status
    except Exception:
        return None


def main() -> int:
    server = ThreadingHTTPServer(
        ("127.0.0.1", 0), partial(SimpleHTTPRequestHandler, directory=str(ROOT))
    )
    port = server.server_port
    threading.Thread(target=server.serve_forever, daemon=True).start()
    base = f"http://127.0.0.1:{port}"
    try:
        arts = {
            "amagada": http_status(
                f"{base}/imagenes/llibres-xiuxiuegen/drac-farina-amagada.webp"
            ),
            "descoberta": http_status(
                f"{base}/imagenes/llibres-xiuxiuegen/drac-farina-descoberta.webp"
            ),
            "sorpresa": http_status(
                f"{base}/imagenes/llibres-xiuxiuegen/drac-farina-sorpresa.webp"
            ),
        }

        with sync_playwright() as p:
            page = p.chromium.launch().new_context(
                viewport={"width": 1280, "height": 800}
            ).new_page()
            page.emulate_media(reduced_motion="no-preference")
            page.goto(f"{base}/index.html?v=llibres25", wait_until="networkidle")
            page.wait_for_timeout(1000)
            page.evaluate(
                f"""() => localStorage.setItem({json.dumps(STORE_KEY)}, JSON.stringify({{
                  dracTorradaComplete: true,
                  dracFarinaComplete: true,
                  dracComplete: true,
                  dracRedNext: 'farina'
                }}))"""
            )
            page.goto(f"{base}/index.html?v=llibres25", wait_until="networkidle")
            page.wait_for_timeout(1000)
            page.locator('[data-action="start"]').click()
            page.locator('[data-hotspot="library"]').click(force=True)
            page.locator('[data-hotspot="ladder"]').click(force=True)
            page.wait_for_selector(".lx-stage--shelf", timeout=10000)
            page.evaluate(
                "() => { if (f2.lx) { f2.lx.introDone=true; f2.lx.introPending=false; } }"
            )
            page.locator('[data-lx-spine="vermell"]').click(force=True)
            page.wait_for_selector(".lx-stage--drac-farina-amagada", timeout=10000)
            view = page.evaluate("() => f2.lx?.view")
            out = {
                "ok": all(v == 200 for v in arts.values()) and view == "drac-farina-amagada",
                "arts_http": arts,
                "router_view": view,
            }
            print(json.dumps(out, indent=2, ensure_ascii=False))
            return 0 if out["ok"] else 1
    finally:
        server.shutdown()


if __name__ == "__main__":
    raise SystemExit(main())