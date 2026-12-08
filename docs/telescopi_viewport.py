"""Run against the local site. Optionally save the two delivery screenshots."""
import argparse
import os
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

# Literals aprovats Jose (independents del JSON en runtime)
FACTS = [
    "VEUS ELS CRÀTERS DE LA LLUNA?",
    "SATURN TÉ ANELLS!",
    "MIRA QUINA COA MÉS LLARGA!",
    "HEM DIBUIXAT EN ROSSET AMB ESTRELLES!",
    "JÚPITER ÉS EL PLANETA MÉS GROS DEL SISTEMA SOLAR!",
    "ENS FA LLUMS! ON DEU ANAR?",
]


def exercise(browser, url, width, height, touch, out):
    page = browser.new_page(viewport={"width": width, "height": height}, has_touch=touch)
    errors = []
    page.on("pageerror", lambda exc: errors.append(str(exc)))
    page.on("response", lambda r: errors.append(r.url) if r.status >= 400 else None)
    if touch:
        # Simulate an unavailable catalogue while still exercising both persistence paths.
        page.route("**/data/activitats.json", lambda route: route.fulfill(body="{}", content_type="application/json"))
    page.goto(url)
    tap = page.touchscreen.tap if touch else page.mouse.click

    def hit(selector, x=.5, y=.5):
        el = page.locator(selector).first
        expect(el).to_be_visible()
        b = el.bounding_box()
        tap(b["x"] + x*b["width"], b["y"] + y*b["height"])

    def act(name):
        hit(f'[data-action="{name}"]')
        if name in ("tel-next", "tel-prev"):
            page.wait_for_timeout(360)

    def count(n):
        expect(page.locator(".tel-count")).to_have_text(f"{n}/6")

    act("start")
    hit('[data-hotspot="tower"]')
    if touch:
        hit('[data-hotspot="stairs"]')
        act("telescope-go")
    else:
        hit('[data-hotspot="telescope"]')
    expect(page.get_by_text("MIRA EL CEL! QUINS SECRETS HI TROBAREM?", exact=True)).to_be_visible()
    act("tel-prep-begin")
    expect(page.locator(".tel-count")).to_be_visible(timeout=20000)
    tel_cfg = page.evaluate("""async () => {
      const r = await fetch('data/telescopi.json?v=tel6');
      return r.json();
    }""")
    invites = [d["invite"] for d in tel_cfg["discovers"]]

    def ensure_discover(di):
        want = invites[di]
        for _ in range(7):
            if page.locator(".tel-caption").inner_text() == want:
                return
            act("tel-next")
        raise AssertionError(f"discover {di} not reached, want {want}")

    count(0)
    act("tel-prev")
    expect(page.locator(".tel-caption")).to_have_text("TOCA LA NAU!")
    act("tel-next")
    for _ in range(6):
        act("tel-next")
    count(0)
    hit(".tel-opening", .5, .08)
    count(0)

    # In separate browser runs each point must work on its first tap.
    order = [0, 5, 4, 3, 2, 1]
    for n, i in enumerate(order, 1):
        ensure_discover(i)
        assert page.locator(".tel-frame img").evaluate_all(
            "(imgs) => imgs.length === 4 && imgs.every(img => img.complete && img.naturalWidth > 0)"
        )
        if i == 3 and out and touch:
            page.screenshot(path=out / "telescopi-rosset.png")
        if i == 1:
            before = page.locator(".tel-ring").bounding_box()
        hit('[data-action="tel-observe"]', .45 if touch else .5, .5)
        count(n)
        expect(page.locator(".tel-caption")).to_have_text(FACTS[i])
        sky_ok = page.evaluate("""() => {
          const img = document.querySelector('.tel-opening .tel-panorama');
          const sky = document.querySelector('.tel-opening .tel-sky');
          if (!img || !sky) return false;
          return img.getBoundingClientRect().width >= sky.getBoundingClientRect().width * 2.2;
        }""")
        assert sky_ok, f"sky panorama cover discover {i}"
        if i == 0:
            sw, sh = tel_cfg["secrets"]["telescope_lluna"]["sprite"]
            sprite = page.locator(".tel-object-wrap .tel-sprite").first
            sb = sprite.bounding_box()
            for crater in tel_cfg["secrets"]["telescope_lluna"]["craters"]:
                tap(sb["x"] + (crater["x"] / sw) * sb["width"], sb["y"] + (crater["y"] / sh) * sb["height"])
                page.wait_for_timeout(120)
                if page.locator(".tel-lluna-star").count():
                    break
            expect(page.locator(".tel-lluna-star")).to_have_count(1)
            for _ in range(4):
                hit('[data-action="tel-observe"]', .5, .5)
                page.wait_for_timeout(35)
        if i == 3:
            rsw, rsh = tel_cfg["secrets"]["telescope_constel"]["sprite"]
            sprite = page.locator(".tel-object-wrap .tel-sprite").first
            sb = sprite.bounding_box()
            for star in tel_cfg["secrets"]["telescope_constel"]["stars"]:
                tap(sb["x"] + (star["x"] / rsw) * sb["width"], sb["y"] + (star["y"] / rsh) * sb["height"])
                page.wait_for_timeout(50)
            expect(page.locator(".tel-secrets--rosset-all, .tel-secrets--rosset-burst")).to_have_count(1, timeout=3000)
        if i == 5:
            nsw, nsh = tel_cfg["secrets"]["telescope_nau"]["sprite"]
            ant = next(h for h in tel_cfg["secrets"]["telescope_nau"]["halos"] if h["id"] == "antenna")
            far = next(h for h in tel_cfg["secrets"]["telescope_nau"]["halos"] if h["id"] == "light")
            sprite = page.locator(".tel-object-wrap .tel-sprite").first
            sb = sprite.bounding_box()
            tap(sb["x"] + (ant["x"] / nsw) * sb["width"], sb["y"] + (ant["y"] / nsh) * sb["height"])
            tap(sb["x"] + (far["x"] / nsw) * sb["width"], sb["y"] + (far["y"] / nsh) * sb["height"])
            for _ in range(3):
                hit('[data-action="tel-observe"]', .5, .5)
                page.wait_for_timeout(40)
        else:
            hit('[data-action="tel-observe"]')
        count(n)
        if n == 5:
            expect(page.locator('[data-action="tel-castle"]')).to_have_count(0)
            page.set_viewport_size({"width":width-30,"height":height-20})
            count(5)
            page.set_viewport_size({"width":width,"height":height})
        if n < 6:
            act("tel-prev")
    if touch:
        page.wait_for_timeout(15000)
    count(6)
    castle_btn = page.locator('.tel-castle-cta [data-action="tel-castle"]')
    expect(castle_btn).to_be_visible()
    expect(page.locator(".tel-caption")).to_have_text("SATURN TÉ ANELLS!")
    assert before == page.locator(".tel-ring").bounding_box()
    cb = castle_btn.bounding_box()
    nb = page.locator(".tel-next").bounding_box()
    assert cb["y"] > nb["y"] + 8, "castle CTA below next arrow"
    cb_cx = cb["x"] + cb["width"] / 2
    nb_cx = nb["x"] + nb["width"] / 2
    assert abs(cb_cx - nb_cx) <= 36, "castle CTA centered under right arrow"
    expect(castle_btn).to_contain_text("MIRA ENTRE")
    expect(castle_btn).to_contain_text("ELS NÚVOLS!")
    castle_fit = page.evaluate("""(vp) => {
      const btn = document.querySelector('.tel-castle-cta [data-action="tel-castle"]');
      const board = document.querySelector('.tel-board');
      if (!btn || !board) return { ok: false, reason: 'missing' };
      const b = btn.getBoundingClientRect();
      const panel = board.getBoundingClientRect();
      const twoLines = btn.innerHTML.includes('<br>');
      const fits = b.width <= panel.width + 4 && b.bottom <= vp.h - 2 && b.right <= vp.w - 2;
      return {
        ok: twoLines && fits,
        twoLines,
        fits,
        w: b.width,
        h: b.height,
        panelW: panel.width,
        bottom: b.bottom,
        right: b.right,
        vpW: vp.w,
        vpH: vp.h,
      };
    }""", {"w": width, "h": height})
    assert castle_fit.get("ok"), f"TEL-15 castle btn 2-line + panel fit: {castle_fit}"
    if width == 1180 and out:
        page.screenshot(path=out / "tel6-castle-btn-1180.png", full_page=False)
    act("tel-castle")
    mid_castle = page.evaluate("""() => {
      const el = document.querySelector('.tel-opening--castle:not(.tel-opening--veils-open) .tel-castle');
      return el ? Number(getComputedStyle(el).opacity) : 0;
    }""")
    assert mid_castle >= 0.3, "castle visible under veils before open"
    expect(page.locator(".tel-caption")).to_have_text("HAS TROBAT EL CASTELL ENTRE ELS NÚVOLS!")
    if out and not touch:
        page.screenshot(path=out / "telescopi-castell.png")
    for el in page.locator(".tel-actions button, .tel-caption, .tel-ring").all():
        b = el.bounding_box()
        assert 0 <= b["x"] and b["x"] + b["width"] <= width + 1
        assert 0 <= b["y"] and b["y"] + b["height"] <= height + 1
    assert page.evaluate("JSON.parse(localStorage['nostre-fase1-records']).telescope")
    assert page.evaluate("JSON.parse(localStorage['nostre-activitats-sessions-v1']).telescopi.completedSessionIds.length") == 1
    act("tel-replay")
    count(0)
    act("back")
    expect(page.locator('[data-action="telescope-go"]' if touch else '[data-hotspot="telescope"]')).to_be_visible()
    assert not errors, errors
    page.close()


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("url")
    parser.add_argument("--out", type=Path)
    args = parser.parse_args()
    if args.out:
        args.out.mkdir(parents=True, exist_ok=True)
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.getenv("CHROMIUM_PATH"), args=["--disable-gpu"])
        for dimensions in [(1180, 820, True), (1366, 768, False)]:
            exercise(browser, args.url, *dimensions, args.out)
        browser.close()
    print("Telescopi OK (1180×820 touch, 1366×768 mouse)")
