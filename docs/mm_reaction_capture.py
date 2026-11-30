#!/usr/bin/env python3
"""Captures REACTION phase for priority words (1280x720)."""
import os
import threading
import time
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
OUT = Path(os.environ.get("MM_REACTION_OUT", "/cursor/stores/self/media/monstret-reaccions-fix"))
OUT.mkdir(parents=True, exist_ok=True)
VIEW = {"width": 1280, "height": 720}
FLY, CHEW, REACTION = 300, 350, 650

SHOTS = [
    ("gat", True, "gat-encert"),
    ("gat", False, "gat-error"),
    ("drac", True, "drac-encert"),
    ("drac", False, "drac-error"),
    ("llac", True, "llac-encert"),
    ("llac", False, "llac-error"),
    ("tassa", True, "tassa-encert"),
    ("tassa", False, "tassa-error"),
    ("fulla", True, "fulla-encert"),
    ("fulla", False, "fulla-error"),
    ("conill", True, "conill-encert"),
    ("conill", False, "conill-error"),
    ("mapa", True, "mapa-encert"),
    ("mapa", False, "mapa-error"),
    ("estrella", True, "estrella-encert"),
    ("estrella", False, "estrella-error"),
]


def snap_reaction(page, word_id, ok):
    page.evaluate(
        """async ([wordId, isOk]) => {
      await new Promise((resolve) => {
        if (typeof mmLmEnsureData !== 'function') throw new Error('no mmLmEnsureData');
        mmLmEnsureData(resolve);
      });
      jocs.monstreMenja.phase = 'playing';
      go('jocsMonstreMenja');
      mmLmStartLevel(0);
      mmLmState.demanda = {
        text: 'CAPTURA REACCIÓ',
        correcte: isOk ? wordId : 'zz-wrong',
        opcions: [wordId, 'gat', 'drac', 'mapa'],
      };
      mmLmState.slotIds = mmLmState.demanda.opcions.slice();
      mmLmState.screen = 'play';
      const react = reactionFor(wordId, isOk);
      applyReactionVisual(react);
      mmLmState.reactionVerdictOk = isOk;
      mmLmState.reactionPhase = true;
      mmLmState.chewPhase = false;
      mmLmState.blockInput = true;
      mmLmState.errorBanner = false;
      mmLmState.overlay = null;
      mmLmRequestRender();
      if (typeof render === 'function') render();
    }""",
        [word_id, ok],
    )
    page.wait_for_selector(".mmpt-stage--reaction", timeout=15000)
    time.sleep(0.35)


def main():
    server = ThreadingHTTPServer(
        ("127.0.0.1", 0), partial(SimpleHTTPRequestHandler, directory=str(ROOT))
    )
    threading.Thread(target=server.serve_forever, daemon=True).start()
    port = server.server_address[1]
    url = f"http://127.0.0.1:{port}/index.html"
    with sync_playwright() as p:
        browser = p.chromium.launch(
            headless=True, args=["--no-sandbox", "--disable-dev-shm-usage"]
        )
        page = browser.new_page(viewport=VIEW)
        page.goto(url, wait_until="networkidle", timeout=60000)
        page.locator('[data-action="start"]').click()
        for word_id, ok, name in SHOTS:
            snap_reaction(page, word_id, ok)
            page.screenshot(path=str(OUT / f"{name}.png"), full_page=False)
            print("saved", name)
        browser.close()
    server.shutdown()


if __name__ == "__main__":
    main()