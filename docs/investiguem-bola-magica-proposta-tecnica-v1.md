# INVESTIGUEM! — Bola màgica: proposta tècnica V1

| Camp | Valor |
| --- | --- |
| **Estat** | Planificació tècnica (read-only) — **sense implementació de codi** |
| **Alineació creativa** | 100% amb `docs/investiguem-bola-magica-v1.md` (nucli 3 + disbarats; V2 reservades) |
| **Audiència** | Jose + ChatGPT (art i copy) + Cursor (implementació futura) |
| **Data** | 5 desembre 2026 |

---

## 1. Arquitectura proposada

### 1.1 Un sol subsistema

Tot el racó **LA BOLA MÀGICA** (torre, hotspot `orb`) es tracta com **un únic subsistema** al repo, no quatre minijocs desconnectats:

| Capa | Proposta |
| --- | --- |
| **Fitxer motor** | `js/bola-magica.js` (lògica + escenes + actions; patró `jocs.js` / `petit-detectiu.js`) |
| **Dades** | `data/bola-magica.json` (escenes, textos, rutes d’imatge, combinacions D) |
| **Estils** | `css/bola-magica.css` (shell 16:9, boira, escales, hub) |
| **Assets** | `imagenes/bola-magica/**` (veure §4) |

**Rutes d’estat (`state.place`):**

| `state.place` | Rol |
| --- | --- |
| `orb` | **Punt d’entrada** des del hotspot (mateix id que avui a `hotspotF1` / `SCENES`) |
| `bolaMagicaHub` | Hub «Els impossibles» (4 targetes) |
| `bolaAmaga` | Modalitat A — Què s’amaga? |
| `bolaMida` | Modalitat B — Petits i gegants |
| `bolaInreves` | Modalitat C — El món a l’inrevés |
| `bolaDisbarats` | Modalitat D — La bola dels disbarats |

**IDs d’activitat** (registre / analytics futur, alineats amb `data/activitats.json` si cal una entrada `bola-magica`):

- `bola-amaga`, `bola-mida`, `bola-inreves`, `bola-disbarats`

### 1.2 Màquina d’estats (per modalitat)

Flux comú (hub i joc):

```mermaid
stateDiagram-v2
  [*] --> Hub: orb / tornada activitat
  Hub --> Prep: tria modalitat (primera vegada o política prep)
  Prep --> Playing: COMENÇAR
  Hub --> Playing: repeteix modalitat ja vista (opció sense prep)
  Playing --> React: interacció completa (revelat / mida / flip / combinació)
  React --> Outro: copy + micro-animació (sense penalització)
  Outro --> Hub: UN ALTRE COP / ← HUB
  Hub --> Tower: ← TORNA A LA TORRE
```

**Estats interns** (objecte `jocs.bolaMagica` o `bm`, mirall `jocs.ombres` / `jocs.detectiu`):

| Camp | Ús |
| --- | --- |
| `phase` | `hub` · `prep` · `pickScene` · `play` · `react` · `outro` |
| `mode` | `amaga` · `mida` · `inreves` · `disbarats` |
| `sceneId` | Escena dins la modalitat (rotació aleatòria o índex cíclic) |
| `sceneIndex` | Per «UN ALTRE COP» sense repetir fins esgotar el pool |
| `amaga.revealPct` | 0–100 àrea esborrada |
| `mida.scale` | `petit` \| `gran` |
| `inreves.flipped` | boolean |
| `disbarats.picked` | `[]` → màx. 2 ids; tercer tap ignora o canvia selecció |

Cap transició a un estat `failed` o `lost`. Els taps «incorrectes» (D: ordre lliure però només parells vàlids) sempre condueixen a un resultat predefinit o són ignorats amb feedback neutre («TRIA UN ALTRE»).

### 1.3 Shell d’escena compartit

Contracte visual alineat amb **Petit Detectiu** (`.pd-stage`), **Ombres** (`.ombres-wall`) i `docs/pantalla-acces-sala.md` (prep):

| Regla | Detall |
| --- | --- |
| **Stage** | `.bm-stage`: `aspect-ratio: 16/9`, `max-height` ~88–94dvh, vora daurada `#e6bb7d`, fons fosc si cal letterbox |
| **Copy** | Màxim **2 línies** de text de joc (`.bm-copy` / `h2` + un `p`); majúscules, català |
| **CTA principal** | Groc/daurat dins el marc: `COMENÇAR`, `SEGÜENT`, `UN ALTRE COP` — classes `ombres-level-btn--primary` / `f2-btn--cartes-primary` |
| **Tornar** | Fora del card daurat o estil **lila** secundari: `↩ TORNA A LA TORRE`, `← EL HUB` — `f2btn` / `prepTorreBtn` |
| **Prep (opcional per modalitat)** | Primera entrada: `f2Scene(..., bg='torre', cls='bm--prep')` + `dif-ready-card` + Rosset (mateix ordre que pantalla d’accés sala) |

Hub: fons il·lustrat «interior bola» (no `sceneFrame` portal emoji); menú tipus `jocs-lupa-menu` amb 4 `jocs-lupa-card` adaptades (`.bm-hub-card`).

### 1.4 Integració `orb` i migració sense trencar la torre

**Avui** (`js/app.js`):

- Hotspot torre: `['orb','LA BOLA MÀGICA', …]` → `go('orb')` → `crystalView` + `state.step` 0/1 → `remember('crystal')`.
- `NAV_PARENT` no inclou `orb` (tornada via `back()` a `tower`).
- `questMarks` (Fase 2) **no** llista `crystal` — el record F1 és cosmètic / localStorage només.

**Migració proposada (ordre segur):**

1. Mantenir hotspot id **`orb`** i coordenades `FIREFLY.tower.orb` sense canvis (trail torre intacte).
2. Substituir `crystalView` per delegació: si `typeof bolaMagicaOrbEntry === 'function'` → entrar hub; sinó fallback F1 (durant transició).
3. Registrar escenes a `SCENES`: `bolaMagicaHub`, `bolaAmaga`, … (com `jocsLupa` a `jocs.js`).
4. Ampliar `NAV_PARENT`:
   - `bolaAmaga` / `bolaMida` / `bolaInreves` / `bolaDisbarats` → `bolaMagicaHub`
   - `bolaMagicaHub` → `tower`
5. Ampliar `JOCS_TOWER_TRAIL` (`jocs.js`) amb les places bola si cal que `jocsReturnToTower()` funcioni des del hub.
6. **`remember('crystal')`:** després de la **primera** entrada al hub (o primer `COMENÇAR` a qualsevol modalitat), cridar `remember('crystal')` per no trencar saves existents i badges F1. Opcional: clau addicional `remember('bola-magica')` quan `activitatsReg` estigui actiu.
7. Eliminar `finish-crystal` / `state.step` de bola quan el hub estigui estable (deprecar `crystalView`).

**No confondre** amb la **bola del món** (biblioteca Llegim, idea sense hotspot) — només copy i identitat visual diferenciada (torre = impossibles; biblioteca = planeta/exploració).

---

## 2. Per modalitat (A · B · C · D)

### A — Què s’amaga dins la bola?

| Aspecte | Proposta |
| --- | --- |
| **UX** | Escena dins el «vidre» de la bola; capa de boira/pols estel·lar; l’infant **frega** amb dit o lápiz (Yoga) fins a ~55–65% d’àrea revelada → animació de reacció (critter, estrelles, salutació). Botó `UN ALTRE COP` rota escena. |
| **Motor existent** | **Ombres:** seguiment pointer `--lx/--ly`, `touch-action: none` (referència radi ~lupa). **f3 canvas:** patró `pointerdown/move/up` + esborrat (`globalCompositeOperation: destination-out`) sobre canvas superposat. **Diferències:** precàrrega `decoding="async"` d’imatges escena. |
| **Dev nou mínim** | Component `bm-fog-canvas` (o dual layer img+canvas), umbral `% pixels clear`, 4 entrades JSON, estat `react` sense timeout. |
| **Riscos Yoga** | Palm/rejection: radi de pinzell ≥40–56px CSS; `touch-action: none` al stage; provar lápiz i dit en proves; evitar targets petits sota la boira. |
| **Sense fracàs** | No hi ha «has fallat»; si no freguen, hint passiu després de 8s («Frega la boira màgica»); sempre es pot completar. |

### B — Petits i gegants

| Aspecte | Proposta |
| --- | --- |
| **UX** | Mateixa escena base; dos botons grans `PETIT` / `GRAN` (o icones); l’element focal canvia d’escala + breu reacció (pluja minúscula, flor que es doblega, Rosset còmic). |
| **Motor existent** | **Pairs / Quina carta:** taps simples, feedback visual immediat. **f2** il·lustracions amb capes DOM. **CSS** `transform: scale()` + `transform-origin` per element marcat (`.bm-focus`). |
| **Dev nou mínim** | Mapa `sceneId → selector focal + origins`; 2–3 frames CSS o swap `img`/`webp` si l’art és full-frame per variant (preferir capes si ChatGPT lliura PNG separats). |
| **Riscos Yoga** | Botons ≥48px; evitar drag; separar botons del drawable si coincidissin amb A en mateixa escena. |
| **Sense fracàs** | Ambdós estats vàlids; només exploració. |

### C — El món a l’inrevés

| Aspecte | Proposta |
| --- | --- |
| **UX** | Un botó «CAPGIREM» / palanca; escena gira 180° (o crossfade normal↔invertida); 1–2 elements addicionals clicables (flotar, petit rebot visual). |
| **Motor existent** | **Pairs flip** (animació carta) com a referència de transició. **Search** (`f2-hidden`): taps percentuals si cal hot spots en mode invertit. |
| **Dev nou mínim** | Classe `.bm-stage--flipped { transform: rotate(180deg) }` amb hitboxes en capa que rota junta, **o** swap de `src` entre `-normal` i `-invertit` (més segur per lápiz). |
| **Riscos Yoga** | En mode `rotate(180deg)`, verificar que coordenades pointer coincideixin (transformar contenidor únic, no només la imatge). |
| **Sense fracàs** | Toggle lliure; `Torna-ho a provar!` és invitació, no error. |

### D — La bola dels disbarats

| Aspecte | Proposta |
| --- | --- |
| **UX** | Escena amb 2–3 objectes grans; tap A (ressalt) → tap B → pantalla resultat absurd (crossfade); després `PROVA’N UN ALTRE!` o tornar al hub. |
| **Motor existent** | **Petit Detectiu:** selecció seqüencial sense drag (`revealed` / picks). **Llibres / monster:** flux multi-tap lineal. |
| **Dev nou mínim** | Taula JSON de 3 parells `(a,b)→resultatId`; UI highlight `bm-pick--active`; sense motor combinatori lliure. |
| **Riscos Yoga** | Objectes ben espaiats; third tap cancel·la selecció A (política clara). |
| **Sense fracàs** | Només parells vàlids per escena; taps extra ignorats o reinicien selecció sense missatge negatiu. |

---

## 3. Matriu reutilització escenes

### 3.1 Quatre famílies visuals (bases compartides)

| Id família | Descripció | Escenes base reutilitzables |
| --- | --- | --- |
| `bosc` | Bosc màgic | bolets gegants, maduixa |
| `jardi` | Jardí impossible | criatura sorpresa, cargol, Rosset, gotes invertides |
| `cel` | Cel de núvols | castell amagat, núvol mini, núvols cap avall |
| `interior` | Racó interior fantàstic | tassa-drac, habitació capgirada, berenar suspès |

### 3.2 Taula escena × modalitat

Llegenda: **●** escena dedicada V1 · **○** reutilitza mateix fons/base d’art amb capes diferents · **—** no aplica

| Escena (id suggerit) | Família | A amaga | B mida | C inrevés | D disbarats |
| --- | --- | --- | --- | --- | --- |
| `amaga-bosc-bolets` | bosc | ● | ○ (maduixa usa mateix bosc) | — | ○ |
| `amaga-cel-castell` | cel | ● | — | ○ | ○ |
| `amaga-interior-tassa-drac` | interior | ● | — | — | ● |
| `amaga-jardi-criatura` | jardi | ● | ○ | — | ○ |
| `mida-bosc-maduixa` | bosc | ○ | ● | — | — |
| `mida-cel-nuvol` | cel | ○ | ● | ○ | ● |
| `mida-jardi-cargol` | jardi | — | ● | ○ | — |
| `mida-jardi-rosset` | jardi | — | ● | — | — |
| `inreves-interior-habitacio` | interior | — | — | ● | — |
| `inreves-cel-nuvols` | cel | — | ○ | ● | — |
| `inreves-jardi-gotes` | jardi | — | — | ● | — |
| `inreves-interior-berenar` | interior | — | — | ● | — |
| `disbarat-1-nuvol-tassa` | cel+interior | — | — | — | ● |
| `disbarat-2-bolet-sabata` | bosc | — | ○ | — | ● |
| `disbarat-3-peix-globus` | interior/jardi | — | — | — | ● |

**Estratègia art:** ChatGPT pinta **4 plateiques base** (una per família) en 1920×1080; variants A/B/C/D són **capes** o retocs (boira, element focal, versió invertida) per estalviar treball i mantenir coherència «dins la mateixa bola».

---

## 4. Despiece d’assets (llista exacta per ChatGPT)

**Convencions:** format **WebP**; stage **1920×1080 px** (16:9 tablet horitzontal); colors coherents torre (morats, blaus nit, daurats). Prefix: `imagenes/bola-magica/`. Capes = PNG/WebP amb transparència quan cal superposar.

### 4.1 Hub

| Fitxer suggerit | Mida (px) | Capes / ús |
| --- | --- | --- |
| `bola-hub-interior.webp` | 1920×1080 | Base: bola habitacle, boira, reflexos, 4 zones per targetes (sense text petit) |
| `bola-hub-placa-amaga.webp` | 640×360 | Icona/placa modalitat A |
| `bola-hub-placa-mida.webp` | 640×360 | Placa B |
| `bola-hub-placa-inreves.webp` | 640×360 | Placa C |
| `bola-hub-placa-disbarats.webp` | 640×360 | Placa D |

### 4.2 Modalitat A — Què s’amaga? (4 escenes × 3 capes)

| Escena | `base` 1920×1080 | `boira` 1920×1080 | `resultat` 1920×1080 o capa |
| --- | --- | --- | --- |
| Bosc bolets | `amaga-bosc-bolets-base.webp` | `amaga-bosc-bolets-boira.webp` (alpha) | `amaga-bosc-bolets-resultat.webp` (criatura/estrelles) |
| Cel castell | `amaga-cel-castell-base.webp` | `amaga-cel-castell-boira.webp` | `amaga-cel-castell-resultat.webp` |
| Tassa drac | `amaga-interior-tassa-base.webp` | `amaga-interior-tassa-boira.webp` | `amaga-interior-tassa-resultat.webp` |
| Jardí criatura | `amaga-jardi-criatura-base.webp` | `amaga-jardi-criatura-boira.webp` | `amaga-jardi-criatura-resultat.webp` |

### 4.3 Modalitat B — Petits i gegants (4 escenes)

Per escena: **`base`** + **`gran`** + **`petit`** (capes focal o full-frame si més simple per l’artista).

| Escena | base | gran | petit |
| --- | --- | --- | --- |
| Maduixa bosc | `mida-bosc-maduixa-base.webp` | `mida-bosc-maduixa-gran.webp` | `mida-bosc-maduixa-petit.webp` |
| Núvol cel | `mida-cel-nuvol-base.webp` | `mida-cel-nuvol-gran.webp` | `mida-cel-nuvol-petit.webp` |
| Cargol jardí | `mida-jardi-cargol-base.webp` | `mida-jardi-cargol-gran.webp` | `mida-jardi-cargol-petit.webp` |
| Rosset jardí | `mida-jardi-rosset-base.webp` | `mida-jardi-rosset-gran.webp` | `mida-jardi-rosset-petit.webp` |

### 4.4 Modalitat C — Inrevés (4 parells normal / invertit)

| Escena | normal 1920×1080 | invertit 1920×1080 |
| --- | --- | --- |
| Habitació | `inreves-interior-habitacio-normal.webp` | `inreves-interior-habitacio-invertit.webp` |
| Cel núvols | `inreves-cel-nuvols-normal.webp` | `inreves-cel-nuvols-invertit.webp` |
| Jardí gotes | `inreves-jardi-gotes-normal.webp` | `inreves-jardi-gotes-invertit.webp` |
| Berenar | `inreves-interior-berenar-normal.webp` | `inreves-interior-berenar-invertit.webp` |

*(Opcional: capes `flotant-*.webp` per elements animats si no van pintats en una sola peça.)*

### 4.5 Modalitat D — Disbarats (3 combinacions — §B doc creatiu)

Cada fila: escena base + 2 objectes tocables (poden ser capes) + 1 resultat composite.

| Id | base | objecte A | objecte B | resultat |
| --- | --- | --- | --- | --- |
| D1 núvol+tassa | `disbarat-1-base.webp` | `disbarat-1-obj-nuvol.webp` | `disbarat-1-obj-tassa.webp` | `disbarat-1-resultat-tassa-pluja.webp` |
| D2 bolet+sabata | `disbarat-2-base.webp` | `disbarat-2-obj-bolet.webp` | `disbarat-2-obj-sabata.webp` | `disbarat-2-resultat-sabata-bolet.webp` |
| D3 peix+globus | `disbarat-3-base.webp` | `disbarat-3-obj-peix.webp` | `disbarat-3-obj-globus.webp` | `disbarat-3-resultat-peix-volador.webp` |

### 4.6 Comú (UI / efectes)

| Fitxer | Mida | Ús |
| --- | --- | --- |
| `bola-ui-destell.webp` | 512×512 alpha | Overlay victòria/reacció (reutilitzable) |
| `bola-ui-marco-bola.webp` | 1920×1080 alpha | Marc vidre opcional sobre qualsevol stage |
| Rosset | Reutilitzar `imagenes/jocs-detectiu/rosset-*.webp` existent | Prep / guia (no redibuixar obligatori) |

### 4.7 Comptes totals (WebP)

| Bloc | Fitxers |
| --- | ---: |
| Hub | 5 |
| A (4×3) | 12 |
| B (4×3) | 12 |
| C (4×2) | 8 |
| D (3 bases + 6 objectes + 3 resultats) | 12 |
| Comú | 2 (+ Rosset existent) |
| **Total nous** | **51** |

Això cobreix §B del doc creatiu: **4+4+4+3** escenes de joc (C amb 4 parells; D amb 3 combinacions) + hub.

---

## 5. Recomanació D (disbarats): nucli vs tanda 1b

| Opció | Què inclou | Avantatge | Risc |
| --- | --- | --- | --- |
| **Tanda 1** (només nucli A+B+C) | Hub + 3 modalitats | Menys assets abans de provar Yoga/canvas | La bola percep menys «personalitat disbarat»; hub amb un quart accés buit o «aviat» |
| **Tanda 1b immediata** (recomanada per defecte) | Mateix + **D** amb 3 combinacions fixes | Identitat «Els impossibles» completa al mateix llançament; D reusa motor de taps PD (baix risc codi); hub amb 4 portes plenes | +12 assets i ~1 vertical slice de dev després de C |

**Recomanació:** si el **nucli A** (rascar + hub) és estable en proves Yoga, engegar **1b immediat** — mateixa decisió que `investiguem-bola-magica-v1.md` (disbarats com a ampliació V1 recomanada, no V2). Només ajornar D si el canvas de boira (A) bloqueja el calendari d’art; en cap cas ajornar per «complexitat lògica» (D és el mode amb menys codi nou).

---

## 6. Ordre implementació tècnic (sense dates)

1. **Hub** — `orb` → `bolaMagicaHub`, targetes, `NAV_PARENT`, trail torre, `remember('crystal')`, CSS menú tipus lupa.
2. **A vertical slice** — Una escena `amaga-bosc-bolets` + canvas boira + outro; després les altres 3 escenes A només JSON+art.
3. **B** — Escena `mida-jardi-rosset` com a prova d’escala + reacció; escalar a 4 escenes.
4. **C** — Un parell normal/invertit amb toggle; hitboxes; 4 escenes.
5. **D** — 3 combinacions JSON; polish hub (micro-destells al tornar).

Transversal en cada pas: `docs/checks_*` mínim (smoke navegació), prova Yoga horitzontal, pantalla prep opcional segons contracte sala.

---

## 7. Noms catalans finals

### 7.1 UI (visible)

| Element | Text final |
| --- | --- |
| Hotspot torre | LA BOLA MÀGICA (sense canvi) |
| Títol hub | LA BOLA MÀGICA |
| Subtítol hub | DINS LA BOLA HI PASSEN COSES IMPOSSIBLES! |
| Modalitat A | QUÈ S’AMAGA? |
| Modalitat B | PETITS I GEGANTS |
| Modalitat C | EL MÓN A L’INREVÉS |
| Modalitat D | LA BOLA DELS DISBARATS |
| Prep (si s’usa) | COMENÇAR |
| Tornar | ← TORNA A LA TORRE / ← LA BOLA |
| Repetir | UN ALTRE COP |

### 7.2 IDs interns (`state.place` / codi)

| Ús | Id |
| --- | --- |
| Entrada hotspot | `orb` (inalterat) |
| Hub | `bolaMagicaHub` |
| Modalitats | `bolaAmaga`, `bolaMida`, `bolaInreves`, `bolaDisbarats` |
| JSON `sceneId` | prefix modalitat: `amaga-*`, `mida-*`, `inreves-*`, `disbarat-*` |
| Registre opcional | `activitatCompleta('bola-magica', { mode, sceneId })` |

### 7.3 Millores respecte provisionals

- Hub targetes: preferir **QUÈ S’AMAGA?** (sense «dins la bola» redundant) i **LA BOLA DELS DISBARATS** (article + identitat) en lloc de «Disbarats» sol.
- Evitar anglicismes als ids (`inreves` no `upside`).

---

## 8. Enllaços

| Recurs | On |
| --- | --- |
| **Doc creatiu V1 (repo)** | [`docs/investiguem-bola-magica-v1.md`](investiguem-bola-magica-v1.md) |
| **Aquesta proposta tècnica** | [`docs/investiguem-bola-magica-proposta-tecnica-v1.md`](investiguem-bola-magica-proposta-tecnica-v1.md) |
| **Plan director creatiu (índex)** | `/cursor/stores/bc-74a35695-b8d9-435d-bdac-5be89ddcd6ff/Jocs/docs/investiguem-plan-director-creativo-chatgpt.md` |
| **Plan director (PDF)** | `/cursor/stores/bc-74a35695-b8d9-435d-bdac-5be89ddcd6ff/Jocs/docs/INVESTIGUEM-plan-director-creativo-chatgpt.pdf` |
| **Selecció torre / §H roadmap** | `/cursor/stores/bc-74a35695-b8d9-435d-bdac-5be89ddcd6ff/Jocs/docs/investiguem-seleccio-activitats-cobertura-torre-2026-12-04.md` (§H ampliacions: rellotge, records, endevinalla, predicció, combinacions secretes §7 PDF) |
| **Complement orb vs biblioteca** | `/cursor/stores/bc-74a35695-b8d9-435d-bdac-5be89ddcd6ff/Jocs/docs/investiguem-complement-planificacio-2026-12-04.md` (§ Bola màgica `orb`) |
| **Contracte pantalla accés sala** | `/cursor/stores/bc-74a35695-b8d9-435d-bdac-5be89ddcd6ff/docs/pantalla-acces-sala.md` |
| **Codi referència** | `js/app.js` (`orb`, `crystalView`), `js/jocs.js` (`jocsLupa`), `js/fase2.js` (`f2Scene`, `pairs`, `words`), `js/fase3.js` (canvas lápiz), `js/petit-detectiu.js` (prep, stage), `css/jocs.css`, `css/petit-detectiu.css` |

### Modalitats V2 (roadmap — plan director §3.2, sense implementar)

| Modalitat | Estat |
| --- | --- |
| La bola dels records | V2 |
| Endevina, endevinalla | V2 |
| El rellotge que va enrere | V2 |
| Què passarà ara? | V2 |
| Combinacions secretes hub (§7 PDF) | V2+ |

Detall ampliat: §H del document de selecció («Bola: petits/gegants, món a l’inrevés, rellotge boig…» — aquí **petits/inrevés/disbarats** passen a V1; **rellotge** i la resta queden V2).

---

## PROMPT PARA CHATGPT

**ESTAT:** Cursor ha lliurat la **proposta tècnica V1** de la bola màgica (INVESTIGUEM, hotspot `orb`), alineada amb el doc creatiu del repo. **No hi ha implementació de codi** — només planificació per hub + modalitats A/B/C/D i despiece d’assets. Recomanació: **tanda 1b** (incloure disbarats just després del nucli A estable).

**FITXERS:**

| Document | Ruta local (VM) | URL GitHub (després del push) |
| --- | --- | --- |
| Creatiu V1 | `/agent/repos/el-nostre-univers/docs/investiguem-bola-magica-v1.md` | https://github.com/jibarsrigo/el-nostre-univers/blob/main/docs/investiguem-bola-magica-v1.md |
| Proposta tècnica V1 | `/agent/repos/el-nostre-univers/docs/investiguem-bola-magica-proposta-tecnica-v1.md` | https://github.com/jibarsrigo/el-nostre-univers/blob/main/docs/investiguem-bola-magica-proposta-tecnica-v1.md |

**Context addicional (no cal re-auditar tot INVESTIGUEM):** plan director PDF i §H al store del projecte (camins a §8); complement **orb** vs **bola del món** biblioteca.

**PETICIÓ:** Genera la **llista d’il·lustracions definitiva** per a la primera tanda d’art (ideal: hub + modalitat A, o paquet complet 51 fitxers si Jose ho prefereix), seguint **exactament** el despiece **§4** d’aquest document (noms de fitxer, mides 1920×1080, capes base/boira/gran/petit/invertit/resultat, comptes). Per cada peca indica: nom final WebP, mida, si és capa transparent, escena associada i 1 línia de contingut pictòric (CAT). Confirma o proposa ajustos als 4+4+4+3 escenes abans de pintar.

---

*Document de planificació — 5 desembre 2026. Sense canvis de codi al repo excepte aquest markdown.*