# Catàleg — distribució d’activitats per mons del mapa

**Data:** 30/11/2026 (Europe/Madrid)  
**Estat:** documentació només — **no implementar**, **no art**, **no canvis al repo**, **no publicar**.  
**Fonts:** proposta ChatGPT 30/11 + decisions Jose; `CATALOGO-INSPIRACION-EL-NOSTRE-UNIVERS.md`; `PENDIENTES.md`; `js/app.js`, `js/fase2.js` (lectura).  
**Nota sobre llistes ★:** el text literal del missatge ChatGPT 30/11 amb 12/14 activitats per món **no consta al user/project store**; les seccions ★ reconstrueixen el missatge a partir de `ORGANITZACIO-MONS-MAPa-2026-11-30.md`, `PERFIL-FAMILIAR-PROVISIONAL.md`, `CATALOLEG-PONT-DELS-ENIGMES.md`, `proposta-monstre-menja-llibres-v2.md` i l’ordre provisional Jose. Contrastar amb Jose si cal ajustar un títol.

**Documents relacionats:** [ORGANITZACIO-MONS-MAPa-2026-11-30.md](ORGANITZACIO-MONS-MAPa-2026-11-30.md) · [CATALOLEG-PONT-DELS-ENIGMES.md](CATALOLEG-PONT-DELS-ENIGMES.md) · [DECISIONS-PERSONALITZACIO-MAPa-2026-11-30.md](DECISIONS-PERSONALITZACIO-MAPa-2026-11-30.md) · [PERFIL-FAMILIAR-PROVISIONAL.md](/cursor/stores/user/PERFIL-FAMILIAR-PROVISIONAL.md) · [PLAN-TRES-FOCUSOS-2026-11-30.md](PLAN-TRES-FOCUSOS-2026-11-30.md)

**Llegenda columnes (classificació completa):** Món 1 = ubicació principal proposada; Món 2 = accés secundari opcional; GA = `GA` missió possible / `Lliure` / `Ambdós` / `Família`; Prior = 1–10 provisional (10 = més urgent segons Jose 30/11; no vota tot el catàleg).

---

## 1. Taula identitat dels vuit llocs

| # | Accés mapa / sala | Nom del món | Eix pedagògic | Codi avui (`app.js` / mapa) |
| ---: | --- | --- | --- | --- |
| 1 | Biblioteca · **LLEGIM** | **EL MÓN DE LES PARAULES** | Lectura, escriptura, comprensió, català | `library` |
| 2 | Cel del mapa (castell dibuixat) | **EL CASTELL DE LA MÀGIA** | Mates dins aventura, pocions, encanteris, experiments | Sense hotspot; vista des del **telescopi** (torre) |
| 3 | Pont | **EL PONT DELS ENIGMES** | Lògica, laberints, orientació, enginy | `bridge` → avui **EL PONT DE LES LLUMS** (hub) |
| 4 | Cascada | **EL REGNE DE LES SIRENES** | Exploració submarina, natura, tresors | Sense hotspot |
| 5 | Porta petita | **EL MÓN D’EN ROSSET** | Humor, companyia, creativitat, aventures curtes | `secret` (+ `small-door` torre, conill biblioteca) |
| 6 | Torre · **INVESTIGUEM** | **INVESTIGUEM** (món propi) | Memòria, observació, misteri, investigació visual — **≠ castell** (escola màgica al cel) | `tower` |
| 7 | Taller · **INVENTEM!** | **INVENTEM!** | Construcció, art, música, física lúdica | `workshop` |
| 8 | Cel (estrella) | **L’ESTRELLA DE SA PADRINA** | Afecte familiar, **sense** progrés | Capa UI (publicada) |

---

## 2. Activitats destacades (★) per món

### 2.1 Biblioteca — 12 ★

| # | Activitat ★ | Línia d’experiència (breu) | ID / vincle |
| ---: | --- | --- | --- |
| 1 | EL MONSTRE QUE MENJA LLIBRES | Llegeix i tria; el Monstret reacciona amb humor sense penalitzar. | P-024 / prototip A7b · **existeix** (oficial + mockup) |
| 2 | EL TRADUCTOR MÀGIC | Uneix majúscules i minúscules com a transformació màgica. | A01 / LEC-001 · després Monstre |
| 3 | CONTES VIUS | Set llibres il·lustrats; la nena llegeix sola al seu ritme. | Biblioteca · **existeix** |
| 4 | SOPA DE LLETRES DEL BOSC | Traça o toca lletres en graella; il·lumina paraules trobades. | A02 / D1 Monstre v2 |
| 5 | CALDERÓ DE SÍL·LABES | Escull bombolles en ordre per formar paraules. | A14 |
| 6 | EL LLIBRE DE DISBARATS | Canvia una paraula i mira l’escena absurda. | H07 / E1 Monstre v2 |
| 7 | CONTE DESORDENAT | Ordena viñetes per reconstruir un conte curt. | A34 / HOJA etapa |
| 8 | ORDENA LA FRASE ENCANTADA | Arrossega paraules; el personatge fa l’acció llegida. | A16 |
| 9 | VERITAT O FANTASIA | Classe frases reals o inventades sense ridiculitzar l’error. | A17 |
| 10 | CARTES I MISSATGES SECRETS | Buzó i cartes per llegir i respondre (opcional). | A29 / P-MESSATGES-PAPI |
| 11 | PLOMA MÀGICA | Escriu i l’objecte apareix amb animació suau. | A25 / H03 / F1 Monstre |
| 12 | COMPRENSIÓ LECTORA CURTA | Frase curta → tria el dibuix correcte. | P-026 |

**Paral·lel (no compta a la dotzena):** microhistòries Fase 2 (llibre, cofre, conill) — **existeixen**; no duplicar mecànica de Monstre.

### 2.2 Castell de la màgia — 12 ★

| # | Activitat ★ | Línia d’experiència | ID / vincle |
| ---: | --- | --- | --- |
| 1 | FÀBRICA DE POCIONS | Dosi ingredients; colors i nombres dins narrativa de calderó. | B01 / MAG-001 · prioritat Jose |
| 2 | PÓCIMAS DE NÚMEROS | Arrossega quantitats exactes al calderó. | A19 |
| 3 | ESCOLA D’ENCANTERIS | Sala amb símbols; traçar amb llapis/varita per activar llum. | A32 · **⚠ solapament** `spell` a torre avui |
| 4 | MANDO MÀGIC | Llegeix ordres («SALTA», «GIRA») i veus l’acció. | H02 |
| 5 | SEQÜÈNCIES MÀGIQUES | Completa el patró estrella–lluna–estrella. | A20 / P-007 variant |
| 6 | SUMES I RESTES SENZILLES | Quantitats en receptes o tresors, no examen. | P-019 |
| 7 | REPARTO JUSTO | Reparteix galletes entre amics amb traços o arrossegament. | A11 |
| 8 | BALANÇA ENCANTADA | Equilibra pesos fins que la balança queda plana. | A22 |
| 9 | CLASSIFICA A LES MOCHILES | Agrupa objectes per etiqueta il·lustrada. | A21 |
| 10 | TORRE IMPOSSIBLE (mates) | Apila peces sense dramatitzar «game over». | C06 |
| 11 | MICROSCOPI MÀGIC | Amplia objectes i descobreix detalls ocults. | G12 |
| 12 | PORTES SECRETES DEL CASTELL | Pistes i memòria per obrir estances (sense bloquejar mapa). | G06 + perfil Jose |

### 2.3 Torre INVESTIGUEM — 12 ★

*(Món **INVESTIGUEM**; el telescopi enllaça narrativament al castell però la torre acull joguines d’observació i memòria.)*

| # | Activitat ★ | Línia d’experiència | ID / vincle |
| ---: | --- | --- | --- |
| 1 | CARTES DELS AMICS | Memòria de parells amb personatges de l’univers. | `pairs` · **existeix** |
| 2 | LES OMBRES TRAPELLES | Il·lumina siluetes; humor si falles. | P-029 · **existeix** |
| 3 | TROBA LES DIFERÈNCIES | Cinc capes sobre escena; lupa i relax. | P-003 · **existeix** |
| 4 | PARAULES SECRETES (EN TROC) | Endevinalla lletres; personatge **≠** Monstret. | `words` · **existeix** |
| 5 | EL TELESCOPI | Mira lluny i descobreix el castell entre núvols. | `telescope` · escena **existeix** |
| 6 | L’ESCOLA DE LA LLUM | Hub del mussol cap a mini-escenes (transició a castell futur). | `school` · **existeix** |
| 7 | EL NIU DEL BOSC | Ajuda a construir el niu pas a pas. | `nest` · **existeix** |
| 8 | MEMÒRIA VISUAL AMB LLAPIS | Recorda on estava cada objecte després de tapar. | A23 |
| 9 | LA LUPA DEL DETECTIU | Variant de diferències amb traç circular. | A18 · **⚠ duplicat motor** P-003 |
| 10 | EXCAVACIÓ / FÒSSILS | Raspall revela fòssil i el reconstrueixes. | A30 |
| 11 | OSSOS I MÚSCULS | Col·loca etiquetes al cos infantil. | P-005 |
| 12 | ENDEVINALLAS FÀCILS | Pregunta curta amb tres opcions il·lustrades. | P-025 |

### 2.4 Pont dels enigmes — 12 ★

*(Alineat amb `CATALOLEG-PONT-DELS-ENIGMES.md` + cinc primers candidats ChatGPT.)*

| # | Activitat ★ | Línia d’experiència | ID / vincle |
| ---: | --- | --- | --- |
| 1 | EL LABERINT ENCANTAT | Traça camí amb dit; errors còmics, sense perdre tot. | P-017 · prioritat #4 global |
| 2 | LES PEDRES MÀGIQUES | Seqüència visual activa un mecanisme. | P-007 / P-020 |
| 3 | EL PONT TRENCAT | Gira i encaixa peces per reunir el pont. | P-002 variant |
| 4 | EL COFRE SECRET | Cadena de pistes (narrativa, no clonar cofre biblioteca). | fase2 chest · ampliar |
| 5 | LA LLANTERNA MÀGICA | Màscara de llum revela secrets del paisatge. | A15 variant pont |
| 6 | LES CLAUS PERDUDES | Relaciona claus i panys amb pistes. | claus fase2 |
| 7 | EL MAPA SECRET | Ordres DRETA/ESQUERRA/DALT/BAIX en català. | P-028 |
| 8 | L’INTRÚS MISTERIÓS | Quin objecte no pertany al grup? | P-007 variant |
| 9 | QUI HA PASSAT PER AQUÍ? | Segueix petjades fins la criatura. | G10 |
| 10 | LA BALANÇA MISTERIOSA | Equilibri com a enigma (no duplicar A22 castell sense variant). | P-019 variant |
| 11 | ELS ENGRANATGES ENCANTATS | Connecta engranatges SVG animats. | motor nou |
| 12 | EL PUZLE VIU | Completa imatge i s’animada lleugerament. | P-002 + animació |

### 2.5 Regne de les sirenes (cascada) — 12 ★

| # | Activitat ★ | Línia d’experiència | ID / vincle |
| ---: | --- | --- | --- |
| 1 | ENTRADA SUBMARINA | Baixa per la cascada a escena submarina il·lustrada. | MAR-001 / B02 |
| 2 | TRESORS DEL FONS | Rescata objectes enterrats amb màscara/revelat. | B02 |
| 3 | COM PARLEN LES SIRENES | Sons i símbols simples (no anglès forçat). | G02 variant |
| 4 | EL PETIT SUBMARÍ | Guia el submarí amb dit/làpis per coralls. | B02 |
| 5 | NETEGEM LA TORTUGA | Arrossega algues sense pressió de temps. | B02 |
| 6 | OSTRES AMB SECRETS | Obre i revela perla o pista. | exploració |
| 7 | PESCA MAGNÈTICA | Recupera metalls del fons amb imant. | E02 |
| 8 | FLOTA O S’HUNDEIX? | Prova objectes al mar (ficció, no física real). | C04 |
| 9 | AMICS DE NA PIPA / NÀCAR | Criatures submarines del canon (art aprovat). | personatges |
| 10 | DETALL AMPLIAT | Lupa submarina sobre criatura petita. | G12 variant |
| 11 | MISSATGE A LA AMPOLLA | Llegeix missatge curt i respon amb dibuix. | A29 variant |
| 12 | MAPA DELS CORALLS | Hotspots lliures; descobrir > objectiu únic. | exploració lliure |

### 2.6 Món d’En Rosset (porta) — 12 ★

| # | Activitat ★ | Línia d’experiència | ID / vincle |
| ---: | --- | --- | --- |
| 1 | LA PORTA PETITA | Historia de la porta i el conill (base actual). | `secret` · **existeix** |
| 2 | CASA D’EN ROSSET | Decorar i personalitzar refugi del guineu. | U04 / Z07 |
| 3 | ROSSet BAILARÍ | Tria passos i mira la coreografia còmica. | D02 / Z24 |
| 4 | ROSSet DETECTIU | Segueix rastres absurds. | Z15 |
| 5 | ROSSet IMITADOR | El guineu copia el traç que dibuixes. | Z11 |
| 6 | MOCHILA D’AVENTURES | Tria eines que canvien petits puzzles. | ZT01–12 (subconjunt) |
| 7 | PODERS COMIAT | Gel, llum o miniatura en escenes curtes. | ZP01–06 (subconjunt) |
| 8 | ACRòSTIC D’ADIVINANCES | El guineu fa bromes i preguntes curtes. | Z08 |
| 9 | EL CONILL VALENT | Història d’ajuda al conill (biblioteca, vincle porta). | `rabbit` · **existeix** |
| 10 | CAMÍ DESAPAREGUT | Tres rutes amb finals diferents (sense «mal elecció»). | §13.4 |
| 11 | GUERRA D’ALMOHADES | Llançaments suaus i rialles. | D05 |
| 12 | ELLA LI ENSENYA | El guineu «falla» i la nena corregeix amb orgull. | Z09 |

### 2.7 INVENTEM! (taller) — 14 ★

| # | Activitat ★ | Línia d’experiència | ID / vincle |
| ---: | --- | --- | --- |
| 1 | CREADOR DE CRIATURES | Combina parts, nombra i guarda a la galeria. | INVENTEM · **existeix** |
| 2 | EL QUADERN MÀGIC | Dibuixa amb lápiz/dit; desfer i guardar. | fase3 · **existeix** |
| 3 | OBJECTES MÀGICS | Inventa varita, estrella, etc. | **existeix** |
| 4 | GALERIA DE CREACIONS | Revisa el que has fet. | **existeix** |
| 5 | EL BOSC AMAGAT | Troba 5 objectes a la il·lustració. | `search` · **existeix** |
| 6 | STICKER BOOK | Arrossega personatges i dibuixa per sobre. | A24 |
| 7 | MANDALES MÀGICS | Simetria radial relaxada. | A28 |
| 8 | MÀQUINA DE CARES | Ulls, bocas i nassos absurds. | D01 |
| 9 | PIANO, SAXÒ I FLAUTA | Tria instrument; toca notes sense competir. | P-009 |
| 10 | VESTEIX LA NENA | Combina roba sobre silueta. | P-012 |
| 11 | ZONA DE PUZZLES | Piezas d’imatges de contes o creacions. | P-002 |
| 12 | LA MUNTANYA RUSSA | Dibuixa recorregut i mira el viatge. | F04 |
| 13 | LA MEVA PETITA CIUTAT | Col·loca cases i habitants (regles simples). | F02 |
| 14 | FÀBRICA DELS SOMNIS | Objectes que canvien de forma com en somni (lleuger). | B12 · prioritat #10 global |

---

## 3. Ordre de prioritat provisional (global)

Ordre Jose 30/11 (documentació, no cronograma):

1. **Monstret** (A7b → oficial)  
2. **Traductor** màgic  
3. **Pocions** (castell)  
4. **Laberint** (pont)  
5. **Rosset** (porta / hub)  
6. **Encanteris** (castell; separar de torre actual)  
7. **Telescopi** → entrada castell (narrativa; no confondre amb món investigació)  
8. **Ploma** màgica  
9. **Tresors mar** (sirenes)  
10. **Fàbrica somnis** (taller)  
∥ **Contes** (PC Jose + ChatGPT) en paral·lel, sense bloquejar jocs.

---

## 4. Connexions entre mons (opcionals; mai bloquegen explora lliurement)

| Origen | Destí | Tipus | Nota |
| --- | --- | --- | --- |
| Biblioteca Monstre | Traductor | Hub ampliat LLEGIM | Mateix hotspot `monster` o menú, no mapa |
| Torre telescopi | Castell cel | Narrativa / vista | Avui imatge mapa; futur hub castell |
| Pont claus | Torre cofre / Biblioteca cofre | Pista narrativa | Reutilitzar motiu clau, no clonar escena |
| Castell pocions | Torre memòria | Recompensa visual | Observar → usar nombre al calderó |
| Rosset porta | Biblioteca conill | Continuïtat història | Ja al codi |
| Sirenes cascada | Pont «pont trencat» | Tema enginy | Només si Jose vol enllaç temàtic |
| Taller creació | GA cofre amics | Recompensa permanent | P-GRAN-INVENTEM · idea |
| Estrella Margarida | Qualsevol | Afecte | **Sense** condicionar a logros |
| Gran Aventura | Pilots torre/biblioteca | `activitatCompleta` | Cartes, Ombres, Diferències — **no duplicar** progressió en doc |

---

## 5. Realitat del mapa i pilots (codi)

| Element | Realitat avui | Futur documentat |
| --- | --- | --- |
| **Pont** | `bridgeView()`: **EL PONT DE LES LLUMS**, botons biblioteca / porta / mapa; hotspot `[758,528,1142,742]`. | Evolució a **EL PONT DELS ENIGMES** sense treure navegació |
| **Torre vs castell** | Torre = sala **INVESTIGUEM** (`tower`): parells, paraules, ombres (lupa), school/spell, niu. **Castell** = dibuix al cel; telescopi mostra retall «castell entre núvols». | Castell = món **matemàgia/mates** propi; torre **no** es redibuixa com castell |
| **Escola encanteris** | `spell` + `school` viuen a **torre** (mussol). | Migració conceptual a **castell** quan hi hagi art; mantenir accés lliure |
| **Ombres** | `js/jocs.js` + `data/ombres-trapelles.json`; torre. P-OMBRES-NIVELLS en curs. | Torre; possible repte pont amb motor diferent |
| **Diferències** | `data/diferencies.json`; escena biblioteca enquadrada; GA 1 ronda. | Torre o pont segons missió; **no** substituir pilot |
| **Cartes** | `pairs` a torre; GA nivell 0. | Torre principal |
| **Monstre** | Biblioteca `monster` + `monstre-menja.js`; prototip `mockups/mm-ui-prototype/`. | Biblioteca; traductor després |
| **INVENTEM** | fase3 + hotspots taller. | Taller 14 ★ |
| **Progrés** | Claus `nostre-*-v1`; **no** migració destructiva (ChatGPT + decisions). | |

**Nota ChatGPT:** no repetir informes de codi/progressió de pilots en aquest document; referència única: capítol 5 + enllaços repo.

---

## 6. Classificació completa — Catàleg A (A01–A36)

| ID | Nom | Món 1 | Món 2 | Mecànica | Skills | Art | Tec | Enllaços | Compl. | Estat | GA | Prior |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | ---: |
| A01 | Traductor màgic | Biblioteca | — | Connexions maj/min | Lectura | Nou | HTML+SVG | Monstre | Mitjana | idea | Ambdós | **10** |
| A02 | Sopa de lletres | Biblioteca | — | Graella traç | Lectura | Nou | Canvas | — | Mitjana | idea | Ambdós | 8 |
| A03 | Caçadors de lletres | Biblioteca | — | Selecció lletres | Lectura | Existent | DOM | Monstre | Baixa | idea/mockup | GA | 9 |
| A04 | Lletra intrusa | Biblioteca | — | Tachar intrús | Lectura | Existent | DOM | — | Baixa | idea | GA | 8 |
| A05 | Traç guiat / petjades | Biblioteca | Rosset | Canvas checkpoints | Motricitat | Nou | Canvas f3 | A05 | Mitjana | idea | Ambdós | 7 |
| A06 | Laberint precisió | Pont | Rosset | Traç col·lisió | Orientació | Nou | Canvas | P-017 | Mitjana | idea | Ambdós | **9** |
| A07 | Unir punts / constel·lacions | Taller | Torre | Seqüència nodes | Nombres | Nou | SVG | P-006 | Mitjana | idea | Ambdós | 7 |
| A08 | Colorear per lectura | Biblioteca | Taller | Zones + paleta paraules | Lectura | Nou arte | SVG | — | Mitjana | idea | Ambdós | 6 |
| A09 | Simetria espejo | Taller | Castell | Canvas espejo | Creativitat | Existent | Canvas | Quadern | Mitjana | idea | Lliure | 6 |
| A10 | Rasca i descobreix | Torre | Taller | Màscara revelat | Observació | Nou | Canvas | Ombres | Mitjana | idea | Ambdós | 7 |
| A11 | Reparto justo | Castell | Biblioteca | Connexions igual | Mates | Existent | DOM | — | Baixa | idea | GA | 7 |
| A12 | Contar i rodear | Castell | Pont | Contorn comptar | Mates | Nou | Canvas | P-018 | Mitjana | idea | GA | 6 |
| A13 | Pont pedres màgiques | Pont | Biblioteca | Salt pedra paraula | Lectura | Nou | Animació | — | Baixa-M | idea | GA | 6 |
| A14 | Calderó síl·labes | Biblioteca | — | Ordre bombolles | Lectura | Nou | DOM | Monstre | Baixa | idea | GA | 8 |
| A15 | Lectura amb llanterna | Torre | Pont | Màscara llum | Lectura | Reutil | Canvas | Ombres | Mitjana | idea | GA | 7 |
| A16 | Ordena frase | Biblioteca | — | Drag paraules | Lectura | Nou | DOM | — | Mitjana | idea | GA | 7 |
| A17 | Veritat o fantasía | Biblioteca | Castell | Classificar | Comprensió | Existent | DOM | — | Baixa | idea | GA | 6 |
| A18 | Lupa diferències | Torre | Pont | Traç diferències | Observació | Reutil | Canvas | **=P-003 variant** | Mitjana | **existeix** pilot | Ambdós | 5 |
| A19 | Pócimas de números | Castell | — | Drag quantitats | Mates | Nou | DOM | P-019 | Baixa | idea | GA | **9** |
| A20 | Seqüències màgiques | Castell | Pont | Patró visual | Lògica | Nou | DOM | P-007 | Baixa | idea | GA | 7 |
| A21 | Classificació motxilles | Castell | Biblioteca | Connexions | Categoritzar | Catàleg | DOM | — | Baixa | idea | GA | 6 |
| A22 | Pes de la balança | Castell | Pont | Sumes pesos | Mates | Nou | Animació | — | Mitjana | idea | GA | 6 |
| A23 | Memòria visual | Torre | — | Tapar i recordar | Memòria | Reutil | DOM | Cartes | Baixa | idea | GA | 7 |
| A24 | Sticker book / escena | Taller | Rosset | Capes drag | Creativitat | Mixt | Canvas | INVENTEM | Alta | idea | Ambdós | 7 |
| A25 | Pissarra guiada | Biblioteca | Taller | Canvas guies | Escriptura | Reutil | fase3 | P-013 | Mitjana | idea | Ambdós | **8** |
| A26 | Diseña vestido | Taller | Rosset | Màscares | Creativitat | Nou | Canvas | P-012 | Mitjana | idea | Lliure | 6 |
| A27 | Completa dibuix | Taller | — | Continuar línia | Creativitat | Reutil | fase3 | — | Baixa | idea | Lliure | 6 |
| A28 | Mandalas | Taller | — | Simetria radial | Calma | Nou | Canvas | — | Mitjana | idea | Lliure | 6 |
| A29 | Buzón secreto | Biblioteca | Rosset | Cartes | Lectura/afecte | Nou | JSON | P-MESSATGES | Mitjana | idea | Lliure | 7 |
| A30 | Excavació | Torre | Sirenes | Revelat + muntar | Observació | Nou | Canvas | A10 | Mitjana | idea | GA | 6 |
| A31 | Ingeniera del bosc | Pont | Taller | Traçar ponts | Enginy | Nou | SVG | — | Alta | idea | GA | 5 |
| A32 | Escola de hechizos | Castell | Torre⚠ | Traç símbols | Lectura | Nou | Canvas | spell | Mitjana | idea | GA | **8** |
| A33 | Jardín descobriments | Taller | Sirenes | Estats planta | Ciències suau | Nou | Anim | — | Mitjana | idea | Ambdós | 5 |
| A34 | Mi primer cómic | Biblioteca | Taller | Viñetes | Lectura | Nou | Editor | E2 Monstre | Alta | idea | Ambdós | 7 |
| A35 | Robot dormit | Castell | Taller | Circuit connexions | Lògica | Nou | SVG | — | Mitjana | idea | GA | 5 |
| A36 | Música dibuixada | Taller | — | Traç → so | Música | Nou | Audio+Canvas | P-009 | Mitjana | idea | Lliure | 6 |

---

## 7. Classificació — Catàleg B (B01–B16)

| ID | Nom | Món 1 | Món 2 | Mecànica | Art | Estat | GA | Prior |
| --- | --- | --- | --- | --- | --- | --- | --- | ---: |
| B01 | Fàbrica pocions | Castell | — | Combinacions JSON | Nou | idea | GA | **9** |
| B02 | Regne submarí | Sirenes | — | Exploració | Nou món | idea | Lliure | **7** |
| B03 | Pastelería imposible | Taller | Castell | Decorar | Nou | idea | Ambdós | 5 |
| B04 | Arxipèlag núvols | Pont | Mapa | Partícules clima | Nou | idea | Lliure | 4 |
| B05 | Correus interdimensionals | Castell | Biblioteca | Classificar | Reutil | idea | GA | 5 |
| B06 | Estació trens | Pont | Mapa | Grafs vies | Nou | idea | GA | 4 |
| B07 | Guarderia monstres | Biblioteca | Taller | Necessitats NPC | Reutil Monstre | idea | Lliure | 6 |
| B08 | Màquina del temps | Rosset | Castell | Portals èpoques | Nou | idea | Família | 4 |
| B09 | Teatro marionetas | Taller | Biblioteca | Editor posicions | Nou | idea | Ambdós | 5 |
| B10 | Lavanderia calcetins | Torre | Pont | Parells variant | Reutil Cartes | idea | GA | 5 |
| B11 | Món diminuto | Sirenes | Rosset | Escala | Nou fons | idea | Lliure | 5 |
| B12 | Habitación sueños | Taller | — | Transformacions | Nou | idea | Lliure | **8** |
| B13 | Feria de la lluna | Pont | — | Minijocs suaus | Nou | idea | Lliure | 4 |
| B14 | Taller inventos absurdos | Taller | — | Peces vehicle | Reutil INVENTEM | idea | Ambdós | 6 |
| B15 | Hotel criatures | Rosset | Taller | Petits hostes | Catàleg | idea | GA | 5 |
| B16 | Biblioteca llibres vius | Biblioteca | — | Portes a contes | **No tocar contes** | idea | Lliure | 6 |

---

## 8. Classificació — C, D, E (física, humor, lápiz)

### C01–C06

| ID | Nom | Món 1 | Món 2 | Estat | Prior |
| --- | --- | --- | --- | --- | ---: |
| C01 | Circuit caniques | Taller | Pont | idea | 5 |
| C02 | Globos voladores | Taller | Castell | idea | 5 |
| C03 | Reaccions cadena | Pont | Taller | idea | 5 |
| C04 | Flota o s’hundeix | Sirenes | Castell | idea | 7 |
| C05 | Imán travieso | Pont | Torre | idea | 5 |
| C06 | Torre impossible | Castell | Taller | idea | 6 |

### D01–D15 (humor)

| ID | Nom | Món 1 | Prior | Nota duplicat |
| --- | --- | --- | ---: | --- |
| D01 | Máquina caras | Taller | 7 | — |
| D02 | Zorro bailarín | Rosset | 7 | guineu |
| D03 | Atrapa pets | Pont | 4 | lliure |
| D04 | Monstre hambrient | Biblioteca | 8 | **≠** menja llibres nucli |
| D05 | Guerra almohadas | Rosset | 6 | — |
| D06 | Sombrero infinito | Rosset | 5 | — |
| D07 | Máquina voces | Taller | 5 | audio futur |
| D08 | Fiesta disfraces | Taller | 6 | A24 |
| D09 | Suelo es lava | Pont | 5 | — |
| D10 | Pulpo cosquilloso | Sirenes | 5 | ≠ Nus sense OK |
| D11 | Fantasma asustadizo | Torre | 5 | — |
| D12 | Invasión patitos | Pont | 5 | hotspots |
| D13 | Estornudo mágico | Castell | 5 | — |
| D14 | Gelatina gigante | Taller | 4 | calma |
| D15 | Concurso caras raras | Taller | 5 | D01 |

### E01–E15 (lápiz)

| ID | Nom | Món 1 | Prior |
| --- | --- | --- | ---: |
| E01 | Peluquería monstruos | Taller | 5 |
| E02 | Pesca magnética | Sirenes | 7 |
| E03 | Cirugía juguetes | Torre | 5 |
| E04 | Esculturas hielo | Taller | 4 |
| E05 | Cortar papel | Taller | 5 |
| E06 | Coser botones | Taller | 5 |
| E07 | Cometas | Pont | 5 |
| E08 | Hilo araña | Pont | 5 |
| E09 | Burbujas jabón | Taller | 4 |
| E10 | Grúa juguetes | Torre | 5 |
| E11 | Limpiar ventanas | Torre | 6 |
| E12 | Alfarero | Taller | 5 |
| E13 | Escultor arena | Taller | 5 |
| E14 | Circuit eléctrico | Castell | 6 |
| E15 | Cortador frutas | Taller | 4 |

---

## 9. Classificació — F, G, H

### F01–F06

| ID | Nom | Món 1 | Estat | Prior |
| --- | --- | --- | --- | ---: |
| F01 | Creador criaturas | Taller | **existeix** | 7 |
| F02 | Pequeña ciudad | Taller | idea | 5 |
| F03 | Arquitecta casas | Taller | idea | 5 |
| F04 | Montaña rusa | Taller | idea | 6 |
| F05 | Fabricante planetas | Taller | idea | 5 |
| F06 | Cocina sin reglas | Taller | idea | 5 |

### G01–G12 (misteri — preferent torre/pont)

| ID | Nom | Món 1 | Món 2 | Prior |
| --- | --- | --- | --- | ---: |
| G01 | Qui menjà tarta | Torre | Biblioteca | 6 |
| G02 | So misteriós | Torre | Sirenes | 6 |
| G03 | Caixa raigs X | Torre | — | 6 |
| G04 | Museu objectes | Torre | Biblioteca | 5 |
| G05 | Detective colors | Castell | Taller | 6 |
| G06 | Mapa invisible | Pont | Torre | 6 |
| G07 | Animal camuflat | Torre | Pont | 6 |
| G08 | Missatge xifrat | Pont | Biblioteca | 5 |
| G09 | Màquina averiada | Pont | Castell | 5 |
| G10 | Ou desconegut | Torre | Sirenes | 5 |
| G11 | Detective olors | Torre | — | 4 |
| G12 | Microscopi màgic | Castell | Torre | 6 |

### H01–H10 (lectura integrada)

| ID | Nom | Món 1 | Prior | Nota |
| --- | --- | --- | ---: | --- |
| H01 | Restaurant dragones | Biblioteca | 5 | ≠ embulls duplicat |
| H02 | Mando mágico | Castell | 8 | — |
| H03 | Paraules vida | Biblioteca | 8 | Monstre |
| H04 | Botiga joguines | Biblioteca | 5 | — |
| H05 | Ascensor misteriós | Mapa | 4 | transversal |
| H06 | Ràdio animals | Biblioteca | 4 | audio |
| H07 | Llibre disparats | Biblioteca | 8 | E1 |
| H08 | Monstre al revés | Biblioteca | 6 | — |
| H09 | Màquina noms | Biblioteca | 5 | — |
| H10 | Directora cinema | Biblioteca | 5 | — |

---

## 10. Rosset (Z), objectes (O), aventures (AV, AH) — resum classificat

| Bloc | IDs | Món principal | Estat global | Prior mitjana |
| --- | --- | --- | --- | ---: |
| Z01–Z25 comportaments | Z | Rosset + mapa transversal | idea | 6 |
| ZP01–ZP06 poders | Z | Rosset / escenes | idea | 5 |
| ZT01–ZT12 eina mochila | Z | Rosset + pont/torre | idea | 5 |
| §12.5 companys secundaris | — | Varios | **validar** vs Pipa/Bruna | 3 |
| O01–O14 objectes màgics | O | Mapa / qualsevol | idea | 4 |
| AV01–AV12 formats GA | GA | Transversal | pilot 3 cartes **existeix** | 6 |
| AH01–AH10 històries | Contes/GA | Mixt | idea | 5 |
| §13.4 ramificada Rosset | Z | Rosset | idea | 7 |

*(Detall línia a línia disponible al maestro §12–§13; aquí es conserva la distribució sense esborrar variants.)*

---

## 11. Univers viu (U, Q, J, R, RW) i annexos

| Bloc | IDs | Món / ús | Prior |
| --- | --- | --- | ---: |
| U01–U04 espais persistents | U | Biblioteca/bosc/taller/Rosset | 4 |
| Q01–Q06 calma | Q | Taller / estrella / sirenes | 4 |
| J01–J12 família | J | Transversal tablet | 4 |
| R01–R14 fora pantalla | R | Cartes família | 3 |
| RW01–RW12 recompenses | RW | GA → INVENTEM | P-GRAN-INVENTEM |
| §15.3 combinacions | — | Hotspots | 4 |
| §15.4 events ambient | — | Mapa | 3 |

**Família mapa (30/11):** FAM-001 Estrella · MAG-001 Castell · MAR-001 Sirenes · ROS-001 Rosset · LEC-001 Traductor (`ACTUALITZACIO-CATALEG-2026-11-30.md`).

---

## 12. Classificació — `PENDIENTES.md` (P-xxx i X-001)

| ID | Nom | Món 1 | Món 2 | Estat real | GA | Prior | Solapament |
| --- | --- | --- | --- | --- | --- | ---: | --- |
| P-OMBRES-NIVELLS | Ombres nivells | Torre | Pont | en curs PR | Ambdós | 8 | pilot existeix |
| P-DIF-PULIT | Diferències UI | Torre | Biblioteca | en curs | Ambdós | 7 | P-003 |
| P-DIF-CARREGA | Diferències càrrega | — | — | hecho | — | — | — |
| P-GRAN-INVENTEM | Cofre peces GA | Taller | GA | idea | GA | 6 | — |
| X-001 | Art contes transversal | Varios | — | idea | — | 7 | — |
| P-001 | Conte heroïna | Biblioteca | Contes | idea | — | 5 | — |
| P-002 | Puzles | Taller | Pont | idea | Ambdós | 7 | motor P-011 |
| P-003 | Diferències | Torre | Biblioteca | **existeix** | Ambdós | 7 | **≠** duplicar A18 |
| P-004 | Retos diarios | Mapa | — | idea | — | 3 | arquitectura |
| P-005 | Ossos/músculs | Torre | — | idea | GA | 6 | — |
| P-006 | Unir punts números | Taller | Torre | idea | Ambdós | 6 | A07 |
| P-007 | Seqüències lògiques | Pont | Castell | idea | GA | 7 | — |
| P-008 | Anglès 3 paraules | Biblioteca | — | idea | Lliure | 4 | — |
| P-009 | Instruments | Taller | — | idea | Lliure | 7 | — |
| P-010 | Majúsc/minúsc | Biblioteca | — | idea | GA | **9** | A01 Traductor |
| P-011 | Drag general | Varios | — | idea | — | 6 | motor |
| P-012 | Vestir nena | Taller | — | idea | Lliure | 6 | — |
| P-013 | Cal·ligrafia lápiz | Biblioteca | Taller | idea | Ambdós | 7 | A25/f3 |
| P-014 | Memòria contes | Torre | — | idea | GA | 6 | Cartes |
| P-015 | Unir mateix color | Taller | Pont | idea | GA | 5 | — |
| P-016 | Rellotge | Torre | Castell | idea | GA | 5 | — |
| P-017 | Laberints traç | Pont | — | idea | Ambdós | **9** | A06 |
| P-018 | Comptar / seqüències num | Castell | Taller | idea | GA | 6 | — |
| P-019 | Sumes/restes | Castell | — | idea | GA | 8 | A19 |
| P-020 | Color i forma | Taller | Pont | idea | GA | 6 | — |
| P-021 | Regla mesurar | Torre | — | idea | GA | 4 | — |
| P-022 | Figures 2D | Torre | — | idea | GA | 4 | — |
| P-023 | Memòria detalls | Torre | — | idea | GA | 6 | — |
| P-024 | Monstre lletres | Biblioteca | — | prototip | GA | **10** | Monstre menja |
| P-025 | Endevinances | Torre | Rosset | idea | GA | 6 | — |
| P-026 | Comprensió frase-imatge | Biblioteca | — | idea | GA | 7 | D3 |
| P-027 | Emocions | Biblioteca | Taller | idea | Lliure | 5 | — |
| P-028 | Orientació espacial | Pont | — | idea | GA | 7 | — |
| P-029 | Ombres pulit | Torre | — | en curs | — | 8 | — |
| P-029b | Ombres missions | Torre | — | hecho | GA | — | — |
| P-MESSATGES-PAPI | Missatges papi | Transversal | — | idea | Lliure | 6 | privacitat |

---

## 13. Bandes i solapaments crítics (no fusionar idees)

| Flag | Descripció | Acció documental |
| --- | --- | --- |
| **TORRE-CASTELL-ENCANTERIS** | `spell`/`school` avui a torre; futur castell màgia. | Mantenir dos entrades A32 i ★ castell; migració gradual |
| **DIFERÈNCIES vs A18** | Mateix motor possible; pilot P-003 publicat. | A18 = variant; no substituir pilot |
| **MONSTRE vs P-024 vs D04** | Monstre menja llibres / lletres / hambrient humor. | IDs separats; un motor familiar |
| **PARAULES torre vs Biblioteca** | En Troc a torre; Monstre a biblioteca. | **No** fusionar personatges |
| **COFRE** | Biblioteca, torre, pont narratiu. | Ampliar, no clonar escena |
| **TRADUCTOR vs P-010** | Mateixa línia pedagògica. | LEC-001 + A01; P-010 referència |
| **TELESCOPI vs CASTELL** | Vista narrativa vs món mates. | Enllaç opcional; mons separats a §1 |
| **CONTES** | PC ChatGPT paral·lel; no bloquejar jocs. | Prior ∥, no GA obligatori |

---

## 14. Comptador i següent pas

| Mètrica | Valor |
| --- | ---: |
| Entrades classificades (taules §6–§12) | **~220** IDs explícits + blocs Z/O/AV resumits |
| Activitats ★ per món | 86 (12×6 + 14 taller) |
| Idees marcades «pendent classificació detallada» | **0** (tot el catàleg A–H + P-xxx assignat; variants Z02–Z25 es mantenen al maestro §12) |

**Següent pas (només Jose):** validar llistes ★ contra el xat ChatGPT original; ajustar prioritats; autoritzar un sol lot d’implementació.

---

*Fi — document mestre de distribució. Mantenir sincronitzat amb `ORGANITZACIO-MONS-MAPa-2026-11-30.md` quan canviïn decisions de mapa.*