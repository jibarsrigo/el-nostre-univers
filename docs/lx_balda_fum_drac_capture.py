#!/usr/bin/env python3
"""Captura balda amb fum drac (llibre vermell), sense lxDebug."""
from __future__ import annotations

import json
import threading
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
MEDIA = Path("/cursor/stores/bc-74a35695-b8d9-435d-bdac-5be89ddcd6ff/media/llibres-xiuxiuegen")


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
            page.emulate_media(reduced_motion="no-preference")
            page.on(
                "console",
                lambda m: errs.append(m.text) if m.type == "error" else None,
            )
            page.goto(f"{base}/index.html?v=llibres16", wait_until="networkidle")
            page.locator('[data-action="start"]').click()
            page.locator('[data-hotspot="library"]').click(force=True)
            page.locator('[data-hotspot="ladder"]').click(force=True)
            page.wait_for_selector(".lx-stage--shelf", timeout=10000)
            spawned = page.evaluate(
                """() => {
                  if (typeof f2 !== 'undefined' && f2.lx) {
                    f2.lx.introDone = true;
                    f2.lx.introPending = false;
                  }
                  if (typeof render === 'function' && state.place === 'attic') render();
                  if (typeof lxShelfLifeStop === 'function') lxShelfLifeStop();
                  return typeof lxShelfLifeSpawnVermell === 'function'
                    ? lxShelfLifeSpawnVermell()
                    : false;
                }"""
            )
            page.wait_for_timeout(400)
            style = page.evaluate(
                """() => {
                  const el = document.querySelector('.lx-shelf-life-smoke--vermell');
                  if (!el) return null;
                  return {
                    left: el.style.left,
                    top: el.style.top,
                    width: el.style.width,
                    dur: el.style.getPropertyValue('--lx-s-dur'),
                    dy: el.style.getPropertyValue('--lx-s-dy'),
                    dx: el.style.getPropertyValue('--lx-s-dx'),
                    grow: el.style.getPropertyValue('--lx-s-grow'),
                    peak: el.style.getPropertyValue('--lx-s-peak'),
                  };
                }"""
            )
            bad = [e for e in errs if "fum-drac" in e and "404" in e]
            page.screenshot(path=str(MEDIA / "v3-balda-fum-drac-1280.webp"), type="webp")
            out = {
                "ok": spawned and style is not None and not bad,
                "spawned": spawned,
                "sample_style": style,
                "console_404": bad,
            }
            print(json.dumps(out, indent=2, ensure_ascii=False))
            return 0 if out["ok"] else 1
    finally:
        server.shutdown()


if __name__ == "__main__":
    raise SystemExit(main())