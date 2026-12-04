#!/usr/bin/env python3
"""Verifica que drac-abans i eric-bona-nit mostren il·lustració (mida + lluminositat)."""
from __future__ import annotations

import json
import threading
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
MEDIA = Path("/cursor/stores/self/media/llibres-xiuxiuegen")


def serve():
    server = ThreadingHTTPServer(
        ("127.0.0.1", 0), partial(SimpleHTTPRequestHandler, directory=str(ROOT))
    )
    port = server.server_port
    threading.Thread(target=server.serve_forever, daemon=True).start()
    return server, f"http://127.0.0.1:{port}"


def enter_attic(page, base: str) -> None:
    page.goto(f"{base}/index.html?v=llibres9", wait_until="networkidle")
    page.locator('[data-action="start"]').click()
    page.locator('[data-hotspot="library"]').click(force=True)
    page.locator('[data-hotspot="ladder"]').click(force=True)
    page.wait_for_selector(".lx-stage--shelf", timeout=10000)


def img_metrics(page) -> dict:
    return page.evaluate(
        """async () => {
      const img = document.querySelector('.lx-stage-bg');
      const stage = document.querySelector('.lx-stage');
      if (!img || !stage) return { ok: false, reason: 'no-nodes' };
      if (!img.complete || img.naturalWidth < 100) {
        await new Promise((res, rej) => {
          img.onload = res;
          img.onerror = () => rej(new Error('img-error'));
          setTimeout(res, 3000);
        });
      }
      const ir = img.getBoundingClientRect();
      const st = stage.getBoundingClientRect();
      const canvas = document.createElement('canvas');
      const w = Math.min(64, Math.max(1, Math.floor(ir.width)));
      const h = Math.min(64, Math.max(1, Math.floor(ir.height)));
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d');
      try {
        ctx.drawImage(img, 0, 0, w, h);
        const data = ctx.getImageData(0, 0, w, h).data;
        let sum = 0;
        for (let i = 0; i < data.length; i += 4) sum += data[i] + data[i + 1] + data[i + 2];
        const avg = sum / (data.length / 4) / 3;
        return {
          ok: ir.width > 200 && ir.height > 120 && st.height > 120 && img.naturalWidth > 0,
          avgRgb: Math.round(avg),
          imgRect: { w: ir.width, h: ir.height },
          stageRect: { w: st.width, h: st.height },
          src: (img.currentSrc || img.src).split('/').pop(),
          view: f2.lx?.view,
          stageOpacity: getComputedStyle(stage).opacity,
        };
      } catch (e) {
        return { ok: ir.width > 200 && ir.height > 120, avgRgb: null, cors: String(e), src: img.src };
      }
    }"""
    )


def main() -> int:
    MEDIA.mkdir(parents=True, exist_ok=True)
    server, base = serve()
    try:
        out = {"checks": []}
        with sync_playwright() as p:
            page = p.chromium.launch().new_context(
                viewport={"width": 1280, "height": 800}
            ).new_page()
            enter_attic(page, base)
            page.locator('[data-lx-spine="vermell"]').click(force=True)
            page.wait_for_selector(".lx-stage--drac-abans", timeout=8000)
            page.wait_for_timeout(550)
            drac = img_metrics(page)
            page.screenshot(
                path=str(MEDIA / "drac-abans-1280-fixed.webp"), type="webp"
            )
            out["checks"].append({"step": "drac-abans", **drac})

            page.locator('[data-action="lx-shelf"]').click()
            page.wait_for_selector(".lx-stage--shelf", timeout=5000)
            page.locator('[data-lx-spine="verd"]').click(force=True)
            page.wait_for_selector(".lx-stage--verd", timeout=5000)
            page.locator('[data-lx-leaf]').click(force=True)
            page.wait_for_selector(".lx-stage--verd-nit", timeout=5000)
            page.wait_for_timeout(350)
            eric = img_metrics(page)
            page.screenshot(
                path=str(MEDIA / "eric-bona-nit-1280-fixed.webp"), type="webp"
            )
            out["checks"].append({"step": "eric-bona-nit", **eric})

        out["ok"] = all(
            c.get("ok")
            and (c.get("avgRgb") is None or c["avgRgb"] > 18)
            for c in out["checks"]
        )
        print(json.dumps(out, indent=2, ensure_ascii=False))
        return 0 if out["ok"] else 1
    finally:
        server.shutdown()


if __name__ == "__main__":
    raise SystemExit(main())