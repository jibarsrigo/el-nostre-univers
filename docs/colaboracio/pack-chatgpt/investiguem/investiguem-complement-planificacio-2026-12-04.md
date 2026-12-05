# INVESTIGUEM! — Complement de planificació (delta 04/12/2026)

**Àmbit:** només informació **nova** respecte el paquet ChatGPT (`Jocs/docs/fuentes-chatgpt-investiguem/`) i l’auditoria (`investiguem-auditoria-i-idees.md`). Sense codi, hotspots ni commits. L’escala **ELS LLIBRES QUE XIUXIUEGEN** (biblioteca) queda fora del focus d’implementació; només es cita com a context de pausa.

**Fonts addicionals:** `Jocs/docs/fuentes-complement-investiguem/` (índex: `INDEX-COMPLEMENT-CHATGPT.md`).

---

## §1 Idees addicionals (classificades)

Cerca: project store `docs/` i `internal/` (post 28/11), user store, repo `docs/` després del 28/11/2026, `llibres-xiuxiuegen-estat-etapa-2026-12-04.md`. **No** es repeteix el catàleg P-001…P-029 de l’auditoria; aquí només **delta** i reclassificacions útils per planificar la torre i veïns.

### Estat del producte (després del 28/11 — canvi respecte `ESTAT_ACTUAL.md` del complement)

| Tema | Classificació | Nota delta |
| --- | --- | --- |
| **EL PETIT DETECTIU** (24 casos, 2 aventures) | **implementat / publicat** (`main`) | Abans roadmap «següent»; no a `activitats.json`; menú lupa. Informes Context 03/12. |
| **Cartes / Ombres / Diferències** | **publicat** + poliment en curs | Diferències: escena **torre** entre les 5; P-DIF-PULIT, P-OMBRES-NIVELLS → **pendent** polish. |
| **Paraules secretes** | **implementat** | Fora registre `activitats.json`; estrella quest `words`. |
| **ELS LLIBRES QUE XIUXIUEGEN** | **implementat base**; pulit narratiu **pausat** | 04/12: tancament creatiu; `llibres26` només local worker; **no** planificar expansió escala ara. |
| **EL MONSTRE / Traductor / Màquina frases** | **prototip o pilot** / **pendent integració** | Monstre: prototip `mockups/mm-ui-prototype/` vs `monstre-menja.js`; Traductor **PAUSA** 01/12 (correccions UX abans codi); Màquina: front autoritzat en anàlisi (informe disseny 03/12), Rosset al prep — **biblioteca**, no torre. |
| **LA GRAN AVENTURA** | **publicat** (5b); etapa 5 oberta | Missions poden forçar torre (cartes, dif, ombres); recompensa cofre biblioteca → pass GA (enllaç indirecte escola torre). |

### Idees REGISTRO / pulit web (no al catàleg P-xxx)

| Idea | Classificació | Encaix INVESTIGUEM / univers |
| --- | --- | --- |
| **Moure fireflies** (després d’agrandar punts, 27/11) | **pendent** (pulit mapa) | Torre: verificar alineació tàctil fase 4; pont encara en aigua al REGISTRO espejo. |
| **«Buscar en la imagen»** (troba l’amagat, protagonista zorro o filla) | **idea aprovada conceptual** | Motor **search** al taller és precedent lleuger; variant Wally pròpia → torre (mapa taula P-028) o biblioteca. |
| **Bola del món** (Llegim, sense hotspot) | **idea** | **Biblioteca**, no torre; separar de **bola màgica** torre (narrativa F1). |
| **Bucle musical mapa** | **pendent** | Transversal; no bloqueja torre. |
| **Humor absurd** (perfil familiar provisional) | **aprovat orientació** | Rosset (porta), Troc/Nus gags, POCIO 4 efectes; Ombres/Detectiu ja tenen copy còmic. |

### Catàleg inspiració (mostra **no** duplicada a ChatGPT — temes torre / observació)

| ID | Resum | Classificació | Encaix |
| --- | --- | --- | --- |
| **A15** Lectura amb **llanterna** (cercle llum, 3 objectes) | **idea** | Reutilitza **motor llum Ombres** (`lx`/`ly`); candidat torre, bosc o biblioteca. |
| **A18** Diferències **rodenant** amb llapis | **idea** | Variant de pilot dif publicat; **no substituir** joc actual (catàleg). |
| **A23** Memòria visual / capes | **idea** | Parent de **Cartes**; ampliació personatges X-001. |
| **A07 / P-006** Unir punts (escales torre, castell) | **idea / pendent** | `CHAT-JOCS-ROADMAP`: P-007 seqüència 3 passos «taller **o torre**». |
| **P-005** Ossos / etiquetes cos | **idea** ★ torre | Registre distribució mons. |
| **P-013** Cal·ligrafia / llapis sobre conte | **idea** | Motor **f3draw** (taller); enllaç futur «escriure amb Rosset». |
| **P-028** Orientació / brújula / mapa taula | **idea** | Element **sense hotspot** a la sala (decor avui). |
| **C01–C06** Física (caniques, flotar, imant…) | **prototip conceptual** | **INVENTEM** / pont; no torre salvo experiment puntual. |
| **D01–D15** Humor (almohades, fantasma…) | **idea** majoritària | Rosset, taller; torre només si encaixa to observador. |
| **B12 / Fàbrica dels somnis** | **idea** | Taller; física lleugera futura — **no** confondre amb «on dorm» de Màquina (regla art DORM). |

### Decisions pendents Jose (ubicació / producte)

| Tema | Classificació | Font |
| --- | --- | --- |
| **Cartes biblioteca** (`cards` → carta misteri) vs **memòria torre** | **pendent** | Estudis Context «tres marques gegant» / cartes taula — **no** fusionar hotspots sense ordre. |
| **Castell** entrada mapa vs telescopi | **planificat** | `PLAN-TRES-FOCUSOS` M2; avui castell = vista telescopi + **school** ≠ castell del mapa. |
| **Detectiu a `activitats.json`** | **pendent decisió** | Gap auditoria; intentionalitat GA. |
| **Quatre efectes poció forts** | **art fet / integració pendent** | `POCIO-4-EFECTES-FORTS-PENDENT.md` (taller). |

**Llegenda:** aprovat = decisió REGISTRO/decisions 30/11; implementat = a `main`; publicat = Pages; pendent = polish o decisió; idea = inspiració; prototip = mockup o pilot; antiga = roadmap 28/11 superat; descartada = no trobada res descartada explícita per torre en fonts noves.

---

## §2 Documents complementaris

### Llista Jose + estat a Context

| Document sol·licitat | A complement? | Nota |
| --- | --- | --- |
| PLAN-UBICACION-LEGIBLE / .md | **Sí** | Còpies user store. |
| ORGANITZACIO-MONS | **Sí** | |
| CATALOLEG-PONT | **Sí** | |
| DECISIONS-PERSONALITZACIO | **Sí** | |
| PLAN-TRES-FOCUSOS | **Sí** | |
| BIBLIA-ARTISTICA | **Sí** | |
| CATALEG-JOSE | **Sí** | Copiat repo 04/12. |
| ACTIVITATS-JOSE | **Sí** | Copiat repo 04/12. |
| HOJA-DE-RUTA | **Sí** | Repo. |
| REGISTRO-WEB-PULIDO | **Sí** | Espejo user store. |
| ESTAT_ACTUAL | **Sí** | **Snapshot 28/11** — usar auditoria + §1 per Petit Detectiu 24, dif 5 escenes, llibres pausa. |
| FUENTES-PENDIENTES | **Sí** | |
| Catàleg inspiració / PENDIENTES ChatGPT | **No** (ja a `fuentes-chatgpt-investiguem/`) | |
| PLAN consolidat §6 torre | **No** (duplicat ChatGPT) | |

### Rellevants addicionals (no duplicats)

| Document | Ubicació | Valor planificació |
| --- | --- | --- |
| `llibres-xiuxiuegen-estat-etapa-2026-12-04.md` | `Jocs/docs/` | Confirma **focus INVESTIGUEM** post-pausa escala. |
| `INFORME-DISSENY-MAQUINA-FRASES-2026-12-03.md` | Project `docs/` | Següent front biblioteca; no torre. |
| Estudis cartes taula / gegant | Project `docs/` | Evitar confusió **torre pairs** vs **biblioteca letter**. |
| `CHAT-JOCS-ROADMAP.md` | User store | **Parcialment obsolet** (dif publicat, detectiu fet); útil per P-007 torre. |

### Inaccessibles

| Recurs | Motiu |
| --- | --- |
| `Info para Nuevo Chat/REGISTRO.md` (PC) | No a GitHub ni store; mandat via espejo + entrades user `REGISTRO.md`. |
| PDFs qüestionari familiar | Privacitat — **no** copiats; annex només al user store privat. |
| Pulit `llibres26` només worker | No a `main` fins autorització Jose. |

---

## §3 Prototips, mockups i recursos

| Ruta | Estat | Propòsit |
| --- | --- | --- |
| `mockups/mm-ui-prototype/` (repo) | Prototip navegable | UI Monstre A7b; drag cards SVG; reaccions JSON — **referència UX** per biblioteca, no torre. |
| `docs/colaboracio/captures/` (repo) | Evidència | Flux lupa, intro prep, maquina-frases, ombres — Jose/ChatGPT captures. |
| `/cursor/stores/.../media/investiguem-audit/` | Captures 04/12 | Torre, lupa, pilots, telescopi, bola, niu (1280 + 1920). ChatGPT les rep via Jose. |
| `/cursor/stores/user/assets/tablet-firefly-2026-11-27/torre-proposta.png` | Proposta art | Calibració tablet / fireflies (user store). |
| `docs/MONSTRE-MENJA-LLIBRES-PARA-CHATGPT.zip` (Context) | Bundle offline | Prova monstre aïllat (`internal/monstre-*-report.md`). |
| Petit Detectiu mockup històric | **Sense carpeta** `mockups/petit-detectiu/` al repo actual | Integrat a producció; nota interna servidor local 02/12. |
| Traductor | `media/propuesta-acceso-traductor-2026-12-01/` (Context) | Mockups accés hub — pilot privat. |
| Branca `desenvolupament` (menció informes 03/12) | Pot existir al remot | **main** és referència publicació; no assumir WIP sense `git fetch`. |

---

## §4 Escenes de la torre (seqüència en prosa)

Lectura `js/app.js` (Fase 1) + `js/fase2.js` (extensions). Sala base: fons `torre.webp`, peu «INVESTIGUEM! · TOCA ELS OBJECTES», barra **← TORNAR** / **INICI** / **?** («TOCA ELS OBJECTES DEL DIBUIX…»).

### Hub sala (art interactiu)

Des del mapa, **TORRE · INVESTIGUEM!** obre la il·lustració amb punts lluminosos. **Fase 1** ofereix sis zones narratives clàssiques; **Fase 2** n’afegeix quatre de joc (`nest`, `pairs`, `words`, `lupa`) i redirigeix el **mussol** cap a l’escola (la carta del mussol a biblioteca continua sent altra escena).

### Telescopi

Títol **EL TELESCOPI**. Primer pas: botó **MIRAM MÉS A PROP** — el retall del mapa es desplaça («MIRA BEN ENFORA…»). Segon pas: es veu **UN CASTELL ENTRE NÚVOLS**; **HO HE VIST!** desa el record «HAS VIST EL CASTELL!» i torna a la torre. Enllaç conceptual al futur **castell del mapa**, no a l’escola del mussol.

### Bola màgica (`orb`)

**LA BOLA MÀGICA**. **TOCA LA BOLA** → llum interior; **RECORDAM LA LLUM** desa «LA LLUM T’ACOMPANYA!». Tornada enrere a la torre.

### Cofre de la torre (no confondre amb cofre biblioteca)

**EL COFRE ANTIC**. **TOCA EL PANY** → obertura (**CLIC! S’HA OBERT!**); **AGAFAM LA CLAU** → «JA TENS LA CLAU!». Opció **CERCAM UNA PORTA** enllaça amb la **porta diminuta** del mapa. Aquesta clau és la narrativa F1 per `secret`.

### Mapa mural (`map` → escena mapstudy)

**EL MAPA MISTERIÓS**. Vista del mapa sencer: **LLEGIM!**, **INVENTEM!**, **← TORRE**. És hub de navegació des de la sala, no el mapa global amb pont.

### Porta petita (`small-door`)

Obre la mateixa seqüència que **PORTA DIMINUTA** del mapa (**LA PORTA DIMINUTA**): pot requerir clau de cofre torre; missatge «POTS CERCAR UNA CLAU A LA TORRE»; final **EXPLORAM JUNTS!** desa secret. Vincle planificat amb **món En Rosset** (decisions 30/11).

### Escales

**LES ESCALES**. **SEGUIM EL MUSSOL** (torna al mussol), **VEIM EL CEL** (telescopi), **← TORRE**. Pont narratiu entre elements alts de la sala; sense minijoc propi.

### Mussol (F1 vs F2)

A la torre, el mussol ja no és només la carta curta de F1: **`hotspot` F2** envia a **L’ESCOLA DE LA LLUM** — il·lustració SVG nocturna, text «EL MUSSOL ENS HA OBERT LA PORTA!», botons **SALA DE MÀGIA**, **PATI DEL CONILL**, **JARDÍ SECRET**, més **LA LLUM DEL BOSC** (tauler d’estrelles de la campanya) i **LA GRAN AVENTURA** (exigeix pass del cofre biblioteca).

F1 encara existeix com a escena `owl` si s’hi arriba per altres rutes: **OBRIM LA CARTA** → missatge escola màgica → **DESAM LA CARTA**.

### Finestra del bosc (`nest`)

**EL NIU DEL BOSC** (finestra alta): quatre passos guiats — rametes, fulles, mirar niu, **HO HEM ACONSEGUIT!** — desbloqueja `nest` per al quest. Tornada escola o torre segons trail.

### Llibres de paraules (`words`)

**PARAULES SECRETES**: 3 paraules per sessió, teclat A–Z, pistes amb imatge difuminada, personatge Troc i magdalenes (errors màxims). Frases UI: «QUINA PARAULA S’AMAGA?», victòria/derrota explícita. **TORNA A JUGAR** / **TORNAR A LA TORRE**.

### Objectes màgics — Cartes (`pairs`)

Prep **COMENÇAR** (si cal), després memòria amb nivells 1–4, estrelles de progrés, **NOVA AVENTURA**, copy celebració Cartes dels amics. Tornada torre desa sessió cartes.

### Lupa màgica (`lupa` → menú)

Intercepta el hotspot: escena **LA LUPA MÀGICA** — «TRIA UNA AVENTURA DE LA TORRE!» Tres targetes: **LES OMBRES TRAPELLES**, **TROBA LES 7 DIFERÈNCIES**, **EL PETIT DETECTIU**. Trail de tornada: des dels jocs, **TORNA A LA LUPA** abans que la torre si es va entrar per la lupa.

### Microescenes F2 des de l’escola

- **Sala dels encanteris:** tres estrelles a encendre; **MÀGIA ACONSEGUIDA!** → escola.
- **Conill:** mini «on s’ha ficat?» (caixa / coixí / cistell); **T’HE TROBAT!**
- **Quest / finale:** al mapa (no torre): tauler 6 secrets; festa final.

Aquesta prosa complementa l’auditoria (§ routing) amb **textos UI** i enllaços entre mons.

---

## §5 Motors al codi (què usa cada joc)

Patró comú torre: **hotspot → `go(place)`**, escenes `f2Scene` o `SCENES` a `jocs.js`, `remember()` / `activitatCompleta()` per estrelles i registre. **No** hi ha motor únic «grep»; la cerca és per **tap** a coordenades o **llum mòbil**.

| Motor | Implementació | Jocs / escenes |
| --- | --- | --- |
| **Tap hotspot / art** | SVG `rect` + fireflies | Sala torre, mapa, biblioteca, taller |
| **Multi-step narrative** | `state.step` + botons `next` | Telescopi, bola, cofre F1, niu, encanteris, llibre secret |
| **Memòria cartes (flip)** | `f2.match`, `clickCard` | Cartes torre; Quina carta falta (biblioteca) |
| **Teclat lletra a lletra** | `wordsGuess`, blur imatge | Paraules secretes |
| **Llanterna / lupa llum** | `ombres.lx/ly`, CSS `--lx`, pointer move | Ombres trapelles |
| **Tap revelar objectiu** | `ombresReveal`, distància radi | Ombres (objectiu dins el cercle de llum) |
| **Diferències dual panel** | `difTryTap`, marques `found`, precàrrega imatges | Diferències (escena torre entre altres) |
| **Detectiu narratiu** | `revealed` pistes, selector acusació, escenes JSON | Petit Detectiu (menú lupa) |
| **Cerca amagats** | `f2.find` percent | Bosc amagat (**taller** `search`) |
| **Intercanvi peces puzzle** | `jocsPuzleTap` | Puzzle portada (taller / cofre biblioteca) |
| **Comptar / triar** | `jocs.count` | Comptem (taller) |
| **Barreja pocions** | `pocioPick` | Poció (taller) |
| **Canvas traç (llapis)** | `f3CanvasInit`, pointer events | Quadern màgic (**INVENTEM** fase 3) |
| **Criatura per capes** | SVG paramètric `creatureSVG3` | Creador fase 3 |
| **Traductor traç mural** | `pointerInMural`, SVG capture | Traductor (biblioteca / monstre) |
| **Màquina frases** | Slots + animacions FX (sense drag lliure) | Hub monstre (biblioteca) |
| **Persistència** | `localStorage` `nostre-fase1-records`, `progres.js`, `sessionStorage` cartes/ombres | Tots els anteriors amb recompensa |

**Scratch** (esborrar capa) només al **goma** del quadern F3. **Snap pieces** al puzzle per **swap** de dues cel·les, no drag lliure. **Connect dots** / **stroke path**: **no implementats** en producció (idees P-006, P-015, pont). **Narrative scenes:** F1/F2 com a descrit §4.

---

## §6 Decisions per món (store + catàleg)

Resum executable; detall a `DECISIONS-PERSONALITZACIO` i `ORGANITZACIO-MONS` (complement).

| Món | Decisió Jose / document | Relació INVESTIGUEM |
| --- | --- | --- |
| **INVESTIGUEM (torre)** | Sala pròpia: memòria, observació, misteri; **≠** castell cel | Pilots lupa + cartes + paraules + F1/F2; GA pot missionar pilots. |
| **Castell màgia** | Hub futur mapa; mates/pocions/encanteris; **no** redibuixar mapa ara | Separar de `school`/`spell` actuals (campanya F2). Telescopi = avançadora narrativa. |
| **Pont enigmes** | Evolució `bridge`; lògica/laberints; no bloquejar altres mons | Idees G* al catàleg pont; P-017 laberint prioritat pont. |
| **Sirenes** | Cascada sense hotspot | Zero impacte torre avui. |
| **En Rosset** | Porta petita + humor; sense culpa | `small-door` torre + `secret` mapa; no obligar cura virtual. |
| **INVENTEM** | Taller + F3 creatiu; Rosset prova màquines (futur) | Capsa jocs ≠ lupa; lápiz = F3. |
| **LLEGIM** | Monstre → traductor → màquina (ordre focusos) | Cartes taula = **carta**, no pairs torre. Escala llibres **pausada**. |
| **EXPLORA / mapa** | GA + estrella + secrets | Footer GA; quest des d’escola torre. |
| **GA** | Integració des de l’origen; pass per cofre biblioteca | Escola torre obre GA si `library-ga-pass`. |

---

## §7 Entrega

### Lliurables aquest complement

1. **Informe:** aquest fitxer (`investiguem-complement-planificacio-2026-12-04.md`).
2. **Carpeta:** `fuentes-complement-investiguem/` (15 fitxers + índex; afegits 04/12: `CATALEG-JOSE.md`, `ACTIVITATS-JOSE.md`, `POCIO-4-EFECTES-FORTS-PENDENT.md`, `INDEX-COMPLEMENT-CHATGPT.md`).

### Què ChatGPT ja té (no repetir)

Paquet `fuentes-chatgpt-investiguem/` (6 documents + índex) i auditoria tècnica amb catàleg P-, captures, arquitectura routing.

### No accessible / restriccions

- REGISTRO literal del PC Jose.
- Qüestionaris PDF i annex privat (`media/private/cuestionario/`).
- Retrat estrella privat al Context (només referència tècnica al RACÓ).
- Prova tablet física Jose 04/12.
- **PII:** aquest informe no reprodueix respostes del qüestionari; només orientacions de perfil provisional al user store.

### Captures

Les imatges de torre/jocs per a ChatGPT les aporta Jose des de `media/investiguem-audit/` (coordinator / auditoria); no duplicades aquí.

---

*Document de planificació — cap canvi de codi ni repositori des d’aquest lliurament.*