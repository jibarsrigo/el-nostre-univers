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
CACHE = "llibres31"
LX_LEAF = [1320, 100, 2340, 710]
LX_BUBBLE = [1150, 100, 2030, 900]
LX_PAN = [1630, 780, 2340, 1250]
LX_PEDRETA_HIT = [1598, 923, 1804, 1031]
LX_FARINA_HIT = [0, 543, 1514, 1350]
LX_ERIC_ERUGA_HIT = [70, 530, 1180, 1240]


def lx_wait_cartela_tappable(page) -> None:
    page.wait_for_function(
        """() => {
          const lx = f2.lx;
          if (!lx || lx.view === 'shelf') return false;
          const el = document.querySelector('.lx-cartela');
          if (!el) return false;
          if (lx.dialogueState !== 'reading') return true;
          return !!el.querySelector('.lx-cartela-arrow');
        }""",
        timeout=12000,
    )


def lx_cartela_text(page) -> str:
    loc = page.locator(".lx-cartela-text")
    if loc.count() == 0:
        return ""
    return loc.first.inner_text().strip()


def lx_tap_cartela_once(page) -> str:
    lx_wait_cartela_tappable(page)
    before = lx_cartela_text(page)
    page.locator(".lx-cartela").first.click(force=True)
    page.wait_for_timeout(420)
    return before


def lx_click_vb(page, vx: float, vy: float) -> None:
    pos = page.evaluate(
        """([vx, vy]) => {
          const el = document.querySelector('.lx-hit-layer') ||
            document.querySelector('.lx-stage-bg');
          if (!el) return null;
          const r = el.getBoundingClientRect();
          const vbW = 2400, vbH = 1350;
          const scale = Math.min(r.width / vbW, r.height / vbH);
          const ox = r.left + (r.width - vbW * scale) / 2;
          const oy = r.top + (r.height - vbH * scale) / 2;
          return { x: ox + vx * scale, y: oy + vy * scale };
        }""",
        [vx, vy],
    )
    if not pos:
        raise RuntimeError("no lx stage for viewBox click")
    page.mouse.click(pos["x"], pos["y"])


def lx_leaf_vb_points() -> list[tuple[float, float]]:
    x1, y1, x2, y2 = LX_LEAF
    inset = 55
    return [
        ((x1 + x2) / 2, (y1 + y2) / 2),
        (x1 + inset, y1 + inset),
        (x2 - inset, y1 + inset),
        (x1 + inset, y2 - inset),
        (x2 - inset, y2 - inset),
    ]


def lx_eruga_vb_points() -> list[tuple[float, float]]:
    x1, y1, x2, y2 = LX_ERIC_ERUGA_HIT
    inset = 40
    return [
        ((x1 + x2) / 2, (y1 + y2) / 2),
        (x1 + inset, (y1 + y2) / 2),
        (x2 - inset, y1 + inset),
    ]


def lx_rect_vb_points(rect: list[int], inset: int = 50) -> list[tuple[float, float]]:
    x1, y1, x2, y2 = rect
    return [
        ((x1 + x2) / 2, (y1 + y2) / 2),
        (x1 + inset, y1 + inset),
        (x2 - inset, y2 - inset),
        (x1 + inset, y2 - inset),
        (x2 - inset, y1 + inset),
    ]


def lx_tap_object_vb(page, points: list[tuple[float, float]], stage_sel: str) -> None:
    target_view = stage_sel.removeprefix(".lx-stage--")

    def at_target() -> bool:
        return page.evaluate(
            "(v) => f2.lx?.view === v", target_view
        )

    for vx, vy in points:
        lx_click_vb(page, vx, vy)
        page.wait_for_timeout(350)
        if at_target():
            page.wait_for_selector(stage_sel, state="visible", timeout=8000)
            return
    page.wait_for_function(
        "(v) => f2.lx?.view === v", target_view, timeout=15000
    )
    page.wait_for_selector(stage_sel, state="visible", timeout=8000)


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
    page.wait_for_function("() => !f2.lx?.transition", timeout=8000)
    lx_tap_cartela_once(page)
    page.wait_for_selector('.lx-cartela-text:has-text("ACOSTA")', timeout=8000)
    assert page.locator(".lx-cartela-arrow").count() == 0
    lx_tap_object_vb(page, lx_rect_vb_points(LX_PAN), ".lx-stage--drac-pa")
    lx_tap_cartela_once(page)
    page.wait_for_selector(".lx-stage--drac-estornut", timeout=15000)
    src = page.locator(".lx-stage--drac-estornut .lx-stage-bg").get_attribute("src") or ""
    assert "drac-esternut" in src
    lx_tap_cartela_once(page)
    page.wait_for_selector(".lx-stage--drac-despres", timeout=15000)
    lx_tap_cartela_once(page)
    page.wait_for_selector('.lx-cartela-text:has-text("HE TORRAT")', timeout=8000)
    lx_tap_cartela_once(page)
    page.wait_for_function("() => f2.lx?.dialogueState === 'playing'", timeout=10000)


def finish_farina(page) -> None:
    page.locator('[data-lx-spine="vermell"]').click(force=True)
    page.wait_for_selector(".lx-stage--drac-farina-amagada", timeout=8000)
    page.wait_for_function("() => !f2.lx?.transition", timeout=8000)
    lx_tap_cartela_once(page)
    page.wait_for_selector('.lx-cartela-text:has-text("AJUDES")', timeout=8000)
    assert page.locator(".lx-cartela-arrow").count() == 0
    lx_tap_object_vb(page, lx_rect_vb_points(LX_FARINA_HIT, 80), ".lx-stage--drac-farina-descoberta")
    page.wait_for_function(
        "() => document.querySelector('.lx-stage--drac-farina-descoberta') && document.querySelectorAll('.lx-cartela').length === 0",
        timeout=5000,
    )
    page.wait_for_selector(".lx-stage--drac-farina-sorpresa", timeout=8000)
    lx_tap_cartela_once(page)
    page.wait_for_function("() => f2.lx?.dialogueState === 'playing'", timeout=10000)


def finish_peix_bubble(page) -> None:
    page.locator('[data-lx-spine="blau"]').click(force=True)
    page.wait_for_selector(".lx-stage--peix", timeout=8000)
    page.wait_for_function("() => !f2.lx?.transition", timeout=8000)
    lx_tap_cartela_once(page)
    page.wait_for_selector('.lx-cartela-text:has-text("BOMBOLLA")', timeout=8000)
    assert page.locator(".lx-cartela-arrow").count() == 0
    lx_tap_object_vb(page, lx_rect_vb_points(LX_BUBBLE), ".lx-stage--peix-plop")
    lx_tap_cartela_once(page)
    page.wait_for_selector(".lx-stage--peix-pedreta", timeout=15000)
    lx_tap_cartela_once(page)
    lx_tap_cartela_once(page)
    page.wait_for_function("() => f2.lx?.dialogueState === 'playing'", timeout=10000)


def finish_peix_pedreta(page) -> None:
    page.locator('[data-lx-spine="blau"]').click(force=True)
    page.wait_for_selector(".lx-stage--peix-pedreta-amagada", timeout=8000)
    page.wait_for_function("() => !f2.lx?.transition", timeout=8000)
    lx_tap_cartela_once(page)
    page.wait_for_selector('.lx-cartela-text:has-text("AJUDES")', timeout=8000)
    assert page.locator(".lx-cartela-arrow").count() == 0
    lx_tap_object_vb(page, lx_rect_vb_points(LX_PEDRETA_HIT, 30), ".lx-stage--peix-pedreta-descoberta")
    lx_tap_cartela_once(page)
    page.wait_for_selector(".lx-stage--peix-pedreta-aqui", timeout=15000)
    lx_tap_cartela_once(page)
    lx_tap_cartela_once(page)
    page.wait_for_function("() => f2.lx?.dialogueState === 'playing'", timeout=10000)


def finish_eric_manta(page) -> dict:
    page.locator('[data-lx-spine="verd"]').click(force=True)
    page.wait_for_selector(".lx-stage--verd", timeout=8000)
    page.wait_for_function("() => !f2.lx?.transition", timeout=8000)
    lx_tap_cartela_once(page)
    page.wait_for_selector('.lx-cartela-text:has-text("ON ÉS LA MEVA MANTA")', timeout=8000)
    manta_no_arrow = page.locator(".lx-cartela-arrow").count() == 0
    for vx, vy in lx_leaf_vb_points():
        lx_click_vb(page, vx, vy)
        page.wait_for_timeout(350)
        if page.locator(".lx-stage--verd-fulla").count() > 0:
            break
    page.wait_for_selector(".lx-stage--verd-fulla", timeout=15000)
    hold_text = lx_cartela_text(page)
    page.wait_for_timeout(15000)
    fulla_hold_15s = (
        lx_cartela_text(page) == hold_text
        and page.evaluate("() => f2.lx?.view") == "verd-fulla"
    )
    lx_tap_cartela_once(page)
    page.wait_for_selector(".lx-stage--verd-nit", timeout=15000)
    lx_tap_cartela_once(page)
    lx_tap_cartela_once(page)
    page.wait_for_function(
        "() => f2.lx?.dialogueState === 'playing' && document.querySelector('[data-action=\"lx-eric-replay\"]')",
        timeout=10000,
    )
    return {"fulla_hold_15s": fulla_hold_15s, "manta_no_arrow": manta_no_arrow}


def finish_eric_eruga(page) -> dict:
    page.locator('[data-lx-spine="verd"]').click(force=True)
    page.wait_for_selector(".lx-stage--verd-foradada", timeout=8000)
    page.wait_for_function("() => !f2.lx?.transition", timeout=8000)
    lx_tap_cartela_once(page)
    page.wait_for_selector('.lx-cartela-text:has-text("PITJA DAMUNT")', timeout=8000)
    view_before = page.evaluate("() => f2.lx?.view")
    lx_click_vb(page, 1550, 1080)
    page.wait_for_timeout(450)
    belly_outside_no_hit = page.evaluate("() => f2.lx?.view") == view_before
    for vx, vy in lx_eruga_vb_points():
        lx_click_vb(page, vx, vy)
        page.wait_for_timeout(350)
        if page.locator(".lx-stage--verd-eruga").count() > 0:
            break
    page.wait_for_selector(".lx-stage--verd-eruga", timeout=15000)
    hold_text = lx_cartela_text(page)
    page.wait_for_timeout(15000)
    eruga_hold_15s = (
        lx_cartela_text(page) == hold_text
        and page.evaluate("() => f2.lx?.view") == "verd-eruga"
    )
    lx_tap_cartela_once(page)
    page.wait_for_selector(".lx-stage--verd-eruga-amics", timeout=15000)
    lx_tap_cartela_once(page)
    lx_tap_cartela_once(page)
    page.wait_for_function(
        "() => f2.lx?.dialogueState === 'playing' && document.querySelector('[data-action=\"lx-eric-eruga-replay\"]')",
        timeout=10000,
    )
    return {
        "belly_outside_no_hit": belly_outside_no_hit,
        "eruga_hold_15s": eruga_hold_15s,
    }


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
            page.locator('[data-action="lx-peix-pedreta-replay"]').click(force=True)
            page.wait_for_selector(".lx-stage--peix-pedreta-amagada", timeout=8000)
            lx_go_shelf(page)
            page.wait_for_selector(".lx-stage--shelf", timeout=8000)

            # 5 eric manta
            eric_manta_checks = finish_eric_manta(page)
            s_em = page.evaluate(
                f"() => JSON.parse(localStorage.getItem({json.dumps(STORE_KEY)}) || '{{}}')"
            )
            page.locator('[data-action="lx-eric-replay"]').click(force=True)
            page.wait_for_selector(".lx-stage--verd", timeout=8000)
            lx_go_shelf(page)
            page.wait_for_selector(".lx-stage--shelf", timeout=8000)

            # 6 eric eruga
            page.wait_for_timeout(400)
            eric_eruga_checks = finish_eric_eruga(page)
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
                    and eric_manta_checks.get("fulla_hold_15s") is True
                    and eric_manta_checks.get("manta_no_arrow") is True
                    and eric_eruga_checks.get("belly_outside_no_hit") is True
                    and eric_eruga_checks.get("eruga_hold_15s") is True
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
                "eric_manta_checks": eric_manta_checks,
                "eric_eruga_checks": eric_eruga_checks,
            }
            print(json.dumps(out, indent=2, ensure_ascii=False))
            return 0 if out["ok"] else 1
    finally:
        server.shutdown()


if __name__ == "__main__":
    raise SystemExit(main())