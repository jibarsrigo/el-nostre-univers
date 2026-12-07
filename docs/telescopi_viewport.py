"""Run against the local site. Optionally save the two delivery screenshots."""
import argparse
import os
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

FACTS = [
    "LA LLUNA TÉ CRÀTERS!", "SATURN TÉ ANELLS!", "MIRA QUINA COA QUE TÉ EL COMETA!",
    "HEM INVENTAT LA CONSTEL·LACIÓ D’EN ROSSET!", "JÚPITER ÉS UN PLANETA GEGANT!",
    "QUI DEU VIATJAR DINS AQUESTA NAU?",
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
        assert page.locator(".tel-frame img").evaluate_all(
            "(imgs) => imgs.length === 4 && imgs.every(img => img.complete && img.naturalWidth > 0)"
        )
        if i == 3 and out and touch:
            page.screenshot(path=out / "telescopi-rosset.png")
        if i == 1:
            before = page.locator(".tel-ring").bounding_box()
        hit(".tel-object img", .3 if touch else .5, .55 if touch else .5)
        count(n)
        expect(page.locator(".tel-caption")).to_have_text(FACTS[i])
        if i == 0:
            hits = page.locator(".tel-secrets--lluna .tel-secret-hit")
            expect(hits).not_to_have_count(0)
            for idx in range(hits.count()):
                box = hits.nth(idx).bounding_box()
                tap(box["x"] + .5 * box["width"], box["y"] + .5 * box["height"])
                if page.locator(".tel-lluna-star").count():
                    break
            expect(page.locator(".tel-lluna-star")).to_have_count(1)
            for _ in range(4):
                hit(".tel-object img", .5, .5)
                page.wait_for_timeout(35)
        if i == 3:
            expect(page.locator(".tel-secrets--rosset .tel-secret-hit")).not_to_have_count(0)
            hit(".tel-secrets--rosset .tel-secret-hit", .5, .5)
        if i == 5:
            for _ in range(3):
                hit(".tel-object img", .5, .5)
                page.wait_for_timeout(40)
        else:
            hit(".tel-object img")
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
    expect(page.locator(".tel-caption")).to_have_text("SATURN TÉ ANELLS!")
    assert before == page.locator(".tel-ring").bounding_box()
    expect(page.get_by_text("MIRA ENTRE ELS NÚVOLS!", exact=True)).to_be_visible()
    act("tel-castle")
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
