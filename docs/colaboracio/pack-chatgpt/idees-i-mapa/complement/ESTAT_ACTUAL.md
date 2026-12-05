# Estat actual — El nostre univers

**Actualitzat:** 28 novembre 2026, ~12:05 (Europe/Madrid)  
**Web pública (tablet):** https://jibarsrigo.github.io/el-nostre-univers/

## Main, desplegament i restauració

| | |
|---|---|
| **Commit `main`** | `afa8356` (merge #94 etapa 5b) |
| **GitHub Pages** | Run **#128** sobre `afa8356` — **success** (27/11, ~21:15 Madrid) |
| **Coincidència local ↔ Pages** | **127 fitxers** verificats (24 de `index.html` + 103 dades/imatges referenciades) — hash idèntic |
| **Tag pre-5b** | `estable-pre-etapa5b-2026-11-27` → `6eeff13` |
| **Tag post-5b** | `estable-etapa5b-2026-11-27` → `afa8356` |
| **Tag celebracions** | `estable-celebracions-jocs-2026-11-27` → `beaee57` |
| **Tag etapa 3** | `estable-etapa3-2026-11-27` → `7bf6894` |

## Verificació publicació (Jose — prova tablet)

**No calia cap merge addicional:** tot el treball aprovat fins avui ja és a `main` i coincideix amb Pages.

| Àmbit | Estat a la web | Detall comprovat (automàtic + dades) |
|--------|----------------|--------------------------------------|
| **Cartes dels amics** | PUBLICAT | 4 nivells (`exploradora`→`mestra-magia`); 20 personatges al catàleg; celebracions UX #85 |
| **Les ombres trapelles** | PUBLICAT | 15 siluetes/objectius; 4 nivells; textos de celebració al JSON |
| **Troba les 7 diferències** | PUBLICAT | **5 escenes** (biblioteca, taller, torre, bosc, cuina); 3 rondes/sessió lliure; celebracions UX #84 |
| **LA GRAN AVENTURA** | PUBLICAT (5b) | Hub + cartes + dia 1 (`ga-dia-001`); festa `GRÀCIES PER AJUDAR-NOS!`; mode missió als 3 pilots |
| **EL RACÓ DE PAPA** | PUBLICAT (4) | `racopapa.js` a Pages; 7 toques + codi PAPA (#92) |

**Regressió (local `main`):**

- `node docs/checks.cjs` → **308** OK (etapes 3–4, GA 5a, navegació fase 4)
- `node docs/checks_gran_aventura_5b.cjs` → OK
- `node docs/checks_ga_mission_session.cjs` → OK
- `node docs/checks_jocs.cjs` → OK
- `node docs/checks_activitats.cjs` + `checks_activitats_runtime.cjs` → OK

**Límit de la verificació automàtica:** no substitueix la prova manual a tablet (tacte, lectura, persistència `localStorage` entre sessions, backup RACÓ). Jose valida a la tablet.

**PR obert sense contingut pendent:** només #60 (regla de treball).

## Etapes al repo

| Etapa | Estat |
|-------|--------|
| 0–4 | Tancades / PUBLICADO |
| 5a–5b | PUBLICADO a `main` (#93, #94) |
| **Etapa 5 (global)** | **OBERTA** — dies 2–7, cartes il·lustrades, nova aventura, INVENTEM, etc. (`PENDIENTES-GRAN-AVENTURA-v1.md`) |

## Consell tablet

Si la tablet havia obert la web abans del merge #94: **refresc forçat** o tanca la pestanya per carregar `afa8356`.

## Catàleg d’inspiració (user store)

- **28/11/2026:** `CATALOGO-INSPIRACION-EL-NOSTRE-UNIVERS.md` (~2010 línies, text complet + apèndix + anex roadmap 0/18) i `CATALOGO-INDICE.md`. Prioritat a `FUENTES-PENDIENTES.md` (fila 4b). Inspiració, no autoritza implementació.

**Recapitulació:** `RECAP-BALANCE-2026-11-27.md`