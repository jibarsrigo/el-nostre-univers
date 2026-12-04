#!/usr/bin/env python3
"""Captura balda amb migues (drac) + fulla (eric), sense lxDebug."""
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
    errs: list[str] = []
    try:
        with sync_playwright() as p:
            page = p.chromium.launch().new_context(
                viewport={"width": 1280, "height": 800}
            ).new_page()
            page.on("console", lambda m: errs.append(m.text) if m.type == "error" else None)
            page.goto(f"{base}/index.html?v=llibres16", wait_until="networkidle")
            page.evaluate(
                f"""() => localStorage.setItem({json.dumps(STORE_KEY)}, JSON.stringify({{
                  dracComplete: true,
                  ericComplete: true
                }}))"""
            )
            page.goto(f"{base}/index.html?v=llibres16", wait_until="networkidle")
            page.locator('[data-action="start"]').click()
            page.locator('[data-hotspot="library"]').click(force=True)
            page.locator('[data-hotspot="ladder"]').click(force=True)
            page.wait_for_selector(".lx-stage--shelf", timeout=10000)
            page.wait_for_timeout(600)
            bad = [e for e in errs if "prestatge-fulla" in e and "404" in e]
            engr = page.locator(".lx-shelf-memory--engrunes").count()
            fulla = page.locator(".lx-shelf-memory--fulla").count()
            fulla_src = page.locator(".lx-shelf-memory--fulla").get_attribute("src") or ""
            page.screenshot(
                path=str(MEDIA / "v3-balda-migues-fulla-1280.webp"), type="webp"
            )
            stored = page.evaluate(
                f"() => JSON.parse(localStorage.getItem({json.dumps(STORE_KEY)}) || '{{}}')"
            )
            out = {
                "ok": engr == 1
                and fulla == 1
                and stored.get("ericComplete") is True
                and "prestatge-fulla" in fulla_src
                and not bad,
                "engrunes": engr,
                "fulla": fulla,
                "fulla_src": fulla_src,
                "stored": stored,
                "console_fulla_404": bad,
            }
            print(json.dumps(out, indent=2, ensure_ascii=False))
            return 0 if out["ok"] else 1
    finally:
        server.shutdown()


if __name__ == "__main__":
    raise SystemExit(main())