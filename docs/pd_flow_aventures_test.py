#!/usr/bin/env python3
"""Smoke: dua aventures, comptadors i pantalla final."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import threading
import sys

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]


def main():
    errors = []
    server = ThreadingHTTPServer(
        ("127.0.0.1", 0), partial(SimpleHTTPRequestHandler, directory=str(ROOT))
    )
    port = server.server_port
    threading.Thread(target=server.serve_forever, daemon=True).start()

    with sync_playwright() as p:
        browser = p.chromium.launch(
            headless=True, args=["--no-sandbox", "--disable-dev-shm-usage"]
        )
        page = browser.new_page(viewport={"width": 1366, "height": 768})
        page.goto(f"http://127.0.0.1:{port}/index.html", wait_until="networkidle")
        page.locator('[data-action="start"]').click()
        page.locator('[data-hotspot="tower"]').click(force=True)
        page.locator('[data-hotspot="lupa"]').click(force=True)
        page.locator('[data-action="jocs-lupa-detectiu"]').click(force=True)
        page.wait_for_selector('[data-action="pd-comencar"]', timeout=15000)
        assert page.evaluate("() => jocs.detectiu.phase") == "prep", "entrada en fase prep"
        page.locator('[data-action="pd-comencar"]').click()
        page.wait_for_selector('[data-action="pd-pick-aventura-1"]', timeout=15000)
        assert page.evaluate("() => jocs.detectiu.phase") == "pickAdventure"

        for adv, n, label in [("1", 15, "CAS 1 DE 15"), ("2", 9, "CAS 1 DE 9")]:
            if page.evaluate("() => jocs.detectiu.phase") != "pickAdventure":
                page.locator('[data-action="pd-comencar"]').click()
                page.wait_for_selector('[data-action="pd-pick-aventura-1"]', timeout=15000)
            page.locator(f'[data-action="pd-pick-aventura-{adv}"]').click()
            page.wait_for_selector(".pd-head-prog", timeout=15000)
            assert page.evaluate("() => jocs.detectiu.phase") == "play"
            prog = page.locator(".pd-head-prog").inner_text()
            if label not in prog:
                errors.append(f"aventura {adv}: progrés «{prog}» ≠ «{label}»")
            page.evaluate(
                """(n) => {
          jocs.detectiu.caseIndex = n;
          render();
        }""",
                n,
            )
            page.wait_for_timeout(300)
            if not page.locator(".pd-final-title").count():
                errors.append(f"aventura {adv}: no final després de {n} casos")
            if adv == "1":
                bridge = page.locator('[data-action="pd-continua-aventura-2"]')
                if bridge.count() != 1:
                    errors.append("aventura 1: falta botó CONTINUAR NOUS MISTERIS")
                elif page.locator('[data-action="pd-back-lupa"]').count() < 1:
                    errors.append("aventura 1: falta TORNA A LA LUPA al final")
                else:
                    bridge.click()
                    page.wait_for_selector(".pd-head-prog", timeout=15000)
                    if page.evaluate("() => jocs.detectiu.adventureId") != "2":
                        errors.append("pont av1: adventureId no és 2")
                    prog2 = page.locator(".pd-head-prog").inner_text()
                    if "CAS 1 DE 9" not in prog2:
                        errors.append(f"pont av1→2: progrés «{prog2}»")
                    page.evaluate(
                        """() => {
                      jocs.detectiu.caseIndex = 9;
                      render();
                    }"""
                    )
                    page.wait_for_timeout(300)
                    if not page.locator(".pd-final-title").count():
                        errors.append("aventura 2: no final després del pont")
                    if page.locator('[data-action="pd-continua-aventura-2"]').count():
                        errors.append("aventura 2: no ha de tenir pont invers")
                    page.locator('[data-action="pd-back-lupa"]').click()
                    page.wait_for_selector('[data-action="jocs-lupa-detectiu"]', timeout=8000)
                    page.locator('[data-action="jocs-lupa-detectiu"]').click()
                    page.wait_for_selector('[data-action="pd-comencar"]', timeout=8000)
                    assert page.evaluate("() => jocs.detectiu.phase") == "prep"
                    browser.close()
                    server.shutdown()
                    if errors:
                        print("FAIL", *errors, sep="\n")
                        sys.exit(1)
                    print("OK: flux dues aventures, comptadors i finals")
                    return
            page.locator('[data-action="pd-back-lupa"]').click()
            page.wait_for_selector('[data-action="jocs-lupa-detectiu"]', timeout=8000)
            page.locator('[data-action="jocs-lupa-detectiu"]').click()
            page.wait_for_selector('[data-action="pd-comencar"]', timeout=8000)
            assert page.evaluate("() => jocs.detectiu.phase") == "prep"

        browser.close()
    server.shutdown()
    if errors:
        print("FAIL", *errors, sep="\n")
        sys.exit(1)
    print("OK: flux dues aventures, comptadors i finals")


if __name__ == "__main__":
    main()