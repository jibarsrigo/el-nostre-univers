# ENTREGA ACTUAL — branca `desenvolupament`

**Hub col·laboració · tot El Nostre Univers** · Repo: [jibarsrigo/el-nostre-univers](https://github.com/jibarsrigo/el-nostre-univers)

## Instrucció fixa ChatGPT

Copia l’[ARRANX-CHATGPT.md (raw)](https://raw.githubusercontent.com/jibarsrigo/el-nostre-univers/desenvolupament/docs/colaboracio/ARRANX-CHATGPT.md) en xat nou o continuat (inclou lectura ENTREGA + instruccions + FLUX).

## Flux universal

[FLUX-JOSE-CHATGPT-CURSOR.md](FLUX-JOSE-CHATGPT-CURSOR.md) · Cursor: [INSTRUCCIONS-CURSOR-PENDENTS.md](INSTRUCCIONS-CURSOR-PENDENTS.md) · ChatGPT (repo, si autoritzat): [INSTRUCCIONS-CHATGPT-PENDENTS.md](INSTRUCCIONS-CHATGPT-PENDENTS.md) · Resum: [ESTAT-COLABORACIO.md](ESTAT-COLABORACIO.md)

## estatTasques

| Activitat / àmbit | Estat | Següent |
|-------------------|--------|---------|
| **EL PETIT DETECTIU** | **Lot proposta pistes implementat** a `desenvolupament` (`6b69f39` i posteriors) | Revisió ChatGPT **EN PROVA**; captures regenerades; **pendent merge `main`** (Jose) |
| **`main` / GitHub Pages** | Merge autoritzat **02/12** (1a onada: Petit Detectiu + poliment visual) | **No** publica el lot pedagògic/revisió pistes en revisió a `desenvolupament` |
| **Hub documentació** | Flux universal + arrancada ChatGPT | Mantenir ENTREGA/SHA després de cada push |
| **Cua implementació Cursor** | Buida (lot pistes tancat) | Nou feedback → INSTRUCCIONS |
| **Altres jocs (Ombres, Dif, …)** | Estables a `main` | Només si nou CONTINUITAT-* i encàrrec explícit |

## Commit

| Camp | Valor |
|------|--------|
| **SHA complet** | `01cd44b` (lot codi pistes: àrea `6b69f39`) |
| **Branca** | `desenvolupament` (implementació lot pistes) · **sense merge** `main` en aquest lot |

## Estat actual

- **EL PETIT DETECTIU:** JSON D01–D11 segons [PROPOSTA-REVISIO-PISTES-PETIT-DETECTIU.md](PROPOSTA-REVISIO-PISTES-PETIT-DETECTIU.md) (sense retalls spoiler; D07 context pont + pistes textuals; D04 targeta amb fragments); D08/D10/D12 lògica intacta.
- **Motor/UI:** `textOnly` + `.pd-clue--text-only`; D04 `pd-card-fragment`; D11 `listText`; poliment zones targetes i D12 placa.
- **Lot en revisió (ara):** codi a `desenvolupament` (àrea commit `6b69f39`); **pendent merge Jose**; veredicte ChatGPT **EN PROVA** — encara no és públic a Pages.
- **`main` / GitHub Pages:** pot contenir un merge **anterior** del **02/12** (primera onada Petit Detectiu + lot de poliment visual); **no** inclou el lot pedagògic / revisió de pistes del commit `6b69f39` i següents.
- **Captures:** D01–D12 regenerats (`docs/pd_all_cases_capture.py`); 24 PNG casos (2 viewports). Intro/flux sense canvi de codi → captures anteriors vàlides.
- **Sense ZIP** entre xats; revisió via raw GitHub + PNG al repo.

## Proves

```text
$ node docs/checks_jocs.cjs          → exit 0
$ node docs/checks_petit_detectiu.cjs → exit 0
```

## Captures per revisió ChatGPT

Base al repo: `docs/colaboracio/captures/`  
Raw (exemple): `https://raw.githubusercontent.com/jibarsrigo/el-nostre-univers/desenvolupament/docs/colaboracio/captures/casos/D01-tot-revelat-1366x768.png`

### Checklist visual (4 ítems)

| # | Criteri | Estat |
|---|---------|--------|
| 1 | Dual viewport (1366×768 + 1180×820) casos D01–D12, intro Detectiu, final | ✅ |
| 2 | Menú Lupa amb **3 targetes** (Detectiu inclòs) | ✅ |
| 3 | Flux D01…D12 revelat + final (+ encert/error opcional) | ✅ |
| 4 | Coherència intro **Ombres** vs **Detectiu** | ✅ |

### Intro

| Fitxer | ✅ |
|--------|---|
| `intro/00-intro-prep-1366x768.png` | ✅ |
| `intro/00-intro-prep-1180x820.png` | ✅ |
| `intro/ombres-intro-prep-1366x768.png` | ✅ |
| `intro/ombres-intro-prep-1180x820.png` | ✅ |

### Flux

| Fitxer | ✅ |
|--------|---|
| `flux/lupa-menu-tres-targetes-1366x768.png` | ✅ |
| `flux/lupa-menu-tres-targetes-1180x820.png` | ✅ |
| `flux/final-12-casos-1366x768.png` | ✅ |
| `flux/final-12-casos-1180x820.png` | ✅ |
| `flux/encert-D01.png` | ✅ |
| `flux/error-D02.png` | ✅ |

### Casos D01–D12 (pistes + respostes revelades)

Per cada `D01`…`D12`:

| Patró | ✅ |
|-------|---|
| `casos/DXX-tot-revelat-1366x768.png` | ✅ (tots) |
| `casos/DXX-tot-revelat-1180x820.png` | ✅ (tots) |

Arxius sense sufix de viewport (`D07-tot-revelat.png`, etc.): còpies legacy 1366; preferir les versions amb sufix per revisió.

### Emfasi (opcional, lot anterior)

`emfasi/D07-emfasi.png` … `D12-emfasi.png`, `D08-drac-respostes-color.png` — no obligatoris per la checklist de 4 ítems.

## Informes (raw)

| Document | Raw |
|----------|-----|
| **ENTREGA (aquest)** | https://raw.githubusercontent.com/jibarsrigo/el-nostre-univers/desenvolupament/docs/colaboracio/ENTREGA-ACTUAL.md |
| Arranx ChatGPT | https://raw.githubusercontent.com/jibarsrigo/el-nostre-univers/desenvolupament/docs/colaboracio/ARRANX-CHATGPT.md |
| Flux Jose/ChatGPT/Cursor | https://raw.githubusercontent.com/jibarsrigo/el-nostre-univers/desenvolupament/docs/colaboracio/FLUX-JOSE-CHATGPT-CURSOR.md |
| Instruccions Cursor | https://raw.githubusercontent.com/jibarsrigo/el-nostre-univers/desenvolupament/docs/colaboracio/INSTRUCCIONS-CURSOR-PENDENTS.md |
| Instruccions ChatGPT | https://raw.githubusercontent.com/jibarsrigo/el-nostre-univers/desenvolupament/docs/colaboracio/INSTRUCCIONS-CHATGPT-PENDENTS.md |
| Estat col·laboració | https://raw.githubusercontent.com/jibarsrigo/el-nostre-univers/desenvolupament/docs/colaboracio/ESTAT-COLABORACIO.md |
| Continuïtat Detectiu | https://raw.githubusercontent.com/jibarsrigo/el-nostre-univers/desenvolupament/docs/colaboracio/CONTINUITAT-PETIT-DETECTIU.md |
| **Informe pedagògic pistes** | https://raw.githubusercontent.com/jibarsrigo/el-nostre-univers/desenvolupament/docs/colaboracio/INFORME-PISTES-PEDAGOGIA-PETIT-DETECTIU.md |
| **Proposta revisió pistes D01–D12** | https://raw.githubusercontent.com/jibarsrigo/el-nostre-univers/desenvolupament/docs/colaboracio/PROPOSTA-REVISIO-PISTES-PETIT-DETECTIU.md |

**Compare:** https://github.com/jibarsrigo/el-nostre-univers/compare/main...desenvolupament

## Següent encàrrec

Jose obre **ENTREGA raw** a ChatGPT; revisió visual amb la checklist. Canvis → `INSTRUCCIONS-CURSOR-PENDENTS` o xat. Merge `main` només quan Jose autoritzi.