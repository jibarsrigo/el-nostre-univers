# ELS LLIBRES QUE XIUXIUEGEN (escala biblioteca)

## Motiu del racó
- **Mesa:** jocs de cartes (LLEGIM!).
- **Finestra:** bosc → clau i cofre (única entrada a aquesta cerca).
- **Escala:** prestatge alt → tres llibres; misteris curts per tacte.

## Aventures (v3, cache `?v=llibres25`)
- **Drac (vermell):** torrada 4 escenes + farina 3 escenes; alternança `dracRedNext`; `LX_RED_FARINA_READY`.
- **Peix (blau):** bombolla + pedreta 3 escenes; `peixBlueNext`.
- **Eriçó (verd):** manta 3 escenes + eruga 3 escenes; `ericGreenNext`.

## Persistència
`localStorage['nostre-llibres-xiuxiuegen-v2']` — flags per aventura (`dracTorradaComplete`, `dracFarinaComplete`, etc.).

## Proves
`docs/lx_six_adventures_smoke.py`, `docs/lx_drac_*_smoke.py`, `docs/lx_peix_dual_smoke.py`, `docs/lx_eric_dual_smoke.py`.

## Hotspots
Calibració visual pendents; debug `?lxDebug=1`. Lomos prestatge sense modificar en aquesta entrega.