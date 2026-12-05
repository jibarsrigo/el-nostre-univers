# Flujo Jose ↔ ChatGPT ↔ Cursor

## Hub GitHub (tot El Nostre Univers) — 2026-12-02

**Objectiu:** GitHub (`desenvolupament`) = punt comú; Jose **no** trasllada fitxers entre ChatGPT i Cursor.

| Rol | Abans de treballar | Escriure al repo (si cal) |
|-----|-------------------|---------------------------|
| **Jose** | Aprova, autoritza merge/Pages, diu «sube al repo» | — |
| **ChatGPT** | Llegeix `ENTREGA-ACTUAL.md` + `INSTRUCCIONS-CURSOR-PENDENTS.md` + `FLUX-JOSE-CHATGPT-CURSOR.md`; abans d’art nou, `GUIA-PRODUCCION-IMAGENES-CHATGPT.md` (user store / repo `docs/`) | `REVISIO-CHATGPT-*.md`, `INSTRUCCIONS-CHATGPT-PENDENTS.md` només amb autorització expressa → push via Cursor; actualitzar la guia de producció amb aprenentatges nous (§12) |
| **Cursor** | Mateixes dues instruccions + EVITAR repetir comprovacions ja OK a ENTREGA | Codi, captures, ENTREGA (SHA), `INSTRUCCIONS-CURSOR-PENDENTS.md`, FLUX |

**Arrancar o continuar xat ChatGPT:** copiar bloc sencer de `docs/colaboracio/ARRANX-CHATGPT.md` (raw) o la secció homònima d’ENTREGA.

**Privacitat:** mai qüestionaris familia, fotos privades ni REGISTRO PC al repo.

Raw arranc (quan existeixi al repo):
`https://raw.githubusercontent.com/jibarsrigo/el-nostre-univers/desenvolupament/docs/colaboracio/ARRANX-CHATGPT.md`

---

## Flux clàssic (altres temes, store, REGISTRO PC) — 2026-11-27

1. Jose copia la **resposta o proposta de ChatGPT** al xat de Cursor.
2. Cursor **analitza** (codi, fulla de ruta v4.2, GitHub) i respon a **Jose** en castellà/català clar.
3. Quan Jose demana info/text per ChatGPT, o Cursor considera que cal dir-li alguna cosa: sortida **només** com a bloc **«PROMPT PARA CHATGPT»** (plantilla sota), sense prose al voltant. ChatGPT acaba amb **«PROMPT PARA CURSOR»** (un sol bloc copiable).

**Plantilla PROMPT PARA CHATGPT (Cursor):**
```
PROMPT PARA CHATGPT — El nostre univers
---
Context / rol
Estat tècnic (main, PRs, tags si cal)
Fets i decisions recents
Límits (no codi, no etapa 3, etc.)
Instruccions concretes per a ChatGPT
---
Fin del prompt.
```
4. **Desar fitxers:** Jose no cal que ho faci manualment. Enganxa el text aquí o adjunta el fitxer → Cursor el guarda on toqui:
   - Decisions / traspàs / briefs: preferentment `/cursor/stores/user/`
   - Codi i dades del joc: repo `el-nostre-univers` només amb PR i autorització de Jose.

5. Cursor **no fusiona PRs** ni inicia etapes noves sense autorització explícita (llevat que Jose ho demani).

## Principis transversals (quan proposar o revisar)

1. Univers viu  
2. Simplicitat màgica  
3. Coherència visual i d’interacció  
4. **Integració des de l’origen** — pensar LA GRAN AVENTURA des del disseny inicial de cada activitat (no enganxar missions després).

## Criteris d’acceptació — activitat nova o revisió grossa

Comprovar abans de donar per validada (tablet Jose quan toqui codi):

| Criteri | Detall |
|---------|--------|
| Id estable | Entrada a `activitats.json` |
| Univers | Sala, hotspot, `entrada.place` |
| Objectiu i finalització **real** | Separada de celebració i botons de navegació |
| Sessió | `sessionId` per partida; dedupe; abandonament; repetició |
| Registre | `activitatCompleta(id, { sessionId, nivell? })` quan correspongui |
| Recompenses | Què va a sessió (`sessionStorage`), permanent (`remember` / records), futur missió |
| Fallback | Joc jugable si `activitats.json` falla |
| Gran Aventura | `candidataMissio` / `validadaMissio`; integració real només quan el motor existeixi |
| Varietat | No imposar nivells/estrelles/col·lecció a tots els jocs |

Referències funcionals: **Cartes** + **Ombres** (`185365ce`); **Diferències** — `PROPOSTA-DIFERENCIES-REGISTRE-ACTIVITATS.md`. Contracte: `PROPOSTA-ETAPA2-REGISTRE-ACTIVITATS.md` §11.

Etapa 3 **no** s’inicia fins els **tres** jocs (Cartes, Ombres, Diferències) alineats al contracte.

_Objectiu del projecte: LA GRAN AVENTURA (fulla de ruta v4.2)._