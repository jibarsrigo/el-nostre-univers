# ENTREGA ACTUAL — branca `desenvolupament`

**Punt d’entrada per Jose / ChatGPT** · Repo: [jibarsrigo/el-nostre-univers](https://github.com/jibarsrigo/el-nostre-univers)

## Commit

| Camp | Valor |
|------|--------|
| **SHA complet** | _(actualitzar després del push — veure [commits desenvolupament](https://github.com/jibarsrigo/el-nostre-univers/commits/desenvolupament)_) |
| **SHA curt** | _idem_ |
| **Branca** | `desenvolupament` (no merge a `main`) |

## Estat actual

- **EL PETIT DETECTIU** — 12 casos D01–D12, regressions visuals + post-validació ChatGPT.
- **Thumb** `jocs-detectiu-thumb-lupa.webp` aprovat Context (Rosset investigant).
- **D08** distractor drac: `personatge-drac-mapa.webp` (color).
- Captures de validació al repo (`docs/colaboracio/captures/`).
- **`main`** sense canvis · **Pages** no actualitzat.

## Decisions adoptades

Veure [DECISIONS-12-MISTERIS-DETECTIU.md](DECISIONS-12-MISTERIS-DETECTIU.md) i [CONTINUITAT-PETIT-DETECTIU.md](CONTINUITAT-PETIT-DETECTIU.md).

## Fitxers clau (darrer lot)

| Àmbit | Fitxers |
|-------|---------|
| Codi | `data/petit-detectiu-casos.json`, `imagenes/jocs-detectiu/jocs-detectiu-thumb-lupa.webp` |
| Proves | `docs/checks_petit_detectiu.cjs` |
| Docs | `docs/colaboracio/ENTREGA-ACTUAL.md`, `CONTINUITAT-PETIT-DETECTIU.md` |
| Captures | `docs/colaboracio/captures/**/*.png` |

## Captures (repo, sense adjunts)

Base: `docs/colaboracio/captures/` — viewport 1366×768, pistes + respostes revelades on aplica.

| Prioritat | Ruta |
|-----------|------|
| Intro | `intro/00-intro-prep.png` |
| **D07** | `casos/D07-tot-revelat.png`, `emfasi/D07-emfasi.png` |
| **D08** (drac color) | `casos/D08-tot-revelat.png`, `emfasi/D08-emfasi.png` |
| **D09** | `casos/D09-tot-revelat.png`, `emfasi/D09-emfasi.png` |
| **D11** | `casos/D11-tot-revelat.png`, `emfasi/D11-emfasi.png` |
| **D12** | `casos/D12-tot-revelat.png`, `emfasi/D12-emfasi.png` |
| Flux | `flux/encert-D01.png`, `flux/error-D02.png`, `flux/final-12-casos.png` |

Raw (exemple): `https://raw.githubusercontent.com/jibarsrigo/el-nostre-univers/desenvolupament/docs/colaboracio/captures/casos/D12-tot-revelat.png`

## Informes (raw GitHub)

| Document | Raw |
|----------|-----|
| Aquest fitxer | https://raw.githubusercontent.com/jibarsrigo/el-nostre-univers/desenvolupament/docs/colaboracio/ENTREGA-ACTUAL.md |
| Continuïtat | https://raw.githubusercontent.com/jibarsrigo/el-nostre-univers/desenvolupament/docs/colaboracio/CONTINUITAT-PETIT-DETECTIU.md |
| Decisions | https://raw.githubusercontent.com/jibarsrigo/el-nostre-univers/desenvolupament/docs/colaboracio/DECISIONS-12-MISTERIS-DETECTIU.md |
| Informe 12 | https://raw.githubusercontent.com/jibarsrigo/el-nostre-univers/desenvolupament/docs/colaboracio/INFORME-12-MISTERIS-PETIT-DETECTIU.md |
| Llista publicació | https://raw.githubusercontent.com/jibarsrigo/el-nostre-univers/desenvolupament/docs/colaboracio/LLISTA-PUBLICACIO-PETIT-DETECTIU.md |
| Viabilitat branca | https://raw.githubusercontent.com/jibarsrigo/el-nostre-univers/desenvolupament/docs/colaboracio/VIABILITAT-BRANCA-DESENVOLUPAMENT-CHATGPT.md |

**Compare:** https://github.com/jibarsrigo/el-nostre-univers/compare/main...desenvolupament

## Proves

```text
$ node docs/checks_jocs.cjs
OK: jocs hub, comptar, puzle, poció, ombres, diferencies.
(exit 0)

$ node docs/checks_petit_detectiu.cjs
OK: petit detectiu — 12 casos, assets, thumb/fons/rosset, jocs.js, D08 drac color.
(exit 0)
```

## Problemes pendents

| Tema | Nota |
|------|------|
| Tablet Jose | Prova real landscape. |
| Merge `main` / Pages | Només amb autorització Jose. |
| Placeholders art | `placeholdersPendentChatGPT` a assets.json (no al repo). |
| D08 emfasi històric | `emfasi/D08-drac-respostes-color.png` pot ser pre-fix; confiar en `casos/D08-tot-revelat.png` post-fix. |

## Següent encàrrec

1. ChatGPT/Jose revisen captures + raw JSON/casos.
2. Tablet i merge quan Jose ho autoritzi.
3. Opcional: check Playwright e2e Petit Detectiu al CI.