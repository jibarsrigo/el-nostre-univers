# INVESTIGUEM! — Contrast ranking §9, ordre §10–11 i motors tècnics

**Data:** 4 desembre 2026 (Europe/Madrid)  
**Àmbit:** anàlisi **només lectura** — sense implementació ni commits al repo.  
**Destinatari:** Jose / ChatGPT (planificació creativa).

**Fonts principals:**

| Document | Ruta |
| --- | --- |
| Plan director ChatGPT (índex + PDF) | `/cursor/stores/bc-74a35695-b8d9-435d-bdac-5be89ddcd6ff/Jocs/docs/investiguem-plan-director-creativo-chatgpt.md`, `INVESTIGUEM-plan-director-creativo-chatgpt.pdf` |
| Complement planificació | `/cursor/stores/bc-74a35695-b8d9-435d-bdac-5be89ddcd6ff/Jocs/docs/investiguem-complement-planificacio-2026-12-04.md` |
| Auditoria i idees | `/cursor/stores/bc-74a35695-b8d9-435d-bdac-5be89ddcd6ff/Jocs/docs/investiguem-auditoria-i-idees.md` |
| Repo (referència codi) | `/agent/repos/el-nostre-univers` — `js/app.js`, `js/fase2.js`, `js/jocs.js`, `js/fase3.js`, `data/activitats.json` |

**Estat del plan:** EN PROVA — el ranking §9 és **criteri creatiu de ChatGPT**, no mesura amb la nena ni prova tècnica. El complement Cursor cobreix el que el PDF §12 demanava com a inventari pendent.

---

## Resum executiu

El plan director proposa **vuit accessos** amb identitat de món (cel, natura, agència, impossibles, expedicions, cofre, laboratori, diminut) més tres conservats (paraules, lupa, cartes). El **§9** puntua la bola (10,0) per sobre del telescopi (9,8) i la ventana (9,5); el **§10** agrupa el treball en quatre etapes; el **§11** tria **bola → telescopi → ventana** com a primers tres impactes sense tocar la il·lustració de la torre.

Al codi actual, gairebé tots aquests accessos tenen només **microhistòries Fase 1** (`state.step` + botons) o un equivalent F2 mínim (`nest`). Els motors «grans» de la torre (cartes, paraules, lupa→ombres/dif/detectiu) ja consumeixen art i manteniment. Ampliar un accés al nivell del PDF implica en la majoria dels casos **escena hub nova** (patró biblioteca `bibForest` o sala il·lustrada tipus Llibres / Rosset), no un botó més al mateix `portal`.

La coincidència entre **puntuació creativa §9** i **preparació tècnica** no és lineal: la bola té la nota més alta però el motor central del pla (rascar, escales de mida, temps) és el menys provat a producció; el telescopi i la ventana tenen **més peces reutilitzables** (pan/zoom mapa, niu, bosc finestra biblioteca, llanterna ombres).

---

## Taula contrast: §9 (creatiu) vs preparació tècnica

Escala **preparació tècnica** (1–10): quant del pla V1 raonable encaixa avui amb motors, escenes i rutes sense trencar narrativa existent (clau cofre, escola, lupa, GA). **No** mesura esforç d’art de Jose — que pot ser alt en tots els casos i Jose accepta volum d’il·lustracions com a Llibres xiuxiuegen.

| Accés (món plan) | §9 ChatGPT | Preparació tècnica | Delta (creatiu − tècnic) | Lectura ràpida |
| --- | ---: | ---: | ---: | --- |
| Bola màgica — Els impossibles | 10,0 | 4 | +6 | F1 `orb` (2 passos emoji); cap rascar/transform/temps |
| Telescopi — El cel i l’univers | 9,8 | 5 | +4,8 | Pan `object-position` mapa + `remember('telescope')`; cel nocturn / constel·lacions / lluna = verd nou |
| Món diminut — Porta petita | 9,7 | 4 | +5,7 | `secret` + clau `finish-key`; conflicte narratiu amb **casa En Rosset** (plan consolidat) |
| Laboratori secret — Escala | 9,6 | 2 | +7,6 | `stairs` només menú → mussol/telescopi; cap sala ni estació |
| Natura viva — Ventana | 9,5 | 6 | +3,5 | `nest` F2 (4 passos) + precedent fort `libraryForest` / `f2.find` / A15 ombres |
| Cofre dels enigmes | 9,1 | 5 | +4,1 | Cofre torre F1 + puzzle/simbolisme pot copiar lògica cofre biblioteca; cal preservar `key` |
| Microscopi (dins laboratori) | 9,4 | 3 | +6,4 | Sense implementació; pan+lupa conceptual com ombres |
| Museu descobriments | 9,3 | 3 | +6,3 | Depèn laboratori + Quadern U02 |

**Nota:** Els accessos §9 fora del focus Jose (papallones 8,9, expedicions mapa 8,8, agència búho 8,7) es tracten a la secció «Altres activitats del catàleg».

---

## 1. Els secrets / bola màgica — *Els impossibles* (plan §3.2)

Identitat plan: humor, transformacions, absurd, memòria; quatre experiències §11: **Què s'amaga?** (rascar), **Petits i gegants**, **Món a l'inrevés**, **Rellotge boig**. Separar de **bola del món** (biblioteca Llegim, REGISTRO).

| Dimensió | Anàlisi |
| --- | --- |
| **Motors existents reutilitzables** | Narrativa multi-pas F1 (`crystalView` / `orb`, `finish-crystal`, `remember`). Revelat parcial: **Ombres** (`lx`/`ly`, radi). Canvas doble capa: concepte **A10** al catàleg (`CATALOGO-INSPIRACION…` — dues capes, % revelat). Memòria: **pairs** / **words** (no el nucli transformació). `notify`, `remember`, trail torre inalterat. |
| **Noves mecàniques** | Rascar amb detecció % àrea (A10). Escales de mida personatges/objectes (CSS transform + hitboxes). Timeline «rellotge boig» (estats escena, no rellotge P-016 formal). Selecció subexperiència dins hub bola (menú com lupa, però dins `orb`). |
| **Complexitat tècnica** | **Alta** si es volen les quatre experiències cohesionades; **mitjana** si V1 = només «Què s'amaga?» + hub placeholder. Per què: cap motor de màscara ni transformació a `main`; cal provar Yoga (llapis, palm, scroll). Quatre modes = quatre UX + art. |
| **Recursos gràfics (rang)** | **Mitjà–alt:** 1 il·lustració interior bola (o capes WebP); 3–8 escenes revelables per rascar; sprites petit/gegant si mode 2; 2–4 diorames absurds (inrevés); 1–3 frames temps. Rang total orientatiu **8–25 peces** segons abast V1. |
| **Limitacions Yoga horitzontal** | Canvas a mida viewport; coordenades pointer estable (`fase3.js` ja gestiona cancel·lació). Risc scroll accidental si canvas gran — cal `touch-action: none` com al quadern. Revelat per rascar: provar traços llargs i pausa. |
| **Ampliació futura** | Quadern descobriments (U02), combinacions secretes §7 plan, enllaç amb detectiu (evidències) — plan consolidat ho postposa. Bola com «instrument» transversal. |
| **Riscos / dependències** | Confusió **bola torre vs bola món** (complement §1). No trencar hotspot `orb` sense migrar `remember('crystal')`. Si hub multi-mode, coordinar amb poliment fireflies torre (fase 4). |
| **Alternatives tècniques (espectacular)** | (1) **Dues capes** img+canvas gris «pols estel·lar», esborrar amb `globalCompositeOperation`. (2) **SVG mask** animat amb WAAPI (menys costós que canvas si poc rascar). (3) Petits/gegants: **una** il·lustració, capes DOM escalades — sense motor físic. (4) Rellotge: seqüència de **4–6 stills** + botons «abans/després», no simulació horària. |

---

## 2. El telescopi màgic — *El cel i l'univers* (plan §3.1)

| Dimensió | Anàlisi |
| --- | --- |
| **Motors existents reutilitzables** | `telescopeView`: imatge `mapa`, `object-position` segons `state.step`, 2 passos, `finish-telescope`. Pan/drag: mateix patró pot estendre’s (pointer move sobre `portal`). **Connect dots**: **no** implementat (P-006, A07) — cal nou o simplificació tap-estrella. Castell núvols = continuïtat narrativa amb castell futur (`PLAN-TRES-FOCUSOS`). |
| **Noves mecàniques** | Visió circular «ocular», pan cel nocturn, tap a estrelles/planetes, unir estrelles, model fases lluna (rotació/slides), missatge espai (decode simple). |
| **Complexitat tècnica** | **Mitjana** per V1 «pan + 5–8 punts descobriment + castell»; **alta** per full §3.1 (lluna, fases, dia/nit, aventura recurrent). Per què: base pan existeix; astronomia interactiu i física didàctica multiplica estats i art. |
| **Recursos gràfics (rang)** | **Alt:** 1 fons cel nocturn gran (2400×1350 o tile); 8–20 icons estrelles/planetes; 3–5 vistes lluna; siluetes constellacions; castell (pot reusar retall mapa inicialment). **15–40 peces** per pla complet; **6–12** per V1 pan+descobriments. |
| **Limitacions Yoga horitzontal** | Pan amb un dit funciona; **unir estrelles** amb llapis exigeix tolerància ampla (llestó consolidat castell). Evitar text petit dins l’ocular. |
| **Ampliació futura** | Missió espacial (§5 plan), evidències detectiu, enllaç castell mapa (decisió Jose M2). |
| **Riscos / dependències** | **Torre ≠ castell** (`school`/`spell` no són cel del pla). Duplicar «escola màgia» si el cel es confon amb Harry Potter del castell. |
| **Alternatives tècniques** | (1) **Un** WebP cel + `transform: translate` en contenidor clipped `border-radius: 50%`. (2) Constel·lacions: **tap** 3 estrelles ordre fix (P-007 lleuger) abans de drag lliure. (3) Fases lluna: **4 imatges** + slider. (4) Cometa: capa CSS animada, no partícules. |

---

## 3. La natura viva — *Ventana* (plan §3.3)

*(A la torre avui el niu és `nest` a la «finestra del bosc»; el plan parla de mirador amb fauna, estacions, linterna, etc.)*

| Dimensió | Anàlisi |
| --- | --- |
| **Motors existents reutilitzables** | **nest** (`nestScene`, 4 passos, `f2Pics.nest`, `remember('nest')`). **Biblioteca finestra**: `libraryForest` + subescenes (cabana, ocellera, cascada), clau amagada, SVG hotspots — **plantilla d’exploració il·lustrada**. **search** taller (`f2.find`, %). **Ombres** per «animals de nit» / A15. Netejar finestra: canvas goma (`f3` / traç). |
| **Noves mecàniques** | Mirador multi-escena (canvi dia/nit/estació). Micro-històries ambientals (timeline no punitiva). Camuflatge (llanterna o tap). Cicle ou→naixement (seqüència animada). Metereologia «temps boig» (capes CSS). |
| **Complexitat tècnica** | **Mitjana** per V1 «un mirador + 3 microescenes + 1 llanterna»; **alta** si calendari viu + moltes espècies + llapis netejar. Per què: molt del patró ja existeix a biblioteca; la torre només té niu simple. |
| **Recursos gràfics (rang)** | **Alt** (Jose pot assumir volum): 1–3 fons mirador; 4–8 escenes bosc; sprites fauna Mallorca (sargantana, ferreret, puput…); 4 overlays estació; nit. **12–30+ peces** al nivell plan; **8–15** V1 realista. |
| **Limitacions Yoga horitzontal** | Escenes panoràmiques com `bib-forest-stage` ja són 16:9; linterna = copiar ombres pointer. Netejar vidre: àrea canvas no massa petita. |
| **Ampliació futura** | Safari fotogràfic (§5), enllaç GA/quest (`nest` ja al tauler), pont amb biblioteca finestra (evitar duplicar mateix bosc sense decisió). |
| **Riscos / dependències** | **Doble finestra**: biblioteca `window` vs torre `nest` — cal identitat clara UI. Solapament amb **mariposes** (objecte torre §4). No substituir niu F2 sense migrar campanya escola. |
| **Alternatives tècniques** | (1) Reutilitzar **layout bibForest** canvis `torre.webp` de fons. (2) Estacions: **4 WebP** mateixa composició. (3) Ou: **3 fotogrames** + botó. (4) Camuflatge: silueta fosc + ombres sense nou motor. |

---

## 4. El món diminut — *Porta petita* (plan §3.8)

| Dimensió | Anàlisi |
| --- | --- |
| **Motors existents reutilitzables** | `secretView` / `small-door` → `secret`: clau `state.unlocked.key`, `finish-secret`, SVG porta (`openSVG`). **rabbit** F2. Narrativa **llibre sorpreses** (`bookView`) amb conill. Plan Rosset: habitació 2400×1350 (consolidat) — **fora torre** però mateix personatge. |
| **Noves mecàniques** | Canvi d’escala (UI «ets petit»), scroll/pan en macro-mon, hotspots minúsculs, pistes petjades (ombres/detectiu lleuger). |
| **Complexitat tècnica** | **Alta** en producte acabat (habitació macro + Rosset); **mitjana** si torre ofereix **1 diorama** curt abans de casa Rosset. Per què: decisió explícita plan — porta = accés Rosset vs aventures diminutes; dues funcions poden xocar. |
| **Recursos gràfics (rang)** | **Alt:** 1–2 fons macro (fulla, formiguer); Rosset sprite (ja canon mapa); 5–10 props gegants. **10–25 peces** torre; casa Rosset és projecte apart (decisions 30/11). |
| **Limitacions Yoga horitzontal** | Pan en diorama ample; botons grans (AGENTS.md). Hit areas minúscules = problema tàctil — millor «punts lluminosos» grans. |
| **Ampliació futura** | Món Rosset complet, motxilla ZT, fantasma poruc (humor sense culpa — complement §6). |
| **Riscos / dependències** | **No condicionar** Rosset a puzle (plan consolidat). Clau cofre torre **ha de seguir** obrint porta. `remember('secret')` i GA/conill. |
| **Alternatives tècniques** | (1) V1 torre: **vídeo/text** «imaginem que som petits» + 1 il·lustració scroll horitzontal. (2) Raigs X plan: reutilitzar siluetes **ombres**. (3) Accés secundari Rosset només després que casa V1 existeixi. |

---

## 5. El laboratori secret — *Escala* (plan §3.7)

| Dimensió | Anàlisi |
| --- | --- |
| **Motors existents reutilitzables** | `stairsView` (enllaç mussol/telescopi). **INVENTEM**: pocions (`pocioPick`), comptar, puzzle swap, **fase3** canvas, criatura capes. **P-005** ossos (idea). G12 microscopi (idea). Cap sala «laboratori» a torre. |
| **Noves mecàniques** | Hub 6 estacions, microscopi pan, excavació esborrar terra (canvas), rayos X (ombres invertides), imant (tap classificació), circuit robot (P-007 seqüència), vitrina colecció (localStorage). |
| **Complexitat tècnica** | **Alta** — la més alta dels sis focus. Per què: §10 situa laboratori a **etapa 3**; implica **habitació nova** + múltiples motors; risc «menú de 6 botons» sense integració. |
| **Recursos gràfics (rang)** | **Molt alt:** 1 sala laboratori; 6 zones; 10–25 objectes microscopi; fòssils; vitrines. **25–50+ peces** pla complet. |
| **Limitacions Yoga horitzontal** | Canvas excavació i traços com F3; moltes estacions = navegació clara ← TORNAR. |
| **Ampliació futura** | Quadern descobriments, P-005 cos, enllaç castell (ciència real vs ficció marcada al PDF). |
| **Riscos / dependències** | Confondre amb **taller INVENTEM** o **spell** escola. No obrir 6 motors abans de validar un. |
| **Alternatives tècniques** | (1) **Etapa 3 real:** primer només **microscopi** (pan+lupa) dins 1 fons. (2) Reutilitzar assets pocions per «meseta experiments». (3) Vitrina = llista JSON + thumbnails, sense 3D. |

---

## 6. El cofre dels enigmes (plan §3.6)

| Dimensió | Anàlisi |
| --- | --- |
| **Motors existents reutilitzables** | `chestView` torre (clau, `finish-key`, `secret-door`). **libraryChest** (pany, ús clau bosc). **Petit Detectiu** (deducció lleugera). Combinació símbols: D08 consolidat (claus estrella/punts). Puzzle **swap** cel·les. **P-007** seqüències. |
| **Noves mecàniques** | Caixes dins cofre, rayos X fictici, mecanismes «capses impossibles», classificació, gags D06. |
| **Complexitat tècnica** | **Mitjana** per substituir escena F1 mantenint **clau**; **mitjana-alta** si múltiples mini-mecanismes amb art própi. |
| **Recursos gràfics (rang)** | **Mitjà:** 1 cofre obert/tancat (ja drawer F1); 4–8 caixes/panys; símbols grans; 3–6 «sorpreses» cómiques. **8–18 peces**. |
| **Limitacions Yoga horitzontal** | Drag classificació: millor **tap a contenidor** que drag fin (no hi ha drag lliure general al repo). |
| **Ampliació futura** | Pont enigmes G08, pistes detectiu, missatges secrets biblioteca (no duplicar paraules). |
| **Riscos / dependències** | **`remember('key')`** i flux porta mapa. Dos cofres (torre vs biblioteca GA) — copy i art diferenciats. |
| **Alternatives tècniques** | (1) Rayos X = **silueta ombres** sense nou shader. (2) Panys = **memòria símbols** 4 cartes. (3) Conservar F1 clau com a «mode història» dins hub cofre. |

---

## §11: Valoració de l'ordre bola → telescopi → ventana

### Arguments creatius (plan)

El §11 busca **tres identitats** diferents: magia/humor (impossibles), univers/espectacle (cel), natura/vida (ventana). Això encaixa amb el perfil «variety ≠ difficulty» del catàleg i amb humor absurd aprovat (complement §1).

### Arguments tècnics (repo + complement)

| Ordre proposat | A favor | En contra |
| --- | --- | --- |
| **1. Bola** | Màxim §9; territori humor poc explotat (Troc copy, no «impossibles» interactius); un sol hotspot | Motor rascar/transform **nou**; risc de 4 subjocs abans d’entregar valor |
| **2. Telescopi** | Increment natural del `telescopeView`; no cal tocar `torre.webp` | Pla complet és **més ambiciós** del que suggereix el codi actual (2 botons) |
| **3. Ventana** | **Més precedent** (`nest`, bibForest, search, ombres); adequat per il·lustracions seqüencials estil Llibres | Identitat «finestra torre» vs biblioteca; art intensiu |

### Veredicte (creatiu + tècnic, no només «més fàcil de programar»)

- **L’ordre §11 és defensible creativament**: diversitat temàtica i coherència amb «Els impossibles» com a prova de to més divertit.
- **No està totalment alineat amb la preparació tècnica**: **ventana** podria precedir telescopi si Jose vol un primer gran bloc d’**exploració il·lustrada** reutilitzant patrons provats (bibForest + niu), i deixar astronomia per quan el castell/cel estigui més definit.
- **Bola com a primera és arriscada si el disseny inclou les 4 experiències alhora**; és més sòlida si ChatGPT dissenya **hub + 1 experiència vertical** («Què s'amaga?») i deixa les altres com a ranures.
- **No recomanar canvi d’ordre només per semplicitat de codi** implicaria saltar al niu/bosc (més fàcil) sacrificant el posicionament humorístic únic de la bola — no és el que demana el plan.

**Conclusió moderada:** Mantenir **bola primer** té sentit si el **primer entregable de disseny** és una sola experiència d’impacte (rascar + 2–3 escenes), no el pack de quatre. Si Jose prioritza **narrativa naturalista + volum d’art** ja validat a biblioteca, **inversió ventana abans telescopi** seria igualment coherent sense trencar el plan director (es conserva com a roadmap).

---

## Altres activitats del catàleg (§4–5 plan, complement, auditoria) que podrien precedir §11

| Activitat / lot | Per què abans del trio §11 | Precaució |
| --- | --- | --- |
| **Poliment pilots existents** (P-OMBRES-NIVELLS, P-DIF-PULIT) | Ja publicats; retorn ràpid a la torre; GA missions | No són «accessos nous» del plan |
| **Finestra biblioteca / bosc** (ja implementat) | Prova de mirador viu sense codi torre nou | No duplicar sense unificar identitat amb `nest` |
| **Mussol / agència** (§3.4, escola F2) | Hub `school` viu; correu = JSON + humor; enllaça GA | Solapament amb campanya F2 existent |
| **Mapa mural expedicions** (G06, P-028) | Hotspot `mapstudy` existeix; brújula baix esforç | Risc «menú relleno»; pont té P-017 laberint |
| **Cofre enigmes (ampliació)** | Dependència clau ja en ús; podria ser etapa 2 §10 abans d’escala | No trencar tutorial clau-porta |
| **Casa En Rosset** (plan consolidat Navidad) | Prioritat global ORGANITZACIO 7 però alt impacte familiar | **No és torre**; competirà per hores art Jose |
| **A15 Llanterna** (torre/bosc) | Motor ombres madur | Coordinar amb ventana §3.3 |
| **Fireflies / fase 4 mapa** (REGISTRO) | Transversal UX tablet | Independent del pla INVESTIGUEM |
| **Quadern descobriments (U02)** | Transversal §7 | Millor després de tenir 1–2 fonts de «descobriment» |

---

## Recomanació pròpia: primera activitat per a ChatGPT (disseny)

**Proposta:** **`LA BOLA MÀGICA — hub «Els impossibles» + disseny complet de l’experiència «Què s'amaga?» (rascar/revelar)**.

**Motius (creatiu + mecànic + art), sense triar només per codi:**

1. **Creatiu:** És el diferencial §9 i §11; obre humor i transformació que la torre no té en motors actuals (cartes/ombres són altres genres).
2. **Mecànic:** Una experiència de revelat permet un **prototype aïllat** (A10 + ombres) abans de comprometre rellotge i escales de mida.
3. **Art:** 1 hub + 2–3 escenes revelables és comparable a un cas Petit Detectiu o un llibre xiuxiuegen curt — dins el que Jose accepta.
4. **Plan director intacte:** Telescopi, ventana, cofre, escala, Rosset, laboratori, mariposes… resten com a full §3–§10 sense reordenar autorització.

**Alternativa honesta** si en la sessió Jose/ChatGPT prioritza **natura i mirador**: dissenyar **`LA NATURA VIVA`** com a **extensió de `nest` + patró bibForest** (1 mirador, 3 microescenes, 1 activitat llanterna), mantenint la bola com a següent.

**No recomanar primer:** laboratori secret (escala) ni pack complet telescopi astronòmic — massa abans/hi ha dependències de castell i sala nova.

---

## Documents relacionats (Context)

- [Plan director (índex)](investiguem-plan-director-creativo-chatgpt.md)
- [Complement 04/12](investiguem-complement-planificacio-2026-12-04.md)
- [Auditoria](investiguem-auditoria-i-idees.md)
- Captures: `/cursor/stores/bc-74a35695-b8d9-435d-bdac-5be89ddcd6ff/media/investiguem-audit/`
- Llibres (escala art, pausat): `llibres-xiuxiuegen-estat-etapa-2026-12-04.md`

---

## PROMPT PARA CHATGPT

**ESTAT:** Plan director INVESTIGUEM EN PROVA. Cursor ha contrastat §9 (ranking creatiu), §10 (4 etapes) i §11 (bola → telescopi → ventana) amb la matriu de motors del complement i el codi `main` del repo. Petit Detectiu, cartes, ombres, dif i paraules ja viuen a la torre; F1 bola/telescopi/cofre/porta són microescenes de 2–4 passos. No hi ha commits ni implementació derivats d’aquest anàlisi.

**FITXERS:**

- `/cursor/stores/bc-74a35695-b8d9-435d-bdac-5be89ddcd6ff/Jocs/docs/investiguem-plan-director-creativo-chatgpt.md`
- `/cursor/stores/bc-74a35695-b8d9-435d-bdac-5be89ddcd6ff/Jocs/docs/INVESTIGUEM-plan-director-creativo-chatgpt.pdf`
- `/cursor/stores/bc-74a35695-b8d9-435d-bdac-5be89ddcd6ff/Jocs/docs/investiguem-complement-planificacio-2026-12-04.md`
- `/cursor/stores/bc-74a35695-b8d9-435d-bdac-5be89ddcd6ff/Jocs/docs/investiguem-auditoria-i-idees.md`
- `/cursor/stores/bc-74a35695-b8d9-435d-bdac-5be89ddcd6ff/Jocs/docs/investiguem-contraste-ranking-motores-2026-12-04.md` (aquest informe)
- Repo (lectura): `/agent/repos/el-nostre-univers/js/app.js`, `js/fase2.js`, `js/jocs.js`

**PREGUNTA (només primera activitat):** Partint que preservem el plan director sencer per al futur, vols que el primer paquet de **disseny en profunditat** sigui **(A)** la bola màgica només amb «Què s'amaga?» + estructura de hub per les altres tres experiències, o **(B)** la natura viva (ventana) com a mirador amb 3 microescenes i una activitat de llanterna — i en ambdós casos quins **3 moments WOW** fixes demanaries a Jose per a il·lustració (tablet horitzontal)?