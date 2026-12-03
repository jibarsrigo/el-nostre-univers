#!/usr/bin/env python3
"""Captures i vídeos breus — LA MÀQUINA DE FER FRASES V1 (desenvolupament)."""
from __future__ import annotations

import shutil
import subprocess
import sys
import threading
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
BASE = ROOT / "docs/colaboracio/captures/maquina-frases"
VIEWPORTS = (("1366x768", 1366, 768), ("1180x820", 1180, 820))

DEMO = [
    ("grow-nus-magdalena", "nus", "grow", "magdalena"),
    ("onhead-laia-sabata", "laia", "onHead", "sabata"),
    ("rain-troc-aneguet", "troc", "rain", "aneguet"),
]


def start_server():
    server = ThreadingHTTPServer(
        ("127.0.0.1", 0), partial(SimpleHTTPRequestHandler, directory=str(ROOT))
    )
    port = server.server_port
    threading.Thread(target=server.serve_forever, daemon=True).start()
    return server, port


def nav_hub(page, base_url: str):
    page.goto(f"{base_url}/index.html", wait_until="networkidle")
    page.locator('[data-action="start"]').click()
    page.locator('[data-hotspot="library"]').click(force=True)
    page.locator('[data-hotspot="monster"]').click(force=True)
    page.wait_for_selector('[data-action="mf-open"]', timeout=20000)


def shot(page, path: Path):
    path.parent.mkdir(parents=True, exist_ok=True)
    page.screenshot(path=path, full_page=False)


def set_slots(page, who, act, obj, case_upper: bool):
    page.evaluate(
        """([who, act, obj, upper]) => {
        const mf = jocs.maquinaFrases;
        mf.phase = 'play';
        mf.caseMode = upper ? 'upper' : 'lower';
        mf.slots = { who, act, obj };
        mf.animating = false;
        mf.activeFamily = '';
        mf.sfxText = '';
        render();
    }""",
        [who, act, obj, case_upper],
    )
    page.wait_for_selector(".mf-phrase", timeout=8000)


def record_demo_video(browser, base_url: str, port: int, w: int, h: int, label, who, act, obj):
    anim_dir = BASE / "animacions"
    anim_dir.mkdir(parents=True, exist_ok=True)
    ctx = browser.new_context(
        viewport={"width": w, "height": h},
        record_video_dir=str(anim_dir),
        record_video_size={"width": w, "height": h},
    )
    page = ctx.new_page()
    nav_hub(page, f"http://127.0.0.1:{port}")
    page.locator('[data-action="mf-open"]').click()
    page.locator('[data-action="mf-prep-begin"]').click()
    set_slots(page, who, act, obj, True)
    page.locator('[data-action="mf-dona-vida"]').click()
    page.wait_for_timeout(2800)
    video = page.video
    page.close()
    ctx.close()
    if not video:
        return
    raw = anim_dir / f"_tmp-{label}.webm"
    video.save_as(raw)
    final = anim_dir / f"{label}.webm"
    raw.replace(final)
    gif = anim_dir / f"{label}.gif"
    if shutil.which("ffmpeg"):
        subprocess.run(
            [
                "ffmpeg",
                "-y",
                "-i",
                str(final),
                "-vf",
                "fps=12,scale=1180:-1:flags=lanczos",
                "-loop",
                "0",
                str(gif),
            ],
            check=False,
            capture_output=True,
        )


def run_viewport(name, w, h):
    out_dir = BASE / name
    server, port = start_server()
    base_url = f"http://127.0.0.1:{port}"
    try:
        with sync_playwright() as p:
            browser = p.chromium.launch(
                headless=True, args=["--no-sandbox", "--disable-dev-shm-usage"]
            )
            page = browser.new_page(viewport={"width": w, "height": h})
            nav_hub(page, base_url)
            shot(page, out_dir / "01-hub-monstret.png")

            page.locator('[data-action="mf-open"]').click()
            page.wait_for_selector('[data-action="mf-prep-begin"]', timeout=10000)
            shot(page, out_dir / "02-pantalla-acces.png")

            page.locator('[data-action="mf-prep-begin"]').click()
            page.wait_for_selector('[data-action="mf-case-upper"]', timeout=10000)
            shot(page, out_dir / "03-selector-lectura.png")

            set_slots(page, "nus", "grow", "tassa", True)
            shot(page, out_dir / "04-frase-majusculas.png")
            set_slots(page, "laia", "onHead", "pilota", False)
            shot(page, out_dir / "05-frase-minuscules.png")

            for tag, who, act, obj in DEMO:
                set_slots(page, who, act, obj, True)
                page.locator('[data-action="mf-dona-vida"]').click()
                page.wait_for_selector(".mf-stage--play", timeout=3000)
                page.wait_for_timeout(1200)
                shot(page, out_dir / f"06-efecte-{tag}.png")

            jocs = [
                ("nus", "grow", "magdalena"),
                ("troc", "rain", "pilota"),
                ("laia", "onHead", "corona"),
            ]
            page.evaluate(
                """() => { jocs.maquinaFrases.phrasesSeen = new Set(); jocs.maquinaFrases.celebrated = false; }"""
            )
            for who, act, obj in jocs:
                set_slots(page, who, act, obj, True)
                page.locator('[data-action="mf-dona-vida"]').click()
                page.wait_for_timeout(2500)
            page.wait_for_selector(".mf-done", timeout=8000)
            shot(page, out_dir / "07-celebracio-tres-frases.png")

            if name == "1180x820":
                for label, who, act, obj in DEMO:
                    record_demo_video(
                        browser, base_url, port, w, h, label, who, act, obj
                    )

            browser.close()
    finally:
        server.shutdown()


def main():
    BASE.mkdir(parents=True, exist_ok=True)
    for name, w, h in VIEWPORTS:
        run_viewport(name, w, h)
    print("OK: captures a", BASE)
    return 0


if __name__ == "__main__":
    sys.exit(main())