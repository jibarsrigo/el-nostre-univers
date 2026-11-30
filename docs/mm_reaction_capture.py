#!/usr/bin/env python3
"""Real-play Playwright captures at REACTION phase (1280×720)."""
import json
import os
import threading
import time
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
DEMANDES = json.loads((ROOT / "data/demandes-llegir-magia-v1.json").read_text())[
    "demandes"
]
OUT = Path(
    os.environ.get(
        "MM_REACTION_OUT", "/cursor/stores/self/media/monstret-reaccions-fix-v2"
    )
)
OUT.mkdir(parents=True, exist_ok=True)
VIEW = {"width": 1280, "height": 720}
# FLY 300 + CHEW 350 = 650 ms until REACTION begins; capture ~250 ms into REACTION
SHOT_SLEEP_S = 0.9

SCENARIOS = [
    {
        "name": "gat-encert",
        "demand_id": "menja-01",
        "card": "gat",
        "ok": True,
        "override_correcte": None,
    },
    {
        "name": "gat-error",
        "demand_id": "menja-03",
        "card": "gat",
        "ok": False,
        "override_correcte": None,
    },
    {
        "name": "llac-encert",
        "demand_id": "menja-03",
        "card": "llac",
        "ok": True,
        "override_correcte": "llac",
        "note": "override_correcte (no demanda correcta llac al pool GA)",
    },
    {
        "name": "llac-error",
        "demand_id": "menja-03",
        "card": "llac",
        "ok": False,
        "override_correcte": None,
    },
    {
        "name": "mapa-encert",
        "demand_id": "menja-03",
        "card": "mapa",
        "ok": True,
        "override_correcte": None,
    },
    {
        "name": "mapa-error",
        "demand_id": "menja-01",
        "card": "mapa",
        "ok": False,
        "override_correcte": None,
    },
    {
        "name": "tassa-encert",
        "demand_id": "D-013",
        "card": "tassa",
        "ok": True,
        "override_correcte": None,
    },
    {
        "name": "tassa-error",
        "demand_id": "menja-02",
        "card": "tassa",
        "ok": False,
        "override_correcte": None,
    },
    {
        "name": "fulla-encert",
        "demand_id": "D-012",
        "card": "fulla",
        "ok": True,
        "override_correcte": None,
    },
    {
        "name": "fulla-error",
        "demand_id": "menja-02",
        "card": "fulla",
        "ok": False,
        "override_correcte": None,
    },
    {"name": "conill-encert", "demand_id": "D-018", "card": "conill", "ok": True, "override_correcte": None},
    {"name": "conill-error", "demand_id": "D-025", "card": "conill", "ok": False, "override_correcte": None},
    {"name": "llimona-encert", "demand_id": "menja-08", "card": "llimona", "ok": True, "override_correcte": None},
    {"name": "pilota-encert", "demand_id": "menja-04", "card": "pilota", "ok": True, "override_correcte": None},
    {"name": "bolet-encert", "demand_id": "D-015", "card": "bolet", "ok": True, "override_correcte": None},
    {"name": "cullera-error", "demand_id": "menja-07", "card": "cullera", "ok": False, "override_correcte": None},
]


def demand_by_id(did):
    d = next((x for x in DEMANDES if x["id"] == did), None)
    if not d:
        raise KeyError(did)
    return d


def run_scenario(page, base_url, sc):
    note = sc.get("note", "") or ""
    did = sc["demand_id"]
    page.goto(f"{base_url}?qaDemanda={did}", wait_until="networkidle", timeout=60000)
    page.locator('[data-action="start"]').click()
    page.evaluate(
        """() => {
      state.unlocked = state.unlocked || {};
      state.unlocked.monster = true;
      try { sessionStorage.setItem('nostre-monster-hub-v1', '1'); } catch (e) {}
      go('library');
      if (typeof hotspot === 'function') hotspot('monster');
    }"""
    )
    page.wait_for_selector('[data-action="mm-open-joc"]', timeout=15000)
    page.locator('[data-action="mm-open-joc"]').click()
    demand = demand_by_id(did)
    lvl_idx = max(0, min(3, int(demand["nivell"]) - 1))
    page.evaluate(
        """() => {
      f2.monstreSession = { levelUnlocked: 3, levelsCompleted: [0, 1, 2, 3] };
      if (typeof mmSaveSession === 'function') mmSaveSession();
    }"""
    )
    page.locator(f'[data-action="mm-play-level-{lvl_idx}"]').click()
    page.wait_for_function(
        "typeof mmLmHasData === 'function' && mmLmHasData()",
        timeout=20000,
    )
    page.wait_for_selector("[data-card]", timeout=20000)
    override = sc.get("override_correcte")
    if override:
        page.evaluate(
            """(correcte) => {
          if (mmLmState.demanda) mmLmState.demanda.correcte = correcte;
        }""",
            override,
        )
    card = page.locator(f'[data-card="{sc["card"]}"]').first
    try:
        card.click(force=True, timeout=4000)
    except Exception:
        page.evaluate(
            """([cardId]) => {
          const btn = document.querySelector(`[data-card="${cardId}"]`);
          if (btn && typeof confirmChoice === 'function') confirmChoice(cardId, btn);
        }""",
            sc["card"],
        )
    path = OUT / f"{sc['name']}.png"
    state = None
    for _ in range(80):
        state = page.evaluate(
            """() => ({
          reaction: !!mmLmState?.reactionPhase,
          overlay: !!mmLmState?.overlay,
          verdict: mmLmState?.reactionVerdictOk,
          banner: !!mmLmState?.errorBanner,
        })"""
        )
        if state["reaction"]:
            page.locator("[data-stage]").screenshot(path=str(path))
            break
        time.sleep(0.02)
    else:
        page.locator("[data-stage]").screenshot(path=str(path))
    ok_visual = state["reaction"] and not state["overlay"]
    expected_verdict = not sc["ok"]
    has_verdict = state["verdict"] is False if expected_verdict else state["verdict"] is True
    status = "pass" if (ok_visual and has_verdict) else "fail"
    if not ok_visual or not has_verdict:
        note = (note + " " if note else "") + f"state={state}"
    return {"name": sc["name"], "status": status, "path": str(path), "note": note}


def main():
    results = []
    server = ThreadingHTTPServer(
        ("127.0.0.1", 0), partial(SimpleHTTPRequestHandler, directory=str(ROOT))
    )
    threading.Thread(target=server.serve_forever, daemon=True).start()
    base_url = f"http://127.0.0.1:{server.server_address[1]}/index.html"
    with sync_playwright() as p:
        browser = p.chromium.launch(
            headless=True, args=["--no-sandbox", "--disable-dev-shm-usage"]
        )
        page = browser.new_page(viewport=VIEW)
        for sc in SCENARIOS:
            try:
                r = run_scenario(page, base_url, sc)
                results.append(r)
                print(r["status"], r["name"], r.get("note", ""))
            except Exception as e:
                results.append(
                    {"name": sc["name"], "status": "fail", "path": "", "note": str(e)}
                )
                print("fail", sc["name"], e)
        browser.close()
    server.shutdown()
    summary_path = OUT / "validation-summary.json"
    summary_path.write_text(json.dumps(results, indent=2), encoding="utf-8")
    print("summary", summary_path)


if __name__ == "__main__":
    main()