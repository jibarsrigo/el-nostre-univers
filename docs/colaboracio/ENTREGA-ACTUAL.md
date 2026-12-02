# ENTREGA ACTUAL — branca `desenvolupament`

**Punt d’entrada únic** · Repo: [jibarsrigo/el-nostre-univers](https://github.com/jibarsrigo/el-nostre-univers)

Flux Jose / ChatGPT / Cursor: [FLUX-JOSE-CHATGPT-CURSOR.md](FLUX-JOSE-CHATGPT-CURSOR.md) · Tasques obertes per Cursor: [INSTRUCCIONS-CURSOR-PENDENTS.md](INSTRUCCIONS-CURSOR-PENDENTS.md)

## Commit

| Camp | Valor |
|------|--------|
| **SHA complet** | _(actualitzar després del push d’aquest lot)_ |
| **SHA curt** | _idem_ |
| **Branca** | `desenvolupament` (no merge a `main`) |

## Estat actual

- **EL PETIT DETECTIU:** 12 casos, poliment final, documentació i **árbol de captures** complet per ChatGPT.
- **Sense ZIP** entre xats; revisió via raw GitHub + PNG al repo.
- **`main` / Pages** sense canvis.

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
| Flux Jose/ChatGPT/Cursor | https://raw.githubusercontent.com/jibarsrigo/el-nostre-univers/desenvolupament/docs/colaboracio/FLUX-JOSE-CHATGPT-CURSOR.md |
| Instruccions pendents Cursor | https://raw.githubusercontent.com/jibarsrigo/el-nostre-univers/desenvolupament/docs/colaboracio/INSTRUCCIONS-CURSOR-PENDENTS.md |
| Continuïtat Detectiu | https://raw.githubusercontent.com/jibarsrigo/el-nostre-univers/desenvolupament/docs/colaboracio/CONTINUITAT-PETIT-DETECTIU.md |

**Compare:** https://github.com/jibarsrigo/el-nostre-univers/compare/main...desenvolupament

## Següent encàrrec

Jose obre **ENTREGA raw** a ChatGPT; revisió visual amb la checklist. Canvis → `INSTRUCCIONS-CURSOR-PENDENTS` o xat. Merge `main` només quan Jose autoritzi.