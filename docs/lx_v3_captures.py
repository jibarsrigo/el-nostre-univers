#!/usr/bin/env python3
"""Captures v3: peix 3 fases + balda amb dracComplete (migues si art)."""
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


def serve():
    server = ThreadingHTTPServer(
        ("127.0.0.1", 0), partial(SimpleHTTPRequestHandler, directory=str(ROOT))
    )
    port = server.server_port
    threading.Thread(target=server.serve_forever, daemon=True).start()
    return server, f"http://127.0.0.1:{port}"


def nav_shelf(page) -> None:
    page.locator('[data-action="start"]').click()
    page.locator('[data-hotspot="library"]').click(force=True)
    page.locator('[data-hotspot="ladder"]').click(force=True)
    page.wait_for_selector(".lx-stage--shelf", timeout=10000)


def main() -> int:
    MEDIA.mkdir(parents=True, exist_ok=True)
    server, base = serve()
    errs: list[str] = []
    try:
        with sync_playwright() as p:
            page = p.chromium.launch().new_context(
                viewport={"width": 1280, "height": 800}
            ).new_page()
            page.on("console", lambda m: errs.append(m.text) if m.type == "error" else None)

            page.goto(f"{base}/index.html?v=llibres16", wait_until="networkidle")
            page.evaluate(
                f"localStorage.setItem({json.dumps(STORE_KEY)}, JSON.stringify({{dracComplete:true}}))"
            )
            page.goto(f"{base}/index.html?v=llibres16", wait_until="networkidle")
            nav_shelf(page)
            page.wait_for_timeout(800)
            engrunes_count = page.locator(".lx-shelf-memory--engrunes").count()
            page.screenshot(path=str(MEDIA / "v3-balda-engrunes-1280.webp"), type="webp")

            page.locator('[data-lx-spine="blau"]').click(force=True)
            page.wait_for_selector(".lx-stage--peix")
            page.screenshot(path=str(MEDIA / "v3-peix-bombolla-1280.webp"), type="webp")
            page.locator('[data-lx-bubble]').click(force=True)
            page.wait_for_selector(".lx-stage--peix-plop", timeout=3000)
            plop_src = page.locator(".lx-stage--peix-plop .lx-stage-bg").get_attribute("src") or ""
            page.screenshot(path=str(MEDIA / "v3-peix-plop-1280.webp"), type="webp")
            page.wait_for_selector(".lx-stage--peix-pedreta", timeout=5000)
            page.screenshot(path=str(MEDIA / "v3-peix-pedreta-1280.webp"), type="webp")
            bad404 = [e for e in errs if "404" in e and ("plop" in e or "engrunes" in e)]
            out = {
                "ok": engrunes_count == 1
                and "peix-bombolla-plop" in plop_src
                and not bad404,
                "engrunesLayer": engrunes_count,
                "plop_src": plop_src,
                "console_404_plop_engrunes": bad404,
            }
            print(json.dumps(out, indent=2))
            return 0 if out["ok"] else 1
    finally:
        server.shutdown()


if __name__ == "__main__":
    raise SystemExit(main())