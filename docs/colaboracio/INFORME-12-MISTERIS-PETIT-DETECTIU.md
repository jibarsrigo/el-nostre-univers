# Informe implementació — 12 misteris EL PETIT DETECTIU

**Data:** 2 desembre 2026 (Madrid) · **Repo:** sense commit · **VM:** 12 casos a `data/petit-detectiu-casos.json`.

## Motor (canvis mínims)

| Fitxer | Canvi |
|--------|--------|
| `js/petit-detectiu.js` | `tipus: composicio` (`pieces[]` imatge/símbol/decor); `gran` en objecte; `pdCandMatchRules` + `exclouAtributs`, `interseccioConjunt`; respostes `mostraPetjada`, placa vertical `dalt-*`/`baix-*` |
| `css/petit-detectiu.css` | `.pd-clue-composicio`, decor (pont, sobre, ales, no-banyes, rodar, dos-llocs, targeta), `.pd-answer-footprint`, `.pd-answer-placa` |

## Unicitat (script offline)

Tots els casos amb `reglesDeduccio`: un sol candidat passa regles i coincideix amb `correcteId`. Casos sense regles: encert només per `correcteId` (deducció visual).

## Casos

| ID | Solució | Pistes | Regles |
|----|---------|--------|--------|
| D01 | conill | duo orelles, cua, pastanaga | — |
| D02 | moix | ulleres, llaç, cua | — |
| D03 | ploma | silueta, colors, punta | — |
| D04 | conill | estrella, triangle, targeta | estrella ∩ triangle |
| D05 | drac-inventem | 3 recortes | — |
| D06 | pilota | rodó, colors, rodar | — |
| D07 | cervol | pont, petjada, detall | — |
| D08 | buho | ales, no banyes, carta | ales + ¬banyes |
| D09 | gat | 2×2 petjades + esquema | intersecció |
| D10 | guineu | etiqueta, rebut, capsa | estrella ∩ cercle |
| D11 | fanalet | llista 3, mapa, ploma | — |
| D12 | buho | lluna dalt, estrella baix, carta | posicional |

## Captures

`media/petit-detectiu-12-casos/D01.png` … `D12.png` (Playwright, tablet landscape 1366×768).

## Bloquejadors / notes

- Crops D01/D05 calibrats heurísticament — revisar tablet real.
- D08: `personatge-drac.webp` com a drac amb banyes + ales (assumpció visual).
- Thumb portada: provisional si no arriba `c824dd88…webp` de Jose.

## ZIP

`PETIT-DETECTIU-PROTOTIP-LOCAL.zip` regenerat amb 12 casos + totes les webp `jocs-detectiu/`.