# MEJORA01 — Navegació des de les tres habitacions

## Regla permanent

Des de les il·lustracions principals **LLEGIM!** (`library`), **INVESTIGUEM!** (`tower`) i **INVENTEM!** (`workshop`), el botó superior **← TORNAR** del `topbar` ha d’anar **sempre al mapa** (`map`).

- No depèn de `state.previous`, `state.history` ni de l’últim lloc visitat.
- Implementació: `MEJORA01_ROOM_PLACES` + `trimHistoryForMapFromRoom()` a `js/app.js`, funció `back()`.

## Què no canvia

- Retorns contextuals d’activitats, hubs, aventures i escenes Fase 2: continuen amb `NAV_PARENT`, `leaveTo()` i accions dedicades (`end-jocs-lupa`, `qcf-hub`, etc.).
- El cas especial `attic` / LLIBRES XIUXIUEGEN es gestiona abans a `js/fase2.js` (`action('back')`).

## Proves de regressió (manual o Playwright)

Per a cadascuna de les tres habitacions:

1. `map` → habitació → **TORNAR** → `map`
2. `map` → habitació → hub → X → habitació → **TORNAR** → `map`
3. `map` → habitació → accés prep → X → habitació → **TORNAR** → `map`
4. Recorregut llarg (varies habitacions/activitats) → tornar a una habitació → **TORNAR** → `map`

Viewport recomanat: **1180×820** i **1024×600**.