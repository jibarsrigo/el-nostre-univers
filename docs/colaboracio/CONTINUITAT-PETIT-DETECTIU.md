# CONTINUITAT — EL PETIT DETECTIU

**Estat:** Branca `desenvolupament` · **24 casos** en dues aventures (**15 + 9**) · Art Jose aprovat (fons + postures + thumb Context).

## Art al repo (aprovat)

| Fitxer | Mida |
|--------|------|
| `imagenes/jocs-detectiu/jocs-detectiu-thumb-lupa.webp` | **Aprovat Context** — Rosset investigant (menú lupa + prep) |
| `imagenes/jocs-detectiu/jocs-detectiu-mesa-fons.webp` | 2400×1350 |
| `imagenes/jocs-detectiu/rosset-detectiu.webp` | 1000×1000 RGBA (neutre) |
| `rosset-detectiu-investigant/pensatiu/idea/celebrant.webp` | postures FSM |
| `imagenes/jocs-detectiu/evidencies/pista-d10-*.webp` | 800×800 (D10 pistes) |
| `imagenes/jocs-detectiu/evidencies/petjades/pista-petjada-*.webp` | 256×256 (**D07/D09** actius) |

Còpia: `docs/media/petit-detectiu/` (+ `evidencies/`). ZIP local inclou fons, Rosset i evidències D10.

## Intro (patró Ombres)

- Fase `prep` abans del joc: `dif-ready--detectiu-entry dif-ready--ombres-entry` + classes **Ombres** (`dif-ready-card`, `ombres-prep-guide`, `ombres-level-btn`).
- Títol **EL PETIT DETECTIU** · targetes daurades **PRIMERS MISTERIS** / **NOUS MISTERIS** (`pd-pick-aventura-1` / `2`) · bombeta Rosset · **COMENÇAR** (`pd-comencar`, desactivat fins triar aventura) · peu **TORNA A LA LUPA**.
- Il·lustració: `jocs-detectiu-thumb-lupa.webp` (Rosset ja al WebP; **sense overlay** duplicat).
- Al costat del globus: Rosset **investigant** petit (`ombres-prep-friend`, patró Ombres Trapelles).

## Refinament UI (02/12)

- Sense IDs a pantalla; progrés independent per aventura («CAS N DE 15» o «DE 9»).
- Motor: `composicio`, regles `exclouAtributs` / `interseccioConjunt`, petjades sota resposta, placa vertical D12.
- Columna esquerra: pregunta **just sobre** Rosset (moqueta).
- **D01:** orelles + cua + pastanaga (retalls conill).
- **D03:** silueta + fragments; Rosset **MIRA LA FORMA!**
- **D08:** distractor drac amb `personatge-drac-mapa.webp` (color; no silueta `personatge-drac.webp`).
- **D10:** ETIQUETA + REBUT (deducció estrella/cercle); tercera pista **CAPSA BUIDA** només il·lustració (`objecte`, sense capa de símbols ni regla a `reglesDeduccio`). Revelació `obj-pastisset.webp`.

## Layout (percentatges sobre escena 16:9)

Definits a `data/petit-detectiu-assets.json` → `layout`:

| Zona | Posició | Funció |
|------|---------|--------|
| `pregunta` | left 4.5%, top 5.5%, width 38% | ID, títol, pregunta, context |
| `leftColumn` | left 1.5%, bottom 0%, width 39%, height 94% | Pregunta + Rosset (z-index 6; peus damunt moqueta) |
| `clues` | 52% / 11% / 40% × 29% | 3 pistes centrades al suro |
| `answers` | 51.5% / 10% / 43% × 30% | 3 respostes al tapís lila (sense desbordament) |

Escena: `.pd-stage` omple viewport fins **88dvh** (16:9, sense límit 560px/1080px). Fons **object-fit: contain**.

## Comportament (02/12 tarda)

- **Pistes:** imatge i etiqueta amagades fins tocar; icona `jocs-ombres-lupa-prop.webp` (no emoji).
- **Respostes:** bloquejades fins **3/3** pistes descobertes (`pdAllCluesRevealed`); notify «DESCOBREIX LES 3 PISTES ABANS!» si es prova abans.
- **Rosset FSM:** neutre → investigant (≥1 pista) → idea (3 pistes) → pensatiu (error) → celebrant (victòria); precàrrega de totes les postures.
- **Victòria:** overlay lateral (gradient); Rosset celebrant visible a moqueta; **un sol** SEGÜENT CAS (footer, no al card).
- Captures: `media/petit-detectiu-revisio-composicio/*.png`.

## Animacions

- Rosset: `pd-rosset-idle` només postures neutre/investigant.
- Encert: postura celebrant + overlay lateral.
- `prefers-reduced-motion`: desactiva animacions.

## Prova local

```bash
cd /agent/repos/el-nostre-univers
python3 -m http.server 8765 --bind 0.0.0.0
```

ZIP overlay: `docs/PETIT-DETECTIU-PROTOTIP-LOCAL.zip` (inclou `imagenes/jocs-detectiu/*.webp` i `evidencies/**/*.webp`).

12 casos: `DECISIONS-12-MISTERIS-DETECTIU.md`, `INFORME-12-MISTERIS-PETIT-DETECTIU.md`, captures `media/petit-detectiu-12-casos/`.

**Casos (poliment):** D07 detall petjada (crop); D08 decor ales/no-banyes; D09 petjades XL; D11 llista-3 gran; D12 pistes vertical lluna/estrella + placa candidats.

**Final:** `pdFinalStageHtml` — HAS RESOLT TOTS ELS CASOS! / ETS UNA GRAN DETECTIU! + celebrant.

**Validació:** `docs/colaboracio/captures/` 1366×768 i 1180×820. `node docs/checks_petit_detectiu.cjs`.

## Assets substituïts / pendents ChatGPT

| Clau | Estat |
|------|--------|
| `fons-escena-casos` | **Aprovat** (ruta `jocs-detectiu-mesa-fons.webp`) |
| `rosset-detectiu-portrait` | **Aprovat** (`rosset-detectiu.webp`) |
| D10 pistes físiques | **Integrades** (`evidencies/`) |
| D03 pistes físiques, badge dedicat, lámina èxit | Encara inventari reutilitzable |
| Petjades D07/D09 | Fitxers a repo; UX comparació pendent |

## Privacitat inventari

`estrella-padrina-retrat.webp` eliminat del full Aliments ChatGPT; vegeu `PRIVACITAT-INVENTARI-ALIMENTS.md`. Fitxer encara al repo per mapa/Racó PAPA fins decisió Jose.

## Fitxers tocats (tanda art)

- `js/petit-detectiu.js`, `css/petit-detectiu.css`
- `data/petit-detectiu-assets.json`, `data/petit-detectiu-casos.json`
- `imagenes/jocs-detectiu/*` (nous)
- Inventari store (aliments, privacitat)