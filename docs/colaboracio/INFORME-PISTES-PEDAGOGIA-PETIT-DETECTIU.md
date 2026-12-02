# Informe pedagògic — pistes EL PETIT DETECTIU

**Data:** 2 desembre 2026 (Europe/Madrid) · **Motiu:** dubtes post-proves en tablet (cas D01: retalls del conill → resposta sense llegir etiquetes).  
**Àmbit:** anàlisi documental i de dades; **sense** canvis de codi ni JSON.  
**Branca analitzada:** `desenvolupament` (estat actual del repo).

**Destinataris:** Jose i ChatGPT (text clar, evidències citades).

---

## Resum executiu

El disseny aprovat per als 12 misteris preveu **pistes visualment tancades** (lupa) que, en tocar-les, mostren **imatge + etiqueta en català**. Als casos «qui és?» de nivell 1 (D01, D02, D05), el mecanisme `recorte` / `duo` aplica **zoom sobre el mateix WebP** que apareix sencer a les respostes. Això encaixa amb l’objectiu pedagògic oficial de **«mirar i reconèixer» i comparar amb les fitxes**, però en tablet real pot permetre **encertar només per reconeixement de personatge** (especialment D01), sense llegir «ORELLES LLARGUES», «PASTANAGA», etc. Els casos avançats (D04, D08–D10, D12) depenen més de **llegir símbols i deduir** gràcies al motor `reglesDeduccio`. Aquest informe detalla procedència de decisions, nivell cognitiu per cas i alternatives de disseny (no implementació).

---

## 1. Objectiu pedagògic original (fonts aprovades)

### 1.1 Marc del univers

- **`docs/HOJA-DE-RUTA.md` (Fase 3):** contingut en català, pistes i adaptacions de lectura **sense** selector de modes. Públic **prelector/lector sil·làbic**: instruccions curtes en majúscules; evitar paràgrafs obligatoris.
- **Regles de qualitat (mateix document):** el dibuix és part del menú; texts curts; la niña investiga.

### 1.2 Contracte del joc detectiu

Fonts al repo:

| Font | Què fixa |
|------|-----------|
| `docs/colaboracio/DECISIONS-12-MISTERIS-DETECTIU.md` | 12 casos lineals, 4 bandes internes, 3 pistes + 3 respostes, portes 3/3, sense temporitzador |
| `docs/colaboracio/CONTINUITAT-PETIT-DETECTIU.md` | UI: pistes i etiquetes amagades fins el toc; respostes bloquejades fins 3/3 |
| `docs/colaboracio/INFORME-12-MISTERIS-PETIT-DETECTIU.md` | Casos sense `reglesDeduccio`: encert per `correcteId`; «deducció visual» pedagògica |

**Proposta de contingut de referència (Context del Projecte, no al repo Git):** `PETIT-DETECTIU-12-MISTERIOS.md` (02/12/2026). Cita explícita del guion:

> «La niña es quien investiga; Rosset acompaña, no resuelve.»  
> «En casos fáciles una pista puede bastar y las demás sirven para corroborar; en los avanzados la deducción requiere cruzar al menos dos evidencias.»  
> **NIVELL 1 — EXPLORADORA · Mirar y reconocer**

**Progressió cognitiva** (mateixa proposta + revisió tècnica del store `REVISIO-12-MISTERIS-PETIT-DETECTIU.md`, reflectida al repo en la taula de nivells del JSON):

| Nivell | Intenció pedagògica |
|--------|---------------------|
| 1 | Observar i reconèixer detalls |
| 2 | Relacionar dues característiques |
| 3 | Comparar petjades i descartar |
| 4 | Combinar evidències / misteris complets |

### 1.3 Lectura vs observació

El disseny **no exclou** la lectura: les etiquetes de pistes (`evidencies[].text`) es mostren en revelar. Però al nivell 1 el text és **descriptiu curt** (p. ex. «COA BLANCA») i la solució esperada al guion és **comparar fragments amb les fitxes de resposta**, no necessàriament decodificar cada paraula si la imatge ja identifica el personatge.

---

## 2. Com estaven previstes les pistes (mecànica)

### 2.1 Flux jugador

1. Tres targetes al suro, **segellades** (icona lupa; sense imatge ni text).
2. En tocar cada pista: es revelen **mitjana visual** + **etiqueta** (`pdClueBtnHtml` → `pdClueMediaHtml`).
3. Amb **3/3** pistes: s’obren les tres respostes (retrats + etiqueta `EL …`).
4. Encert: overlay de revelació; error: Rosset «pensatiu», pistes visibles.

Documentat a `CONTINUITAT-PETIT-DETECTIU.md` (secció «Comportament») i implementat a `js/petit-detectiu.js` (`pdAllCluesRevealed`, gate respostes).

### 2.2 Tipus de pista al motor

| `tipus` (JSON) | Render (`js/petit-detectiu.js`) | Funció pedagògica típica |
|----------------|----------------------------------|---------------------------|
| `recorte` | `pdRecorteHtml` — `crop` + `zoom` sobre un asset | Detall ampliat d’un recurs |
| `duo` | Dos retalls (`crop` / `crop2`) | Dos detalls del mateix asset (D01 orelles) |
| `objecte` | Imatge sencera o gran | Objecte recognoscible (D02 ulleres, D10 etiqueta) |
| `silueta` | Contorn escalat | Forma sense color (D03) |
| `text-simbol` | Símbols CSS/SVG + decor | Llegir/associar símbol (D04, D06, D08, D12) |
| `composicio` | Varies peces (imatges, símbols, retalls) | Llistes, petjades dobles, targeta trencada |

Les imatges de pistes porten `alt=""` (decoratives); la informació textual accessible és l’etiqueta visible sota la targeta.

---

## 3. Quan i per què es van introduir els retalls de personatge (`recorte` / `duo`)

### 3.1 Línia temporal (evidència)

| Fase | Data / commit | Evidència | Etiqueta |
|------|---------------|-----------|----------|
| Guion 12 misteris amb retalls explícits | 02/12/2026 | `PETIT-DETECTIU-12-MISTERIOS.md` (Context), § D01–D05: «recorte del original» | **Proposta per Jose** (capçalera: «para aprobación de Jose») |
| Decisions Jose autoritzades | 02/12/2026 | `DECISIONS-12-MISTERIS-DETECTIU.md`: «D01: Orelles + cua + **pastanaga** del retrat conill» | **Aprovat per Jose** |
| Continuïtat implementació | 02/12/2026 | `CONTINUITAT-PETIT-DETECTIU.md`: «D01: orelles + cua + pastanaga (retalls conill)» | **Doc aprovat / seguiment Jose** |
| 12 casos al repo | `beba8f3` (2026-12-02) | `data/petit-detectiu-casos.json` amb `tipus: recorte` / `duo` | **Implementació Cursor** |
| Calibratge crops tablet | `99a8942` (lot ChatGPT 02/12) | `ENTREGA-ACTUAL.md`, `INSTRUCCIONS-CURSOR-PENDENTS.md` | **Decisió implementació / poliment Cursor-ChatGPT** |
| Tipus `composicio` i regles | `beba8f3` + informes | `INFORME-12-MISTERIS-PETIT-DETECTIU.md` | **Implementació** (extensió mínima acordada al guion §4) |

### 3.2 Motiu de disseny (citacions)

**Guion (proposta Jose):** D01 pistes 1–3:

> «recorte de las dos orejas del conejo original… sin cara entera»  
> «pequeño recorte de la cola del mismo retrato»  
> «recorte de la zanahoria que sostiene el conejo en su retrato. No una hoja genérica»

**Decisió repo (`DECISIONS-12-MISTERIS-DETECTIU.md`):**

> «D01 | Orelles + cua + **pastanaga** del retrat conill (no fulla genèrica)»

**Revisió tècnica prèvia al push (store, citada a l’informe de 12 misteris):** el motor ZIP ja tenia `recorte` i `duo`; calia **crop calibrat** sobre `personatge-*.webp`, no generar làmines noves.

**Implementació actual (`data/petit-detectiu-casos.json`, D01):** tres evidències sobre `imagenes/personatges/personatge-conill.webp` (`duo` orelles, `recorte` cua i pastanaga), mateix fitxer que la resposta correcta i la revelació.

### 3.3 Distinció aprovació Jose vs implementació

| Element | Aprovat per Jose (documentat) | Decisió implementació / Cursor / ChatGPT |
|---------|------------------------------|------------------------------------------|
| Usar **retalls del retrat** del conill (no fulla genèrica) | Sí — `DECISIONS-12-MISTERIS` + guion D01 | — |
| Tipus `duo` + `recorte` al motor | Implicat al guion §4 («ZIP ya dispone de recorte, duo») | Càlcul `crop`/`zoom` % (heurístic; revisió tablet) |
| Pastanaga com a 3a pista | Sí (substitueix fulla provisional) | Coordenades `38% 68%`, `zoom` 2.45 |
| Poliment visual crops D01–D05 | — | Lot `99a8942` |
| Risc «cara sencera al crop» | Guion demana evitar-ho | Validació humana pendent (nota `INFORME-12-MISTERIS`: «revisar tablet real») |

---

## 4. Anàlisi per cas (D01–D12)

**Llegenda**

- **Llegir:** cal interpretar text o símbols de pistes per resoldre (no només mirar).
- **Observar:** reconeixement visual (forma, color, personatge, objecte).
- **Deduir:** combinar ≥2 pistes, regles del motor o eliminació lògica.
- **Sense llegir (risc):** encert plausible només amb reconeixement d’imatges / personatges / color.
- **Procedència:** Jose / doc aprovat / implementació.

| ID | Títol | Tipus cas | Pistes (tipus + text) | Solució | Llegir | Observar | Deduir | Risc resposta sense llegir | Procedència pistes |
|----|-------|-----------|------------------------|---------|--------|----------|--------|----------------------------|-------------------|
| **D01** | L'ANIMAL AMAGAT | qui-es | duo «ORELLES LLARGUES»; recorte «COA BLANCA»; recorte «PASTANAGA» | conill | Baix (etiquetes descriptives) | **Alt** (mateix WebP que resposta) | Mitjà (3 candidats animals) | **Alt** — retalls poden identificar conill abans de llegir; pastanaga és pista forta | Retalls: **Jose**; crops: **implementació** |
| **D02** | LES ULLERES MISTERIOSES | qui-es | objecte «ULLERES RODONES»; recorte «LLAÇ VERMELL»; recorte «COA ENROTLADA» | moix | Mitjà | **Alt** (retalls moix + ulleres distintives) | Mitjà (gat vs moix vs mussol) | **Mitjà-alt** — ulleres + retalls poden bastar sense llegir etiquetes | Guion + **Jose**; asset ulleres existent |
| **D03** | EL FORAT BUIT | que-falta | silueta «LA FORMA»; recorte «ROSA I BLAU»; recorte «PUNTA FINA» | ploma | Baix | **Alt** | Mitjà | **Mitjà** — silueta+color poden identificar ploma sense llegir paraules | **Jose** (guion); zooms **implementació** |
| **D04** | LA TARGETA PERDUDA | de-qui-es | text-simbol «ESTRELLA», «TRIANGLE»; composicio «TARGETA ROMPUDA» | conill | **Alt** (símbols + placa candidats) | Mitjà (retrats) | **Alt** (estrella ∩ triangle via motor) | Baix si es llegeixen símbols | Guion **Jose**; targeta SVG **implementació** |
| **D05** | EL BOTÓ MISTERIÓS | qui-es | 3× recorte «ALES ROSES», «PANXA GROGA», «BOTÓ ROSA» | drac-inventem | Baix | **Alt** | Mitjà (3 dracs/boira) | **Alt** — mateix patró que D01 sobre `personatge-drac-inventem.webp` | **Jose**; crops **ChatGPT/Cursor** |
| **D06** | L'OBJECTE DE COLORS | que-falta | text-simbol «ÉS RODÓ»; recorte «MOLTS COLORS»; text-simbol «POT RODOLAR» | pilota | **Alt** (rodó / rodar) | Alt (colors) | **Alt** (rodó + multicolor) | Mitjà — cal combinar pistes; text ajuda | Pictogrames: lot visual **ChatGPT**; guion **Jose** |
| **D07** | PETJADES AL PONT | qui-ha-passat | text-simbol «AL PONT»; objecte «PETJADA TROBADA»; composicio «DUES PARTES» | cervol | Baix | **Alt** (comparar petjada amb sota resposta) | Mitjà | **Mitjà** — comparació visual 1:1 | Petjades reservades **Jose**; composicio **implementació** |
| **D08** | EL MISSATGER SECRET | qui-es | text-simbol «TÉ ALES», «NO TÉ BANYES», «LA CARTA» | buho | **Alt** | Mitjà | **Alt** (ales + ¬banyes, motor) | Baix | Pictogrames **ChatGPT**; lògica **Jose**/guion |
| **D09** | DOS RASTRES MISTERIOSOS | qui-ha-passat | composicio «FINESTRA», «TAULA»; text-simbol «ELS DOS LLOCS» | gat | Mitjà | **Alt** (4 petjades) | **Alt** (intersecció) | Mitjà — repetició visual del gat | Huellas **Jose**; intersecció motor **implementació** |
| **D10** | EL PASTISSET DESAPAREGUT | de-qui-es | objecte «ETIQUETA», «REBUT», «CAPSA BUIDA» | guineu | Mitjà (símbols a làmines) | Alt | **Alt** (estrella ∩ cercle) | Baix-mitjà | Art D10 **Jose**; regles **implementació** |
| **D11** | EL SECRET DEL COFRE | que-falta | composicio «LA LLISTA»; objecte «EL MAPA», «LA PLOMA» | fanalet | Mitjà | **Alt** (llista 3 objectes) | **Alt** (falta el 3r) | Mitjà — llista visual pot bastar sense llegir etiquetes llargues | Guion **Jose**; layout **implementació** |
| **D12** | UNA CARTA SENSE NOM | de-qui-es | text-simbol «A DALT: LLUNA», «A BAIX: ESTRELLA», «LA CARTA» | buho | **Alt** | Mitjà (placa candidats) | **Alt** (ordre vertical, motor) | Baix | Posicional **Jose**; placa vertical **implementació** |

### 4.1 Focus D01 (origen del dubte tablet)

**Lògica de resposta correcta:** `correcteId: "conill"`; **sense** `reglesDeduccio` — el motor no valida el raonament, només el clic.

**Mitjans cognitius:**

1. Revelar pistes mostra fragments del **mateix** `personatge-conill.webp` que la targeta de resposta «EL CONILL».
2. Els candidats són tres animals amb retrats complets: gat, conill, mussol.
3. Si el crop mostra pell, orelles o pastanaga recognoscibles, la niña pot **associar directament** el fragment amb el retrat del conill sense llegir «ORELLES LLARGUES» / «PASTANAGA».
4. El guion **preveu** comparació visual («compara los detalles con las fichas»), però **contradiu parcialment** la intenció de lectura del univers (Fase 3, pistes com a suport lector) si el reconeixement facial/substitueix del tot el text.

**Conclusió pedagògica:** D01 és coherent amb «nivell 1 — mirar i reconèixer», però **sensible** al mandat «lectura + deducció» si Jose espera que les etiquetes siguin imprescindibles. El risc és **màxim** entre els 12 casos per coincidència asset pista/resposta.

---

## 5. Alternatives per recuperar la intenció sense perdre el divertiment visual

*(Opcions de disseny per debat Jose / ChatGPT; no s’implementen en aquesta entrega.)*

### 5.1 Família A — Separar evidència de resposta

- **A1. Assets de pista independents:** retalls exportats (orella, cua, pastanaga) com a WebP **sense** la cara completa del candidat; les respostes mantenen el retrat sencer. Redueix el «match directe».
- **A2. Objectes de context** (pastanaga genèrica ja al univers) com a pista 3, mantenint orelles/cua com a retalls — exigeix **combinar** pistes en lloc d’un sol fragment identificador.

### 5.2 Família B — Controlar què es veu i quan

- **B1. Retalls més abstractes:** silueta o porció de color sense trets facials (línia del guion D01: «sin cara entera» — reforçar al límit del crop).
- **B2. Ordre pedagògic:** primera pista només text + pictograma; imatge detallada a la 2a o 3a (més lectura inicial).
- **B3. Respostes sense retrat fins 3/3:** només etiqueta o silueta borrosa; en revelar pistes, els retrats es desbloquegen — força comparar pistes abans del «reconeixement de fitxa».

### 5.3 Família C — Reforçar lectura i deducció (nivell 1)

- **C1. Etiquetes com a part del trencaclosques:** la imatge és ambigua (p. ex. detall compartit per gat i conill) i només el text discrimina — requereix redisseny de contingut, no només zoom.
- **C2. Distractors visuals actius:** destacar que el gat també té orelles punxegudes a la fitxa de resposta per obligar a llegir «LLARGUES» / «PASTANAGA».
- **C3. Pregunta Rosset** després de 3/3 que demani confirmar una paraula de pista (fora d’abast actual del motor; només conceptual).

### 5.4 Família D — Mantenir retalls, canviar l’objectiu declaratiu

- **D1. Acceptar nivell 1 com a «només observació»** documentat (alineat amb guion) i reservar **lectura obligatòria** a nivells 2–4 (D04, D06, D08–D12 ja hi van).
- **D2. Afegir micro-targeta** «QUÈ HAS VIST?» opcional post-cas (fora del flux actual) per verbalitzar sense bloquejar el joc.

### 5.5 Recomanació d’ordre de prova (si Jose vol canvi)

1. Validar humanament D01 crops a tablet (¿es veu cara sencera?).  
2. Triar entre **A1** (art mínim extra) o **B1** (re-calibrar sense art nou).  
3. Si cal lectura estricta al cas 1, **C1** o **B3**; si cal coherència amb guion original, **D1** + millores a D02/D05 del mateix tipus.

---

## 6. Referències obligatòries consultades

| Fitxer | Ús en aquest informe |
|--------|----------------------|
| `docs/colaboracio/CONTINUITAT-PETIT-DETECTIU.md` | UI pistes, D01 retalls, comportament 3/3 |
| `docs/colaboracio/DECISIONS-12-MISTERIS-DETECTIU.md` | Aprovació Jose D01, distribució deducció |
| `docs/colaboracio/INFORME-12-MISTERIS-PETIT-DETECTIU.md` | Taula casos, tipus pistes, nota crops |
| `docs/colaboracio/LLISTA-PUBLICACIO-PETIT-DETECTIU.md` | Mecànica publicació, proves |
| `data/petit-detectiu-casos.json` | Contingut D01–D12 actual |
| `js/petit-detectiu.js` | `pdClueMediaHtml`, `recorte`, `duo`, gate respostes |
| `docs/HOJA-DE-RUTA.md` | Públic prelector, pistes lectura |
| Context: `PETIT-DETECTIU-12-MISTERIOS.md`, `REVISIO-12-MISTERIS-PETIT-DETECTIU.md` | Guion i auditoria prèvia (no al repo) |

**Sense** fitxers `REVISIO-CHATGPT-*.md` al repo en la data d’aquest informe (`ESTAT-COLABORACIO.md`: «Sense revisió pendent al repo»).

---

## 7. Estat i següent pas

- **Pendent revisió:** Jose i ChatGPT (triar família d’alternatives o confirmar nivell 1 només observacional).  
- **No** es marca cap tasca de joc com a resolta.  
- Canvis de codi/JSON: **fora d’abast** fins nova autorització explícita.