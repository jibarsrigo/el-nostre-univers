#!/usr/bin/env python3
"""Balda: img visible + SVG alineat + captures normal/debug."""
from __future__ import annotations

import json
import threading
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
MEDIA = Path("/cursor/stores/self/media/llibres-xiuxiuegen")


def enter_shelf(page, base: str, *, debug: bool = False) -> None:
    q = "&lxDebug=1" if debug else ""
    page.goto(f"{base}/index.html?v=llibres9{q}", wait_until="networkidle")
    page.locator('[data-action="start"]').click()
    page.locator('[data-hotspot="library"]').click(force=True)
    page.locator('[data-hotspot="ladder"]').click(force=True)
    page.wait_for_selector(".lx-stage--shelf", timeout=10000)
    page.wait_for_function(
        """() => {
      const img = document.querySelector('.lx-stage-bg');
      return img && img.complete && img.naturalWidth > 1000;
    }"""
    )
    page.wait_for_timeout(350)


def shelf_brightness(page) -> int:
    return page.evaluate(
        """() => {
      const img = document.querySelector('.lx-stage-bg');
      const r = img.getBoundingClientRect();
      const c = document.createElement('canvas');
      c.width = 32;
      c.height = 32;
      const ctx = c.getContext('2d');
      ctx.drawImage(img, r.width * 0.45, r.height * 0.42, r.width * 0.12, r.height * 0.16, 0, 0, 32, 32);
      const d = ctx.getImageData(0, 0, 32, 32).data;
      let s = 0;
      for (let i = 0; i < d.length; i += 4) s += d[i] + d[i + 1] + d[i + 2];
      return Math.round(s / (32 * 32) / 3);
    }"""
    )


def shelf_metrics(page) -> dict:
    return page.evaluate(
        """() => {
      const img = document.querySelector('.lx-stage-bg');
      const svg = document.querySelector('.lx-hit-layer');
      const ir = img.getBoundingClientRect();
      const sr = svg.getBoundingClientRect();
      const diff = Math.max(
        Math.abs(ir.left - sr.left),
        Math.abs(ir.top - sr.top),
        Math.abs(ir.width - sr.width),
        Math.abs(ir.height - sr.height)
      );
      return {
        diffPx: diff,
        polys: document.querySelectorAll('polygon[data-lx-spine]').length,
        blau: document.querySelectorAll('polygon[data-lx-spine=blau]').length,
        verd: document.querySelectorAll('polygon[data-lx-spine=verd]').length,
        rects: document.querySelectorAll('[data-lx-spine]').length,
        titles: document.querySelectorAll('.lx-stage--shelf title').length,
        blauPoints: document.querySelector('[data-lx-spine=blau]')?.getAttribute('points') || '',
        verdPoints: document.querySelector('[data-lx-spine=verd]')?.getAttribute('points') || '',
      };
    }"""
    )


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
            enter_shelf(page, base)
            bright = shelf_brightness(page)
            metrics = shelf_metrics(page)
            page.screenshot(path=str(MEDIA / "balda-normal-1280.webp"), type="webp")
            enter_shelf(page, base, debug=True)
            page.wait_for_selector(".lx-stage--debug")
            page.screenshot(path=str(MEDIA / "balda-debug-1280.webp"), type="webp")
        ok = (
            bright > 35
            and metrics["diffPx"] < 2.5
            and metrics["polys"] == 3
            and metrics["blau"] == 1
            and metrics["verd"] == 1
            and metrics["titles"] == 0
        )
        out = {"ok": ok, "brightness": bright, **metrics}
        print(json.dumps(out, indent=2))
        return 0 if ok else 1
    finally:
        server.shutdown()


if __name__ == "__main__":
    raise SystemExit(main())