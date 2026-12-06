# Motors i recursos tècnics reutilitzables — El Nostre Univers

| Camp | Valor |
| --- | --- |
| **Font de veritat** | Aquest fitxer al **repo GitHub** (`main` + mirall a `desenvolupament` quan Jose sincronitzi branques). |
| **Última revisió** | 2026-12-06 (Europe/Madrid) · Cursor, lot post–Bola BM-1…4 (`main` @ bola `c841632`). |
| **Públic** | Jose, **ChatGPT** (revisió/planificació), **Cursor** (implementació). |

---

## 0. Com consultar i actualitzar (obligatori)

### Qui ha de llegir-ho

| Rol | Quan |
| --- | --- |
| **Cursor** | Abans de **qualsevol activitat nova** a torre/INVESTIGUEM, biblioteca o menú jocs; abans d’inventar un patró UI o de dades que ja existeixi aquí. |
| **ChatGPT** | Amb [ENTREGA-ACTUAL.md](colaboracio/ENTREGA-ACTUAL.md) i FLUX; en planificar telescopi, mapa, nous accessos torre o ampliacions. |
| **Jose** | Per validar si una idea encaixa en un motor existent o cal peces noves. |

### Com s’actualitza

1. **Cursor** — En el mateix lot (o commit immediat posterior) que introdueix o formalitza un motor reutilitzable: edita **aquest fitxer** (nova fila a la taula §2, o nota al motor afectat). Indica `docs/colaboracio/ENTREGA-ACTUAL.md` si canvia l’estat global.
2. **ChatGPT** — No edita el repo directament. Escriu propostes a `docs/colaboracio/INSTRUCCIONS-CHATGPT-PENDENTS.md` o `REVISIO-CHATGPT-*.md` (secció «Motors»); Jose autoritza; **Cursor** aplica els canvis aquí.
3. **Conflicte** — Si un document del Context (plan director, auditoria) contradiu aquest fitxer, **manda aquest document** per a implementació; el plan director és creatiu, aquest és **inventari tècnic**.

Raw GitHub (ChatGPT):

- `main`: `https://raw.githubusercontent.com/jibarsrigo/el-nostre-univers/main/docs/MOTORS-RECURSOS-REUTILITZABLES.md`
- `desenvolupament`: mateixa ruta a la branca col·laboració (ha de estar alineada després del push).

---

## 1. Núcle del lloc (mapa i sales)

| Motor | Fitxers | Descripció | Reutilitzar per |
| --- | --- | --- | --- |
| **Mapa global + hotspots SVG** | `js/app.js` (`hotspots`, `FIREFLY`, `art()`, `renderF1`) | Il·lustració 1672×941, rects clicables, fireflies. | Noves sales al mapa (ja: biblioteca, torre, taller). |
| **Navegació F1** | `app.js` (`nav`, `go`, `back`, `SCENES`, `actionF1`) | Escenes narratives curtes (llibre, cofre, telescopi legacy…). | Fallback quan JSON d’activitat V1 falla. |
| **Torre INVESTIGUEM** | `app.js` + `js/fase2.js` (hotspots extra) | Hotspots `telescope`, `orb`, `chest`, `map`, `nest`, `lupa`, `pairs`, `words`, `owl`→school. | Qualsevol accés nou: afegir hotspot + intercept (`hotspot` wrap) o menú. |
| **Mapa mural torre** | `mapView()` → `mapstudy` | `mapa.webp` sencer; hub LLEGIM / INVENTEM (F1). | Futur mapa interactiu §plan director — **no** substituir sense disseny. |
| **Fase 2 campanya** | `js/fase2.js`, `fase3.js` | Escola, quest, niu legacy, pairs, words, bosc biblioteca. | Narrativa transversal; separar de motors de joc registrats. |

**Recurs gràfic compartit:** `imagenes/mapa.webp` (telescopi legacy crop, finestres, pont).

---

## 2. Contractes UI transversals

| Motor | Fitxers / classes | Regles |
| --- | --- | --- |
| **Pantalla d’accés sala** | `.dif-ready`, `.dif-ready-card`, `.ombres-prep-*`, `docs/pantalla-acces-sala.md` (store) | Fons sala; marc daurat; demo; Rosset; CTA **groc** principal; secundari **lila**; `← TORNAR` fora del card (torre: lila amb fletxa). Usat per: Ombres, Dif, Bola, Telescopi, Detectiu, Traductor prep. |
| **Botons acció** | `.f2-btn`, `.choice`, variants `primary` / `secondary` | Groc/daurat = CTA principal; lila/violeta = tornar / secundari. |
| **Escenari 16:9 jugable** | `.bm-stage`, motius similars PD/Dif | Base + capes %; tablet horitzontal prioritària. |
| **Barra estrelles (4)** | `jocs.js` / contracte store `contracte-estrelles-nivell.md` | Progrés nivell/sessió; no obligatori a tots els jocs. |
| **Topbar** | `topbar()`, `pill` | TORNAR / INICI / ? / pantalla completa. |

---

## 3. Motors de dades + activitat

| Motor | Fitxers | API / patró | Activitats |
| --- | --- | --- | --- |
| **Registre activitats** | `data/activitats.json`, `js/activitats.js` | `activitatCompleta(id, { sessionId, nivell?, … })`, `activitatsSessionId()` | Cartes, Ombres, Dif, Monstre, **bola-magica**, **telescopi**, **mirador-bosc** (files JSON poden anar per davant del record `remember`). |
| **Progrés legacy** | `remember(key)`, `state.unlocked` | Claus històriques (`telescope`, `crystal`, `jocs-ombres`…) | Convivència amb registre nou. |
| **Gran Aventura** | `js/granaventura.js`, `js/missions.js` | `candidataMissio` / `validataMissio` a JSON | Monstre validat; resta candidats. |
| **Fetch JSON + fallback** | Patró a mòduls per activitat | `fetch(data/….json)` → si falla, escena F1 o missatge | Bola, Telescopi, Mirador, Ombres, Dif, PD. |

---

## 4. Activitats per mòdul (inventari)

### 4.1 Torre · INVESTIGUEM (exploració)

| Activitat | Motor | JSON | CSS | Checks | Notes |
| --- | --- | --- | --- | --- | --- |
| **La Bola Màgica** | `js/bola-magica.js` | `data/bola-magica.json` | `css/bola-magica.css` | `docs/checks_bola_magica.cjs` | Hub 4 modes; hotspots %; cartelas crema; cache `bola32`. |
| **El Telescopi** | `js/telescopi.js` | `data/telescopi.json` | `css/telescopi.css` | `docs/checks_telescopi.cjs` | Pan pointer; 6 descobriments; castell; fallback `telescopeView`. |
| **Mirador del bosc** | `js/mirador-bosc.js` | `data/mirador-bosc.json` | `css/mirador-bosc.css` | `docs/checks_mirador.cjs` | Hotspot `nest`; hub finestra + 4 racons; localStorage. |
| **Cartes** | `js/jocs.js` (`pairs`) | `data/personatges.json` | `css/fase2.css` + jocs | `docs/checks_jocs.cjs` | Memòria parelles; hotspot `pairs`. |
| **Ombres** | `js/jocs.js` | `data/ombres-trapelles.json` | `css/jocs.css` | `checks_jocs` | Llum mòbil; 4 nivells; menú `lupa`. |
| **Diferències** | `js/jocs.js` | `data/diferencies.json` | `css/jocs.css` | `checks_jocs` | 7 dif/ronda; preload; menú `lupa`. |
| **Petit Detectiu** | `js/petit-detectiu.js` | `data/petit-detectiu-casos.json` | `css/petit-detectiu.css` | `docs/checks_petit_detectiu.cjs` | Pistes, crop, regles deducció; menú `lupa`. |

### 4.2 Biblioteca

| Activitat | Motor | Checks |
| --- | --- | --- |
| **Monstre menja paraules** | `js/fase2.js` + hub `jocs.js` | `checks_jocs` |
| **Traductor màgic** | `js/traductor-magic.js` | `checks_jocs` |
| **Màquina de frases** | `js/maquina-frases.js` | `docs/checks_maquina-frases.cjs` |
| **Els llibres que xiuxiuegen** | `js/llibres-xiuxiuegen.js` | `docs/lx_six_adventures_smoke.py` |
| **Contes** | `js/contes.js` | — |

### 4.3 Patrons mecànics extractables

| Patró | On viu | Reutilitzar per |
| --- | --- | --- |
| **Pan horitzontal 0–1** | `telescopi.js` (`telPanBind`, `panFrac`) | Mapa scroll, finestra gran. |
| **Trobar al pan / tolerància** | `telescopi.js` (`discovers[]`) | «Buscar en la imatge», Wally. |
| **Hotspot % 1920×1080** | `bola-magica.json` + JS | Mapa taula torre, qualsevol escena fixa. |
| **Boira / raspar** | Bola mode `amaga` | Secrets tactils. |
| **Dual WebP (estat A/B)** | Bola `inreves`; telescopi normal/invertit (art) | Canvis d’estat sense CSS flip global. |
| **Parelles objecte → resultat** | Bola `disbarats` | Combinacions fixes (no motor lliure). |
| **Llum mòbil** | Ombres | Exploració foscor. |
| **Cerca 7 punts** | Diferències | Detall visual. |
| **Fases diàleg manual** | `llibres-xiuxiuegen.js` (veure `AGENTS.md` §LX) | Narrativa carta per carta sense auto-timer. |
| **Prep + hub + racó** | Mirador, Bola hub | INVESTIGUEM multi-escena. |

---

## 5. Proves automatitzades

| Tipus | Exemples | Quan executar |
| --- | --- | --- |
| **Node asserts** | `docs/checks_*.cjs` | Abans de commit d’activitat afectada. |
| **Python smoke** | `docs/lx_*.py`, `docs/pd_*.py`, `docs/bm1_viewport_playwright.js` | Després de canvis layout/hotspot; tablet com a referència. |
| **`node --check`** | `js/<mòdul>.js` | Sempre que es toqui JS. |

No duplicar QA ja marcada ✅ a ENTREGA.

---

## 6. INVESTIGUEM — mapa vs activitats (resum)

| Concepte | Implementació actual | Plan director (creatiu) |
| --- | --- | --- |
| Hub torre | Hotspots sobre `torre.webp` | 8 accessos nous + 3 conservats |
| Mapa mural (`map`) | `mapstudy` navegació F1 | Mapa interactiu / expedicions |
| Castell | Telescopi (crop + V1 revelació) vs escola F2 | «Castell del mapa» hub futur |
| Documentació creativa | Context: plan director PDF, auditoria, complement | No substitueix aquest inventari |

Veure també: `docs/investiguem-bola-magica-v1.md`, `docs/investiguem-bola-magica-proposta-tecnica-v1.md` (proposta bola).

---

## 7. Changelog d’aquest document

| Data | Canvi |
| --- | --- |
| 2026-12-06 | Creació inicial: governança, taula motors torre/biblioteca, contractes UI, patrons mecànics, enllaços checks. |