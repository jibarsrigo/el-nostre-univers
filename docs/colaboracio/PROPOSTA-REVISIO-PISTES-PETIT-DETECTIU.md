# Proposta de revisió de pistes — EL PETIT DETECTIU (D01–D12)

**Data:** 2 desembre 2026 (Europe/Madrid)  
**Branca objectiu:** `desenvolupament` (proposta; **sense** implementació fins aprovació Jose)  
**Estat:** proposta revisada 02/12 (D02–D04, D07, D09 reforçats) — pendent aprovació final Jose + validació ChatGPT  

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
| 2 | DUU UN LLAÇ VERMELL | objecte *(preferit)* o `text-simbol` | `imagenes/jocs-diferencies/dif-biblioteca-llac-llibre.webp` com a **objecte** (detall del llibre, no `recorte` de `personatge-moix.webp`) |
| 3 | TÉ BIGOTIS | text-simbol (decor bigotis lleuger opcional) | sense imatge de personatge |

### Respostes

| id | Etiqueta |
|----|----------|
| `buho` | EL MUSSOL |
| `gat` | EL GAT |
| `moix` | EL MOIX |

### Passos cognitius

1. **Observar** ulleres rodones (evidència independent; encaixa moix/gat, no mussol).  
2. **Observar** o **llegir** el llaç vermell (descarta mussol; diferencia moix del gat al relat de pistes).  
3. **Llegir** «TÉ BIGOTIS» → **deduir** moix (mussol: bec, no bigotis felins; gat: possible però sense el llaç com a pista clau si cal prioritzar coherència biblioteca → moix).

### Solució única (per què)

| Candidat | Ulleres | Llaç vermell (pista) | Bigotis |
|----------|---------|----------------------|---------|
| Mussol | possible | no al relat | no (bec) |
| Gat | possible | no destacat | sí |
| **Moix** | sí (moix biblioteca) | **sí** | **sí** |

Combinació **ulleres + llaç + bigotis** → només el moix encaixa tots els trets sense dir el nom a la pista 3.

### Canvis respecte actual

- Eliminar `recorte` sobre `personatge-moix.webp` (llaç, coa).  
- **No** usar «ÉS UN MOIX PELUT» ni cap text que digui la resposta.  
- Pista 3 només `text-simbol` «TÉ BIGOTIS».  
- Mantenir ulleres com a evidència independent (criteri Jose/ChatGPT).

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
| 1 | ÉS LLEUGERA | text-simbol (decor ploma abstracta / motxilla, **sense** làmina d’objecte) | sense imatge identificativa |
| 2 | TÉ MOLTS COLORS | text-simbol (decor ratlles multicolor abstractes) | sense imatge |
| 3 | TÉ UNA PUNTA FINA | text-simbol (decor punta / triangle fi) | sense imatge |

### Respostes

| id | Etiqueta |
|----|----------|
| `ploma` | LA PLOMA |
| `mapa` | EL MAPA |
| `corona` | LA CORONA |

### Passos cognitius

1. **Llegir** «ÉS LLEUGERA» (mapa/corona paper pesen més al relat infantil; ploma és lleugera).  
2. **Llegir** «TÉ MOLTS COLORS» (ploma de colors; mapa sol ser monocrom/beige; corona una sola peça).  
3. **Combinar** amb «PUNTA FINA» → ploma (mapa enrotllat sense punta d’escriptura; corona tancada sense punta).

### Solució única (per què)

| Candidat | Lleugera | Molts colors | Punta fina |
|----------|----------|--------------|------------|
| Ploma | **sí** | **sí** | **sí** |
| Mapa | no (enrotllat) | no | no |
| Corona | parcial | no | no |

Cap imatge de `obj-ploma-colors.webp` a les pistes (ni silueta ni retalls).

### Canvis respecte actual

- Eliminar `silueta` i tots els `recorte` sobre `obj-ploma-colors.webp`.  
- Mantenir `context`: `AL TAULER HI HA UN FORAT.` (visible a columna esquerra; veure secció Verificació).  
- Tot `text-simbol` amb decor CSS abstracte si cal reforç visual.

---

## D04 — LA TARGETA PERDUDA

**Etiqueta:** MILLORAR  

### Situació

Han trobat dos trossos d’una targeta esmicolada. Cada tros té un símbol.

### Pregunta

DE QUI ÉS AQUESTA TARGETA?

### Context

S’HA TRENCAT EN DOS TROSSOS. *(visible a `.pd-context`; opcional ampliar copy a «AJUNTA ELS TROSSOS!» només si no duplica la pista 3.)*

### Pistes

| # | Text | Imatge / tipus | Asset |
|---|------|----------------|-------|
| 1 | UNA ESTRELLA | text-simbol | símbol `estrella` (decor CSS existent) |
| 2 | UN TRIANGLE | text-simbol | símbol `triangle` |
| 3 | **AJUNTA ELS TROSSOS!** | composicio `targeta-rompuda` | `pieces`: `[{tipus:simbol,id:estrella},{tipus:decor,id:targeta-gap},{tipus:simbol,id:triangle}]` — **dos trossos reals** (estrella \| triangle) separats pel gap, sense art nou |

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

### Representació sense art nou (implementació futura)

| Element | Motor actual | Proposta |
|---------|--------------|----------|
| Tros estrella | `pdSimbolHtml('estrella')` dins `composicio` | Peça esquerra de pista 3 (i coherència amb pista 1) |
| Tros triangle | `pdSimbolHtml('triangle')` | Peça dreta de pista 3 (i pista 2) |
| Gap central | `decor` `targeta-gap` (CSS `.pd-comp-decor--targeta-gap`) | `js/petit-detectiu.js` → `pdClueMediaHtml`, `tipus === 'composicio'` |
| Copy pista 3 | `evidencies[2].text` | **AJUNTA ELS TROSSOS!** |
| Rosset | `rossetFrase` | Opcional alinear amb «AJUNTA ELS TROSSOS!» |

La pista 3 mostra que els símbols de 1–2 pertanyen a **la mateixa targeta esqueixada** (peça estrella + peça triangle + gap).

### Canvis respecte actual

- Text pista 3: `TARGETA ROMPUDA` → **AJUNTA ELS TROSSOS!** (`compVariant` `targeta-rompuda` sense canvi estructural).  
- Millorar llegibilitat del gap a CSS si cal (sense art nou).  
- **No** canviar `reglesDeduccio` ni atributs de candidats.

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

### Context (cas)

`HEM TROBAT UNA PETJADA AL PONT!` — camp JSON `context`; es mostra **sempre** a la columna esquerra (`.pd-context`), sense obrir pistes.

### Pistes (3 fixos)

| # | Text | Imatge / tipus | Asset |
|---|------|----------------|-------|
| 1 | HEM TROBAT UNA PETJADA AL PONT! *(redundant amb `context` opcional)* | `text-simbol` + `decor: pont` | sense imatge; decor pont CSS (`.pd-comp-decor--pont`) |
| 2 | PETJADA TROBADA | objecte `gran: true` | `imagenes/jocs-detectiu/evidencies/petjades/pista-petjada-cervol.webp` |
| 3 | TÉ DUES MARQUES<br>NO TÉ DITS | `text-simbol` **una targeta, dues línies** (o dos decor: marques + sense dits) | sense composicio `petjada-detall` |

**Decisió copy UI:** Si `context` ja diu «HEM TROBAT…», la pista 1 pot quedar com **PONT** + decor gran (evita repetir text); si Jose vol el misteri només a pistes, deixar `context` buit i posar tot el relat a la pista 1.

### Respostes

*(sense canvi ids)* `conill`, `cervol`, `guineu` — amb `petjadaAsset` respectiu.

### Passos cognitius

1. **Llegir** context / pista 1 → el pont és el lloc del misteri (no decor irrellevant).  
2. **Observar** petjada gran (cérvol) i **comparar** amb `pd-answer-footprint` sota cada fitxa.  
3. **Llegir** dues marques ∧ sense dits → encaixa cérvol (peülla clivellada); descarta conill (4 dits/potes petites segons relat) i guineu (empremtes diferents al material publicat).

### Solució única (petjades)

| Animal | Dues marques (clivell) | Sense dits | Coincideix pista 2 |
|--------|------------------------|------------|---------------------|
| Conill | no (4 petits tests) | — | no |
| **Cérvol** | **sí** | **sí** | **sí** |
| Guineu | no (ganxuda) | — | no |

### Canvis respecte actual

- Afegir `context` al cas (avui buit al JSON).  
- Substituir pista 3 `petjada-detall` per text-simbol dual (trets textuals, no retalls de la mateixa làmina).  
- `rossetFrase`: «MIRA EL PONT I LA PETJADA!» (o equivalent curt).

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
| 3 | **QUINA PETJADA ES REPETEIX?** | text-simbol (pregunta orientació; decor `dos-llocs` opcional) | sense canvi d’assets |

### Respostes

`guineu` (EN ROSSET), `cervol`, `gat` — `reglesDeduccio` `interseccioConjunt` sense canvi.

### Passos cognitius

1. **Observar** `petjades-xl` finestra: gat + guineu.  
2. **Observar** `petjades-xl` taula: cérvol + gat.  
3. **Llegir** «QUINA PETJADA ES REPETEIX?» i **deduir** intersecció → gat (única petjada als dos llocs).

### Context visible

`LA FINESTRA I LA TAULA.` — camp `context`; renderitzat a `.pd-context` sota `pregunta` mentre es juga el cas (motor: `pdLeftColumnHtml`).

### Canvis respecte actual

- Només canvi de copy pista 3: `ELS DOS LLOCS` → **QUINA PETJADA ES REPETEIX?** (alineat amb `rossetFrase` actual del JSON).  
- Conservar ambdues composicions `petjades-xl`.  
- CSS: mida uniforme petjades (annex visual).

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

## Verificació — UI, assets i solució única

### Camps JSON visibles a la pantalla del cas (`js/petit-detectiu.js`)

| Camp | On es renderitza | Quan es veu |
|------|------------------|-------------|
| `titol` | `.pd-titol-cas` dins `.pd-question-block` (`pdLeftColumnHtml`) | Sempre (columna esquerra) |
| `pregunta` | `.pd-pregunta` (#`pd-pregunta`) | Sempre |
| `context` | `.pd-context` (paràgraf sota pregunta) | Sempre si el camp no és buit |
| `rossetFrase` | `.pd-rosset-bubble` | Sempre |
| `evidencies[].text` | `.pd-clue-label` | Quan la pista està revelada (després de clic) |
| `evidencies[].tipus` + media | `.pd-clue-inner` | Revelada (via `pdClueMediaHtml`) |

No hi ha camp `pdScene` al motor; l’escenari és `.pd-stage` amb fons `jocs-detectiu-mesa-fons.webp`.

### D02 — LES ULLERES MISTERIOSES

| Característica → asset / pantalla | Solució única |
|-----------------------------------|---------------|
| Ulleres → `dif-biblioteca-ulleres-moix.webp` (pista 1 `objecte`) | **Sí:** moix |
| Llaç → `dif-biblioteca-llac-llibre.webp` (pista 2 `objecte`) | Mussol fora; gat sense llaç al relat |
| Bigotis → text pista 3 `text-simbol` | Descarta mussol (bec) |
| `context` | *(buit proposat)* — pregunta sola a `.pd-pregunta` |

### D03 — EL FORAT BUIT

| Característica → asset / pantalla | Solució única |
|-----------------------------------|---------------|
| Lleugera / molts colors / punta fina → tres `text-simbol` sense WebP ploma | **Sí:** ploma |
| `context` → `AL TAULER HI HA UN FORAT.` → `.pd-context` | Mapa i corona no compleixen els tres trets |

### D04 — LA TARGETA PERDUDA

| Característica → asset / pantalla | Solució única |
|-----------------------------------|---------------|
| Estrella → símbol CSS pista 1 | **Sí:** conill (`estrella` ∩ `triangle`) |
| Triangle → símbol pista 2 | Drac descartat (lluna+triangle) |
| AJUNTA ELS TROSSOS! → `composicio` `targeta-rompuda` pista 3 | Gat queda amb cercle, no triangle |
| `context` → `S’HA TRENCAT EN DOS TROSSOS.` → `.pd-context` | `reglesDeduccio` sense canvi |

### D07 — PETJADES AL PONT

| Característica → asset / pantalla | Solució única |
|-----------------------------------|---------------|
| Relat pont → `context` + opcional `decor: pont` pista 1 | **Sí:** cérvol |
| Petjada → `pista-petjada-cervol.webp` pista 2 + footprints resposta | Conill/guineu no coincideixen |
| Dues marques, sense dits → pista 3 `text-simbol` (2 línies) | Trets de peülla clivellada |
| `context` → `HEM TROBAT UNA PETJADA AL PONT!` → `.pd-context` | Pont com a context de misteri |

### D09 — DOS RASTRES MISTERIOSOS

| Característica → asset / pantalla | Solució única |
|-----------------------------------|---------------|
| Finestra → `petjades-xl` (gat + guineu) | **Sí:** gat |
| Taula → `petjades-xl` (cérvol + gat) | Intersecció `interseccioConjunt` |
| QUINA PETJADA ES REPETEIX? → pista 3 text | Guineu/cérvol només en un lloc |
| `context` → `LA FINESTRA I LA TAULA.` → `.pd-context` | Dos llocs ancorats a pantalla |

### Resta (breu)

| Cas | Solució única | Context visible |
|-----|---------------|-----------------|
| D01 | Sí (orelles + pastanaga + cua) | buit |
| D05 | Sí (colors + botó) | buit |
| D06 | Sí (rodó + multicolor + rodar) | `HEM TROBAT TRES PISTES.` |
| D08 | Sí (ales ∧ ¬banyes) | `DUES PISTES DEL MISSATGER.` |
| D10 | Sí (estrella ∩ cercle) | `ERA DINS UNA CAPSA MARCADA.` |
| D11 | Sí (llista − vist) | `HI HAVIA TRES OBJECTES.` |
| D12 | Sí (dalt/baix placa) | `MIRA LES MARQUES DE L’ADREÇA.` |

---

## Annex A — Problemes visuals coneguts (web publicada + revisió ChatGPT 02/12)

Font: captures `docs/colaboracio/captures/`, [ENTREGA-ACTUAL.md](ENTREGA-ACTUAL.md), poliment `99a8942`. Alguns punts són **especulatius** fins nova passada tablet.

| Cas | Problema observat | Acció proposada (implementació futura) |
|-----|-------------------|----------------------------------------|
| D01–D05 | Retalls petits; etiqueta a vegades massa separada de la imatge | REPLANTEAR contingut + CSS `pd-clue-card` |
| D02 | Ulleres llegibles; retalls moix redundants; text «moix» a pista | Objecte ulleres + llaç + «TÉ BIGOTIS» |
| D03 | Silueta ploma = spoiler | Només text-simbol + `context` forat |
| D07 | Pont decoratiu; pista 3 massa visual | `context` pont + trets textuals peülla |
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