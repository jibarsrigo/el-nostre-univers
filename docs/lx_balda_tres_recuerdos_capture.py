#!/usr/bin/env python3
"""Captura balda amb tres recuerdos (drac, eric, peix), sense lxDebug."""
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
            page.on(
                "console",
                lambda m: errs.append(m.text) if m.type == "error" else None,
            )
            page.goto(f"{base}/index.html?v=llibres16", wait_until="networkidle")
            page.evaluate(
                f"""() => localStorage.setItem({json.dumps(STORE_KEY)}, JSON.stringify({{
                  dracComplete: true,
                  ericComplete: true,
                  peixComplete: true
                }}))"""
            )
            page.goto(f"{base}/index.html?v=llibres16", wait_until="networkidle")
            page.locator('[data-action="start"]').click()
            page.locator('[data-hotspot="library"]').click(force=True)
            page.locator('[data-hotspot="ladder"]').click(force=True)
            page.wait_for_selector(".lx-stage--shelf", timeout=10000)
            page.wait_for_timeout(600)
            bad_aigua = [
                e
                for e in errs
                if "cercle-aigua" in e or "prestatge-cercle-aigua" in e
            ]
            bad_404 = [e for e in errs if "404" in e and "aigua" in e.lower()]
            c_engr = page.locator(".lx-shelf-memory--engrunes").count()
            c_fulla = page.locator(".lx-shelf-memory--fulla").count()
            c_aigua = page.locator(".lx-shelf-memory--aigua").count()
            aigua_src = (
                page.locator(".lx-shelf-memory--aigua").get_attribute("src") or ""
            )
            page.screenshot(
                path=str(MEDIA / "v3-balda-tres-recuerdos-1280.webp"),
                type="webp",
            )
            stored = page.evaluate(
                f"() => JSON.parse(localStorage.getItem({json.dumps(STORE_KEY)}) || '{{}}')"
            )
            # peixComplete only after fish flow — here all three seeded for capture
            out = {
                "ok": c_engr == 1
                and c_fulla == 1
                and c_aigua == 1
                and stored.get("peixComplete") is True
                and "cercle-aigua" in aigua_src
                and not bad_404,
                "engrunes": c_engr,
                "fulla": c_fulla,
                "aigua": c_aigua,
                "aigua_src": aigua_src,
                "stored": stored,
                "console_errors_aigua": bad_aigua[:5],
            }
            print(json.dumps(out, indent=2, ensure_ascii=False))
            return 0 if out["ok"] else 1
    finally:
        server.shutdown()


if __name__ == "__main__":
    raise SystemExit(main())