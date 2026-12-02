# Flux Jose · ChatGPT · Cursor (branca `desenvolupament`)

**Objectiu:** Jose no ha de passar ZIP ni fitxers entre xats. Tot per revisar i implementar viu a GitHub.

## Punt d’entrada únic

[ENTREGA-ACTUAL.md (raw)](https://raw.githubusercontent.com/jibarsrigo/el-nostre-univers/desenvolupament/docs/colaboracio/ENTREGA-ACTUAL.md)

## Jose

1. Obre **ENTREGA** (enllaç raw) des de qualsevol sessió.
2. Si vol canvis: parla amb **ChatGPT** (revisió) o amb **Cursor** (implementació), sempre citant `desenvolupament`.
3. Només cal descarregar ZIP local si prova **tablet** amb overlay provisional (fora del flux normal).

## ChatGPT

1. Llegeix **ENTREGA** → [CONTINUITAT-PETIT-DETECTIU.md](https://raw.githubusercontent.com/jibarsrigo/el-nostre-univers/desenvolupament/docs/colaboracio/CONTINUITAT-PETIT-DETECTIU.md) → captures sota `docs/colaboracio/captures/` (URLs raw GitHub).
2. Escriu la revisió al xat (recomanat) **o** només si Jose ho demana, crea `docs/colaboracio/REVISIO-CHATGPT-YYYY-MM-DD.md` a `desenvolupament`.
3. Per pendents d’implementació estructurats, demana a Jose que copiï punts a [INSTRUCCIONS-CURSOR-PENDENTS.md](INSTRUCCIONS-CURSOR-PENDENTS.md) (secció «Com completar»).

## Cursor

1. Treball **només** a `desenvolupament` (commit + push).
2. Implementa segons [INSTRUCCIONS-CURSOR-PENDENTS.md](INSTRUCCIONS-CURSOR-PENDENTS.md) quan Jose digui literalment treballar aquest fitxer.
3. Després de cada lot: actualitza **ENTREGA** (SHA, captures, proves) i la llista de captures de revisió.

## Checklist de revisió visual (4 ítems)

| # | Què | On mirar-ho |
|---|-----|-------------|
| 1 | **Dual viewport** (1366×768 i 1180×820) | `casos/D01`…`D12-tot-revelat-*.png`, `intro/*`, `flux/final-12-casos-*.png` |
| 2 | **Lupa 3 targetes** | `flux/lupa-menu-tres-targetes-*.png` |
| 3 | **Flux D01 → final** | `casos/D01`…`D12` + `flux/final-12-casos-*.png` (+ opcional `flux/encert-D01.png`, `error-D02.png`) |
| 4 | **Coherència intro Ombres vs Detectiu** | `intro/ombres-intro-prep-*.png` vs `intro/00-intro-prep-*.png` |

Índex detallat de paths: secció **Captures per revisió ChatGPT** d’[ENTREGA-ACTUAL.md](ENTREGA-ACTUAL.md).

## Enllaços útils

- Compare `main`…`desenvolupament`: https://github.com/jibarsrigo/el-nostre-univers/compare/main...desenvolupament
- Proves locals: `node docs/checks_jocs.cjs` i `node docs/checks_petit_detectiu.cjs`