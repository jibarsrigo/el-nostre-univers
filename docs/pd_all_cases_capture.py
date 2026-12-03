#!/usr/bin/env python3
"""Capture all D01–D15 cases (1366×768 and 1180×820) with all clues revealed."""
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
CASE_IDS = [f"D{i:02d}" for i in range(1, 16)]


def nav_to_detectiu(page):
    page.goto(
        f"http://127.0.0.1:{nav_to_detectiu.port}/index.html",
        wait_until="networkidle",
    )
    page.locator('[data-action="start"]').click()
    page.locator('[data-hotspot="tower"]').click(force=True)
    page.locator('[data-hotspot="lupa"]').click(force=True)
    page.locator('[data-action="jocs-lupa-detectiu"]').click(force=True)
    page.wait_for_selector('[data-action="pd-comencar"]', timeout=15000)
    page.locator('[data-action="pd-comencar"]').click()
    page.wait_for_selector('[data-action="pd-pick-aventura-1"]', timeout=15000)
    page.locator('[data-action="pd-pick-aventura-1"]').click()
    page.wait_for_selector("[data-pd-root]", timeout=15000)


def set_case_index(page, idx):
    page.evaluate(
        """(idx) => {
      if (typeof render !== 'function') return;
      jocs.detectiu.caseIndex = idx;
      jocs.detectiu.showWin = false;
      jocs.detectiu.feedback = null;
      jocs.detectiu.feedbackLock = false;
      jocs.detectiu.revealed = new Set();
      jocs.detectiu.solved = new Set(Array.from({length: idx}, (_, i) => 'D' + String(i + 1).padStart(2, '0')));
      render();
    }""",
        idx,
    )
    time.sleep(0.2)


def reveal_all_clues(page, case_id):
    page.evaluate(
        """(caseId) => {
      const caso = (jocs.detectiu.data?.casos || []).find(c => c.id === caseId);
      if (!caso) return;
      (caso.evidencies || []).forEach(ev => jocs.detectiu.revealed.add(caseId + ':' + ev.id));
      render();
    }""",
        case_id,
    )
    page.wait_for_timeout(450)


def main():
    server = ThreadingHTTPServer(
        ("127.0.0.1", 0), partial(SimpleHTTPRequestHandler, directory=str(ROOT))
    )
    nav_to_detectiu.port = server.server_port
    threading.Thread(target=server.serve_forever, daemon=True).start()
    with sync_playwright() as p:
        browser = p.chromium.launch(
            headless=True, args=["--no-sandbox", "--disable-dev-shm-usage"]
        )
        for w, h, tag in VIEWS:
            page = browser.new_page(viewport={"width": w, "height": h})
            nav_to_detectiu(page)
            for ci, case_id in enumerate(CASE_IDS):
                set_case_index(page, ci)
                reveal_all_clues(page, case_id)
                stage = page.locator("[data-pd-root]")
                stage.wait_for(timeout=10000)
                path = OUT / f"{case_id}-tot-revelat-{tag}.png"
                stage.screenshot(path=str(path))
                print("wrote", path)
        browser.close()
    server.shutdown()


if __name__ == "__main__":
    main()