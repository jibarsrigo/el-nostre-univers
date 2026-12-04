#!/usr/bin/env python3
"""Mesura mides cartes QUCF vs tapet a 1024×768 (especificació Jose)."""
from __future__ import annotations

import json
import shutil
import sys
import threading
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
MEDIA = Path("/cursor/stores/self/media/cartes-entremaliades-partida-post-comencar-1024.webp")
REPO = ROOT / "imagenes/jocs-cartes/cartes-entremaliades-partida-post-comencar-1024.webp"
W, H = 1024, 768
CARD_SCALE = 0.8075
CARD_W_BASE = 133
CARD_AR_W, CARD_AR_H = 4, 5
CARD_W_REF = CARD_W_BASE * CARD_SCALE
CARD_H_REF = CARD_W_REF * CARD_AR_H / CARD_AR_W
CARD_TOL_W = 2
CARD_TOL_H = 3
GAP_REF = 14
GAP_TOL = 2
ROW_SPAN_REF_4 = 4 * CARD_W_REF + 3 * GAP_REF
ROW_SPAN_REF_5 = 5 * CARD_W_REF + 4 * GAP_REF
MAT_REF = 956.67
ROW_RATIO_MAX = 0.66
ASPECT_REF = CARD_AR_W / CARD_AR_H


def start_server():
    server = ThreadingHTTPServer(
        ("127.0.0.1", 0), partial(SimpleHTTPRequestHandler, directory=str(ROOT))
    )
    port = server.server_port
    threading.Thread(target=server.serve_forever, daemon=True).start()
    return server, port


def nav_observe(page, base: str):
    page.goto(f"{base}/index.html", wait_until="networkidle")
    page.locator('[data-action="start"]').click()
    page.locator('[data-hotspot="library"]').click(force=True)
    page.locator('[data-hotspot="cards"]').click(force=True)
    page.locator('[data-action="qcf-open"]').click()
    page.locator('[data-action="qcf-prep-begin"]').click()
    page.wait_for_selector(".qcf-mesa-stage", timeout=15000)
    page.wait_for_timeout(400)


def measure(page):
    return page.evaluate(
        """() => {
        const mat = document.querySelector('.qcf-mat');
        const row = document.querySelector('.qcf-cards--row');
        const cards = [...document.querySelectorAll('.qcf-card')];
        if (!mat || !row || cards.length < 4) return null;
        const m = mat.getBoundingClientRect();
        const r = row.getBoundingClientRect();
        const first = cards[0].getBoundingClientRect();
        const last = cards[cards.length - 1].getBoundingClientRect();
        const spans = [];
        for (let i = 0; i < cards.length - 1; i++) {
          const a = cards[i].getBoundingClientRect();
          const b = cards[i + 1].getBoundingClientRect();
          spans.push(b.left - a.right);
        }
        const rowSpan = last.right - first.left;
        const cardDims = cards.map((el, i) => {
          const c = el.getBoundingClientRect();
          return { index: i, width: c.width, height: c.height };
        });
        const cs = getComputedStyle(row);
        const gapPx = parseFloat(cs.columnGap || cs.gap || '0');
        return {
          stageWidth: document.querySelector('.qcf-mesa-stage')?.getBoundingClientRect().width,
          matWidth: m.width,
          matHeight: m.height,
          rowWidth: r.width,
          rowSpan,
          gapMean: spans.length ? spans.reduce((a,b)=>a+b,0)/spans.length : gapPx,
          gaps: spans,
          ratio: rowSpan / m.width,
          cards: cardDims
        };
    }"""
    )


def check(out: dict, *, row_span_ref: float, label: str) -> list[str]:
    errs: list[str] = []
    ratio = out.get("ratio", 0)
    if ratio > ROW_RATIO_MAX:
        errs.append(f"{label}: row/mat ratio {ratio:.4f} > {ROW_RATIO_MAX}")
    for c in out.get("cards", []):
        w, h = c["width"], c["height"]
        if w > h + 0.5:
            errs.append(f"{label}: card {c['index']} wider than tall ({w:.2f}×{h:.2f})")
        ar = w / h if h else 0
        if abs(ar - ASPECT_REF) > 0.03:
            errs.append(f"{label}: card {c['index']} aspect {ar:.3f} not ~{ASPECT_REF:.3f}")
        if abs(w - CARD_W_REF) > CARD_TOL_W or abs(h - CARD_H_REF) > CARD_TOL_H:
            errs.append(
                f"{label}: card {c['index']} size {w:.2f}×{h:.2f} not ~{CARD_W_REF:.1f}×{CARD_H_REF:.1f}"
            )
    gap = out.get("gapMean", 0)
    if abs(gap - GAP_REF) > GAP_TOL:
        errs.append(f"{label}: gap {gap:.2f}px not ~{GAP_REF}±{GAP_TOL}")
    row_span = out.get("rowSpan", 0)
    if abs(row_span - row_span_ref) > CARD_TOL_W * 2:
        errs.append(f"{label}: rowSpan {row_span:.2f} not ~{row_span_ref:.1f}")
    mat_w = out.get("matWidth", 0)
    if abs(mat_w - MAT_REF) > 8:
        errs.append(f"{label}: matWidth {mat_w:.2f} not ~{MAT_REF:.0f}px")
    return errs


def set_round(page, n: int):
    page.evaluate(
        """(n) => {
        if (typeof qcfStartRound === 'function') qcfStartRound(n);
        else { jocs.quinaCarta.roundNum = n; const c = QCF_ROUNDS[n-1];
          jocs.quinaCarta.ordreInicial = [...c.model];
          jocs.quinaCarta.ordreActual = [...c.model]; }
        if (typeof render === 'function') render();
    }""",
        n,
    )
    page.wait_for_timeout(300)


def main():
    server, port = start_server()
    base = f"http://127.0.0.1:{port}"
    results: dict = {}
    all_errs: list[str] = []
    try:
        with sync_playwright() as p:
            browser = p.chromium.launch()
            page = browser.new_context(viewport={"width": W, "height": H}).new_page()
            nav_observe(page, base)
            out_r1 = measure(page) or {}
            errs = check(out_r1, row_span_ref=ROW_SPAN_REF_4, label="r1")
            out_r1["label"] = "r1"
            out_r1["errors"] = errs
            all_errs.extend(errs)
            results["r1"] = out_r1
            page.screenshot(path=str(REPO), type="webp")
            shutil.copy(REPO, MEDIA)
            set_round(page, 4)
            out_r4 = measure(page) or {}
            errs4 = check(out_r4, row_span_ref=ROW_SPAN_REF_5, label="r4")
            out_r4["label"] = "r4"
            out_r4["errors"] = errs4
            all_errs.extend(errs4)
            results["r4"] = out_r4
            browser.close()
    finally:
        server.shutdown()

    report = {
        "viewport": f"{W}x{H}",
        "targets": {
            "card": [CARD_W_REF, CARD_H_REF],
            "rowSpanR1": ROW_SPAN_REF_4,
            "rowSpanR4": ROW_SPAN_REF_5,
        },
        "results": results,
        "ok": not all_errs,
        "errors": all_errs,
    }
    print(json.dumps(report, indent=2))
    if all_errs:
        raise SystemExit(1)


if __name__ == "__main__":
    main()