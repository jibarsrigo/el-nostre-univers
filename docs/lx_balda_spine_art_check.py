#!/usr/bin/env python3
"""Valida que el centre de cada polígon coincideix amb el color del lom (art 2400×1350)."""
from __future__ import annotations

import json
import threading
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]


def serve():
    server = ThreadingHTTPServer(
        ("127.0.0.1", 0), partial(SimpleHTTPRequestHandler, directory=str(ROOT))
    )
    port = server.server_port
    threading.Thread(target=server.serve_forever, daemon=True).start()
    return server, f"http://127.0.0.1:{port}"


def enter_shelf(page, base: str) -> None:
    page.goto(f"{base}/index.html?v=llibres9&lxDebug=1", wait_until="networkidle")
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


def art_samples(page) -> dict:
    return page.evaluate(
        """() => {
      const img = document.querySelector('.lx-stage-bg');
      const c = document.createElement('canvas');
      c.width = img.naturalWidth;
      c.height = img.naturalHeight;
      const ctx = c.getContext('2d');
      ctx.drawImage(img, 0, 0);
      function cls([r, g, b]) {
        if (b > r + 12 && b > g + 4 && b > 70) return 'blau';
        if (g > r + 8 && g > b + 4 && g > 50) return 'verd';
        if (r > g + 12 && r > b + 5 && r > 55 && g < 165) return 'vermell';
        return 'other';
      }
      function sample(x, y) {
        const d = ctx.getImageData(Math.round(x), Math.round(y), 1, 1).data;
        return cls([d[0], d[1], d[2]]);
      }
      const spines = ['blau', 'verd', 'vermell'];
      const out = {};
      for (const id of spines) {
        const pts = document
          .querySelector(`polygon[data-lx-spine="${id}"]`)
          .getAttribute('points')
          .trim()
          .split(/\\s+/)
          .map((p) => p.split(',').map(Number));
        const cx = pts.reduce((s, p) => s + p[0], 0) / 4;
        const cy = pts.reduce((s, p) => s + p[1], 0) / 4;
        out[id] = { center: sample(cx, cy), cx, cy };
      }
      return out;
    }"""
    )


def main() -> int:
    server, base = serve()
    try:
        with sync_playwright() as p:
            page = p.chromium.launch().new_context(
                viewport={"width": 1280, "height": 800}
            ).new_page()
            enter_shelf(page, base)
            samples = art_samples(page)
        ok = all(samples[k]["center"] == k for k in ("blau", "verd", "vermell"))
        print(json.dumps({"ok": ok, "samples": samples}, indent=2))
        return 0 if ok else 1
    finally:
        server.shutdown()


if __name__ == "__main__":
    raise SystemExit(main())