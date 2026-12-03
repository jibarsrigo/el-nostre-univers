#!/usr/bin/env python3
"""Capture D16–D24 and prep adventure picker (1366×768 and 1180×820)."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import threading
import time

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "docs/colaboracio/captures/casos"
INTRO = ROOT / "docs/colaboracio/captures/intro"
FLUX = ROOT / "docs/colaboracio/captures/flux"
OUT.mkdir(parents=True, exist_ok=True)
INTRO.mkdir(parents=True, exist_ok=True)
VIEWS = [(1366, 768, "1366x768"), (1180, 820, "1180x820")]
CASE_IDS = [f"D{i:02d}" for i in range(16, 24)]
FINAL_SHOTS = [("1", 15, "final-15-casos"), ("2", 9, "final-9-casos")]


def nav_to_detectiu_prep(page):
    page.goto(
        f"http://127.0.0.1:{nav_to_detectiu_prep.port}/index.html",
        wait_until="networkidle",
    )
    page.locator('[data-action="start"]').click()
    page.locator('[data-hotspot="tower"]').click(force=True)
    page.locator('[data-hotspot="lupa"]').click(force=True)
    page.locator('[data-action="jocs-lupa-detectiu"]').click(force=True)
    page.wait_for_selector('[data-action="pd-comencar"]', timeout=15000)


def nav_to_detectiu_pick(page):
    nav_to_detectiu_prep(page)
    page.locator('[data-action="pd-comencar"]').click()
    page.wait_for_selector('[data-action="pd-pick-aventura-1"]', timeout=15000)


def start_aventura2(page):
    if page.locator('[data-action="pd-comencar"]').count():
        nav_to_detectiu_pick(page)
    elif not page.locator('[data-action="pd-pick-aventura-2"]').count():
        nav_to_detectiu_pick(page)
    page.locator('[data-action="pd-pick-aventura-2"]').click()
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
      jocs.detectiu.solved = new Set(
        Array.from({length: idx}, (_, i) => 'D' + String(i + 16).padStart(2, '0'))
      );
      render();
    }""",
        idx,
    )
    time.sleep(0.2)


def nav_back_to_detectiu_prep(page):
    page.locator('[data-action="pd-back-lupa"]').click()
    page.wait_for_selector('[data-action="jocs-lupa-detectiu"]', timeout=8000)
    page.locator('[data-action="jocs-lupa-detectiu"]').click()
    page.wait_for_selector('[data-action="pd-comencar"]', timeout=15000)


def capture_final_screen(page, adv, case_count):
    FLUX.mkdir(parents=True, exist_ok=True)
    if page.locator('[data-action="pd-comencar"]').count():
        nav_to_detectiu_pick(page)
    page.locator(f'[data-action="pd-pick-aventura-{adv}"]').click()
    page.wait_for_selector("[data-pd-root]", timeout=15000)
    page.evaluate(
        """(n) => {
      jocs.detectiu.caseIndex = n;
      jocs.detectiu.showWin = false;
      render();
    }""",
        case_count,
    )
    page.wait_for_selector(".pd-final-title", timeout=10000)
    page.wait_for_timeout(300)
    return page.locator("[data-pd-root]")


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
    nav_to_detectiu_prep.port = server.server_port
    threading.Thread(target=server.serve_forever, daemon=True).start()
    with sync_playwright() as p:
        browser = p.chromium.launch(
            headless=True, args=["--no-sandbox", "--disable-dev-shm-usage"]
        )
        for w, h, tag in VIEWS:
            page = browser.new_page(viewport={"width": w, "height": h})
            nav_to_detectiu_prep(page)
            prep_card = page.locator(".dif-ready--detectiu-entry:not(.dif-ready--detectiu-pick)")
            prep_card.wait_for(timeout=10000)
            prep_card.screenshot(path=str(INTRO / f"00-intro-prep-detectiu-{tag}.png"))
            nav_to_detectiu_pick(page)
            pick_card = page.locator(".dif-ready--detectiu-pick")
            pick_card.wait_for(timeout=10000)
            pick_card.screenshot(path=str(INTRO / f"00-intro-pick-aventura-{tag}.png"))
            start_aventura2(page)
            for ci, case_id in enumerate(CASE_IDS):
                set_case_index(page, ci)
                reveal_all_clues(page, case_id)
                stage = page.locator("[data-pd-root]")
                stage.wait_for(timeout=10000)
                path = OUT / f"{case_id}-tot-revelat-{tag}.png"
                stage.screenshot(path=str(path))
            nav_back_to_detectiu_prep(page)
            for adv, count, stem in FINAL_SHOTS:
                capture_final_screen(page, adv, count)
                shot = (
                    page.locator(".f2-window--detectiu")
                    if adv == "1"
                    else page.locator("[data-pd-root]")
                )
                shot.screenshot(path=str(FLUX / f"{stem}-{tag}.png"))
                if adv != FINAL_SHOTS[-1][0]:
                    nav_back_to_detectiu_prep(page)
            page.close()
        browser.close()


if __name__ == "__main__":
    main()