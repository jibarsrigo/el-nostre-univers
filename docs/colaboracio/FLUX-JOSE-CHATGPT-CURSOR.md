# Flux Jose · ChatGPT · Cursor — **El Nostre Univers**

Hub de col·laboració al repo [jibarsrigo/el-nostre-univers](https://github.com/jibarsrigo/el-nostre-univers).  
**Objectiu:** Jose no mou fitxers entre xats; implementació i revisió viuen a GitHub.

## Branques

| Branca | Rol |
|--------|-----|
| `desenvolupament` | Col·laboració per defecte: codi, docs, captures, instruccions |
| `main` | Producció Jose + **GitHub Pages** (merge **només** amb autorització explícita) |

## Punt d’entrada únic (tothom)

[ENTREGA-ACTUAL.md (raw)](https://raw.githubusercontent.com/jibarsrigo/el-nostre-univers/desenvolupament/docs/colaboracio/ENTREGA-ACTUAL.md)

Arrancada ràpida ChatGPT: [ARRANX-CHATGPT.md (raw)](https://raw.githubusercontent.com/jibarsrigo/el-nostre-univers/desenvolupament/docs/colaboracio/ARRANX-CHATGPT.md)

## Rols

### Jose

- Aprova direcció i **autoritza publicació** (merge a `main` / Pages).
- Obre **ENTREGA** des de qualsevol sessió (enllaç raw).
- Tria assistent: **ChatGPT** (revisió, criteri pedagògic) o **Cursor** (implementació).
- Per desar al repo text redactat per ChatGPT: ho **autoritza explícitament** i demana a Cursor el push (mai commit directe des del xat sense Jose).
- ZIP local / overlay tablet: només prova fora del flux GitHub.

### ChatGPT

- **Llegeix** abans de respondre: ENTREGA → [INSTRUCCIONS-CURSOR-PENDENTS.md](INSTRUCCIONS-CURSOR-PENDENTS.md) → aquest FLUX → **[MOTORS-RECURSOS-REUTILITZABLES.md](../MOTORS-RECURSOS-REUTILITZABLES.md)** (inventari tècnic; consultar i proposar actualitzacions) → `CONTINUITAT-*.md` de l’activitat activa → captures si n’hi ha a ENTREGA.
- **Revisa** al xat (recomanat). Si Jose ho demana i **autoritza escriure al repo**: text per a `REVISIO-CHATGPT-YYYY-MM-DD.md` i/o punts a [INSTRUCCIONS-CHATGPT-PENDENTS.md](INSTRUCCIONS-CHATGPT-PENDENTS.md); Jose encarrega a Cursor el commit/push.
- **No** demana merge a `main` ni publicació Pages sense Jose.
- **Privacitat:** no proposar pujar qüestionaris familiars, fotos privades, REGISTRO del PC; veure secció Privacitat més avall.

### Cursor

- **Abans de treballar:** llegeix ENTREGA + INSTRUCCIONS-CURSOR-PENDENTS + **[MOTORS-RECURSOS-REUTILITZABLES.md](../MOTORS-RECURSOS-REUTILITZABLES.md)**; respecta si ENTREGA diu que proves/captures ja són OK (no duplicar QA).
- **Després d’introduir o canviar un motor reutilitzable:** actualitza MOTORS-RECURSOS-REUTILITZABLES.md al mateix lot (o commit següent immediat).
- Treball **només** a `desenvolupament` (commit + push), llevat que Jose ordeni una branca `cursor/…`.
- Marca punts fets a INSTRUCCIONS-CURSOR-PENDENTS; actualitza **SHA** i resum a ENTREGA després de cada push.
- Si Jose aporta text de ChatGPT autoritzat: incorporar fitxers indicats (`REVISIO-CHATGPT-*.md`, `INSTRUCCIONS-CHATGPT-PENDENTS.md`).
- Estat compartit (opcional): [ESTAT-COLABORACIO.md](ESTAT-COLABORACIO.md).

## Privacitat (projecte sencer)

**Mai** al repo públic:

- Contingut de **REGISTRO** / notes PC Jose (`REGISTRO*`, `Info para Nuevo Chat/` — vegeu `.gitignore`).
- Qüestionaris familiars, fotos privades, `*private*`, `AgentStores/`.
- ZIP de prototip distribuïble si Jose no ho vol (`PETIT-DETECTIU-PROTOTIP-LOCAL.zip`, etc.).

Documentació de criteri (fora del repo o només resums a `colaboracio/`): si existeix `PRIVACITAT-*.md` al user store / agent store, **no** copiar dades personals; només referències de política al FLUX/ENTREGA.

## Continuïtat per activitat

Patró quan una activitat està en treball actiu:

| Fitxer | Ús |
|--------|-----|
| `docs/colaboracio/CONTINUITAT-<ACTIVITAT>.md` | Decisions UI, art, layout, proves |
| `docs/checks_*.cjs` | Scripts de verificació (si n’hi ha) |
| `docs/colaboracio/captures/` | Evidència visual per revisió |

Exemple actual: [CONTINUITAT-PETIT-DETECTIU.md](CONTINUITAT-PETIT-DETECTIU.md). Altres jocs (Ombres, Diferències, Cartes…): afegir `CONTINUITAT-*.md` quan tornin a ser focus de treball.

## Petit Detectiu — checklist captures (revisió)

| # | Criteri | Paths |
|---|---------|--------|
| 1 | Dual viewport | `captures/casos/D01`…`D12-tot-revelat-*.png`, intro, final |
| 2 | Lupa 3 targetes | `captures/flux/lupa-menu-tres-targetes-*.png` |
| 3 | Flux D01 → final | casos + `flux/final-12-casos-*.png` |
| 4 | Ombres vs Detectiu intro | `intro/ombres-intro-prep-*` vs `00-intro-prep-*` |

Detall: secció **Captures per revisió ChatGPT** d’ENTREGA.

## Enllaços

- Compare: https://github.com/jibarsrigo/el-nostre-univers/compare/main...desenvolupament
- Proves: `node docs/checks_jocs.cjs`, `node docs/checks_petit_detectiu.cjs`
- Viabilitat branca: [VIABILITAT-BRANCA-DESENVOLUPAMENT-CHATGPT.md](VIABILITAT-BRANCA-DESENVOLUPAMENT-CHATGPT.md)