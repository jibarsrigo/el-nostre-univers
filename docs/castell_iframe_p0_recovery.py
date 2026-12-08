"""P0 iframe recovery — run against local HTTP: py castell_iframe_p0_recovery.py URL"""
from playwright.sync_api import sync_playwright
import json
import sys

URL = sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:8768/"
CASTELL_GLOB = "**/castell/index.html*"
IFRAME = 'iframe[title="EL CASTELL DE LA MÀGIA"]'


def touch(page, loc, x, y):
    xy = loc.evaluate(
        "(e,p)=>{const a=e.createSVGPoint();a.x=p[0];a.y=p[1];const b=a.matrixTransform(e.getScreenCTM());return [b.x,b.y]}",
        [x, y],
    )
    page.touchscreen.tap(*xy)


def enter_map(page):
    page.goto(URL, wait_until="domcontentloaded")
    page.locator(".welcome-start").tap()
    page.wait_for_function("state.place==='map'")
    assert page.locator('[data-hotspot="castell-magia"]').count() == 0


def arrival_enter_ready(page):
    return page.evaluate(
        """() => state.place==='telescope' && tel?.phase==='journey' && tel.journeyStep===2
        && !!document.querySelector('[data-action="tel-journey-enter"]')"""
    )


def open_castell(page):
    if not arrival_enter_ready(page):
        page.locator('[data-hotspot="tower"]').tap()
        page.locator('[data-hotspot="telescope"]').tap()
        page.wait_for_function(
            "state.place==='telescope' && typeof tel !== 'undefined' && tel.phase && tel.phase !== 'loading'",
            timeout=30000,
        )
        page.evaluate("() => { tel.phase = 'journey'; tel.journeyStep = 2; render(); }")
        page.wait_for_function("() => !!document.querySelector('[data-action=\"tel-journey-enter\"]')", timeout=10000)
    page.locator('[data-action="tel-journey-enter"]').tap()
    page.locator(IFRAME).wait_for(state="attached", timeout=5000)


def snap(page):
    return {
        "iframe_count": page.locator(IFRAME).count(),
        "inert": page.locator("#app").evaluate("e => e.inert"),
        "map_castell_hotspot": page.locator('[data-hotspot="castell-magia"]').count(),
    }


results = {}


def run_case(name, fn):
    try:
        out = fn()
        out["status"] = "PASS"
        results[name] = out
    except Exception as e:
        results[name] = {"status": "FAIL", "error": str(e)}


with sync_playwright() as pw:
    browser = pw.chromium.launch(headless=True)

    def ctx():
        return browser.new_context(
            viewport={"width": 1180, "height": 820},
            has_touch=True,
            is_mobile=True,
        )

    def test_load_failure():
        page = ctx().new_page()
        page.set_default_timeout(30000)
        page.route(CASTELL_GLOB, lambda r: r.fulfill(status=404, body="missing", content_type="text/plain"))
        enter_map(page)
        open_castell(page)
        after_open = snap(page)
        page.wait_for_function(f"() => !document.querySelector('{IFRAME}')", timeout=25000)
        end = snap(page)
        page.close()
        assert end["iframe_count"] == 0 and not end["inert"] and end["map_castell_hotspot"] == 0
        return {"after_open": after_open, "end": end}

    def test_slow_ready_then_ok():
        page = ctx().new_page()
        page.set_default_timeout(60000)
        real = []

        def route(req):
            if len(real):
                return req.continue_()
            real.append(1)
            body = b"<html><body><p>wait</p></body></html>"
            return req.fulfill(status=200, body=body, content_type="text/html")

        page.route(CASTELL_GLOB, route)
        enter_map(page)
        open_castell(page)
        page.wait_for_timeout(1200)
        page.unroute(CASTELL_GLOB)
        page.locator(IFRAME).evaluate("el => { el.src = el.src; }")
        page.frame_locator(IFRAME).locator(".hit-layer").wait_for(timeout=45000)
        end = snap(page)
        page.close()
        assert end["iframe_count"] == 1
        return {"end": end}

    def test_exit_during_preload_reopen():
        page = ctx().new_page()
        page.set_default_timeout(45000)
        preload_html = (
            "<!doctype html><html><body>"
            "<script>parent.postMessage('nostre-castell-tornar-mapa',location.origin);</script>"
            "</body></html>"
        )

        def route(req):
            return req.fulfill(status=200, body=preload_html, content_type="text/html")

        page.route(CASTELL_GLOB, route)
        enter_map(page)
        open_castell(page)
        page.wait_for_function(f"() => !document.querySelector('{IFRAME}')", timeout=8000)
        mid = snap(page)
        page.unroute(CASTELL_GLOB)
        open_castell(page)
        page.frame_locator(IFRAME).locator(".hit-layer").wait_for(timeout=25000)
        page.wait_for_timeout(500)
        after_reopen = snap(page)
        page.wait_for_timeout(3000)
        still = snap(page)
        page.close()
        assert mid["iframe_count"] == 0 and not mid["inert"]
        assert after_reopen["iframe_count"] == 1 and still["iframe_count"] == 1
        return {"mid": mid, "after_reopen": after_reopen, "still": still}

    def test_stale_load_timeout_not_closing_new():
        page = ctx().new_page()
        page.set_default_timeout(90000)
        phase = {"hang": True}

        def route(req):
            if phase["hang"]:
                return req.abort("failed")
            return req.continue_()

        page.route(CASTELL_GLOB, route)
        enter_map(page)
        open_castell(page)
        page.wait_for_function(f"() => !document.querySelector('{IFRAME}')", timeout=35000)
        closed = snap(page)
        phase["hang"] = False
        open_castell(page)
        page.frame_locator(IFRAME).locator(".hit-layer").wait_for(timeout=25000)
        page.wait_for_timeout(22000)
        end = snap(page)
        page.close()
        assert closed["iframe_count"] == 0
        assert end["iframe_count"] == 1
        return {"closed_first": closed, "end": end}

    run_case("load_failure", test_load_failure)
    run_case("slow_ready_reload", test_slow_ready_then_ok)
    run_case("exit_preload_fast_reentry", test_exit_during_preload_reopen)
    run_case("stale_timeout_new_session", test_stale_load_timeout_not_closing_new)
    browser.close()

failed = [k for k, v in results.items() if v.get("status") != "PASS"]
print(json.dumps({"url": URL, "cases": results, "status": "PASS" if not failed else "FAIL", "failed": failed}, indent=2))
sys.exit(0 if not failed else 1)