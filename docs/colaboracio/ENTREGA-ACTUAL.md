# ENTREGA ACTUAL — branca `desenvolupament`

**Punt d’entrada per Jose / ChatGPT** · Repo: [jibarsrigo/el-nostre-univers](https://github.com/jibarsrigo/el-nostre-univers)

## Commit

| Camp | Valor |
|------|--------|
| **SHA complet** | `859add3de93462aae320f9e77907879132f5782f` |
| **SHA curt** | `859add3` |
| **Branca** | `desenvolupament` (no merge a `main`) |

> Si el SHA del fitxer i el de GitHub difereixen en 1 amend d’ENTREGA, preval el commit visible a [desenvolupament](https://github.com/jibarsrigo/el-nostre-univers/commits/desenvolupament).

## Estat actual

- **EL PETIT DETECTIU** integrat a la torre (Lupa → targeta thumb + intro prep).
- **12 casos** actius D01–D12 (`data/petit-detectiu-casos.json`).
- Regressions visuals Jose (intro thumb + Rosset investigant, patró Ombres, lupa WebP, layout suro/taulell, Rosset sobre moqueta, context llegible).
- **`main`** sense canvis · **GitHub Pages** no afectat (publica `main`).

## Decisions adoptades

Resum a [DECISIONS-12-MISTERIS-DETECTIU.md](DECISIONS-12-MISTERIS-DETECTIU.md): 12 casos lineals, sense selector de nivell; mecànica 3 pistes / 3 respostes / gate 3/3; tipus `composicio`, `exclouAtributs`, `interseccioConjunt`; art només inventari aprovat; D10 capsa sense símbols a la tercera pista.

Detall continuïtat UI: [CONTINUITAT-PETIT-DETECTIU.md](CONTINUITAT-PETIT-DETECTIU.md).

## Fitxers d’aquest commit (27)

```
.gitignore
css/petit-detectiu.css
data/petit-detectiu-assets.json
data/petit-detectiu-casos.json
docs/colaboracio/CONTINUITAT-PETIT-DETECTIU.md
docs/colaboracio/DECISIONS-12-MISTERIS-DETECTIU.md
docs/colaboracio/ENTREGA-ACTUAL.md
docs/colaboracio/INFORME-12-MISTERIS-PETIT-DETECTIU.md
docs/colaboracio/LLISTA-PUBLICACIO-PETIT-DETECTIU.md
docs/colaboracio/VIABILITAT-BRANCA-DESENVOLUPAMENT-CHATGPT.md
imagenes/jocs-detectiu/** (fons, thumb, 5 postures Rosset, D10 + petjades)
index.html
js/jocs.js
js/petit-detectiu.js
```

(No s’inclou `PETIT-DETECTIU-PROTOTIP-LOCAL.zip` — .gitignore.)

## Informes (raw GitHub)

Substitueix `desenvolupament` si cal:

| Document | Raw |
|----------|-----|
| Aquest fitxer | https://raw.githubusercontent.com/jibarsrigo/el-nostre-univers/desenvolupament/docs/colaboracio/ENTREGA-ACTUAL.md |
| Continuïtat | https://raw.githubusercontent.com/jibarsrigo/el-nostre-univers/desenvolupament/docs/colaboracio/CONTINUITAT-PETIT-DETECTIU.md |
| Informe 12 misteris | https://raw.githubusercontent.com/jibarsrigo/el-nostre-univers/desenvolupament/docs/colaboracio/INFORME-12-MISTERIS-PETIT-DETECTIU.md |
| Decisions | https://raw.githubusercontent.com/jibarsrigo/el-nostre-univers/desenvolupament/docs/colaboracio/DECISIONS-12-MISTERIS-DETECTIU.md |
| Llista publicació | https://raw.githubusercontent.com/jibarsrigo/el-nostre-univers/desenvolupament/docs/colaboracio/LLISTA-PUBLICACIO-PETIT-DETECTIU.md |
| Viabilitat branca | https://raw.githubusercontent.com/jibarsrigo/el-nostre-univers/desenvolupament/docs/colaboracio/VIABILITAT-BRANCA-DESENVOLUPAMENT-CHATGPT.md |

**Compare** `main`…`desenvolupament`: https://github.com/jibarsrigo/el-nostre-univers/compare/main...desenvolupament

## Proves

```text
$ node docs/checks_jocs.cjs
OK: jocs hub, comptar, puzle, poció, ombres, diferencies.
(exit 0)
```

No hi ha encara un check automatitzat específic de Petit Detectiu al script; validació visual: captures agent store (no al repo).

## Problemes pendents

| Tema | Nota |
|------|------|
| Tablet Jose | Cal reproduir en dispositiu real (1366×768 i landscape tablet). |
| Merge `main` | Només amb autorització explícita de Jose. |
| GitHub Pages | No publicar fins merge a `main`. |
| Thumb definitiu | `jocs-detectiu-thumb-lupa.webp` provisional si arriba art Jose final. |

## Següent encàrrec

1. Jose / ChatGPT revisen `desenvolupament` via enllaços raw.
2. Prova torre → Lupa → Petit Detectiu (12 casos + flux final).
3. Quan validat: merge autoritzat a `main` + publicació Pages (fora d’aquest push).