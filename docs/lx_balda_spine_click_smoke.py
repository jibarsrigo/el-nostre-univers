#!/usr/bin/env python3
"""Balda: audit DOM (3 polygons) + clic centre de cada lom → llibre correcte."""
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
    page.goto(f"{base}/index.html?v=llibres9", wait_until="networkidle")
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
    page.wait_for_timeout(400)


def dom_audit(page) -> dict:
    return page.evaluate(
        """() => {
      const shelf = document.querySelector('.lx-stage--shelf');
      if (!shelf) return { ok: false, reason: 'no shelf' };
      const svgs = shelf.querySelectorAll('svg.lx-hit-layer');
      const polys = shelf.querySelectorAll('polygon[data-lx-spine]');
      const rects = shelf.querySelectorAll('rect[data-lx-spine]');
      const titles = shelf.querySelectorAll('title');
      const img = shelf.querySelector('.lx-stage-bg');
      const svg = shelf.querySelector('svg.lx-hit-layer');
      const ir = img.getBoundingClientRect();
      const sr = svg.getBoundingClientRect();
      const diff = Math.max(
        Math.abs(ir.left - sr.left),
        Math.abs(ir.top - sr.top),
        Math.abs(ir.width - sr.width),
        Math.abs(ir.height - sr.height)
      );
      const bySpine = {};
      for (const id of ['blau', 'verd', 'vermell']) {
        bySpine[id] = polysFor(shelf, id).length;
      }
      function polysFor(root, id) {
        return root.querySelectorAll('polygon[data-lx-spine="' + id + '"]');
      }
      return {
        svgs: svgs.length,
        polys: polys.length,
        rects: rects.length,
        titles: titles.length,
        bySpine,
        diffPx: diff,
        svgMaxHeight: getComputedStyle(svg).maxHeight,
      };
    }"""
    )


def poly_center_click(page, spine: str) -> str | None:
    return page.evaluate(
        """(spine) => {
      const el = document.querySelector('polygon[data-lx-spine="' + spine + '"]');
      if (!el) return null;
      const r = el.getBoundingClientRect();
      const x = r.left + r.width / 2;
      const y = r.top + r.height / 2;
      const top = document.elementFromPoint(x, y);
      const tag = top && (top.getAttribute('data-lx-spine') || top.closest('[data-lx-spine]')?.getAttribute('data-lx-spine'));
      return tag || (top ? top.tagName + ':' + (top.className || '') : 'none');
    }""",
        spine,
    )


def click_spine_center(page, spine: str) -> None:
    box = page.locator(f'polygon[data-lx-spine="{spine}"]').bounding_box()
    if not box:
        raise RuntimeError(f"missing polygon {spine}")
    page.mouse.click(box["x"] + box["width"] / 2, box["y"] + box["height"] / 2)


def main() -> int:
    server, base = serve()
    try:
        with sync_playwright() as p:
            page = p.chromium.launch().new_context(
                viewport={"width": 1280, "height": 800}
            ).new_page()
            enter_shelf(page, base)
            audit = dom_audit(page)

            hits = {}
            for spine, expect in (
                ("blau", "peix"),
                ("verd", "verd"),
                ("vermell", "drac-abans"),
            ):
                under = poly_center_click(page, spine)
                click_spine_center(page, spine)
                page.wait_for_timeout(500)
                view = page.evaluate(
                    "() => document.querySelector('.lx-stage')?.dataset.lxView || ''"
                )
                hits[spine] = {"underCursor": under, "view": view, "expect": expect}
                page.locator('[data-action="lx-shelf"]').click()
                page.wait_for_selector(".lx-stage--shelf", timeout=5000)
                page.wait_for_timeout(300)

        dom_ok = (
            audit["svgs"] == 1
            and audit["polys"] == 3
            and audit["rects"] == 0
            and audit["titles"] == 0
            and audit["bySpine"] == {"blau": 1, "verd": 1, "vermell": 1}
            and audit["diffPx"] < 2.5
            and "36dvh" not in str(audit.get("svgMaxHeight", ""))
        )
        click_ok = all(
            h["underCursor"] == spine and h["view"] == expect
            for spine, h in hits.items()
            for expect in [h["expect"]]
        )
        out = {"ok": dom_ok and click_ok, "dom": audit, "clicks": hits}
        print(json.dumps(out, indent=2, ensure_ascii=False))
        return 0 if out["ok"] else 1
    finally:
        server.shutdown()


if __name__ == "__main__":
    raise SystemExit(main())