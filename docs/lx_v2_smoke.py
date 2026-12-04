#!/usr/bin/env python3
"""ELS LLIBRES v2 — Playwright smoke (1280×800, 1920×1080), drac + eriçó, consola."""
from __future__ import annotations

import json
import threading
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
MEDIA = Path("/cursor/stores/self/media/llibres-xiuxiuegen")
STORE_KEY = "nostre-llibres-xiuxiuegen-v2"


def serve():
    server = ThreadingHTTPServer(
        ("127.0.0.1", 0), partial(SimpleHTTPRequestHandler, directory=str(ROOT))
    )
    port = server.server_port
    threading.Thread(target=server.serve_forever, daemon=True).start()
    return server, f"http://127.0.0.1:{port}"


def enter_attic(page, base: str, *, debug: bool = False) -> None:
    q = "?lxDebug=1" if debug else ""
    page.goto(f"{base}/index.html{q}", wait_until="networkidle")
    page.locator('[data-action="start"]').click()
    page.locator('[data-hotspot="library"]').click(force=True)
    page.locator('[data-hotspot="ladder"]').click(force=True)
    page.wait_for_selector(".lx-stage--shelf", timeout=10000)


def run_flow(browser, base: str, vp: dict, label: str) -> dict:
    MEDIA.mkdir(parents=True, exist_ok=True)
    ctx = browser.new_context(viewport=vp)
    page = ctx.new_page()
    errs: list[str] = []
    page.on("console", lambda msg: errs.append(msg.text) if msg.type == "error" else None)
    page.on("pageerror", lambda exc: errs.append(str(exc)))

    page.goto(f"{base}/index.html", wait_until="domcontentloaded")
    page.evaluate(f"localStorage.removeItem({json.dumps(STORE_KEY)})")
    enter_attic(page, base)

    page.wait_for_timeout(1200)
    intro = page.locator(".lx-intro-q, .f2-story").filter(has_text="QUI HA ESTERNUDAT?").count() > 0

    page.screenshot(path=str(MEDIA / f"balda-{label}.webp"), type="webp")

    page.locator('[data-lx-spine="vermell"]').click(force=True)
    page.wait_for_selector(".lx-stage--drac-abans", timeout=5000)
    acosta = page.locator(".f2-story p").inner_text()
    page.screenshot(path=str(MEDIA / f"drac-abans-{label}.webp"), type="webp")
    page.locator('[data-lx-pan]').click(force=True)
    page.wait_for_selector(".lx-stage--drac-estornut", timeout=5000)
    atxim = page.locator(".f2-story p").inner_text()
    page.wait_for_selector(".lx-stage--drac-despres", timeout=5000)
    torrada = page.locator(".f2-story p").inner_text()
    page.screenshot(path=str(MEDIA / f"drac-despres-{label}.webp"), type="webp")

    page.locator('[data-action="lx-shelf"]').click()
    page.wait_for_selector(".lx-stage--shelf", timeout=5000)
    shelf_after_drac = page.locator(".f2-story p").inner_text()

    page.locator('[data-lx-spine="verd"]').click(force=True)
    page.wait_for_selector(".lx-stage--verd", timeout=5000)
    manta = page.locator(".f2-story p").inner_text()
    page.locator('[data-lx-leaf]').click(force=True)
    page.wait_for_selector(".lx-stage--verd-nit", timeout=5000)
    bona = page.locator(".f2-story p").inner_text()
    page.screenshot(path=str(MEDIA / f"eric-bona-nit-{label}.webp"), type="webp")

    enter_attic(page, base, debug=True)
    page.wait_for_selector(".lx-stage--debug", timeout=5000)
    page.screenshot(path=str(MEDIA / f"debug-hotspots-{label}.webp"), type="webp")

    key_scale = page.evaluate(
        """() => ({
          props: document.querySelectorAll('.bib-forest-key-prop,[data-bib-forest-key]').length,
          atticKey: document.querySelectorAll('[data-hotspot="attic"] .bib-key, .f2-scene--lx [data-bib-forest-key]').length,
        })"""
    )
    btn_min = page.evaluate(
        """() => {
          const btns = [...document.querySelectorAll('.f2-scene--lx .f2-btn')];
          const bad = btns.filter(b => b.getBoundingClientRect().height < 47.5);
          return { count: btns.length, tooSmall: bad.length };
        }"""
    )
    ctx.close()

    return {
        "viewport": vp,
        "intro_q": intro,
        "drac": {"acosta": acosta, "atxim": atxim, "torrada": torrada},
        "shelf_after_drac": shelf_after_drac,
        "eric": {"manta": manta, "bona": bona},
        "key_scale": key_scale,
        "buttons": btn_min,
        "console_errors": [e for e in errs if e],
    }


def main() -> int:
    MEDIA.mkdir(parents=True, exist_ok=True)
    server, base = serve()
    try:
        results = []
        with sync_playwright() as p:
            browser = p.chromium.launch()
            for vp, label in (
                ({"width": 1280, "height": 800}, "1280"),
                ({"width": 1920, "height": 1080}, "1920"),
            ):
                results.append(run_flow(browser, base, vp, label))
            browser.close()

        ok = all(
            r["drac"]["acosta"] == "ACOSTA-LI EL PA."
            and r["drac"]["atxim"] == "ATXIM!"
            and r["drac"]["torrada"] == "UNA TORRADA!"
            and r["eric"]["manta"] == "ON ÉS LA SEVA MANTA?"
            and r["eric"]["bona"] == "BONA NIT, ERIÇÓ!"
            and r["shelf_after_drac"] == "QUÈ PASSA DINS ELS LLIBRES?"
            and r["key_scale"]["props"] == 0
            and r["buttons"]["tooSmall"] == 0
            and not r["console_errors"]
            for r in results
        )
        out = {"ok": ok, "results": results}
        print(json.dumps(out, indent=2, ensure_ascii=False))
        return 0 if ok else 1
    finally:
        server.shutdown()


if __name__ == "__main__":
    raise SystemExit(main())