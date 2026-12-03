# Instruccions Cursor — pendents (branca `desenvolupament`)

**Abans de codificar:** llegeix [ENTREGA-ACTUAL.md](ENTREGA-ACTUAL.md) (proves, captures, SHA). No repeteixis checks que ENTREGA marca com a fets.

| Camp | Valor |
|------|--------|
| **Últim SHA consultat (ENTREGA)** | _(veure ENTREGA-ACTUAL.md)_ |
| **Branca** | `desenvolupament` (avant de merge `main`) |

Arrancada ChatGPT per Jose: [ARRANX-CHATGPT.md](ARRANX-CHATGPT.md) · Flux universal: [FLUX-JOSE-CHATGPT-CURSOR.md](FLUX-JOSE-CHATGPT-CURSOR.md) · Estat resum: [ESTAT-COLABORACIO.md](ESTAT-COLABORACIO.md)

## Obertes

_(cap tasca numerada)_

## Com completar

1. ChatGPT o Jose afegeix encàrrecs numerats (`què`, `on`, `com validar`).
2. Si Jose autoritza text ChatGPT al repo, veure [INSTRUCCIONS-CHATGPT-PENDENTS.md](INSTRUCCIONS-CHATGPT-PENDENTS.md).
3. En tancar un punt: mou a **Fetes** amb data + SHA; actualitza ENTREGA i ESTAT-COLABORACIO si cal.

## Fetes

| # | Resum | SHA / data |
|---|-------|------------|
| 1–8 | Lot visual ChatGPT 02/12 (targetes, crops, D11/D12, pictogrames, intro, D10 captures, merge `main`) | `99a8942` (2025-12-02) |
| — | Hub flux + captures D01–D06, lupa, ombres intro | `22d74c6` (2025-12-02) |
| 9 | **Lot proposta pistes D01–D12** (JSON + `textOnly` + D04 fragments + captures 24 PNG) | `6b69f39` (2026-12-02) · `node docs/checks_petit_detectiu.cjs` + `checks_jocs.cjs` OK |
| 10 | **Revisió ChatGPT post-lot 6b69f39** (llista numerada 02/12): D04 fragments targeta; D03 forat/ratlles/punta CSS; D05 botó rosa; D11 listText; D02 llaç objecte; D06 ratlles; D07 frase + etiquetes; D08 ales; D09 petjades-xl; etiquetes dins targeta + tablet; captures 24 PNG regenerades | `61c6871` + `f8f31a5` (2026-12-02) |
| 11 | **Revisió final ChatGPT** — D02 llaç textOnly; D04 context targeta+petjada; D11 llista text + «HI HA EL MAPA/PLOMA»; D03 validat; D05–D09 sense canvis; captures D02/D04/D11 | `92a29a8` (2026-12-03) |

### Checklist revisió ChatGPT (ítems A–B)

| # | Criteri | ✅ |
|---|---------|---|
| A.1 | D04 pista 3: dos `pd-card-fragment` paper beix amb estrella i triangle dins; gap estret (sense rectangles buits) | ✅ |
| B.2 | D03 forat CSS (`.pd-comp-decor--forat-tauler`); sense silueta ploma | ✅ |
| B.3 | D05 BOTÓ ROSA TROBAT amb decor CSS | ✅ |
| B.4 | D11 listText «MAPA / PLOMA / FANALET» | ✅ |
| B.5 | D02 llaç com `objecte` (`dif-biblioteca-llac-llibre.webp`) | ✅ |
| B.6 | D06 ratlles multicolor CSS pista 2 | ✅ |
| B.7 | D07 `rossetFrase` «COMPARA LES PETJADES!»; text-only + PETJADA gran; respostes més grans | ✅ |
| B.8 | D08 pictograma ales més recognoscible | ✅ |
| B.9 | D09 petjades-xl ampliades | ✅ |
| B.10 | Etiquetes dins contorn targeta (`.pd-clue-label--in-card`) | ✅ |
| B.11 | D05/D08 espai resposta inferior | ✅ |
| B.12 | Poliment tablet 1180×820 + 1366×768 (captures dual) | ✅ |