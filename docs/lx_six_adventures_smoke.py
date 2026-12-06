#!/usr/bin/env python3
"""Smoke 6 aventures LX: torrada, farina, peix×2, eric×2 — alternança, repeat, v2, arts."""
from __future__ import annotations

import json
import threading
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
STORE_KEY = "nostre-llibres-xiuxiuegen-v2"
CACHE = "llibres27"


def lx_tap_cartelas(page, n: int = 2) -> None:
    page.wait_for_selector(".lx-cartela", timeout=8000)
    for _ in range(n):
        page.locator(".lx-cartela").first.click(force=True)
        page.wait_for_timeout(450)
    page.wait_for_function(
        "() => f2.lx?.dialogueState === 'playing'",
        timeout=5000,
    )


def lx_go_shelf(page) -> None:
    page.locator('[data-action="back"]').click()
    page.wait_for_selector(".lx-stage--shelf", timeout=8000)


def go_attic(page) -> None:
    page.locator('[data-action="start"]').click()
    page.locator('[data-hotspot="library"]').click(force=True)
    page.locator('[data-hotspot="ladder"]').click(force=True)
    page.wait_for_selector(".lx-stage--shelf", timeout=10000)
    page.evaluate(
        "() => { if (f2.lx) { f2.lx.introDone=true; f2.lx.introPending=false; } }"
    )


def finish_torrada(page) -> None:
    page.locator('[data-lx-spine="vermell"]').click(force=True)
    page.wait_for_selector(".lx-stage--drac-abans", timeout=8000)
    lx_tap_cartelas(page, 2)
    page.locator('[data-lx-pan]').click(force=True)
    page.wait_for_selector(".lx-stage--drac-despres", timeout=20000)


def finish_farina(page) -> None:
    page.locator('[data-lx-spine="vermell"]').click(force=True)
    page.wait_for_selector(".lx-stage--drac-farina-amagada", timeout=8000)
    lx_tap_cartelas(page, 2)
    page.locator('[data-lx-drac-farina]').click(force=True)
    page.wait_for_selector(".lx-stage--drac-farina-sorpresa", timeout=20000)


def finish_peix_bubble(page) -> None:
    page.locator('[data-lx-spine="blau"]').click(force=True)
    page.wait_for_selector(".lx-stage--peix", timeout=8000)
    lx_tap_cartelas(page, 2)
    page.locator('[data-lx-bubble]').click(force=True)
    page.wait_for_selector(".lx-stage--peix-pedreta", timeout=20000)


def finish_peix_pedreta(page) -> None:
    page.locator('[data-lx-spine="blau"]').click(force=True)
    page.wait_for_selector(".lx-stage--peix-pedreta-amagada", timeout=8000)
    lx_tap_cartelas(page, 2)
    page.locator('[data-lx-pedreta-stone]').click(force=True)
    page.wait_for_selector(".lx-stage--peix-pedreta-aqui", timeout=20000)


def finish_eric_manta(page) -> None:
    page.locator('[data-lx-spine="verd"]').click(force=True)
    page.wait_for_selector(".lx-stage--verd", timeout=8000)
    lx_tap_cartelas(page, 2)
    page.locator('[data-lx-leaf]').click(force=True)
    page.wait_for_selector(".lx-stage--verd-nit", timeout=20000)


def finish_eric_eruga(page) -> None:
    page.locator('[data-lx-spine="verd"]').click(force=True)
    page.wait_for_selector(".lx-stage--verd-foradada", timeout=8000)
    lx_tap_cartelas(page, 2)
    page.locator('[data-lx-eric-eruga]').click(force=True)
    page.wait_for_selector(".lx-stage--verd-eruga-amics", timeout=20000)


def main() -> int:
    server = ThreadingHTTPServer(
        ("127.0.0.1", 0), partial(SimpleHTTPRequestHandler, directory=str(ROOT))
    )
    port = server.server_port
    threading.Thread(target=server.serve_forever, daemon=True).start()
    base = f"http://127.0.0.1:{port}"
    art_404: list[str] = []
    try:
        with sync_playwright() as p:
            page = p.chromium.launch().new_context(
                viewport={"width": 1280, "height": 800}
            ).new_page()
            page.emulate_media(reduced_motion="no-preference")

            def on_resp(resp):
                u = resp.url
                if "llibres-xiuxiuegen" in u and u.endswith(".webp") and resp.status >= 400:
                    art_404.append(f"{resp.status}:{u}")

            page.on("response", on_resp)
            page.goto(f"{base}/index.html?v={CACHE}", wait_until="networkidle")
            page.evaluate(f"localStorage.removeItem({json.dumps(STORE_KEY)})")
            page.goto(f"{base}/index.html?v={CACHE}", wait_until="networkidle")
            page.wait_for_timeout(800)
            go_attic(page)

            # 1 torrada (1a vermell)
            finish_torrada(page)
            s_t = page.evaluate(
                f"() => JSON.parse(localStorage.getItem({json.dumps(STORE_KEY)}) || '{{}}')"
            )
            lx_go_shelf(page)
            page.wait_for_selector(".lx-stage--shelf", timeout=8000)

            # 2 farina (2a vermell alternança)
            page.wait_for_timeout(400)
            finish_farina(page)
            s_f = page.evaluate(
                f"() => JSON.parse(localStorage.getItem({json.dumps(STORE_KEY)}) || '{{}}')"
            )
            lx_tap_cartelas(page, 2)
            page.locator('[data-action="lx-drac-farina-replay"]').click(force=True)
            page.wait_for_selector(".lx-stage--drac-farina-amagada", timeout=8000)
            lx_go_shelf(page)
            page.wait_for_selector(".lx-stage--shelf", timeout=8000)
            page.locator('[data-lx-spine="vermell"]').click(force=True)
            page.wait_for_timeout(500)
            v_red3 = page.evaluate("() => f2.lx?.view")
            lx_go_shelf(page)
            page.wait_for_selector(".lx-stage--shelf", timeout=8000)

            # 3 peix bombolla
            finish_peix_bubble(page)
            s_pb = page.evaluate(
                f"() => JSON.parse(localStorage.getItem({json.dumps(STORE_KEY)}) || '{{}}')"
            )
            lx_go_shelf(page)
            page.wait_for_selector(".lx-stage--shelf", timeout=8000)

            # 4 peix pedreta
            page.wait_for_timeout(400)
            finish_peix_pedreta(page)
            s_pp = page.evaluate(
                f"() => JSON.parse(localStorage.getItem({json.dumps(STORE_KEY)}) || '{{}}')"
            )
            lx_tap_cartelas(page, 2)
            page.locator('[data-action="lx-peix-pedreta-replay"]').click(force=True)
            page.wait_for_selector(".lx-stage--peix-pedreta-amagada", timeout=8000)
            lx_go_shelf(page)
            page.wait_for_selector(".lx-stage--shelf", timeout=8000)

            # 5 eric manta
            finish_eric_manta(page)
            s_em = page.evaluate(
                f"() => JSON.parse(localStorage.getItem({json.dumps(STORE_KEY)}) || '{{}}')"
            )
            lx_go_shelf(page)
            page.wait_for_selector(".lx-stage--shelf", timeout=8000)

            # 6 eric eruga
            page.wait_for_timeout(400)
            finish_eric_eruga(page)
            s_ee = page.evaluate(
                f"() => JSON.parse(localStorage.getItem({json.dumps(STORE_KEY)}) || '{{}}')"
            )

            out = {
                "ok": (
                    s_t.get("dracTorradaComplete") is True
                    and s_f.get("dracFarinaComplete") is True
                    and v_red3 == "drac-abans"
                    and s_pb.get("peixBubbleComplete") is True
                    and s_pp.get("peixPedretaComplete") is True
                    and s_em.get("ericMantaComplete") is True
                    and s_ee.get("ericErugaComplete") is True
                    and len(art_404) == 0
                ),
                "red_third_open": v_red3,
                "art_404": art_404,
                "store_torrada": s_t,
                "store_farina": s_f,
                "store_peix_bubble": s_pb,
                "store_peix_pedreta": s_pp,
                "store_eric_manta": s_em,
                "store_eric_eruga": s_ee,
            }
            print(json.dumps(out, indent=2, ensure_ascii=False))
            return 0 if out["ok"] else 1
    finally:
        server.shutdown()


if __name__ == "__main__":
    raise SystemExit(main())