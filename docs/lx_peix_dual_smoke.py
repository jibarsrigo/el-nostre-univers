#!/usr/bin/env python3
"""Smoke: primera bombolla, alternança pedreta, repetible."""
from __future__ import annotations

import json
import threading
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
STORE_KEY = "nostre-llibres-xiuxiuegen-v2"


def go_attic(page) -> None:
    page.locator('[data-action="start"]').click()
    page.locator('[data-hotspot="library"]').click(force=True)
    page.locator('[data-hotspot="ladder"]').click(force=True)
    page.wait_for_selector(".lx-stage--shelf", timeout=10000)
    page.evaluate(
        """() => {
          if (f2.lx) {
            f2.lx.introDone = true;
            f2.lx.introPending = false;
          }
        }"""
    )


def open_blau(page) -> str:
    page.locator('[data-lx-spine="blau"]').click(force=True)
    page.wait_for_timeout(500)
    return page.evaluate("() => f2.lx?.view || ''")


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
            page.goto(f"{base}/index.html?v=llibres20", wait_until="networkidle")
            page.evaluate(f"localStorage.removeItem({json.dumps(STORE_KEY)})")
            page.goto(f"{base}/index.html?v=llibres20", wait_until="networkidle")
            go_attic(page)
            v1 = open_blau(page)
            page.locator('[data-lx-bubble]').click(force=True)
            page.wait_for_selector(".lx-stage--peix-plop", timeout=6000)
            page.wait_for_selector(".lx-stage--peix-pedreta", timeout=12000)
            stored1 = page.evaluate(
                f"() => JSON.parse(localStorage.getItem({json.dumps(STORE_KEY)}) || '{{}}')"
            )
            page.locator('[data-action="lx-shelf"]').click(force=True)
            page.wait_for_selector(".lx-stage--shelf", timeout=8000)
            v2 = open_blau(page)
            page.wait_for_selector(".lx-stage--peix-pedreta-amagada", timeout=8000)
            page.locator('[data-lx-pedreta-stone]').click(force=True)
            page.wait_for_selector(".lx-stage--peix-pedreta-descoberta", timeout=6000)
            page.wait_for_selector(".lx-stage--peix-pedreta-aqui", timeout=10000)
            stored2 = page.evaluate(
                f"() => JSON.parse(localStorage.getItem({json.dumps(STORE_KEY)}) || '{{}}')"
            )
            page.locator('[data-action="lx-peix-pedreta-replay"]').click(force=True)
            page.wait_for_selector(".lx-stage--peix-pedreta-amagada", timeout=5000)
            page.locator('[data-action="lx-shelf"]').click(force=True)
            page.wait_for_selector(".lx-stage--shelf", timeout=8000)
            v3 = open_blau(page)
            page.wait_for_timeout(600)
            v3view = page.evaluate("() => f2.lx?.view")
            out = {
                "ok": v1 == "peix"
                and stored1.get("peixBubbleComplete") is True
                and v2 == "peix-pedreta-amagada"
                and stored2.get("peixPedretaComplete") is True
                and v3view == "peix",
                "first_open": v1,
                "second_open": v2,
                "third_open": v3view,
                "stored_after_bubble": stored1,
                "stored_after_pedreta": stored2,
            }
            print(json.dumps(out, indent=2, ensure_ascii=False))
            return 0 if out["ok"] else 1
    finally:
        server.shutdown()


if __name__ == "__main__":
    raise SystemExit(main())