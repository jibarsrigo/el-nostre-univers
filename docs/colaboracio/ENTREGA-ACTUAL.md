# ENTREGA ACTUAL — branca `desenvolupament`

**Punt d’entrada per Jose / ChatGPT** · Repo: [jibarsrigo/el-nostre-univers](https://github.com/jibarsrigo/el-nostre-univers)

## Commit

| Camp | Valor |
|------|--------|
| **SHA complet** | _(veure capçalera d’aquest lot després del push)_ |
| **SHA curt** | _idem_ |
| **Branca** | `desenvolupament` (no merge a `main`) |

## Estat actual

- **12 casos** + poliment final composició, intro, casos D07–D12, pantalla final agència.
- Intro: thumb aprovat **sense** overlay Rosset; Rosset petit al costat del globus (Ombres).
- Layout suro/taulell recentrat (`petit-detectiu-assets.json`).
- Final: escena agència + Rosset celebrant, texts José, **TORNA A LA LUPA**.

## Fitxers del lot (poliment final)

- `css/petit-detectiu.css`, `js/petit-detectiu.js`
- `data/petit-detectiu-casos.json`, `data/petit-detectiu-assets.json`
- `docs/checks_petit_detectiu.cjs`
- `docs/colaboracio/captures/**` (1366×768 i 1180×820)
- `docs/colaboracio/CONTINUITAT-PETIT-DETECTIU.md`, aquest fitxer

## Captures

Base: `docs/colaboracio/captures/`

| Prioritat | Ruta (1366×768) | Tablet (1180×820) |
|-----------|-----------------|-------------------|
| Intro | `intro/00-intro-prep.png` | `intro/00-intro-prep-1180x820.png` |
| D07–D12 | `casos/D0X-tot-revelat.png` | `casos/D0X-tot-revelat-1180x820.png` |
| Final | `flux/final-12-casos.png` | `flux/final-12-casos-1180x820.png` |

També variants amb sufix `-1366x768.png` on cal.

## Proves

```text
$ node docs/checks_jocs.cjs
(exit 0)

$ node docs/checks_petit_detectiu.cjs
OK: petit detectiu — 12 casos, regles, assets, intro/final, D07/D08.
(exit 0)
```

## Informes (raw)

| Document | Raw |
|----------|-----|
| Aquest fitxer | https://raw.githubusercontent.com/jibarsrigo/el-nostre-univers/desenvolupament/docs/colaboracio/ENTREGA-ACTUAL.md |
| Continuïtat | https://raw.githubusercontent.com/jibarsrigo/el-nostre-univers/desenvolupament/docs/colaboracio/CONTINUITAT-PETIT-DETECTIU.md |

**Compare:** https://github.com/jibarsrigo/el-nostre-univers/compare/main...desenvolupament

## Pendents

- Tablet física Jose · merge `main` / Pages només amb autorització.

## Següent encàrrec

Revisió ChatGPT captures + merge quan Jose validi.