#!/usr/bin/env python3
"""Captures tablet landscape — LES CARTES ENTREMALIADES."""
from __future__ import annotations

import shutil
import threading
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
MEDIA = Path("/cursor/stores/self/media")
IMGS = ROOT / "imagenes/jocs-cartes"
W, H = 1024, 768


def start_server():
    server = ThreadingHTTPServer(
        ("127.0.0.1", 0), partial(SimpleHTTPRequestHandler, directory=str(ROOT))
    )
    port = server.server_port
    threading.Thread(target=server.serve_forever, daemon=True).start()
    return server, port


def nav_partida(page, base: str):
    page.goto(f"{base}/index.html", wait_until="networkidle")
    page.locator('[data-action="start"]').click()
    page.locator('[data-hotspot="library"]').click(force=True)
    page.locator('[data-hotspot="cards"]').click(force=True)
    page.locator('[data-action="qcf-open"]').click()
    page.locator('[data-action="qcf-prep-begin"]').click()
    page.wait_for_selector(".qcf-mesa-stage", timeout=15000)


def main():
    IMGS.mkdir(parents=True, exist_ok=True)
    MEDIA.mkdir(parents=True, exist_ok=True)
    server, port = start_server()
    base = f"http://127.0.0.1:{port}"
    partida_media = MEDIA / "cartes-entremaliades-partida-post-comencar-1024.webp"
    seleccionada_media = MEDIA / "cartes-entremaliades-carta-seleccionada-1024.webp"
    partida_repo = IMGS / "cartes-entremaliades-partida-post-comencar-1024.webp"

    try:
        with sync_playwright() as p:
            browser = p.chromium.launch()
            ctx = browser.new_context(viewport={"width": W, "height": H})
            page = ctx.new_page()
            nav_partida(page, base)
            page.wait_for_timeout(500)
            page.screenshot(path=str(partida_repo), type="webp")
            shutil.copy(partida_repo, partida_media)
            page.locator('[data-action="qcf-ready"]').click()
            page.wait_for_timeout(1100)
            page.locator('[data-qcf-slot="1"]').click()
            page.wait_for_timeout(350)
            page.screenshot(path=str(seleccionada_media), type="webp")
            browser.close()
    finally:
        server.shutdown()

    print("OK", partida_media, seleccionada_media, partida_repo)


if __name__ == "__main__":
    main()