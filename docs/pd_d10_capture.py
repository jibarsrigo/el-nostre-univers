#!/usr/bin/env python3
"""Capture D10 case screens (1366×768 and 1180×820) for ENTREGA."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import threading
import time

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "docs/colaboracio/captures/casos"
OUT.mkdir(parents=True, exist_ok=True)
VIEWS = [(1366, 768, "1366x768"), (1180, 820, "1180x820")]


def main():
    server = ThreadingHTTPServer(
        ("127.0.0.1", 0), partial(SimpleHTTPRequestHandler, directory=str(ROOT))
    )
    threading.Thread(target=server.serve_forever, daemon=True).start()
    base = f"http://127.0.0.1:{server.server_port}/index.html"
    with sync_playwright() as p:
        browser = p.chromium.launch(
            headless=True, args=["--no-sandbox", "--disable-dev-shm-usage"]
        )
        for w, h, tag in VIEWS:
            page = browser.new_page(viewport={"width": w, "height": h})
            page.goto(base, wait_until="networkidle")
            page.locator('[data-action="start"]').click()
            page.locator('[data-hotspot="tower"]').click(force=True)
            page.locator('[data-hotspot="lupa"]').click(force=True)
            page.locator('[data-action="jocs-lupa-detectiu"]').click(force=True)
            page.wait_for_selector('[data-action="pd-comencar"]', timeout=15000)
            page.locator('[data-action="pd-comencar"]').click()
            page.wait_for_selector('[data-action="pd-pick-aventura-1"]', timeout=15000)
            page.locator('[data-action="pd-pick-aventura-1"]').click()
            page.wait_for_selector("[data-pd-root]", timeout=15000)
            for _ in range(9):
                page.evaluate(
                    """() => {
                  if (typeof pdSeguentCas !== 'function') return;
                  jocs.detectiu.caseIndex = Math.min(9, (jocs.detectiu.caseIndex || 0) + 1);
                  jocs.detectiu.showWin = false;
                  jocs.detectiu.feedback = null;
                  jocs.detectiu.feedbackLock = false;
                  jocs.detectiu.revealed = new Set();
                  jocs.detectiu.solved = new Set(Array.from({length: jocs.detectiu.caseIndex}, (_, i) => 'D0' + (i + 1)));
                  render();
                }"""
                )
                time.sleep(0.15)
            page.evaluate(
                """() => {
              const caso = (jocs.detectiu.data?.casos || []).find(c => c.id === 'D10');
              if (!caso) return;
              (caso.evidencies || []).forEach(ev => jocs.detectiu.revealed.add('D10:' + ev.id));
              render();
            }"""
            )
            page.wait_for_timeout(400)
            stage = page.locator("[data-pd-root]")
            stage.wait_for(timeout=10000)
            path = OUT / f"D10-tot-revelat-{tag}.png"
            stage.screenshot(path=str(path))
            print("wrote", path)
        browser.close()
    server.shutdown()


if __name__ == "__main__":
    main()