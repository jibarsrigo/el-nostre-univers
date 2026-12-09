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


def exercise(browser, url, width, height, touch, out, offline=False):
    page = browser.new_page(viewport={"width": width, "height": height}, has_touch=touch)
    errors = []
    page.on("pageerror", lambda exc: errors.append(str(exc)))
    page.on("response", lambda r: errors.append(r.url) if r.status >= 400 else None)
    if touch and not offline:
        # Simulate an unavailable catalogue while still exercising both persistence paths.
        page.route("**/data/activitats.json", lambda route: route.fulfill(body="{}", content_type="application/json"))
    if offline:
        from bib_restore_inmemory import start
        start(page, Path(__file__).resolve().parents[1])
    else:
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
            page.wait_for_function("!tel.shiftBusy")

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
      const r = await fetch('data/telescopi.json?v=tel10');
      return r.json();
    }""")
    invites = [d["invite"] for d in tel_cfg["discovers"]]

    def ensure_discover(di):
        d_id = tel_cfg["discovers"][di]["id"]
        want = invites[di]
        for _ in range(7):
            if d_id == "telescope_nau":
                if page.evaluate("telDiscoverAt(tel.index).id === 'telescope_nau'"):
                    cap = page.locator(".tel-caption").inner_text()
                    if "TOCA S'ANTENA!" in cap or "TOCA ES MOTOR" in cap:
                        return
            elif page.locator(".tel-caption").inner_text() == want:
                return
            act("tel-next")
        raise AssertionError(f"discover {di} not reached, want {want}")

    count(0)
    act("tel-prev")
    expect(page.locator(".tel-caption")).to_contain_text("HEM REBUT UN MISSATGE!")
    expect(page.locator(".tel-caption")).to_contain_text("TOCA S'ANTENA!")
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
        if i == 5:
            nsw, nsh = tel_cfg["secrets"]["telescope_nau"]["sprite"]
            ant = next(h for h in tel_cfg["secrets"]["telescope_nau"]["halos"] if h["id"] == "antenna")
            sprite = page.locator(".tel-object-wrap .tel-sprite").first
            sb = sprite.bounding_box()
            tap(sb["x"] + (ant["x"] / nsw) * sb["width"], sb["y"] + (ant["y"] / nsh) * sb["height"])
            page.wait_for_function("tel.secrets.nau.messageReceived")
        hit('[data-action="tel-observe"]', .45 if touch else .5, .5)
        count(n)
        if i == 5:
            expect(page.locator(".tel-caption")).to_contain_text("HEM TROBAT UNA COSA MOLT ESPECIAL!")
        else:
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
            far = next(h for h in tel_cfg["secrets"]["telescope_nau"]["halos"] if h["id"] == "light")
            sprite = page.locator(".tel-object-wrap .tel-sprite").first
            sb = sprite.bounding_box()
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
    expect(page.locator(".tel-caption")).to_contain_text("HAS TROBAT EL CASTELL ENTRE ELS NÚVOLS!")
    expect(page.locator(".tel9-castle-invite")).to_have_text("TOCA ES CASTELL PER ANAR-HI!")
    if out and not touch:
        page.screenshot(path=out / "telescopi-castell.png")
    for el in page.locator(".tel-actions button, .tel-caption, .tel-ring").all():
        b = el.bounding_box()
        assert 0 <= b["x"] and b["x"] + b["width"] <= width + 1
        assert 0 <= b["y"] and b["y"] + b["height"] <= height + 1
    assert page.evaluate("JSON.parse(localStorage.getItem('nostre-fase1-records')).telescope")
    assert page.evaluate("JSON.parse(localStorage.getItem('nostre-activitats-sessions-v1')).telescopi.completedSessionIds.length") == 1
    # The desktop report was a clipped CTA, not simply a two-line caption.
    # Exercise all three scenes through real taps/clicks at varied viewport sizes.
    page.wait_for_function("tel.castleVeilsOpen")
    act("tel-journey-start")
    def assert_journey_geometry():
        data = page.evaluate("""() => {
          const stage=document.querySelector('.stage:has(.tel9-journey)'), art=document.querySelector('.tel9-journey-art'), btn=document.querySelector('.tel9-journey-cta');
          const a=art.getBoundingClientRect(), b=btn.getBoundingClientRect(), s=stage.getBoundingClientRect();
          const hit=document.elementFromPoint(b.x+b.width/2,b.y+b.height/2);
          const door=document.querySelector('.tel-porta-hit'), img=document.querySelector('.tel-porta-art');
          const doorRect=door?.getBoundingClientRect(), imageRect=img?.getBoundingClientRect();
          const doorOK=!door||(doorRect.width>=44&&doorRect.height>=44&&doorRect.x>=0&&doorRect.y>=0&&doorRect.right<=innerWidth+1&&doorRect.bottom<=innerHeight+1&&document.elementFromPoint(imageRect.left+imageRect.width*1244/1920,imageRect.top+imageRect.height*520/1080)===door&&!btn.dataset.action&&btn.tagName==='P');
          const topbar=[...document.querySelectorAll('.topbar button')].map(e=>e.getBoundingClientRect());
          return {width:innerWidth,height:innerHeight,stage:[s.x,s.y,s.width,s.height],art:[a.x,a.y,a.width,a.height],button:[b.x,b.y,b.right,b.bottom],hit:btn.contains(hit)&&doorOK,topbar:topbar.every(r=>r.x>=0&&r.right<=innerWidth+1&&r.y>=0&&r.bottom<=innerHeight+1)};
        }""")
        w,h=data['width'],data['height']; x,y,bw,bh=data['button']
        assert data['stage'][0:2]==[0,0] and abs(data['stage'][2]-w)<2 and abs(data['stage'][3]-h)<2, data
        assert data['art'][0:2]==[0,0] and abs(data['art'][2]-w)<2 and abs(data['art'][3]-h)<2, data
        assert x>=0 and y>=0 and bw<=w+1 and bh<=h-2 and data['hit'] and data['topbar'], data
        print('TEL10 journey geometry', data, flush=True)
    sizes=[(width,height),(1307,1184),(800,450),(1920,1080),(1024,768)]
    for step in range(3):
        if step==2:
            page.locator('.tel-porta-hit').wait_for(state='visible')
            page.wait_for_timeout(280)
        for w,h in sizes:
            page.set_viewport_size({'width':w,'height':h})
            page.wait_for_timeout(80)
            assert page.evaluate('tel.journeyStep')==step
            assert_journey_geometry()
        page.set_viewport_size({'width':width,'height':height})
        if out: page.screenshot(path=out / f'tel10-journey-{width}-{step}.png')
        page.wait_for_timeout(450)
        if step<2: act(f'tel-journey-next-{step}')
    for _ in range(3):
        act('back')
    page.wait_for_function("tel.phase==='castle'")
    act("tel-replay")
    count(0)
    act("back")
    expect(page.locator('[data-action="telescope-go"]' if touch else '[data-hotspot="telescope"]')).to_be_visible()
    assert not errors, errors
    page.close()


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("url", nargs="?", default="http://127.0.0.1:8005/index.html")
    parser.add_argument("--offline",action="store_true",help="Restricted test host only, no HTTP fallback simulation")
    parser.add_argument("--out", type=Path)
    args = parser.parse_args()
    if args.out:
        args.out.mkdir(parents=True, exist_ok=True)
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.getenv("CHROMIUM_PATH"), args=["--disable-gpu"])
        for dimensions in [(1180, 820, True), (1366, 768, False)]:
            exercise(browser, args.url, *dimensions, args.out, args.offline)
        browser.close()
    print("Telescopi OK (1180×820 touch, 1366×768 mouse)")
