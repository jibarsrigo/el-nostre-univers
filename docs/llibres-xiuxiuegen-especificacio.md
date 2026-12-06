# ELS LLIBRES QUE XIUXIUEGEN (escala biblioteca)

## Motiu del racó
- **Mesa:** jocs de cartes (LLEGIM!).
- **Finestra:** bosc → clau i cofre (única entrada a aquesta cerca).
- **Escala:** prestatge alt → tres llibres; misteris curts per tacte.

## Abast v27 (cache `?v=llibres27`)
- **Només** les **6** aventures existents: torrada, farina, bombolla, pedreta, manta, eruga.
- **Expansió** (`Jocs/docs/llibres-xiuxiuegen-pla-director.md`): **PAUSADA**.

## Diàlegs i cartel·les
- Text a **cartel·la** crema/daurada sobre l’escena (sense franja inferior).
- Toqui la cartel·la per avançar (fases `reading` → `playing`); sense autoavanç de la segona frase dels finals.
- Ajudes interactives **10–12 s** d’inactivitat (només en `playing`).

## Visita i persistència
- Progrés de visita: `f2.lxVisit` (memòria); es reinicia en sortir a LLEGIM.
- `localStorage['nostre-llibres-xiuxiuegen-v2']` — memòries de prestatge i alternança entre visites; desbloqueig de la 2a aventura d’un llibre només després de completar la 1a **en la visita**.

## Navegació
- Durada l’aventura: sense botons de peu; **← TORNAR** (prestatge → LLEGIM).
- Finals: **UN ALTRE COP?** (daurat) + **TORNA ALS LLIBRES** (lila).

## Hotspots
- Prestatge: tres franges verticals (blau/verd/vermell); pa, farina, pedreta, bombolla, fulla i eruga ampliats on cal.
- Debug: `?lxDebug=1` — franges + rectangles jugables etiquetats.

## Proves
- `python3 docs/lx_six_adventures_smoke.py` (cache `llibres27`)

Estat: **en branca** `desenvolupament/llibres27` — pendent autorització de commit de Jose.