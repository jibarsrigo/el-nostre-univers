#!/usr/bin/env python3
"""Smoke: manta 1a obertura, alternança eruga, repetible."""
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
        "() => { if (f2.lx) { f2.lx.introDone=true; f2.lx.introPending=false; } }"
    )


def open_verd(page) -> str:
    page.locator('[data-lx-spine="verd"]').click(force=True)
    page.wait_for_timeout(500)
    return page.evaluate("() => f2.lx?.view || ''")


def lx_tap_cartela(page) -> None:
    page.wait_for_function(
        """() => {
          const lx = f2.lx;
          if (!lx || lx.view === 'shelf') return false;
          const el = document.querySelector('.lx-cartela');
          if (!el) return false;
          if (lx.dialogueState !== 'reading') return true;
          return !!el.querySelector('.lx-cartela-arrow');
        }""",
        timeout=12000,
    )
    page.locator(".lx-cartela").first.click(force=True)
    page.wait_for_timeout(420)


def finish_manta(page) -> None:
    page.wait_for_function("() => !f2.lx?.transition", timeout=8000)
    lx_tap_cartela(page)
    page.wait_for_selector('.lx-cartela-text:has-text("MANTA")', timeout=8000)
    page.locator('[data-lx-leaf]').click(force=True)
    page.wait_for_selector(".lx-stage--verd-fulla", timeout=8000)
    lx_tap_cartela(page)
    page.wait_for_selector(".lx-stage--verd-nit", timeout=10000)
    lx_tap_cartela(page)
    lx_tap_cartela(page)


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
            page.goto(f"{base}/index.html?v=llibres31", wait_until="networkidle")
            page.evaluate(f"localStorage.removeItem({json.dumps(STORE_KEY)})")
            page.goto(f"{base}/index.html?v=llibres31", wait_until="networkidle")
            go_attic(page)
            v1 = open_verd(page)
            finish_manta(page)
            s1 = page.evaluate(
                f"() => JSON.parse(localStorage.getItem({json.dumps(STORE_KEY)}) || '{{}}')"
            )
            page.locator('[data-action="lx-shelf"]').click(force=True)
            page.wait_for_selector(".lx-stage--shelf", timeout=8000)
            v2 = open_verd(page)
            page.wait_for_selector(".lx-stage--verd-foradada", timeout=8000)
            page.wait_for_function("() => !f2.lx?.transition", timeout=8000)
            lx_tap_cartela(page)
            page.wait_for_selector('.lx-cartela-text:has-text("PITJA DAMUNT")', timeout=8000)
            page.locator('[data-lx-eric-eruga]').click(force=True)
            page.wait_for_selector(".lx-stage--verd-eruga", timeout=8000)
            mid = page.evaluate(
                f"() => JSON.parse(localStorage.getItem({json.dumps(STORE_KEY)}) || '{{}}')"
            )
            lx_tap_cartela(page)
            page.wait_for_selector(".lx-stage--verd-eruga-amics", timeout=8000)
            lx_tap_cartela(page)
            lx_tap_cartela(page)
            s2 = page.evaluate(
                f"() => JSON.parse(localStorage.getItem({json.dumps(STORE_KEY)}) || '{{}}')"
            )
            page.locator('[data-action="lx-shelf"]').click(force=True)
            page.wait_for_selector(".lx-stage--shelf", timeout=8000)
            v3 = open_verd(page)
            page.wait_for_timeout(500)
            v3view = page.evaluate("() => f2.lx?.view")
            out = {
                "ok": v1 == "verd"
                and s1.get("ericMantaComplete") is True
                and v2 == "verd-foradada"
                and mid.get("ericErugaComplete") is not True
                and s2.get("ericErugaComplete") is True
                and v3view == "verd",
                "first": v1,
                "second": v2,
                "third": v3view,
                "stored_manta": s1,
                "stored_eruga_mid": mid,
                "stored_eruga": s2,
            }
            print(json.dumps(out, indent=2, ensure_ascii=False))
            return 0 if out["ok"] else 1
    finally:
        server.shutdown()


if __name__ == "__main__":
    raise SystemExit(main())