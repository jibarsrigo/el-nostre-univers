#!/usr/bin/env python3
"""Captures flux eriçó (3 escenes) + verificació ericComplete / memòria fulla."""
from __future__ import annotations

import json
import threading
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
MEDIA = Path("/cursor/stores/bc-74a35695-b8d9-435d-bdac-5be89ddcd6ff/media/llibres-xiuxiuegen")
STORE_KEY = "nostre-llibres-xiuxiuegen-v2"


def main() -> int:
    MEDIA.mkdir(parents=True, exist_ok=True)
    server = ThreadingHTTPServer(
        ("127.0.0.1", 0), partial(SimpleHTTPRequestHandler, directory=str(ROOT))
    )
    port = server.server_port
    threading.Thread(target=server.serve_forever, daemon=True).start()
    base = f"http://127.0.0.1:{port}"
    errs: list[str] = []
    arts: list[str] = []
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
            page.goto(f"{base}/index.html?v=llibres17", wait_until="networkidle")
            page.evaluate(f"localStorage.removeItem({json.dumps(STORE_KEY)})")
            page.goto(f"{base}/index.html?v=llibres17", wait_until="networkidle")
            page.locator('[data-action="start"]').click()
            page.locator('[data-hotspot="library"]').click(force=True)
            page.locator('[data-hotspot="ladder"]').click(force=True)
            page.wait_for_selector(".lx-stage--shelf", timeout=10000)
            page.evaluate(
                """() => {
                  if (f2.lx) {
                    f2.lx.introDone = true;
                    f2.lx.introPending = false;
                  }
                }"""
            )
            page.locator('[data-lx-spine="verd"]').click(force=True)
            page.wait_for_selector(".lx-stage--verd", timeout=8000)
            arts.append(
                page.locator(".lx-stage--verd .lx-stage-bg").get_attribute("src") or ""
            )
            page.screenshot(path=str(MEDIA / "v3-eric-manta-1280.webp"), type="webp")
            page.locator('[data-lx-leaf]').click(force=True)
            page.wait_for_selector(".lx-stage--verd-fulla", timeout=5000)
            arts.append(
                page.locator(".lx-stage--verd-fulla .lx-stage-bg").get_attribute("src")
                or ""
            )
            page.screenshot(
                path=str(MEDIA / "v3-eric-fulla-intermedia-1280.webp"), type="webp"
            )
            page.wait_for_selector(".lx-stage--verd-nit", timeout=6000)
            arts.append(
                page.locator(".lx-stage--verd-nit .lx-stage-bg").get_attribute("src") or ""
            )
            page.screenshot(path=str(MEDIA / "v3-eric-bona-nit-1280.webp"), type="webp")
            stored = page.evaluate(
                f"() => JSON.parse(localStorage.getItem({json.dumps(STORE_KEY)}) || '{{}}')"
            )
            page.locator('[data-action="lx-shelf"]').click(force=True)
            page.wait_for_selector(".lx-stage--shelf", timeout=8000)
            mem = page.locator(".lx-shelf-memory--fulla").count()
            bad = [
                e
                for e in errs
                if "404" in e and "eric" in e.lower()
            ]
            timings = page.evaluate(
                """() => ({
                  fullaMs: typeof LX_ERIC_FULLA_MS !== 'undefined' ? LX_ERIC_FULLA_MS : null,
                  swapMs: typeof LX_ERIC_SWAP_MS !== 'undefined' ? LX_ERIC_SWAP_MS : null,
                })"""
            )
            out = {
                "ok": len(arts) == 3
                and all(
                    k in a
                    for k, a in zip(
                        ["hoja-abans", "fulla-intermedia", "bona-nit"],
                        arts,
                    )
                )
                and stored.get("ericComplete") is True
                and mem == 1
                and not bad,
                "arts_order": arts,
                "stored": stored,
                "memory_fulla": mem,
                "timings": timings,
                "console_eric_404": bad,
            }
            print(json.dumps(out, indent=2, ensure_ascii=False))
            return 0 if out["ok"] else 1
    finally:
        server.shutdown()


if __name__ == "__main__":
    raise SystemExit(main())