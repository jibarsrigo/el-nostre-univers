#!/usr/bin/env python3
"""≥2 min a balda: scheduler tres llibres, sense 404, regles bàsiques."""
from __future__ import annotations

import json
import threading
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
WAIT_MS = 125_000


def main() -> int:
    server = ThreadingHTTPServer(
        ("127.0.0.1", 0), partial(SimpleHTTPRequestHandler, directory=str(ROOT))
    )
    port = server.server_port
    threading.Thread(target=server.serve_forever, daemon=True).start()
    base = f"http://127.0.0.1:{port}"
    errs: list[str] = []
    try:
        with sync_playwright() as p:
            page = p.chromium.launch().new_context(
                viewport={"width": 1280, "height": 800}
            ).new_page()
            page.emulate_media(reduced_motion="no-preference")
            page.on(
                "console",
                lambda m: errs.append(m.text) if m.type == "error" else None,
            )
            page.goto(f"{base}/index.html?v=llibres16", wait_until="networkidle")
            page.locator('[data-action="start"]').click()
            page.locator('[data-hotspot="library"]').click(force=True)
            page.locator('[data-hotspot="ladder"]').click(force=True)
            page.wait_for_selector(".lx-stage--shelf", timeout=10000)
            page.evaluate(
                """() => {
                  window.__lxLifeEv = [];
                  window.__lxLifeMaxSim = 0;
                  if (typeof f2 !== 'undefined' && f2.lx) {
                    f2.lx.introDone = true;
                    f2.lx.introPending = false;
                  }
                  if (typeof render === 'function' && state.place === 'attic') render();
                  if (typeof lxShelfLifeSync === 'function') lxShelfLifeSync();
                  const logFx = () => {
                    const n = document.querySelectorAll('.lx-shelf-life-fx').length;
                    if (n > window.__lxLifeMaxSim) window.__lxLifeMaxSim = n;
                  };
                  const mark = (el) => {
                    const c = el.className;
                    let t = null;
                    if (c.includes('bubble--blau')) t = 'blau';
                    else if (c.includes('leaf--verd')) t = 'verd';
                    else if (c.includes('smoke--vermell')) t = 'vermell';
                    if (t && el.dataset.lxLogged !== '1') {
                      el.dataset.lxLogged = '1';
                      window.__lxLifeEv.push(t);
                    }
                  };
                  const root = document.querySelector('.lx-stage--shelf');
                  if (root) {
                    new MutationObserver(() => {
                      logFx();
                      root.querySelectorAll('.lx-shelf-life-fx').forEach(mark);
                    }).observe(root, { childList: true, subtree: true });
                  }
                  setInterval(logFx, 400);
                }"""
            )
            page.wait_for_timeout(WAIT_MS)
            report = page.evaluate(
                """() => ({
                  events: window.__lxLifeEv || [],
                  maxSim: window.__lxLifeMaxSim || 0,
                })"""
            )
            events = report["events"]
            repeats = [
                events[i]
                for i in range(1, len(events))
                if events[i] == events[i - 1]
            ]
            kinds = set(events)
            bad = [
                e
                for e in errs
                if "404" in e
                and any(
                    k in e
                    for k in (
                        "bombolla",
                        "fulla-voladora",
                        "fum-drac",
                    )
                )
            ]
            out = {
                "ok": len(events) >= 6
                and kinds >= {"blau", "verd", "vermell"}
                and report["maxSim"] <= 2
                and not repeats
                and not bad,
                "event_count": len(events),
                "kinds": sorted(kinds),
                "max_simultaneous": report["maxSim"],
                "consecutive_repeats": repeats[:5],
                "console_404": bad[:5],
                "wait_ms": WAIT_MS,
            }
            print(json.dumps(out, indent=2, ensure_ascii=False))
            return 0 if out["ok"] else 1
    finally:
        server.shutdown()


if __name__ == "__main__":
    raise SystemExit(main())