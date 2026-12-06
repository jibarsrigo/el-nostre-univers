# ELS LLIBRES QUE XIUXIUEGEN (escala biblioteca)

## Motiu del racó
- **Mesa:** jocs de cartes (LLEGIM!).
- **Finestra:** bosc → clau i cofre (única entrada a aquesta cerca).
- **Escala:** prestatge alt → tres llibres; misteris curts per tacte.

## Abast v26 (pulit final, cache `?v=llibres26`)
- **Només** les **6** aventures existents: torrada, farina, bombolla, pedreta, manta, eruga.
- **Expansió** (`Jocs/docs/llibres-xiuxiuegen-pla-director.md`): **PAUSADA** — sense connexions, art nou ni hotspots recol·locats.

## Diàlegs (mallorquiní, majúscules/minúscules naturals)
Text a `.f2-story` amb pal lateral (`.lx-story-line`), màx. 2 línies, sense typewriter ni botó «continuar» per frase.

| Aventura | Seqüència (frase estable + ajuda ~5s inactivitat on cal) |
| --- | --- |
| Drac torrada | Ai, ai... Em pica el nas! → Acosta'm el pa! → A... A... A... → Atxim! → El meu nas fa torrades! → Ha, ha, ha! |
| Drac farina | On és la farina? → M'ajudes a cercar-la? → Era darrere meu! → Quin embolic! → Estic ben enfarinat! |
| Eriçó manta | Tenc fred... → On és la meva manta? → Ja ve la fulla! → Mmm... Que bé! → Bona nit! |
| Eriçó eruga | Qui s'ha menjat la fulla? → Mira bé la fulla! → Una eruga! → Som amics! → Podem compartir! |
| Peix bombolla | Oh! La meva pedreta! → Toca la bombolla! → Plop! → Ja la tenc! → Moltes gràcies! |
| Peix pedreta | On és la pedreta blava? → M'ajudes a trobar-la? → Ja la veig! → Aquí està! → Gràcies per ajudar-me! |

Desenlaces finals: segona frase automàtica ~2,4s (`LX_CAPTION_PHASE_MS`, reduït amb `prefers-reduced-motion`).

## Saluts de tornada
`localStorage['nostre-llibres-xiuxiuegen-v2']` — si ja s'ha completat alguna aventura del llibre, ~42% d'obertures mostren una frase ocasional (no substitueix la seqüència després del primer toc):
- **Drac:** Has tornat! / Quina alegria! / Avui també cuinam?
- **Eriçó:** Hola, amiga! / Que bé que hagis vingut! / Vols veure la meva fulla?
- **Peix:** Hola de nou! / Mira què tenc! / Vols jugar amb mi?

## Aventures i motor (v3)
- **Drac (vermell):** torrada 4 escenes + farina 3 escenes; alternança `dracRedNext`; `LX_RED_FARINA_READY`.
- **Peix (blau):** bombolla + pedreta 3 escenes; `peixBlueNext`.
- **Eriçó (verd):** manta 3 escenes + eruga 3 escenes; `ericGreenNext`.

Flags: `dracTorradaComplete`, `dracFarinaComplete`, `peixBubbleComplete`, `peixPedretaComplete`, `ericMantaComplete`, `ericErugaComplete` (+ legacy `dracComplete`, `ericComplete`, `peixComplete`).

## Navegació
- **UN ALTRE COP?**, **TORNA AL PRESTATGE**, **← BIBLIOTECA** (`bibBackBtn`).
- Repeat, prestatge i alternança verificats amb `docs/lx_six_adventures_smoke.py`.

## Balda i animacions
- Memòries: migues, fulla, cercle d'aigua quan correspon.
- Cobren vida: bombolla / fulla voladora / fum des dels lomos; pausa `visibilitychange` i `prefers-reduced-motion`.

## Hotspots (sense recol·locar en v26)
- Calibració visual **pendent** (tablet Yoga horizontal).
- Debug: `?lxDebug=1` — polígons lomos; rectangles pa, fulla, bombolla, pedreta, eruga, farina documentats a `js/llibres-xiuxiuegen.js`.
- Zones conegudes delicades: lomo verd estret; hit farina gran a la cua del drac; pedreta coordenades art 1024→viewBox 2400.

## Proves
- `python3 docs/lx_six_adventures_smoke.py` (cache `llibres26`)

Estat: **publicat** — pulit v26 (`llibres26`).