# Decisions 12 misteris — EL PETIT DETECTIU (Jose autoritzat)

**Nota (03/12/2026):** Lot ChatGPT — **15 casos** actius (D13–D15 `que-falta`, art existent, `reglesDeduccio` D13/D14/D15). Veure `data/petit-detectiu-casos.json`.

**Data:** 2 desembre 2026 · **Àmbit:** implementació local sense commit.

## Aprovat

| Tema | Decisió |
|------|---------|
| Progressió | 12 casos lineals D01→D12, 4 bandes internes (nivell 1–4), **sense** selector de nivell |
| D01 | Orelles + cua + **pastanaga** del retrat conill (no fulla genèrica) |
| Etiquetes | EL GAT, EL MOIX, EL MUSSOL (`buho` vs `moix` distints) |
| Tipus casos | D05 qui-es, D06 que-falta, D08 qui-es |
| Motor | `composicio`, `exclouAtributs`, `interseccioConjunt`, atributs `dalt-*` / `baix-*` |
| Art | Només inventari existent; petjades reservades cablejades D07/D09 |
| Mecànica UI | 3 pistes, 3 respostes, gate 3/3, poses Rosset, intro prep, sense timer |

## Deducció per cas (resum)

| Cas | Validació motor |
|-----|-----------------|
| D04, D10, D12 | `requereixAtributs` (2 regles) |
| D08 | `requereixAtributs` + `exclouAtributs` |
| D09 | `interseccioConjunt` × 2 |
| D01–D03, D05–D07, D11 | Pedagògic → només `correcteId` |
| D13 | `requereixAtributs` + `exclouAtributs` (cuina, olla, daurat) |
| D14 | `requereixAtributs` + `exclouAtributs` (calçat, mida) |
| D15 | `requereixAtributs` + `exclouAtributs` (llum, espelmes) |

## Fora d’abast

Commit, push, publicació, Màquina de frases, nous WebP, persistència nova.