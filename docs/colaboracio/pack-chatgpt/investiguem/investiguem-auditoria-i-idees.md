# INVESTIGUEM! — Auditoria tècnica, catàleg d’idees i inventari de la torre

**Data:** 4 desembre 2026 (Europe/Madrid)  
**Àmbit:** només lectura — cap canvi de codi, hotspots ni publicació des d’aquest informe.  
**Repo auditat:** `main` @ `288a191` (fast-forward després de `git fetch origin main`).  
**Fonts:** repo `/agent/repos/el-nostre-univers`; user store `/cursor/stores/user/` (`FUENTES-PENDIENTES.md`, `PENDIENTES.md`, `REGISTRO-WEB-PULIDO.md`, `MAPA-HOTSPOTS-Y-ESPACIOS-LIBRES.md`); project store `/cursor/stores/bc-74a35695-b8d9-435d-bdac-5be89ddcd6ff/` (`docs/CATALEG-DISTRIBUCIO-PER-MONS.md`, `docs/GUIA-CHATGPT-IDEES-I-IMPLEMENTACIO.md`, `uploads/PLAN_CONSOLIDADO_CURSOR_2026-12-02 (1).md`, `Jocs/docs/llibres-xiuxiuegen-pla-director.md`).

---

## 1. Resum executiu

La sala **INVESTIGUEM!** (`state.place === 'tower'`, fons `imagenes/torre.webp`, títol UI «INVESTIGUEM!») és el hub d’**observació, memòria i misteri** del mapa. Avui concentra:

- **Jocs registrats** (`data/activitats.json`): **Cartes** (`pairs`), **Ombres** i **Diferències** (via **`lupa`** → menú `jocsLupa`), més **Paraules secretes** (`words`, fora del registre d’activitats).
- **EL PETIT DETECTIU** (`jocsDetectiu`): integrat al menú de la lupa, **24 casos** (aventures `1` i `2`), **no** apareix a `activitats.json`.
- **Narrativa Fase 2:** niu (`nest`), escola del mussol (`owl` → `school` → `spell` / conill / niu), enllaços Fase 1 (telescopi, bola, cofre, mapa mural, porta petita, escales).

**`js/fase2.js`** estén hotspots Fase 1 amb `nest`, `pairs`, `words`, `lupa` i redirigeix `owl` a l’escola (no a la carta de Fase 1). **`js/jocs.js`** intercepta `lupa` i `search` (taller) i defineix el **trail de tornada** torre ↔ lupa ↔ jocs.

**Documentació de mapa** (`MAPA-HOTSPOTS…` al user store) encara marca la **lupa sense hotspot**; el codi **sí** la té des de `fase2.js` — cal sincronitzar el doc PC/store en una futura edició autoritzada.

**Debug hotspots a la torre:** **no existeix** cap query tipus `?hotspots=1` a `app.js`. Només la biblioteca (mòdul **ELS LLIBRES QUE XIUXIUEGEN**) accepta `?lxDebug=1` (`js/llibres-xiuxiuegen.js`).

**Local vs publicat:** `origin/main` i **GitHub Pages** (`jibarsrigo.github.io/el-nostre-univers`) coincideixen en commit efectiu (`index.html` inclou `llibres-xiuxiuegen.js`). Les captures **pulit26-*** al project store són evidència de poliment recent del mòdul escala (biblioteca), no d’un desfàs de la torre.

---

## 2. Índex de documents d’idees (prioritat segons `FUENTES-PENDIENTES.md`)

| Prioritat | Document | Ubicació | Rellevància INVESTIGUEM |
| --- | --- | --- | --- |
| 1 | REGISTRO (PC) | No a GitHub | Fireflies, bola del món (biblioteca), buscar a la imatge, punts pont |
| 1b | `PERFIL-FAMILIAR-PROVISIONAL.md` | User store | Orienta dificultat / mapa (no codi) |
| 4 | `PENDIENTES.md` | User store | P-001…P-029, P-OMBRES, P-DIF-* |
| 4b | Catàleg inspiració + índex | User store | Idees completes ChatGPT+Jose |
| 5 | `REGISTRO-WEB-PULIDO.md` | User store | Espejo pulit web |
| 6 | `MAPA-HOTSPOTS-Y-ESPACIOS-LIBRES.md` | User store | Hotspots torre (lleugerament desfasat en `lupa`) |
| 6b–c | PLAN ubicació activitats | User store | On col·locar jocs nous |
| 6d | `CATALEG-DISTRIBUCIO-PER-MONS.md` | Project store | Classificació A–Z, ★ torre, G01–G12 |
| — | `GUIA-CHATGPT-IDEES-I-IMPLEMENTACIO.md` | Project store | Taula INVESTIGUEM §3 |
| — | `PLAN_CONSOLIDADO…` §6 | Project store / uploads | Propostes modulars per objecte torre |
| — | `docs/FASE-2-ENTREGA.md`, `docs/FASE-4-CONTROL.md` | Repo | Escola, col·lisions hotspots corregides |
| — | `Jocs/docs/llibres-xiuxiuegen-pla-director.md` | Project store | **Biblioteca** (escala), expansió pausada — no torre |

**Workflows store:** `workflows/fi-tasca-prompt-chatgpt.md` (protocol entrega ChatGPT).

---

## 3. Catàleg d’idees (exhaustiu per fonts, sense implementar)

### 3.1 Entrades `PENDIENTES.md` (P-xxx i relacionats)

Cada entrada és **idea o en curs** llevat que digui «hecho». Encaix torre indicat quan el propi pendient o `CATALEG-DISTRIBUCIO` el suggereix.

| ID | Estat (pendent) | Resum | Encaix INVESTIGUEM / notes |
| --- | --- | --- | --- |
| **P-OMBRES-NIVELLS** | en curs | Invitació dificultat, estrelles, copy final torre | **Existeix** (`jocsOmbres`); poliment pendent |
| **P-DIF-PULIT** | en curs | Marcs entrada/sortida Diferències | **Existeix** via lupa |
| **P-DIF-CARREGA** | hecho | Precàrrega + COMENÇAR | — |
| **P-GRAN-INVENTEM** | idea | Cofre recompenses GA → taller | Transversal |
| **X-001** | idea | Reutilizar art contes en minijocs | Cartes, futurs puzles |
| **P-001** | idea | Conte protagonista la nena | Biblioteca (contes), no torre |
| **P-002** | idea | Zona puzles (variants drag) | Candidat taller / cofre / torre |
| **P-003** | en curs | Troba les diferències | **Implementat** (menú lupa) |
| **P-004** | idea | Usuari local + retos diarios | Cartell EXPLORA / GA |
| **P-005** | idea | Ossos i músculs (etiquetes cos) | **★ torre** (`CATALEG` 2.3 #11) |
| **P-006** | idea | Unir punts numerats | Escales torre / castell (A07) |
| **P-007** | idea | Seqüències lògiques | Pedres màgiques, pont |
| **P-008** | idea | Vocabulari anglès (3 paraules) | Biblioteca / mapa |
| **P-009** | idea | Instruments musicals | Taller |
| **P-010** | idea | Majúscules/minúscules | Biblioteca (Traductor) |
| **P-011** | idea | Drag-and-drop (motor comú) | P-002, P-005, etc. |
| **P-012** | idea | Vestir nena | Taller / Rosset |
| **P-013** | idea | Cal·ligrafia tablet | Taller (quadern) |
| **P-014** | idea | Memòria cares dels contes | Va de **pairs** torre; ampliació X-001 |
| **P-015** | idea | Unir punts mateix color | Taller / Rosset |
| **P-016** | idea | Rellotge (hores) | Mapa / biblioteca |
| **P-017** | idea | Laberints (traç) | **Pont** prioritat; mapa secret G06 |
| **P-018** | idea | Comptar i seqüències | Taller (comptem existeix) |
| **P-019** | idea | Sumes/restes senzilles | Castell (mates) |
| **P-020** | idea | Ordenar color i forma | Mariposes / cúpula torre |
| **P-021** | idea | Mesurar amb regla | Taller |
| **P-022** | idea | Figures planes 2D | Torre / taller |
| **P-023** | idea | Memòria de detalls | Relacionat A23 torre |
| **P-024** | idea | Monstre menja lletres | **Biblioteca** (existeix oficial) |
| **P-025** | idea | Endevinances fàcils | **★ torre** #12 |
| **P-026** | idea | Comprensió lectora curta | Biblioteca |
| **P-027** | idea | Emocions | Taller |
| **P-028** | idea | Orientació espacial | Mapa mesa torre, brújula |
| **P-029** | en curs | Pulido Ombres post-v1 | Torre |
| **P-029b** | idea | Mode missions Ombres MVP | Torre / GA |
| **P-MESSATGES-PAPI** | idea | Missatges secrets afecte | Biblioteca / transversal |

### 3.2 Dotzena ★ INVESTIGUEM (`CATALEG-DISTRIBUCIO` §2.3)

| # | Activitat | Estat codi |
| ---: | --- | --- |
| 1 | Cartes dels amics | **Existeix** (`pairs`) |
| 2 | Ombres trapelles | **Existeix** (`lupa` → ombres) |
| 3 | Troba les diferències | **Existeix** (`lupa` → dif) |
| 4 | Paraules secretes (En Troc) | **Existeix** (`words`) |
| 5 | Telescopi | **Existeix** (escena F1) |
| 6 | Escola de la llum | **Existeix** (`owl` → `school`) |
| 7 | Niu del bosc | **Existeix** (`nest`) |
| 8 | Memòria visual (A23) | Idea |
| 9 | Lupa detectiu (A18 variant) | Solapament P-003; **Detectiu** és producte apart |
| 10 | Excavació / fòssils (A30) | Idea |
| 11 | Ossos i músculs (P-005) | Idea |
| 12 | Endevinances (P-025) | Idea |

### 3.3 Bloc G01–G12 (misteri — preferent torre/pont)

| ID | Nom | Món 1 | Relació codi actual |
| --- | --- | --- | --- |
| G01 | Qui va menjar la torta | Torre | **Parcial:** motor **Petit Detectiu** (casos tipus misteri) |
| G02 | So misteriós | Torre | Sense implementar |
| G03 | Caixa raigs X | Torre | Idea (reutilitzar Ombres) |
| G04 | Museu objectes | Torre | Idea |
| G05 | Detectiu colors | Castell | — |
| G06 | Mapa invisible | Pont / Torre | `map` mural vs mapa mesa lliure |
| G07 | Animal camuflat | Torre | Relacionable amb Ombres |
| G08 | Missatge xifrat | Pont | Idea |
| G09 | Màquina avariada | Pont | — |
| G10 | Ou desconegut | Torre | Idea |
| G11 | Detectiu olors | Torre | Idea |
| G12 | Microscopi màgic | Castell / Torre | Idea |

### 3.4 Plan consolidat §6 (objectes torre — proposta modular)

| Objecte | Proposta Jose/ChatGPT (resum) | Avui |
| --- | --- | --- |
| Telescopi | Lente, tres punts, castell llunyà | Escena zoom mapa + **finish-telescope** |
| Bola | Revelat per toc / màscara | Escena **`orb`** curta |
| Mussol | Correu màgic (futur) | **`school`** (escola + GA hub) |
| Mapa paret | Trams ocults, laberint | Hub a Llegim/Inventem |
| Cofre | Combinació símbols | **Mateix motor** que cofre biblioteca (clau) |
| Porta petita | Raigs X / Ombres | Enllaç **`secret`** (mapa) |
| Escales | Observatori / unir punts | Menú **`stairs`** → mussol o telescopi |
| Ventana (niu) | Esdeveniments ambient | **`nest`** narratiu 4 passos |

**EL PETIT DETECTIU (plan):** no recórrer tota la torre en V1; panel + pistes + 3 casos → avui **24 casos** i selector **PRIMERS / NOUS MISTERIS** (`js/petit-detectiu.js`).

### 3.5 Entrades catàleg A (torre com a món 1 o 2) — mostra

De `CATALEG-DISTRIBUCIO` §6: **A07** (punts, escala torre), **A10** (rasca, torre), **A15** (llanterna, torre), **A18** (lupa dif — pilot = P-003), **A23** (memòria visual, torre). La resta A01–A36 pertany principalment a biblioteca, castell, pont o taller.

---

## 4. Inventari d’activitats des de la torre (camí UI real)

| Activitat | Hotspot / entrada | `state.place` (cadena típica) | `activitats.json` | Dades / JS |
| --- | --- | --- | --- | --- |
| **Cartes de l’Univers** | `pairs` | `pairs` | `cartes` ✓ | `fase2.js`, `jocs.js`, `data/personatges.json` |
| **Paraules secretes** | `words` | `words` | — | `data/paraules.json`, `fase2.js` |
| **LA LUPA MÀGICA** (menú) | `lupa` | `jocsLupa` | — (contenidor) | `jocs.js` |
| ↳ Ombres trapelles | menú lupa | `jocsOmbres` | `ombres` ✓ | `data/ombres-trapelles.json` |
| ↳ 7 Diferències | menú lupa | `jocsDiferencies` | `diferencies` ✓ | `data/diferencies.json` |
| ↳ Petit Detectiu | menú lupa | `jocsDetectiu` | — | `data/petit-detectiu-casos.json`, `petit-detectiu.js` |
| **Niu del bosc** | `nest` | `nest` | — | `fase2.js` (4 passos) |
| **Escola de la llum** | `owl` | `school` → `spell` / `rabbit` / `nest` | — | `fase2.js`; `spell` via botons |
| **Telescopi** | `telescope` | `telescope` | — | `app.js` |
| **Bola màgica** | `orb` | `orb` | — | `app.js` |
| **Cofre torre** | `chest` | `chest` | — | Clau compartida Fase 1 |
| **Mapa mural** | `map` | `mapstudy` | — | Navegació sales |
| **Porta petita** | `small-door` | `secret` | — | Porta mapa |
| **Escales** | `stairs` | `stairs` | — | Pont a mussol / telescopi |
| **Gran Aventura** | Footer mapa (no torre) | `granAventura` | missió ombres/dif/cartes | des de mapa; missions poden obrir dif/ombres |

**Taller (fora torre però en trail):** `workshop` → `search` → `jocs` (capsa: poció, bosc amagat, comptar). No confondre amb investiguem.

---

## 5. Taula hotspots torre (viewBox **1672×941**)

**Legenda classificació A–F (auditoria):**

- **A** — Joc o activitat registrada / motor complet  
- **B** — Microhistòria o escena narrativa curta (Fase 1/2)  
- **C** — Menú contenidor (hub)  
- **D** — Enllaç transversal (mapa, secret, cofre)  
- **E** — Decor visible **sense** hotspot (vegeu §6)  
- **F** — Idea catàleg (P-/G-/★) sense codi dedicat  

| ID | Etiqueta UI | Rect `[x1,y1,x2,y2]` | Firefly dot `[x,y]` | Acció / destí | Class. |
| --- | --- | --- | --- | --- | --- |
| `telescope` | EL TELESCOPI | 460,275,705,455 | 592,337 | `telescope` — vista mapa (castell núvols) | B |
| `orb` | LA BOLA MÀGICA | 706,420,880,600 | 745,505 | `orb` — escena bola | B |
| `owl` | EL MUSSOL | 660,100,800,255 *(F1)*; zona F2 inclou repisa | 694,170 | **`school`** (fase2); no `owl` carta F1 | A/C |
| `chest` | EL COFRE | 1125,330,1285,470 | 1190,395 | `chest` — clau torre | D |
| `map` | EL MAPA | 910,120,1120,300 | 1005,215 | `mapstudy` — tria biblioteca/taller | D |
| `small-door` | LA PORTA PETITA | 1405,520,1545,750 | 1470,605 | `secret` — porta diminuta | D |
| `stairs` | LES ESCALES | 1310,0,1580,400 | 1440,170 | `stairs` — mussol o telescopi | B |
| `nest` | LA FINESTRA DEL BOSC | 308,50,630,228 | 500,200 | `nest` — història niu | B |
| `pairs` | ELS OBJECTES MÀGICS | 900,570,1065,805 | 972,610 | `pairs` — Cartes | A |
| `words` | ELS LLIBRES DE PARAULES | 8,24,220,420 | 100,360 | `words` — Paraules secretes | A |
| `lupa` | LA LUPA MÀGICA | 680,600,870,780 | 850,655 | `jocsLupa` — menú 3 jocs | C |

**Font codi:** `hotspots.tower` a `js/app.js` (Fase 1) + `hotspots.tower.push(…)` a `js/fase2.js`; `FIREFLY.tower` a `app.js`; routing `hotspot()` fusionat a `fase2.js` + `jocs.js` (`lupa`).

**Fase 4:** `docs/FASE-4-CONTROL.md` documenta col·lisions resoltes a torre (telescopi/bola, mapa/cofre, mussol/escola).

---

## 6. Objectes visibles sense hotspot (torre)

Segons `MAPA-HOTSPOTS-Y-ESPACIOS-LIBRES.md` i lectura art:

| Element dibuix | Idees / IDs vinculats | Class. |
| --- | --- | --- |
| Mapa sobre la taula | P-028, G06, laberint | F |
| Brújula / orientació | P-028 | F |
| Esfera anells sostre | Decor / seqüències | F |
| Mariposes, cúpula cristall | P-020, P-022 | F |
| Cistell rotlles, calaixos | Futur inventari / pistes | F |
| Niña i zorro (decor) | Narrativa transversal | E |
| Lupa (abans d’hotspot) | Ara **hotspot `lupa`** | — |

Castell al **mapa** continua **sense** hotspot; el telescopi n’és la vista narrativa.

---

## 7. Menús contenidor

### 7.1 LA LUPA MÀGICA (`jocsLupaMenuScene`, `js/jocs.js`)

- Títol escena: «LA LUPA MÀGICA»; subtítol «TRIA UNA AVENTURA DE LA TORRE!»
- Targetes: **LES OMBRES TRAPELLES**, **TROBA LES 7 DIFERÈNCIES**, **EL PETIT DETECTIU** (si existeix thumb).
- Accions: `jocs-lupa-ombres`, `jocs-lupa-diferencies`, `jocs-lupa-detectiu`.
- Tornada: `end-jocs-lupa` → torre; des de jocs fills: `jocsEnteredViaLupa()` activa **TORNA A LA LUPA** (`prepLupaBtn`) en lloc de torre directa.
- **Trail torre:** `JOCS_TOWER_TRAIL` inclou `jocsLupa`, `jocsOmbres`, `jocsDiferencies`, `jocsDetectiu`, `pairs`, `words`, etc.

### 7.2 Prep pantalla (patró comú Ombres / Diferències / Cartes / Detectiu)

- Ombres: `pickLevel`, `ombresFullPrepEntry`, botons nivell.
- Diferències: `difReadyHtml`, precàrrega assets, **COMENÇAR**.
- Cartes: `cartesReadyHtml`, demo carta, **COMENÇAR** (`pairs-begin`).
- Detectiu: `pdPrepEntryHtml` / selector aventures **PRIMERS MISTERIS** vs **NOUS MISTERIS**.

### 7.3 Escola (`schoolScene`)

- Botons: Sala de màgia (`spell`), Pati conill (`rabbit` → cau), Jardí secret (`nest`).
- Accions globals: «LA LLUM DEL BOSC» (`quest`), «LA GRAN AVENTURA» (`open-gran-aventura`, requereix `library-ga-pass`).

### 7.4 Analogia (biblioteca, referència)

- **Cofre de jocs** (`libraryChestHub`): menú estil lupa amb puzzle — paral·lel visual, no és torre.

---

## 8. Recursos gràfics (torre i jocs accedits des d’ella)

| Àrea | Fitxers principals |
| --- | --- |
| Sala | `imagenes/torre.webp` |
| Celebració / copy | `imagenes/torre.webp` (ombres, dif, cartes — JSON) |
| Niu | `imagenes/niu-0.svg` … `niu-3.svg` (animals) |
| Escola | SVG generat `schoolArt()` (sense webp dedicat) |
| Encanteris | SVG `spellScene` |
| Cartes | `data/personatges.json`, `imagenes/personatges/*`, `imagenes/cartes-dors.webp` |
| Paraules | `data/paraules.json`, `personatge-troc.webp`, `obj-magdalena.webp`, etc. |
| Ombres | `imagenes/jocs-ombres/*` (pared, siluetes, lupa) |
| Diferències | `imagenes/jocs-diferencies/*` (bases per escena; torre = `jocs-diferencies-torre-base.webp`) |
| Detectiu | `imagenes/jocs-detectiu/*`, `evidencies/`, `petjades/` |
| Catàleg objectes dif | `data/cataleg.json` (etiqueta `torre`, `diferencies-torre`) |

Mockups repo: `mockups/mm-ui-prototype/` (Monstre, **no** torre).

---

## 9. Arquitectura tècnica (routing i càrrega)

### 9.1 Flux navegació

```
map --[hotspot tower]--> tower (art + hotspots SVG)
tower --hotspot--> go(id) / hotspot() extensions
back() usa NAV_PARENT (app.js): jocsOmbres|Diferencies|Detectiu --> jocsLupa --> tower
```

### 9.2 Ordre scripts (`index.html`)

`app.js` → `activitats.js` → `progres.js` / `missions.js` / `granaventura*.js` → **`fase2.js`** → `fase3.js` → `contes.js` → **`jocs.js`** → **`petit-detectiu.js`** → … → **`llibres-xiuxiuegen.js`** (biblioteca escala).

### 9.3 Punts d’extensió clau

| Fitxer | Rol torre |
| --- | --- |
| `js/app.js` | `hotspots.tower`, `SCENES` F1, `hotspotF1`, `chestView`, `telescopeView`, … |
| `js/fase2.js` | Push hotspots; `hotspot()` library+tower; `pairs`/`words`/`nest` scenes; `remember()` estrelles quest |
| `js/jocs.js` | `lupa` → `jocsLupa`; ombres/dif/detectiu; `jocsReturnToTower()`; prep UI |
| `js/petit-detectiu.js` | `SCENES.jocsDetectiu`, càrrega JSON, UI casos |
| `js/activitats.js` | Runtime completar ombres/dif/cartes (no detectiu) |

### 9.4 Persistència

- `state.unlocked` (clau, book, pairs, words, jocs-ombres, jocs-diferencies, …).
- Cartes: `sessionStorage` (`jocsCartesSave`).
- Ombres/dif: sessions pròpies a `jocs.js` + hooks `activitatCompleta`.

### 9.5 Proves automatitzades (referència)

`docs/checks_fase2.cjs`, `docs/checks_jocs.cjs`, `docs/checks_petit-detectiu.cjs`, `docs/checks_activitats*.cjs`, `docs/test_fase2.py`.

---

## 10. Altres sales (context INVESTIGUEM)

| Sala | Codi | Relació torre |
| --- | --- | --- |
| Mapa | `map` | Accés torre; GA al footer |
| LLEGIM | `library` | No duplicar parells (cartes = carta misteri) |
| INVENTEM | `workshop` | Capsa jocs separada de lupa |
| Porta / Pont | `secret`, `bridge` | Porta també des de `small-door` torre |
| Castell | (només telescopi) | Futur món mates; **no** fusionar amb `school` |

Mòdul **Llibres xiuxiuegen**: biblioteca `ladder` → `attic`; expansió **pausada** (`llibres-xiuxiuegen-pla-director.md`); no forma part de la torre.

---

## 11. Matriu d’oportunitats (hotspot lliure × idea × esforç)

| Oportunitat (element) | Idea prioritària | Motor reutilitzable | Dependència art | Risc |
| --- | --- | --- | --- | --- |
| Mapa taula | P-028 / G06 | Pan/zoom o laberint lleuger | Il·lustració taula | Mitjà |
| Brújula | P-028 | Botons direcció | Icona + veu catalana | Baix |
| Escales → sala | Observatori A07 | Escena nova o SVG | Fons nou | Alt |
| Bola (ampliar) | Revelat màscara (plan §6) | Ombres/dif mask | Capa bola | Mitjà |
| Mussol (correu) | A29 / plan | JSON missatges | Personatges | Mitjà |
| Cofre símbols | G08 variant | UI combinatòria | Pistes a sala | Mitjà |
| Ventana ambient | Esdeveniments | Timeline simple | Loops art | Baix |
| Mariposes | P-020 seqüència | Toques ordre | Sprites | Baix |

**Principi plan Navidad:** no omplir cada hotspot amb un motor nou; corregir defectes crítics abans de migrar jocs.

---

## 12. Captures (evidència interna)

**Condicions:** servidor local `python`/`ThreadingHTTPServer` sobre el repo; Chromium headless (Playwright); **sense** commit al repo.

| Fitxer | Contingut | Viewport |
| --- | --- | --- |
| `01-torre-completa-1280x800.webp` | Sala torre completa + fireflies | 1280×800 |
| `01-torre-completa-1920x1080.webp` | Idem | 1920×1080 |
| `02-lupa-menu-tres-jocs-*` | Menú Lupa (3 targetes) | dual |
| `03-ombres-entrada-*` | Prep Ombres (nivells) | dual |
| `04-diferencies-entrada-*` | Prep Diferències | dual |
| `05-detectiu-selector-*` | Selector Petit Detectiu | dual |
| `06-cartes-prep-*` | Prep Cartes COMENÇAR | dual |
| `07-paraules-secretes-*` | Teclat Paraules | dual |
| `08-escola-llum-hub-*` | Escola + botons | dual |
| `09-telescopi-*` | Escena telescopi | dual |
| `10-bola-magica-*` | Escena bola | dual |
| `11-niu-bosc-*` | Inici niu | dual |

**Carpeta:** `/cursor/stores/bc-74a35695-b8d9-435d-bdac-5be89ddcd6ff/media/investiguem-audit/`

**Debug hotspots torre:** **no capturat** — funcionalitat **no implementada**. Per biblioteca/escala: `?lxDebug=1` (referència `media/llibres-xiuxiuegen/debug-hotspots-*.webp` al store).

---

## 13. Local vs publicat

| Comprovació | Resultat |
| --- | --- |
| Commit local `main` | `288a191` (inclou `js/llibres-xiuxiuegen.js`, PR biblioteca recent) |
| `raw.githubusercontent.com/.../main/index.html` | Mateix bundle scripts (detectiu, llibres, etc.) |
| GitHub Pages `last-modified` | 4 des 2026 ~18:27 UTC (alineat amb desplegament post-merge) |
| Working tree auditoria | Només aquest `.md` **no** committat (tasca explícita) |

**Nota pulit llibres26:** captures `pulit26-*` i informes al project store poden reflectir iteracions **posteriors** al que Jose prova a tablet; la torre comparteix mateix desplegament Pages que la biblioteca.

---

## 14. Pendents rellevants (REGISTRO + PENDIENTES + repo)

| Tema | Font | Acció |
| --- | --- | --- |
| Firefly pont aigua | REGISTRO | Moure punts (no torre) |
| Ombres nivells / estrelles | P-OMBRES-NIVELLS | Implementació pendent autorització |
| Diferències UI | P-DIF-PULIT | Prova tablet |
| Sincronitzar doc `lupa` | MAPA-HOTSPOTS user store | Edició doc |
| Petit Detectiu a `activitats.json` | Gap auditoria | Decidir si registra GA |
| Detectiu fora registre | Codi actual | Documentar intentionalitat |
| Torre vs castell (`spell`) | CATALEG, plan | Migració conceptual futura |
| Fase 4 QA tablet | HOJA RUTA / REGISTRO | Rutes torre + lupa + tornades |

---

## 15. No recuperat / fora d’abast d’aquesta lectura

- Contingut literal de `Info para Nuevo Chat/REGISTRO.md` al PC de Jose (només espejo `REGISTRO-WEB-PULIDO.md`).
- `FUENTES-PENDIENTES.md` i `PENDIENTES.md` **no** estan duplicats al project store `bc-74…` (sí a `/cursor/stores/user/`).
- Catàleg inspiració **complet** línia a línia (`CATALOGO-INSPIRACION-EL-NOSTRE-UNIVERS.md` al user store) — aquest informe resumeix P-, ★, G i A rellevants; el maestro segueix sent la font per apèndixs §12–§20.
- Proves físiques tablet de Jose (4 des 2026).
- Historial PR detallat de cada poliment lupa/detectiu (referència: `docs/colaboracio/`, AGENTS.md resums).

---

## Annex — Codi clau (Referències)

**Hotspots Fase 2 torre** (`js/fase2.js`):

```22:25:js/fase2.js
hotspots.tower.push(['nest','LA FINESTRA DEL BOSC','rect',[308,50,630,228]],['pairs','ELS OBJECTES MÀGICS','rect',[900,570,1065,805]],['words','ELS LLIBRES DE PARAULES','rect',[8,24,220,420]],['lupa','LA LUPA MÀGICA','rect',[680,600,870,780]]);
// El mussol de la torre condueix a l'escola (la carta antiga és a la biblioteca).
function hotspot(id){if(state.place==='library'&&id==='ladder'){if(typeof lxOnLadder==='function')lxOnLadder();return goF2('attic')}if(state.place==='library'&&id==='chest')return state.unlocked['library-chest']?go('libraryChestHub'):go('libraryChest');if(state.place==='library'&&id==='window')return goF2('libraryForest');if(state.place==='library'&&id==='cards'){go('quinaCartaHub');return}if(state.place==='library'&&id==='monster'){f2.pieces.clear();go('monsterHub');return}if(state.place==='library'&&id==='rabbit')return go('rabbit');if(state.place==='tower'&&['school','nest','pairs','words'].includes(id))return go(id);if(state.place==='workshop'&&id==='search')return go(id);if(state.place==='tower'&&id==='owl')return go('school');return hotspotOld(id)}
```

**Menú Lupa** (`js/jocs.js`):

```177:177:js/jocs.js
function jocsLupaMenuScene(){const detThumb=typeof jocsLupaDetectiuThumbHtml==='function'?jocsLupaDetectiuThumbHtml():'';const detCard=detThumb?jocsLupaCard('jocs-lupa-detectiu','EL PETIT DETECTIU',detThumb):'';const menu=`<div class="jocs-lupa-menu">${jocsLupaCard('jocs-lupa-ombres','LES OMBRES TRAPELLES',jocsLupaOmbresThumbHtml())}${jocsLupaCard('jocs-lupa-diferencies','TROBA LES 7 DIFERÈNCIES',jocsLupaDifThumbHtml())}${detCard}</div>`;return f2Scene('LA LUPA MÀGICA',menu,'<p>TRIA UNA AVENTURA DE LA TORRE!</p>',f2btn('← TORNA A LA TORRE','end-jocs-lupa'),'torre','jocs-lupa')}
```

**Hotspots Fase 1 torre** (`js/app.js`):

```28:36:js/app.js
tower:[
 ['telescope','EL TELESCOPI','rect',[460,275,705,455]],
 ['orb','LA BOLA MÀGICA','rect',[706,420,880,600]],
 ['chest','EL COFRE','rect',[1125,330,1285,470]],
 ['map','EL MAPA','rect',[910,120,1120,300]],
 ['small-door','LA PORTA PETITA','rect',[1405,520,1545,750]],
 ['stairs','LES ESCALES','rect',[1310,0,1580,400]],
 ['owl','EL MUSSOL','rect',[660,100,800,255]]
],
```

---

**Captures per ChatGPT: les facilita Jose.**