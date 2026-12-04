#!/usr/bin/env python3
"""Smoke flux peix: bombolla → PLOP! → LA PEDRETA! + localStorage peixComplete."""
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
PEDRETA = ROOT / "imagenes/llibres-xiuxiuegen/peix-pedreta-retrobada.webp"


def main() -> int:
    server = ThreadingHTTPServer(
        ("127.0.0.1", 0), partial(SimpleHTTPRequestHandler, directory=str(ROOT))
    )
    port = server.server_port
    threading.Thread(target=server.serve_forever, daemon=True).start()
    base = f"http://127.0.0.1:{port}"
    MEDIA.mkdir(parents=True, exist_ok=True)
    try:
        with sync_playwright() as p:
            page = p.chromium.launch().new_context(
                viewport={"width": 1280, "height": 800}
            ).new_page()
            page.goto(f"{base}/index.html?v=llibres16", wait_until="networkidle")
            page.evaluate(f"localStorage.removeItem({json.dumps(STORE_KEY)})")
            page.goto(f"{base}/index.html?v=llibres16", wait_until="networkidle")
            page.locator('[data-action="start"]').click()
            page.locator('[data-hotspot="library"]').click(force=True)
            page.locator('[data-hotspot="ladder"]').click(force=True)
            page.wait_for_selector(".lx-stage--shelf")
            page.locator('[data-lx-spine="blau"]').click(force=True)
            page.wait_for_selector(".lx-stage--peix")
            mira = page.locator(".f2-story p").inner_text()
            page.locator('[data-lx-bubble]').click(force=True)
            page.wait_for_selector(".lx-stage--peix-plop", timeout=4000)
            plop_src = page.locator(".lx-stage--peix-plop .lx-stage-bg").get_attribute("src") or ""
            plop = page.locator(".f2-story p").inner_text()
            page.wait_for_selector(".lx-stage--peix-pedreta", timeout=6000)
            pedreta = page.locator(".f2-story p").inner_text()
            stored = page.evaluate(
                f"() => JSON.parse(localStorage.getItem({json.dumps(STORE_KEY)}) || '{{}}')"
            )
            has_pedreta_img = PEDRETA.is_file()
            shot = MEDIA / (
                "peix-pedreta-1280.webp" if has_pedreta_img else "peix-pedreta-text-1280.webp"
            )
            page.screenshot(path=str(shot), type="webp")
            out = {
                "ok": mira == "MIRA LA BOMBOLLA!"
                and plop == "PLOP!"
                and pedreta == "LA PEDRETA!"
                and stored.get("peixComplete") is True
                and "peix-bombolla-plop" in plop_src
                and "bombolla-abans" not in plop_src,
                "texts": {"mira": mira, "plop": plop, "pedreta": pedreta},
                "plop_src": plop_src,
                "stored": stored,
                "pedreta_webp_in_repo": has_pedreta_img,
                "screenshot": str(shot),
            }
            print(json.dumps(out, indent=2, ensure_ascii=False))
            return 0 if out["ok"] else 1
    finally:
        server.shutdown()


if __name__ == "__main__":
    raise SystemExit(main())