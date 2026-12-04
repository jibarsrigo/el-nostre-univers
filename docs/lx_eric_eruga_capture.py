#!/usr/bin/env python3
"""Captures aventura eruga: foradada + descoberta."""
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
    try:
        with sync_playwright() as p:
            page = p.chromium.launch().new_context(
                viewport={"width": 1280, "height": 800}
            ).new_page()
            page.emulate_media(reduced_motion="no-preference")
            page.goto(f"{base}/index.html?v=llibres22", wait_until="networkidle")
            page.evaluate(
                f"""() => localStorage.setItem({json.dumps(STORE_KEY)}, JSON.stringify({{
                  ericMantaComplete: true,
                  ericComplete: true,
                  ericGreenNext: 'eruga'
                }}))"""
            )
            page.goto(f"{base}/index.html?v=llibres22", wait_until="networkidle")
            page.locator('[data-action="start"]').click()
            page.locator('[data-hotspot="library"]').click(force=True)
            page.locator('[data-hotspot="ladder"]').click(force=True)
            page.wait_for_selector(".lx-stage--shelf", timeout=10000)
            page.evaluate(
                "() => { if (f2.lx) { f2.lx.introDone=true; f2.lx.introPending=false; } }"
            )
            page.locator('[data-lx-spine="verd"]').click(force=True)
            page.wait_for_selector(".lx-stage--verd-foradada", timeout=8000)
            hit = page.evaluate(
                """() => {
                  const r = document.querySelector('[data-lx-eric-eruga]');
                  if (!r) return null;
                  return {
                    x: r.getAttribute('x'),
                    y: r.getAttribute('y'),
                    w: r.getAttribute('width'),
                    h: r.getAttribute('height'),
                  };
                }"""
            )
            page.screenshot(
                path=str(MEDIA / "v3-eric-fulla-foradada-1280.webp"), type="webp"
            )
            page.locator('[data-lx-eric-eruga]').click(force=True)
            page.wait_for_selector(".lx-stage--verd-eruga", timeout=8000)
            page.screenshot(path=str(MEDIA / "v3-eric-eruga-1280.webp"), type="webp")
            page.wait_for_selector(".lx-stage--verd-eruga-amics", timeout=8000)
            page.screenshot(
                path=str(MEDIA / "v3-eric-eruga-amics-1280.webp"), type="webp"
            )
            out = {
                "ok": hit is not None,
                "hotspot_viewbox": hit,
                "hotspot_const": [1340, 250, 1735, 580],
            }
            print(json.dumps(out, indent=2, ensure_ascii=False))
            return 0 if out["ok"] else 1
    finally:
        server.shutdown()


if __name__ == "__main__":
    raise SystemExit(main())