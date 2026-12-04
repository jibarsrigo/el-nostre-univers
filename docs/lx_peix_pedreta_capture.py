#!/usr/bin/env python3
"""Captures aventura pedreta: amagada → descoberta → aquí està."""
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
    arts: list[str] = []
    try:
        with sync_playwright() as p:
            page = p.chromium.launch().new_context(
                viewport={"width": 1280, "height": 800}
            ).new_page()
            page.emulate_media(reduced_motion="no-preference")
            page.goto(f"{base}/index.html?v=llibres20", wait_until="networkidle")
            page.evaluate(
                f"""() => localStorage.setItem({json.dumps(STORE_KEY)}, JSON.stringify({{
                  peixBubbleComplete: true,
                  peixComplete: true,
                  peixBlueNext: 'pedreta'
                }}))"""
            )
            page.goto(f"{base}/index.html?v=llibres20", wait_until="networkidle")
            page.locator('[data-action="start"]').click()
            page.locator('[data-hotspot="library"]').click(force=True)
            page.locator('[data-hotspot="ladder"]').click(force=True)
            page.wait_for_selector(".lx-stage--shelf", timeout=10000)
            page.evaluate(
                "() => { if (f2.lx) { f2.lx.introDone=true; f2.lx.introPending=false; } }"
            )
            page.locator('[data-lx-spine="blau"]').click(force=True)
            page.wait_for_selector(".lx-stage--peix-pedreta-amagada", timeout=8000)
            arts.append(
                page.locator(".lx-stage--peix-pedreta-amagada .lx-stage-bg").get_attribute(
                    "src"
                )
                or ""
            )
            page.screenshot(
                path=str(MEDIA / "v3-peix-pedreta-amagada-1280.webp"), type="webp"
            )
            page.locator('[data-lx-pedreta-stone]').click(force=True)
            page.wait_for_selector(".lx-stage--peix-pedreta-descoberta", timeout=5000)
            arts.append(
                page.locator(".lx-stage--peix-pedreta-descoberta .lx-stage-bg").get_attribute(
                    "src"
                )
                or ""
            )
            page.screenshot(
                path=str(MEDIA / "v3-peix-pedreta-descoberta-1280.webp"), type="webp"
            )
            page.wait_for_selector(".lx-stage--peix-pedreta-aqui", timeout=8000)
            arts.append(
                page.locator(".lx-stage--peix-pedreta-aqui .lx-stage-bg").get_attribute("src")
                or ""
            )
            page.screenshot(
                path=str(MEDIA / "v3-peix-aqui-esta-1280.webp"), type="webp"
            )
            timings = page.evaluate(
                """() => ({
                  descobertaMs: typeof LX_PEIX_DESCOBERTA_MS !== 'undefined' ? LX_PEIX_DESCOBERTA_MS : null,
                  swapMs: typeof LX_PEIX_SWAP_MS !== 'undefined' ? LX_PEIX_SWAP_MS : null,
                })"""
            )
            out = {
                "ok": len(arts) == 3
                and all(
                    n in a
                    for n, a in zip(
                        ["amagada", "descoberta", "retrobada"],
                        arts,
                    )
                ),
                "arts_order": arts,
                "timings": timings,
                "hotspot_const": [1598, 923, 1804, 1031],
            }
            print(json.dumps(out, indent=2, ensure_ascii=False))
            return 0 if out["ok"] else 1
    finally:
        server.shutdown()


if __name__ == "__main__":
    raise SystemExit(main())