# INVESTIGUEM! — Selecció d’activitats i cobertura de la torre (8 accessos)

| Camp | Valor |
| --- | --- |
| **Data** | 4 desembre 2026 (Europe/Madrid) |
| **Estat** | **Només planificació** — cap implementació ni commit al repo |
| **Destinataris** | Jose / ChatGPT |
| **Objectiu** | Una **V1 de qualitat** per cadascun dels **8 accessos pendents**, sense esgotar totes les modalitats del plan director |

**Fonts:** `investiguem-plan-director-creativo-chatgpt.md` (+ PDF), `investiguem-complement-planificacio-2026-12-04.md`, `investiguem-auditoria-i-idees.md`, `investiguem-contraste-ranking-motores-2026-12-04.md`, `fuentes-chatgpt-investiguem/`, repo `data/activitats.json`, `js/app.js` / `js/fase2.js` / `js/jocs.js`, `/cursor/stores/bc-74a35695-b8d9-435d-bdac-5be89ddcd6ff/docs/INVENTARI-GRAFIC-REUTILITZABLE-UNIVERS.md`.

**Conservats sense reubicar:** clúster **llibres de paraules** (`words`, estanteria esquerra), clúster **lupa** (`lupa` → Ombres / Diferències / Petit Detectiu) i **cartes** (`pairs`, memòria a la taula). Hotspots, `remember()` i dependències narratives (**clau cofre torre** → porta mapa / `secret`, **escola** `school`, campanya F2) es mantenen.

### Criteri de selecció (Jose) i reconciliació «rapidesa»

El missatge de Jose citava en un punt (**§3** del text enganxat) la **rapidesz** com a factor útil per decidir; el criteri vinculant acordat (**§8** del mateix fil) és **qualitat d’experiència davant esforç**, **no** dominat per la velocitat: esforç moderat o alt és acceptable si hi ha **WOW**, originalitat, recomanable, suport **Yoga** (llapis / horitzontal) i humor familiar. La sala ha de combinar propostes **senzilles** i **ambicioses**; **no** escapçar activitats només per fer-les fàcils de programar. Aquest informe classifica **esforç prog** i **esforç art** per separat i recomana V1 «bones», no esquelets.

---

## A. Matriu comparativa per accés (candidats)

Escala esforç: **molt baix · baix · mitjà · alt**. Motor = patró de codi existent al repo (`main`).

### 1. Telescopi (`telescope`) — *El cel i l’univers*

| Nom | Descripció breu | Mecànica | Motor reutilitzable | Dev tècnic extra | Art existent | Art nou | Esforç prog | Esforç art | Riscos | Diversió / visual | Ampliació |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| **Ocular nocturn** (recomanable tipus) | Pan dins cercle telescopi; 6–8 punts (estrella, cometa, planeta); final castell núvols | Pan `object-position` + taps revelar | `telescopeView` F1, `remember('telescope')` | Clip ocular CSS, llista descobriments, persistència estrelles | `mapa.webp` retall, copy F1 | 1 fons cel gran + 8–12 icones | Mitjà | Alt | Confondre amb castell mapa / `school` | Molt alt (immersió cel) | Fases lluna, constel·lacions, missió espai (§3.1) |
| **Connecta estels** | Unir 3 constel·lacions amb traç | Traç / ordre taps | Telescopi pan | **Connect dots** no existeix (P-006/A07) — cal nou o tolerància ampla | Cel parcial | Siluetes línies | Mitjà–alt | Mitjà | Yoga: traç imprecís | Mitjà–alt | Drag lliure, mapa estel·lar interactiu |
| **Diari del cel** | 3 «nits» (slides) amb sorpresa cada una | Multi-step + imatges | Narrativa F1 `state.step` | Poc | Castell F1 | 3 vistes nit | Baix | Mitjà | Repetició sense joc | Mitjà | Calendari viu, cometes recurrents |
| **Només castell++** | Millorar els 2 passos actuals amb 1 animació | Botons | F1 actual | Mínim | Tot F1 | 1 il·lustració castell | Molt baix | Baix | Poc valor vs pla | Baix–mitjà | No cobreix identitat «univers» |

### 2. Bola màgica (`orb`) — *Els impossibles*

| Nom | Descripció breu | Mecànica | Motor reutilitzable | Dev tècnic extra | Art existent | Art nou | Esforç prog | Esforç art | Riscos | Diversió / visual | Ampliació |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| **Hub + «Què s’amaga?»** | Menú 4 ranures; 1 mode actiu: rascar bola (2–3 escenes) | Rascar % àrea | `remember` bola; radi ombres com a referència A10 | Canvas màscara / `composite`, hub com `jocsLupa` | Escena `orb` F1 (2 passos) | Hub + 2–3 capes revelables | Mitjà–alt | Mitjà–alt | Confondre **bola món** (biblioteca) | Molt alt (humor revelació) | Petits/gegants, inrevés, rellotge (§11) |
| **Només rascar** | Una escena sense hub | Rascar | A10 conceptual | Canvas nou | Bola UI | 1–2 capes | Mitjà | Mitjà | Menys identitat «impossibles» | Alt | Hub després |
| **Memòria dins la bola** | Recordar ordre de símbols que apareixen | Seqüència taps | `words` / P-007 lleuger | UI dins `orb` | Emoji F1 | Símbols grans | Baix | Baix | Solapa cartes/paraules | Mitjà | Transformacions |
| **Bola oràcul** | Tria A/B absurds; final còmic fix | Botons narratius | F1 multi-step | Poc | Copy | 4 diorames petits | Baix | Mitjà | Poc interactiu | Mitjà (humor) | Rascar com a mode 2 |

### 3. Ventana / niu (`nest`) — *La natura viva*

| Nom | Descripció breu | Mecànica | Motor reutilitzable | Dev tècnic extra | Art existent | Art nou | Esforç prog | Esforç art | Riscos | Diversió / visual | Ampliació |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| **Mirador del bosc** | Hub finestra; 3 microescenes (dia) + 1 nit amb llanterna | Escenes + pointer llum | `nestScene` F2, `libraryForest`, **ombres** A15 | Identitat torre ≠ bib `window`; `remember('nest')` | `niu-0…3.svg`, niu 4 passos | 1 mirador + 3 fons + fauna | Mitjà | Alt | Duplicar bosc biblioteca | Molt alt (vida, estacions) | Ou→naixement, safari foto, calendari |
| **Niu ampliat** | 6 passos narratius + 1 mini-cerca | Step + % cerca | `nest`, `f2.find` | Poc | SVG niu | 2–3 vignettes | Baix–mitjà | Mitjà | Menys «mirador» | Mitjà–alt | Mirador complet després |
| **Netejar el vidre** | Esborrar embrú per veure ocell | Canvas goma | `f3CanvasInit` goma | Àrea tàctil Yoga | Finestra art torre | 1 capa brut + net | Mitjà | Baix–mitjà | Mecànica única sola | Mitjà | Combinar amb mirador |
| **Temps boig** | 4 overlays estació (botons) | Canvi fons | Bib forest pattern | Poc | — | 4 WebP mateixa composició | Baix | Alt (Jose OK volum) | Poc gameplay | Alt visual | Fauna interactiva per estació |

### 4. Búho (`owl` → `school`) — *L’agència de la llum*

| Nom | Descripció breu | Mecànica | Motor reutilitzable | Dev tècnic extra | Art existent | Art nou | Esforç prog | Esforç art | Riscos | Diversió / visual | Ampliació |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| **Correu del mussol** | Bústia a l’escola: 3–4 «cartes» humor + 1 encàrrec (trobar pistes a torre) | JSON missatges + completar | `schoolScene`, campanya `remember` | No trencar GA / `spell` / `rabbit` | `personatge-buho.webp`, SVG escola | 3–4 sobres / segells | Baix–mitjà | Mitjà | Solapar F1 carta `owl` | Alt (personalitat, humor) | Detectiu torre, missions GA |
| **Agenda estrelles** | Reordena 4 missions curtes abans d’entrar escola | Menú + checklist | Quest board existent | UX | Escola actual | Icones missions | Baix | Baix | Poques novetats | Mitjà | Correu + missions |
| **Pati express** | Un sol «on és el conill?» extra | Tap amagat | `rabbit` F2 | Duplicat | `conill-*.svg` | 1 diorama | Baix | Baix | Ja existeix pati | Mitjà | Només polish |
| **Escola il·lustrada nova** | Reemplaçar SVG per WebP + hotspots | Art interactiu | Hotspot tap | Sala nova | SVG generat | Fons escola gran | Mitjà | Alt | Abandonar SVG actual | Alt | Hub correu dins sala |

### 5. Mapa mural (`map` → `mapstudy`) — *Les grans expedicions*

| Nom | Descripció breu | Mecànica | Motor reutilitzable | Dev tècnic extra | Art existent | Art nou | Esforç prog | Esforç art | Riscos | Diversió / visual | Ampliació |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| **Mapa de l’explorador** | Mapa mural amb 5 trams tap-to-reveal; enllaços Llegim/Inventem + 1 secret | Revelar zones | `mapstudy` hub | Capa hotspots sobre mural (no substituir hub) | `mapa.webp`, hub actual | Mural detallat 1 full | Mitjà | Mitjà–alt | «Menú buit» si només botons | Alt | G06 laberint, brújula, P-017 pont |
| **Hub minimal polish** | Mateix hub amb copy + 1 animació fuego | Botons | Actual | Mínim | Tot | 0–1 detall | Molt baix | Molt baix | No compleix pla «expedicions» | Baix | Trams després |
| **Brújula integrada** | 4 direccions correctes per «trobar» tresor mural | Botons direcció | Narrativa | P-028 lleuger | Brújula decor | Icona + 4 fletxes | Baix | Baix | Confondre mapa **taula** (G) | Mitjà | Mapa taula separat |
| **Cartes d’expedició** | Col·locar 3 cartes en forats (memòria lloc) | Tap forats | `pairs` / swap lleuger | UI mural | Cartes art | 3 cartes expedició | Mitjà | Mitjà | Solapa memòria taula | Mitjà–alt | Gran mapa rotulat |

### 6. Cofre torre (`chest`) — *El cofre dels enigmes*

| Nom | Descripció breu | Mecànica | Motor reutilitzable | Dev tècnic extra | Art existent | Art nou | Esforç prog | Esforç art | Riscos | Diversió / visual | Ampliació |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| **Panys dels símbols** | Obrir cofre amb seqüència 4 símbols; **clau** com a recompensa final (flux actual) | Memòria seqüència + F1 clau | `chestView`, `finish-key`, biblioteca cofre | Integrar tutorial sense perdre `state.unlocked.key` | Art cofre F1 | 4 símbols + caixes interiors | Mitjà | Mitjà | Dos cofres (bib/torre) | Alt (misteri tangible) | Rayos X, caps impossible (§3.6) |
| **F1 intacte + polish** | Només art/copy millor | 2 passos | Actual | Mínim | Actual | Polish 1–2 peces | Molt baix | Baix | Poc «joc» | Baix | Símbols després |
| **Cofre detectiu** | 3 pistes visuals → tria caixa | Deducció lleugera | Petit Detectiu UI reduïda | Nou flux dins cofre | Detectiu composicions | 3 evidències | Mitjà | Mitjà | Massa com detectiu lupa | Mitjà–alt | G08 xifrat |
| **Raigs X còmic** | Veure siluetes dins caixes (ombres) | Tap revelar | **Ombres** siluetes | Dins escena cofre | Siluetes jocs | 4 siluetes objecte | Baix–mitjà | Baix | Gimmick curt | Mitjà | Panys símbols després |

### 7. Porta petita (`small-door` → `secret`) — *El món diminut*

| Nom | Descripció breu | Mecànica | Motor reutilitzable | Dev tècnic extra | Art existent | Art nou | Esforç prog | Esforç art | Riscos | Diversió / visual | Ampliació |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| **Diorama sota la porta** | Scroll horitzontal macro (fulla, formiga); 5 taps grossos; clau obligatòria; `finish-secret` | Pan + hotspots grans | `secretView`, clau, `openSVG` | Hit areas grans Yoga | Porta mapa/torre | 1–2 fons macro | Mitjà | Mitjà–alt | Competir amb **casa Rosset** completa | Molt alt (escala wow) | Habitació Rosset 2400×1350 |
| **Raigs X porta** | Llum mòbil mostra gosset amagat darrere | Ombres | `lx`/`ly` | Copiar ombres | Porta | 1 silueta Rosset | Baix–mitjà | Baix | Poc cos | Mitjà | Diorama després |
| **Només narrativa** | Text «som petits» + il·lustració | Botons | F1 secret | Mínim | Actual | 1 vignette | Molt baix | Baix | Insuficient V1 | Baix–mitjà | Rosset |
| **Petjades diminutes** | Seguir rastre (3 taps ordre) | Ordre | Detectiu petjades | Poc | `petjades/` | 3 petjades macro | Baix | Baix | Solapa detectiu | Mitjà | Macro-mon |

### 8. Escala (`stairs`) — *Laboratori secret (V1 reduïda)*

| Nom | Descripció breu | Mecànica | Motor reutilitzable | Dev tècnic extra | Art existent | Art nou | Esforç prog | Esforç art | Riscos | Diversió / visual | Ampliació |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| **Microscopi màgic** | Pujar escales → 1 sala; pan + lupa sobre mostres (3 troballes) | Pan clip + pointer | `stairsView` enllaç, ombres pan | Escena nova `laboratori` o overlay | INVENTEM pocions (referència) | 1 tauler lab + 6–10 mostres | Mitjà–alt | Alt | Confondre **taller** / `spell` | Molt alt (ciència ficció) | 6 estacions §3.7, P-005, G12 |
| **Observatori enllaç** | Escales només obren cel (telescopi) amb frame nou | Redirect | `stairs` actual | Poc valor addit | — | Marco escala | Baix | Baix | No omple identitat laboratori | Baix | Microscopi després |
| **Vitrina descobriments** | Llista objectes desbloquejats (localStorage) | Galeria | `f3gallery` patró | Dades torre | Thumbs univers | 0–N | Baix–mitjà | Baix | Poc joc sense objectes | Mitjà (colecció) | Quadern U02 |
| **Unir punts torre** | Traçar camí cap «planeta» a la paret | Traç | — (nou) | A07/P-006 | Escales art | 1 overlay | Mitjà | Mitjà | Solapa telescopi | Mitjà | Laboratori complet |

---

## B. Activitat recomanada per accés (millor balanç qualitat / diversió / esforç)

| Accés | Activitat V1 triada | Per què (criteri Jose) |
| --- | --- | --- |
| **Telescopi** | **Ocular nocturn** (pan + 6–8 descobriments + castell) | WOW visual, reutilitza pan existent; ampliació astronòmica al plan §3.1 sense fer-la ara |
| **Bola** | **Hub «Els impossibles» + «Què s’amaga?»** (rascar, 2–3 escenes) | Màxima originalitat i humor; esforç alt acceptable; ranures per 3 modes futurs sense implementar-los |
| **Ventana** | **Mirador del bosc** (3 microescenes + 1 nit llanterna) | Patró **bibForest** + niu provat; art intensiu amb replay; identitat natura clara |
| **Búho** | **Correu del mussol** (capa sobre `school`) | Respecta hub escola/GA; humor i missió lleugera; prog baix–mitjà, art mitjà |
| **Mapa mural** | **Mapa de l’explorador** (revelar trams + hub actual) | Dóna identitat «expedicions» sense laberint complet; no duplica mapa taula (§G) |
| **Cofre** | **Panys dels símbols** + **clau** final (flux clau → porta preservat) | Misteri i tactiletat; pont a porta; esforç equilibrat |
| **Porta** | **Diorama sota la porta** (macro scroll, hotspots grans) | WOW escala; prepara Rosset sense habitar-lo; clau obligatòria |
| **Escala** | **Microscopi màgic** (1 estació, no 6) | Identitat laboratori amb una mecànica forta; §3.7 complet queda a §H |

---

## C. Alternativa «ràpida» per accés (encara respectable)

| Accés | Alternativa ràpida | Compromís |
| --- | --- | --- |
| **Telescopi** | **Diari del cel** (3 nits slides) | Menys interactiu; bon pont art seqüencial |
| **Bola** | **Bola oràcul** (4 decisions absurdes) | Sense rascar; humor OK; menys «impossibles» |
| **Ventana** | **Niu ampliat** (6 passos + 1 cerca %) | Menys mirador; més ràpid art |
| **Búho** | **Agenda estrelles** | Polish campanya; poca novetat |
| **Mapa mural** | **Brújula integrada** al mural | Joc curt; no substitueix trams expedicionaris |
| **Cofre** | **Raigs X còmic** + clau F1 al final | Gimmick ombres; afegir símbols després |
| **Porta** | **Raigs X porta** (Rosset silueta) | Molt curt; útil com a patch interim |
| **Escala** | **Vitrina descobriments** | Colecció; cal alimentar amb altres V1 |

---

## D. Ranking global (qualitat + diversió vs esforç d’implementació)

Puntuació **Q** (qualitat/experiència estimada, 1–10) i **E** (esforç total implementació V1: prog+art normalitzat, 1–10, més alt = més cost). **Valor** = Q − 0,55×E (pes esforç moderat, no dominant). Tier explicat.

| Activitat V1 (§B) | Accés | Q | E prog | E art | E* | Valor | Tier |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| Correu del mussol | Búho | 7,5 | 3 | 4 | 4 | **5,3** | A — ràpid bo |
| Panys dels símbols | Cofre | 8,0 | 5 | 5 | 5 | **5,3** | A |
| Raigs X porta (alt.) | Porta | 6,5 | 4 | 3 | 3,5 | **4,6** | B — interim |
| Brújula (alt.) | Mapa | 6,0 | 3 | 3 | 3 | **4,4** | B |
| Mapa de l’explorador | Mapa | 8,0 | 6 | 7 | 6,5 | **4,4** | B |
| Diari del cel (alt.) | Telescopi | 7,0 | 3 | 5 | 4 | **4,8** | B |
| **Ocular nocturn** | Telescopi | 9,0 | 6 | 8 | 7 | **5,2** | A |
| Niu ampliat (alt.) | Ventana | 7,5 | 4 | 5 | 4,5 | **5,0** | A |
| **Mirador del bosc** | Ventana | 9,2 | 6 | 9 | 7,5 | **5,1** | A |
| Bola oràcul (alt.) | Bola | 7,0 | 3 | 4 | 3,5 | **5,1** | A |
| **Hub + Què s’amaga?** | Bola | 9,5 | 8 | 8 | 8 | **5,1** | A — alt esforç, alt WOW |
| Diorama sota la porta | Porta | 9,0 | 6 | 7 | 6,5 | **5,4** | A |
| Vitrina (alt.) | Escala | 6,5 | 4 | 3 | 3,5 | **4,6** | B |
| **Microscopi màgic** | Escala | 8,8 | 7 | 8 | 7,5 | **4,7** | B — últim per art sala |

\*E* = mitjana ponderada art (55 %) i prog (45 %), arrodonida conceptualment.

**Lectura:** Cap V1 recomanada queda en tier C; les més costoses (bola, mirador, microscopi) es mantenen per **WOW**. Poliment pilots (Ombres/Dif) no entren aquí: no són els 8 accessos pendents.

---

## E. Ordre de desenvolupament recomanat (cobertura dels 8 accessos)

Ordre **lògic de sala**, no calendari:

1. **Cofre (Panys dels símbols)** — Consolidar el fil narratiu **clau → porta** abans de tocar `secret`; baix risc de trencar `remember('key')` si el disseny preserva el pas «AGAFAM LA CLAU».
2. **Porta (Diorama macro)** — Payoff de la clau; defineix identitat **diminut** sense habitar Rosset complet.
3. **Bola (Hub + rascar)** — Pic d’originalitat i humor; independent dels altres accessos; valida Yoga/canvas.
4. **Ventana (Mirador)** — Reutilitza patrons d’exploració; complementa bola (natura vs impossibles); alimenta `nest` campanya.
5. **Telescopi (Ocular)** — Necessita decisió estable castell/núvols; no bloqueja els anteriors.
6. **Mapa mural (Expedicions)** — Hub ja útil; revelar trams enriqueix sense nova sala.
7. **Búho (Correu)** — Capa sobre escola quan F2 estable; enllaça missió torre ↔ campanya.
8. **Escala (Microscopi)** — Sala nova i art més pesat; beneficia de **vitrina**/descobriments dels altres V1 (opcional creuament).

**Nota respecte §11 plan director (bola → telescopi → ventana):** es respecta l’**espírit** de diversitat (bola aviat), però es prioritza **cofre+porta** per dependències de joc. Telescopi pot swap amb ventana (4↔5) si Jose prefereix art seqüencial abans astronomia.

---

## F. Actius gràfics per a ChatGPT (activitats §B)

Checklist per accés — generar només el necessari V1; format tablet horitzontal 16:9; estil coherent amb `torre.webp` i inventari univers.

### Telescopi — Ocular nocturn
- [ ] Fons cel nocturn panoràmic (2400×1350 o tileable), to violeta/blau
- [ ] Màscara/ocular circular (PNG amb forat o guia per clip CSS)
- [ ] 6–8 icones: estrella, cometa, planeta, núvol, lluna (silueta)
- [ ] 1 vignette **castell entre núvols** (pot evolucionar retall mapa)
- [ ] Partícules/subtil pols estel·lar (reutilitzar `full-efectes-particules.png` si encaixa)

### Bola — Hub + Què s’amaga?
- [ ] 1 il·lustració **interior bola** (hub) amb 4 «ranures» buides etiquetades (CAT, sense text petit)
- [ ] 2–3 escenes **capes revelables** (color sota gris/brum)
- [ ] 3–6 objectes absurds amagats (Troc/Nus gag opcional)
- [ ] Icones hub (rascar, petits/gegants, inrevés, rellotge) en estat «properament»

### Ventana — Mirador del bosc
- [ ] 1 fons **mirador** (finestra enmarca vista)
- [ ] 3 microescenes dia (bosc Mallorca: pins, sargantana, ocell)
- [ ] 1 versió **nit** mateixa composició
- [ ] 4–6 sprites fauna simples
- [ ] Overlay **llanterna** (vignette fosc + zona clara guia)

### Búho — Correu del mussol
- [ ] 3–4 **sobres** amb segell «Escola de la Llum»
- [ ] 1 bústia / ranura (prop `personatge-buho.webp`)
- [ ] 1 vignette humor per carta (opcional)

### Mapa mural — Expedicions
- [ ] 1 mural detallat (pared torre) amb 5 zones numerables/off
- [ ] Icones petites: biblioteca, taller, pont, secret, torre
- [ ] 1 carta «expedició» decorativa

### Cofre — Panys dels símbols
- [ ] Cofre obert/tancat (coherent amb `torre.webp`)
- [ ] 4 **símbols** grans (estrella, lluna, fulla, espiral — exemple)
- [ ] 2–3 caixes interiors + 1 objecte «sorpresa» còmica
- [ ] Clau daurada (reutilitzar clau existent si hi ha al repo)

### Porta — Diorama macro
- [ ] 1–2 fons scroll **macro** (fulla, veinat, formiga amiga)
- [ ] 3–5 props gegants (got, llavor, fil)
- [ ] Silueta **guineu** petit ( En Rosset — `personatge-guineu.webp` com a referència)

### Escala — Microscopi màgic
- [ ] 1 sala **laboratori** torre (tauler, tubs, llibres vells)
- [ ] 1 instrument microscopi màgic (grandària)
- [ ] 6–10 **mostres** (plomes, pèl, pols d’estrella, aigua)
- [ ] 3 «descobriments» amb detall ampli (crop per pan)

**Referència inventari:** `/cursor/stores/bc-74a35695-b8d9-435d-bdac-5be89ddcd6ff/docs/INVENTARI-GRAFIC-REUTILITZABLE-UNIVERS.md` i fulls `docs/inventari-fulls/`.

---

## G. Objectes addicionals (sense hotspot avui)

Només si **qualitat/esforç** ho justifiquen; **no** cal un hotspot nou per cadascun.

| Objecte | Proposta | Veredicte |
| --- | --- | --- |
| **Mariposes / cúpula** | Minijoc P-020 ordre colors com a **ranura** dins mirador (ventana), no hotspot propi | **Sí** com a micro-mode V1.5 ventana |
| **Cristalls cúpula** | Decor + 1 reflex interactiu dins **bola** (rascar) | **Sí** lligat a bola |
| **Esfera astronòmica** (sostre) | Redundant amb telescopi/oculat; evitar tercer «cel» | **No** hotspot fins §H |
| **Mapa taula** | P-028 orientació — **activitat pròpia** quan mural i mirador estiguin | **Sí**, V2; hotspot nou cal justificar (excel·lent si laberint lleuger) |
| **Farol** | A15 llanterna ja coberta al mirador nit | **No** separat |
| **Frascos / pergamins / calaixos** | Props al **microscopi** i cofre; pistes correu mussol | **Sí** com art, no com accessos |
| **En Rosset** | Casa + porta mapa (plan Navidad); **diorama porta** V1 torre n’és el pont | **Sí** global, fora dels 8 accessos com a habitation completa |

---

## H. Ampliacions diferides (plan director intacte)

Es **llisten**, no s’esborren — desenvolupament futur autoritzat per Jose:

- **Bola:** petits/gegants, món a l’inrevés, rellotge boig (§3.2, §11); combinacions secretes §7.
- **Telescopi:** fases lluna, constel·lacions traçables, dia/nit, missió espai recurrent (§3.1).
- **Ventana:** ou→naixement, safari fotogràfic, calendari estacions, netejar vidre (§3.3).
- **Búho:** agència completa, missatges GA, enllaç detectiu (§3.4).
- **Mapa:** laberint G06, mapa invisible, pont P-017 (§3.5).
- **Cofre:** raigs X, capses impossibles, classificació (§3.6).
- **Escala / laboratori:** **6 estacions**, excavació, imant, robot, vitrina museu (§3.7); microscopi avançat G12; P-005 ossos.
- **Porta:** habitació En Rosset 2400×1350, motxilla, fantasma poruc (decisions 30/11; plan consolidat).
- **Transversal:** Quadern dels descobriments (U02/R12), micro-esdeveniments univers, ampliació 5 jocs §8, castell mapa (mates P-019, **no** ara), mariposes hotspot propi, esfera astronòmica.
- **No duplicar:** quadern lápiz **INVENTEM** (`f3draw`), lectura contes **LLEGIM**, bola del món biblioteca.

---

## Resum executiu

La torre té **vuit accessos** amb microescenes F1/F2 que cal convertir en **vuit activitats V1 sòlides**, mantenint **paraules**, **lupa** i **cartes**. Aquest document proposa per a cada accés una **matriu de candidats**, una **elecció recomanada (§B)** orientada a qualitat i WOW (esforç alt permès), una **alternativa més curta (§C)**, un **ranking (§D)** i un **ordre de cobertura (§E)** que posa **cofre i porta** primer per la narrativa de la clau. Art i programa van separats; ChatGPT pot generar els assets de §F un cop Jose confirmi §B. **Cap codi** fins confirmació.

---

## PROMPT PARA CHATGPT

**ESTAT:** Plan director INVESTIGUEM conservat com a full de creixement (no pla de 20 dies). Cursor ha lliurat la **selecció d’activitats V1** per als 8 accessos pendents (telescopi, bola, ventana, búho, mapa mural, cofre, porta, escala), sense implementació ni commits. Es mantenen els clústers **paraules (estanteria)**, **lupa (3 jocs)** i **cartes**. Criteri: **qualitat/experiència vs esforç**, no dominat per rapidesa.

**FITXERS (paths absoluts VM / Context):**

- `/cursor/stores/bc-74a35695-b8d9-435d-bdac-5be89ddcd6ff/Jocs/docs/investiguem-seleccio-activitats-cobertura-torre-2026-12-04.md` (**aquest document**)
- `/cursor/stores/bc-74a35695-b8d9-435d-bdac-5be89ddcd6ff/Jocs/docs/investiguem-plan-director-creativo-chatgpt.md`
- `/cursor/stores/bc-74a35695-b8d9-435d-bdac-5be89ddcd6ff/Jocs/docs/investiguem-complement-planificacio-2026-12-04.md`
- `/cursor/stores/bc-74a35695-b8d9-435d-bdac-5be89ddcd6ff/Jocs/docs/investiguem-auditoria-i-idees.md`
- `/cursor/stores/bc-74a35695-b8d9-435d-bdac-5be89ddcd6ff/Jocs/docs/investiguem-contraste-ranking-motores-2026-12-04.md`
- `/cursor/stores/bc-74a35695-b8d9-435d-bdac-5be89ddcd6ff/Jocs/docs/fuentes-chatgpt-investiguem/INDEX-ADJUNTAR-CHATGPT.md`
- `/cursor/stores/bc-74a35695-b8d9-435d-bdac-5be89ddcd6ff/docs/INVENTARI-GRAFIC-REUTILITZABLE-UNIVERS.md`
- Repo (lectura): `/agent/repos/el-nostre-univers/data/activitats.json`, `js/app.js`, `js/fase2.js`, `js/jocs.js`

**PETICIÓ A JOSE:** Confirma o **sobreescriu** la selecció **§B** accés per accés (o indica alternativa §C). Quan estigui tancat, ChatGPT pot produir **disseny en profunditat** (flux UI català, 3 moments WOW per activitat, llista d’art §F) començant per l’**ordre §E** (o l’accés que Jose prioritzi). No implementar codi fins ordre explícita.

---

*Fi del lliurament — només planificació.*