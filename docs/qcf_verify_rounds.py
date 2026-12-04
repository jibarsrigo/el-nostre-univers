#!/usr/bin/env python3
"""Verifica models, estat post-ocult i resolubilitat r4 (2 moviments)."""
from __future__ import annotations

import json
import sys
from collections import deque

ROUNDS = [
    {
        "round": 1,
        "model": ["luna", "estrella", "luna", "estrella"],
        "hidden": [[1, 2]],
    },
    {
        "round": 2,
        "model": ["flor", "seta", "flor", "seta"],
        "hidden": [[1, 2]],
    },
    {
        "round": 3,
        "model": ["estrella", "hoja", "seta", "luna"],
        "hidden": [[0, 3]],
    },
    {
        "round": 4,
        "model": ["estrella", "luna", "flor", "hoja", "seta"],
        "hidden": [[0, 1], [2, 4]],
    },
]


def swap_pair(order: list[str], a: int, b: int) -> list[str]:
    n = list(order)
    n[a], n[b] = n[b], n[a]
    return n


def apply_hidden(model: list[str], pairs: list[list[int]]) -> list[str]:
    o = list(model)
    for a, b in pairs:
        o = swap_pair(o, a, b)
    return o


def min_pair_swaps(start: list[str], target: list[str]) -> int | None:
    s = tuple(start)
    t = tuple(target)
    if s == t:
        return 0
    q: deque[tuple[tuple[str, ...], int]] = deque([(s, 0)])
    seen = {s}
    n = len(start)
    while q:
        state, d = q.popleft()
        for a in range(n):
            for b in range(a + 1, n):
                lst = list(state)
                lst[a], lst[b] = lst[b], lst[a]
                ns = tuple(lst)
                if ns == t:
                    return d + 1
                if ns not in seen:
                    seen.add(ns)
                    q.append((ns, d + 1))
    return None


def main() -> int:
    errs: list[str] = []
    report: dict = {"rounds": []}
    for rd in ROUNDS:
        post = apply_hidden(rd["model"], rd["hidden"])
        entry = {
            "round": rd["round"],
            "model": rd["model"],
            "hidden": rd["hidden"],
            "postHidden": post,
        }
        if rd["round"] == 4:
            moves = min_pair_swaps(post, rd["model"])
            entry["minMovesToWin"] = moves
            if moves != 2:
                errs.append(f"r4 min moves {moves}, expected 2")
        report["rounds"].append(entry)
    report["ok"] = not errs
    report["errors"] = errs
    print(json.dumps(report, indent=2))
    return 1 if errs else 0


if __name__ == "__main__":
    sys.exit(main())