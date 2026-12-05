#!/usr/bin/env python3
"""Repara cantons inferiors del dors (or, sense negre) des de l'art font store."""
from __future__ import annotations

import math
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
SRC = Path('/cursor/stores/bc-74a35695-b8d9-435d-bdac-5be89ddcd6ff/media/carta-revers-llegin-mesa.webp')
OUT_V = ROOT / 'imagenes/cartes-dors-mesa.webp'
OUT_H = ROOT / 'imagenes/cartes-dors.webp'

WEDGE_HARD = 34
WEDGE_SOFT = 56
DARK_MAX = 88


def corner_dist(x: int, y: int, corner: str, w: int, h: int) -> float:
    cx, cy = {
        'TL': (0, 0),
        'TR': (w - 1, 0),
        'BL': (0, h - 1),
        'BR': (w - 1, h - 1),
    }[corner]
    return math.hypot(x - cx, y - cy)


def border_gold(im: Image.Image, corner: str) -> tuple[int, int, int, int]:
    w, h = im.size
    if corner == 'BL':
        coords = [(16, h - 3), (28, h - 6), (40, h - 4)]
    elif corner == 'BR':
        coords = [(w - 17, h - 3), (w - 29, h - 6), (w - 41, h - 4)]
    elif corner == 'TL':
        coords = [(16, 3), (28, 6), (40, 4)]
    else:
        coords = [(w - 17, 3), (w - 29, 6), (w - 41, 4)]
    px = im.load()
    rs = gs = bs = 0
    for x, y in coords:
        r, g, b, a = px[x, y]
        rs += r
        gs += g
        bs += b
    n = len(coords)
    return rs // n, gs // n, bs // n, 255


def fix_bottom_corners(im: Image.Image) -> int:
    w, h = im.size
    px = im.load()
    changed = 0
    gold_bl = border_gold(im, 'BL')
    gold_br = border_gold(im, 'BR')
    gold_tl = border_gold(im, 'TL')

    for y in range(h):
        for x in range(w):
            for corner, gold in (('BL', gold_bl), ('BR', gold_br)):
                dist = corner_dist(x, y, corner, w, h)
                if dist > WEDGE_SOFT:
                    continue
                if corner == 'BL' and (x > WEDGE_SOFT + 20 or y < h - WEDGE_SOFT - 20):
                    continue
                if corner == 'BR' and (x < w - WEDGE_SOFT - 20 or y < h - WEDGE_SOFT - 20):
                    continue
                r, g, b, a = px[x, y]
                m = max(r, g, b)
                if dist <= WEDGE_HARD:
                    newp = gold
                elif m >= DARK_MAX:
                    continue
                else:
                    # barreja suau cap a or de la vora (evita porpra del floritxo)
                    t = (WEDGE_SOFT - dist) / (WEDGE_SOFT - WEDGE_HARD)
                    newp = (
                        int(r + (gold[0] - r) * t),
                        int(g + (gold[1] - g) * t),
                        int(b + (gold[2] - b) * t),
                        a,
                    )
                if newp != (r, g, b, a):
                    px[x, y] = newp
                    changed += 1

    # simetria fina: copia només la corona exterior del TL al BL quan encara és fosca
    size = WEDGE_SOFT + 6
    tl = im.crop((0, 0, size, size))
    tlf = tl.transpose(Image.Transpose.FLIP_TOP_BOTTOM)
    bl = im.crop((0, h - size, size, h))
    tlp = tlf.load()
    blp = bl.load()
    for ly in range(size):
        for lx in range(size):
            if corner_dist(lx, h - size + ly, 'BL', w, h) > WEDGE_HARD:
                continue
            if max(blp[lx, ly][:3]) >= DARK_MAX:
                blp[lx, ly] = tlp[lx, ly]
                changed += 1
    im.paste(bl, (0, h - size))

    tr = im.crop((w - size, 0, w, size))
    trf = tr.transpose(Image.Transpose.FLIP_TOP_BOTTOM)
    br = im.crop((w - size, h - size, w, h))
    trp = trf.load()
    brp = br.load()
    for ly in range(size):
        for lx in range(size):
            gx = w - size + lx
            gy = h - size + ly
            if corner_dist(gx, gy, 'BR', w, h) > WEDGE_HARD:
                continue
            if max(brp[lx, ly][:3]) >= DARK_MAX:
                brp[lx, ly] = trp[lx, ly]
                changed += 1
    im.paste(br, (w - size, h - size))

    # sanity: cap or superior envies al mirall (barreja cap a TL si massa groc interior)
    return changed


def build(rotate_270: bool, out: Path) -> int:
    im = Image.open(SRC).convert('RGBA')
    if rotate_270:
        im = im.transpose(Image.Transpose.ROTATE_270)
        assert im.size == (640, 800)
    else:
        assert im.size == (800, 640)
    changed = fix_bottom_corners(im)
    im.save(out, 'WEBP', quality=94, method=6)
    return changed


if __name__ == '__main__':
    cv = build(True, OUT_V)
    ch = build(False, OUT_H)
    print('OK fix dors', {'vertical': cv, 'horizontal': ch, 'mesa': OUT_V, 'horiz': OUT_H})