# Proposta de revisió de pistes — EL PETIT DETECTIU (D01–D12)

**Data:** 2 desembre 2026 (Europe/Madrid)  
**Branca objectiu:** `desenvolupament` (proposta; **sense** implementació fins aprovació Jose)  
**Estat:** pendent aprovació Jose + validació ChatGPT  

**Referències obligatòries**

| Document | Ús |
|----------|-----|
| [INFORME-PISTES-PEDAGOGIA-PETIT-DETECTIU.md](INFORME-PISTES-PEDAGOGIA-PETIT-DETECTIU.md) | Anàlisi tablet (D01), tipus de pista, risc lectura vs observació |
| [DECISIONS-12-MISTERIS-DETECTIU.md](DECISIONS-12-MISTERIS-DETECTIU.md) | Contracte 12 casos, motor, art existent |
| [CONTINUITAT-PETIT-DETECTIU.md](CONTINUITAT-PETIT-DETECTIU.md) | UI 3/3, captures, poliment visual 02/12 |
| `data/petit-detectiu-casos.json` | Versió publicada / `main` analitzada en aquesta proposta |

**Criteris Jose (resum)** — sensació de detectiu; la nena **llegeix, observa i dedueix**; barreja text / imatge / lògica **diferent a cada cas**; públic ~5 anys (català, majúscules); **sense** pantalles de confirmació extra; **sense** art nou sense marcar i aprovar; no un sol «arreglé» global (retalls vs símbols vs objectes segons cas).

---

## Principis de disseny (8 criteris)

1. **Detectiu:** tres pistes segellades → comparar amb tres respostes després de 3/3; Rosset acompanya, no resol.
2. **Llegir:** etiquetes curtes en català (MAJÚSCULES) com a evidència quan la imatge és ambigua.
3. **Observar:** objectes o làmines **independents** de les fitxes de resposta (evitar el mateix WebP que el retrat encertat).
4. **Deduir:** als casos avançats, cal **combinar** ≥2 pistes (motor o raonament clar a nivell 1–2).
5. **Barreja per cas:** cada misteri tria una família dominant (text-símbol, objecte, petjada, llista…) sense unificar tots els «qui és?» en retalls.
6. **Edat 5:** frases d’1–4 paraules; context opcional d’una línia; sense paràgrafs obligatoris.
7. **Mecànica invariant:** 3 pistes + 3 respostes, gate 3/3, sense temporitzador ni pas de confirmació de paraula.
8. **Art:** només paths sota `imagenes/` ja al repo; si cal pecça nova → etiqueta **«requereix aprovació Jose»**.

---

## Taula de veredicte ChatGPT / Jose (respectar)

| Cas | Veredicte | Focus d’aquesta proposta |
|-----|-----------|--------------------------|
| D01 | REPLANTEAR | Treure retalls conill = fitxa resposta |
| D02 | REPLANTEAR | Ulleres com a evidència independent; sense retalls personatge |
| D03 | REPLANTEAR | Context forat + pistes menys «identificació directa» |
| D04 | MILLORAR | Símbols OK; comprensió targeta trencada |
| D05 | REPLANTEAR | Sense retalls drac de colors |
| D06 | MILLORAR | Sense mostrar pilota directament a la pista 2 |
| D07 | MILLORAR | Context AL PONT / PETJADA / DUES PARTES |
| D08 | CONSERVAR | Lògica ales ∧ ¬banyes |
| D09 | MILLORAR | Presentació dos llocs + intersecció |
| D10 | CONSERVAR | Referència qualitat deducció estrella ∩ cercle |
| D11 | REPLANTEAR | Llista + lectura, no només mirar miniatures |
| D12 | CONSERVAR | Referència qualitat símbols verticals |

---

## Inventari d’assets reutilitzables (proposta)

### `imagenes/jocs-detectiu/`

- `jocs-detectiu-mesa-fons.webp` — escena
- `evidencies/pista-d10-etiqueta-estrella-migues.webp`, `pista-d10-rebut-cercle.webp`, `pista-d10-capsa-buida.webp` — D10
- `evidencies/petjades/pista-petjada-{conill,gat,guineu,cervol}.webp` — D07, D09

### `imagenes/personatges/` (només **respostes** i revelació, no com a pista principal en casos REPLANTEAR)

- `personatge-{conill,gat,buho,moix,cervol,guineu,drac-mapa,drac-inventem,boira}.webp`

### `imagenes/univers-assets/`

- `obj-pastanaga.webp`, `obj-ploma-colors.webp`, `obj-pilota-colors.webp`, `obj-mapa-enrotllat.webp`, `obj-corona-paper.webp`, `obj-taronja.webp`, `obj-pastisset.webp`, `obj-fulla-verda.webp`

### `imagenes/jocs-diferencies/`

- `dif-biblioteca-ulleres-moix.webp`, `dif-biblioteca-llac-llibre.webp`, `dif-biblioteca-pastanaga.webp`

### `imagenes/jocs-monstre/`

- `monstret-dec-llumeta.webp` — fanalet D11

---

## D01 — L’ANIMAL AMAGAT

**Etiqueta:** REPLANTEAR  

### Situació

Al taulell del detectiu han deixat tres notes i un objecte. Cap dibuix mostra la cara de l’animal.

### Pregunta al jugador

QUIN ANIMAL S’AMAGA?

### Pistes (proposta)

| # | Text (etiqueta) | Imatge / tipus | Asset |
|---|-----------------|----------------|-------|
| 1 | ORELLES MOLT LLARGUES | text-simbol (decor orelles; sense retrat) | sense imatge *(decor CSS/SVG existent)* |
| 2 | MENJA PASTANAGA | objecte | `imagenes/univers-assets/obj-pastanaga.webp` |
| 3 | COA BLANCA I CURTA | text-simbol (decor cua) | sense imatge |

### Respostes

| id | Etiqueta |
|----|----------|
| `gat` | EL GAT |
| `conill` | EL CONILL |
| `buho` | EL MUSSOL |

### Passos cognitius

1. **Llegir** «ORELLES MOLT LLARGUES» (el gat té orelles punxegudes, no «molt llargues» en el relat).  
2. **Observar** la pastanaga (associar menjar típic).  
3. **Deduir** combinant 1+2+3 → conill; comparar amb les tres fitxes sense haver vist el retrat a les pistes.

### Canvis respecte `main` / JSON actual

- Eliminar `duo` + `recorte` sobre `personatge-conill.webp` (mateix fitxer que la resposta correcta).
- Passar pistes 1 i 3 a `text-simbol`; pista 2 a `objecte` amb `obj-pastanaga.webp` (no retall de pastanaga del retrat).
- `rossetFrase`: «LLEGEIX I MIRA L’OBJECTE!»

### Visual implementació (pilot)

- Pista 2 amb `gran: true` per pastanaga llegible a tablet.

---

## D02 — LES ULLERES MISTERIOSES

**Etiqueta:** REPLANTEAR  

### Situació

Algú ha deixat les ulleres al taulell. Tres pistes expliquen qui les porta, sense mostrar personatges.

### Pregunta

QUI DUU AQUESTES ULLERES?

### Pistes

| # | Text | Imatge / tipus | Asset |
|---|------|----------------|-------|
| 1 | ULLERES RODONES | objecte | `imagenes/jocs-diferencies/dif-biblioteca-ulleres-moix.webp` |
| 2 | LLAÇ VERMELL AL COLL | objecte | `imagenes/jocs-diferencies/dif-biblioteca-llac-llibre.webp` |
| 3 | ÉS UN MOIX PELUT | text-simbol (decor felí / text curt) | sense imatge |

### Respostes

| id | Etiqueta |
|----|----------|
| `buho` | EL MUSSOL |
| `gat` | EL GAT |
| `moix` | EL MOIX |

### Passos cognitius

1. **Observar** ulleres (objecte independent).  
2. **Observar** llaç vermell (context biblioteca; no retall del moix).  
3. **Llegir** «ÉS UN MOIX PELUT» i **deduir** moix (mussol té plomes; gat sense llaç en el relat de pistes).

### Canvis respecte actual

- Eliminar `recorte` sobre `personatge-moix.webp` (llaç, coa).
- Mantenir ulleres com a evidència independent (criteri Jose/ChatGPT).
- Pista 3 només text (+ decor lleuger), no crop de coa.

---

## D03 — EL FORAT BUIT

**Etiqueta:** REPLANTEAR  

### Situació

Al cartell del tauler hi ha un forat buit. S’han trobat tres pistes sobre la forma del que hi faltava.

### Pregunta

QUIN OBJECTE HI FALTA?

### Context (una línia)

AL TAULER HI HA UN FORAT.

### Pistes

| # | Text | Imatge / tipus | Asset |
|---|------|----------------|-------|
| 1 | LA FORMA ÉS DELGADA | silueta | `imagenes/univers-assets/obj-ploma-colors.webp` (silueta, `siluetaScale` ~0.55) |
| 2 | ROSA I BLAU | text-simbol (dues motxilles de color + etiqueta) | sense imatge |
| 3 | FA PUNTA PER ESCRIURE | text-simbol (decor punta / ploma abstracta) | sense imatge |

### Respostes

| id | Etiqueta |
|----|----------|
| `ploma` | LA PLOMA |
| `mapa` | EL MAPA |
| `corona` | LA CORONA |

### Passos cognitius

1. **Observar** silueta (descartar corona rodona, mapa enrotllat).  
2. **Llegir** colors rosa i blau (discriminar mapa/corona).  
3. **Combinar** amb «PUNTA» → ploma.

### Canvis respecte actual

- Treure `recorte` zooms directes sobre `obj-ploma-colors.webp` (identificació massa ràpida sense llegir).
- Reforçar `context` a la pregunta.
- Colors via text-símbol en lloc de crop de càpsules de tinta.

---

## D04 — LA TARGETA PERDUDA

**Etiqueta:** MILLORAR  

### Situació

Han trobat dos trossos d’una targeta esmicolada. Cada tros té un símbol.

### Pregunta

DE QUI ÉS AQUESTA TARGETA?

### Context

S’HA TRENCAT EN DOS TROSSOS.

### Pistes

| # | Text | Imatge / tipus | Asset |
|---|------|----------------|-------|
| 1 | UNA ESTRELLA | text-simbol | `estrella` (decor existent) |
| 2 | UN TRIANGLE | text-simbol | `triangle` |
| 3 | TARGETA ESQUEIXADA | composicio `targeta-rompuda` + **subtítol llegible** «TROS A + TROS B» | pieces estrella + gap + triangle *(sense art nou)* |

### Respostes

| id | Etiqueta |
|----|----------|
| `gat` | EL GAT |
| `conill` | EL CONILL |
| `drac-mapa` | EL DRAC |

*(Atributs placa: gat estrella+cercle; conill estrella+triangle; drac lluna+triangle — sense canvi lògic.)*

### Passos cognitius

1. **Llegir** estrella → resta gat o conill.  
2. **Llegir** triangle → descarta drac (lluna+triangle).  
3. **Deduir** intersecció **estrella ∩ triangle** → conill; composició ajuda a veure que els dos símbols són de la **mateixa** targeta.

### Canvis respecte actual

- Millorar copy de pista 3: text «TARGETA ESQUEIXADA» + línia auxiliar UI (no JSON nou): mostrar gap central més clar a CSS.
- Assegurar que la placa de candidats es veu **al mateix moment** que els símbols (revisió layout; sense canvi `reglesDeduccio`).
- **No** proposar art nou; si el gap no es llegeix en tablet → **requereix aprovació Jose** per làmina `targeta-gap` més grossa.

---

## D05 — EL BOTÓ MISTERIÓS

**Etiqueta:** REPLANTEAR  

### Situació

Han trobat un botó rosa i tres notes sobre colors, sense mostrar cap criatura sencera.

### Pregunta

QUINA CRIATURA S’AMAGA?

### Pistes

| # | Text | Imatge / tipus | Asset |
|---|------|----------------|-------|
| 1 | ALES DE COLOR ROSA | text-simbol (decor ales + motxilla «ROSA») | sense imatge |
| 2 | PANXA GROGA | text-simbol (motxilla «GROC») | sense imatge |
| 3 | BOTÓ ROSA TROBAT | text-simbol (decor botó/circle rosa) | sense imatge |

### Respostes

| id | Etiqueta |
|----|----------|
| `drac-mapa` | EL DRAC LILA |
| `boira` | NA BOIRA |
| `drac-inventem` | EL DRAC DE COLORS |

### Passos cognitius

1. **Llegir** combinació rosa + groc (descartar drac lila únic, boira sense ales roses al relat).  
2. **Observar** botó rosa com a detall que encaixa amb drac de colors (no amb drac-mapa).  
3. **Deduir** drac-inventem comparando fitxes.

### Canvis respecte actual

- Eliminar tres `recorte` de `personatge-drac-inventem.webp`.
- Tot `text-simbol` (coherent amb REPLANTEAR presentació).
- Opcional futur: botó com a `objecte` si existeix asset genèric — ara **no** al inventari → decor CSS.

---

## D06 — L’OBJECTE DE COLORS

**Etiqueta:** MILLORAR  

### Situació

Tres pistes descriuen un objecte rodolador de molts colors, sense mostrar-ne la foto sencera.

### Pregunta

QUIN OBJECTE HI FALTA?

### Context

HEM TROBAT TRES PISTES.

### Pistes

| # | Text | Imatge / tipus | Asset |
|---|------|----------------|-------|
| 1 | ÉS RODÓ | text-simbol | `cercle` |
| 2 | TÉ RATLLES DE MOLTS COLORS | text-simbol (decor ratlles multicolor, **no** foto pilota) | sense imatge |
| 3 | POT RODOLAR | text-simbol | `cercle` + decor `rodar` |

### Respostes

| id | Etiqueta |
|----|----------|
| `taronja` | LA TARONJA |
| `ploma` | LA PLOMA |
| `pilota` | LA PILOTA |

### Passos cognitius

1. **Llegir** rodó → taronja o pilota.  
2. **Llegir** molts colors + rodolar → pilota (ploma no rodola; taronja és rodona però un sol color).  
3. **Confirmar** amb les tres pistes abans de triar fitxa.

### Canvis respecte actual

- Eliminar `recorte` «MOLTS COLORS» sobre `obj-pilota-colors.webp` (mostrava l’objecte resposta).
- Reforçar decor multicolor abstracte a CSS (ja parcialment al lot `99a8942`).

---

## D07 — PETJADES AL PONT

**Etiqueta:** MILLORAR  

### Situació

Al pont del bosc hi ha una petjada fresca. Cal comparar-la amb les mostres sota les respostes.

### Pregunta

QUI HA PASSAT PEL PONT?

### Pistes

| # | Text | Imatge / tipus | Asset |
|---|------|----------------|-------|
| 1 | AL PONT | text-simbol | `decor: pont` (existent) |
| 2 | PETJADA TROBADA | objecte `gran: true` | `imagenes/jocs-detectiu/evidencies/petjades/pista-petjada-cervol.webp` |
| 3 | DUES PARTS RODONES | composicio `petjada-detall` | mateixa petjada cérvol (crops bucle/esquerre) |

### Respostes

*(sense canvi ids)* `conill`, `cervol`, `guineu` — amb `petjadaAsset` respectiu.

### Passos cognitius

1. **Llegir** «AL PONT» (situa la prova).  
2. **Observar** petjada gran i comparar amb petjades sota fitxes.  
3. **Observar** «DUES PARTES» (esquerra/dreta cérvol) per descartar conill/guineu.

### Canvis respecte actual

- Augmentar mida visual pista 2 (`gran`, escala ~1.15) i reforçar decor pont a pista 1 (copy ja correcte; polir CSS).
- Composició pista 3: crops més amplis (re-calibrar %, sense art nou).
- `rossetFrase`: «MIRA EL PONT I LA PETJADA!»

---

## D08 — EL MISSATGER SECRET

**Etiqueta:** CONSERVAR (lògica)  

### Situació

Tres pistes del missatger: té ales, no té banyes, i duia una carta.

### Pregunta

QUI HA DUIT LA CARTA?

### Context

DUES PISTES DEL MISSATGER.

### Pistes

*(contingut igual JSON actual)*

| # | Text | Tipus |
|---|------|-------|
| 1 | TÉ ALES | text-simbol `decor: ales` |
| 2 | NO TÉ BANYES | text-simbol `decor: no-banyes` |
| 3 | LA CARTA | text-simbol `decor: sobre` |

### Respostes

`drac`, `gat`, `buho` — amb `atributs` i `reglesDeduccio` actuals.

### Passos cognitius

1. **Llegir** ales → drac o mussol.  
2. **Llegir** no banyes → descarta drac.  
3. **Deduir** mussol (+ carta corrobora rol missatger).

### Canvis respecte actual

- **Cap canvi de contingut** recomanat.
- Només poliment: assegurar pictogrames ales / no-banyes alineats dins targeta (veure annex visual D08).

---

## D09 — DOS RASTRES MISTERIOSOS

**Etiqueta:** MILLORAR  

### Situació

Hi ha petjades a la finestra i a la taula. Cal trobar qui repeteix als dos llocs.

### Pregunta

QUI HA PASSAT PELS DOS LLOCS?

### Context

LA FINESTRA I LA TAULA.

### Pistes

| # | Text | Imatge / tipus | Asset |
|---|------|----------------|-------|
| 1 | FINESTRA | composicio `petjades-xl` | gat + guineu |
| 2 | TAULA | composicio `petjades-xl` | cervol + gat |
| 3 | ELS DOS LLOCS | text-simbol | `decor: dos-llocs` |

### Respostes

`guineu` (EN ROSSET), `cervol`, `gat` — `reglesDeduccio` `interseccioConjunt` sense canvi.

### Passos cognitius

1. **Observar** petjades finestra (gat present).  
2. **Observar** petjades taula (gat present).  
3. **Deduir** intersecció → gat; text «ELS DOS LLOCS» recorda comparar **ambdós** escenes.

### Canvis respecte actual

- Augmentar mida petjades dins `petjades-xl` (CSS) per igualar llegibilitat D07.
- Etiqueta pista 1/2 dins targeta (no només fora) en revisió CSS — veure annex.
- Contingut JSON: **conservar**.

---

## D10 — EL PASTISSET DESAPAREGUT

**Etiqueta:** CONSERVAR (referència qualitat)  

### Situació

Resten una etiqueta, un rebut i una capsa buida del pastisset.

### Pregunta

QUI TENIA EL PASTISSET?

### Context

ERA DINS UNA CAPSA MARCADA.

### Pistes

| # | Text | Imatge / tipus | Asset |
|---|------|----------------|-------|
| 1 | ETIQUETA | objecte | `imagenes/jocs-detectiu/evidencies/pista-d10-etiqueta-estrella-migues.webp` |
| 2 | REBUT | objecte | `imagenes/jocs-detectiu/evidencies/pista-d10-rebut-cercle.webp` |
| 3 | CAPSA BUIDA | objecte | `imagenes/jocs-detectiu/evidencies/pista-d10-capsa-buida.webp` |

### Respostes

`guineu`, `conill`, `drac-mapa` — `estrella` + `cercle`.

### Passos cognitius

1. **Observar** estrella a etiqueta → guineu o conill.  
2. **Observar** cercle al rebut → guineu o drac.  
3. **Deduir** estrella ∩ cercle → EN ROSSET; capsa buida contextualitza el robatori sense nova regla.

### Canvis respecte actual

- **Cap canvi de pistes** recomanat (model per D04/D12).
- Opcional: text ajuda Rosset «COMPARA LES MARQUES!» ja adequat.

---

## D11 — EL SECRET DEL COFRE

**Etiqueta:** REPLANTEAR  

### Situació

Al cofre hi havia tres objectes segons la llista. En obrir-lo, en falta un.

### Pregunta

QUIN OBJECTE HI FALTA?

### Context

HI HAVIA TRES OBJECTES.

### Pistes

| # | Text | Imatge / tipus | Asset |
|---|------|----------------|-------|
| 1 | LA LLISTA: MAPA, PLOMA, FANALET | composicio `llista-3` + **etiqueta textual dels tres noms** | mapa, ploma, fanalet |
| 2 | EL MAPA ÉS AL COFRE | objecte `gran: true` | `imagenes/univers-assets/obj-mapa-enrotllat.webp` |
| 3 | LA PLOMA ÉS AL COFRE | objecte `gran: true` | `imagenes/univers-assets/obj-ploma-colors.webp` |

### Respostes

`fanalet`, `ploma`, `mapa` — correcte `fanalet`.

### Passos cognitius

1. **Llegir** la llista amb tres noms (no només miniatures).  
2. **Observar** mapa i ploma físics al cofre (pistes 2–3).  
3. **Deduir** el tercer nom de la llista no vist → fanalet.

### Canvis respecte actual

- Reordrejar pes: pista 1 ha de portar **text llegible** «MAPA / PLOMA / FANALET» (no dependre només d’icones petites).
- Pistes 2–3 confirmen presència; la deducció ve de **llegir** la llista vs cofre.
- Si cal làmina «cofre buit amb forat fanalet» → **requereix aprovació Jose** (no obligatori si la llista textual basta).

---

## D12 — UNA CARTA SENSE NOM

**Etiqueta:** CONSERVAR (referència qualitat)  

### Situació

Una carta sense nom porta dues marques: una a dalt i una a baix.

### Pregunta

A QUI HEM DE DUR LA CARTA?

### Context

MIRA LES MARQUES DE L’ADREÇA.

### Pistes

| # | Text | Tipus |
|---|------|-------|
| 1 | A DALT: LLUNA | text-simbol vertical `lluna` |
| 2 | A BAIX: ESTRELLA | text-simbol vertical `estrella` |
| 3 | LA CARTA | text-simbol `decor: sobre` |

### Respostes

`conill`, `buho`, `drac-mapa` — atributs `dalt-*` / `baix-*` sense canvi.

### Passos cognitius

1. **Llegir** posició «A DALT» + lluna.  
2. **Llegir** «A BAIX» + estrella.  
3. **Deduir** placa amb `dalt-lluna` + `baix-estrella` → mussol.

### Canvis respecte actual

- **Conservar** lògica i copy (referència juntament amb D10).
- Revisar només que la placa vertical es vegi sencera en 1180×820 (annex).

---

## Annex A — Problemes visuals coneguts (web publicada + revisió ChatGPT 02/12)

Font: captures `docs/colaboracio/captures/`, [ENTREGA-ACTUAL.md](ENTREGA-ACTUAL.md), poliment `99a8942`. Alguns punts són **especulatius** fins nova passada tablet.

| Cas | Problema observat | Acció proposada (implementació futura) |
|-----|-------------------|----------------------------------------|
| D01–D05 | Retalls petits; etiqueta a vegades massa separada de la imatge | REPLANTEAR contingut + CSS `pd-clue-card` |
| D02 | Ulleres llegibles; retalls moix redundants | Proposta elimina retalls |
| D04 | Targeta trencada: gap central poc llegible en alguns viewports | MILLORAR composició / CSS gap |
| D06 | Pilota identificable sense llegir «RODOLAR» | Proposta elimina foto pilota |
| D07 | Petjada correcta però context «pont» petit | MILLORAR decor `pont` + escala pista 2 |
| D09 | Petjades XL irregulars entre finestra/taula | MILLORAR mida uniforme |
| D11 | Etiquetes llargues o fora de la targeta (lot 02/12 ja va intentar arreglar) | REPLANTEAR text llista dins targeta |
| D10, D12 | Referència; lleus desajustos d’alineació | CONSERVAR; micro-ajust CSS si cal |
| Global | Algunes etiquetes fora del contorn de la targeta | Revisar `pd-clue-label` padding |
| Global | Objectes massa petits en pistes `recorte` / `composicio` | Prioritzar `objecte` + `gran: true` on la proposta ho indica |

---

## Annex B — Resum d’impacte (implementació futura autoritzada)

| Àmbit | REPLANTEAR (5) | MILLORAR (4) | CONSERVAR (3) |
|-------|----------------|--------------|---------------|
| JSON contingut | D01, D02, D03, D05, D11 | D04, D06, D07, D09 | D08, D10, D12 |
| CSS probable | D01–D03, D05, D11 | D04, D06–D07, D09 | mínim D08, D10, D12 |
| Art nou | Només si Jose aprova (D04 gap, D11 cofre opcional) | No obligatori | No |

---

## Estat i següent pas

1. Jose i ChatGPT validen o marquen canvis per cas.  
2. Si s’aprova: traslladar punts concrets a `INSTRUCCIONS-CURSOR-PENDENTS.md`.  
3. **No** es considera implementació fins commit de codi/JSON autoritzat.  

**Aquest document no modifica** `data/petit-detectiu-casos.json` ni cap fitxer de joc.