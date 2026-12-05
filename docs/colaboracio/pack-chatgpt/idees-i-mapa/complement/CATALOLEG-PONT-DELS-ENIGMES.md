# Catàleg — EL PONT DELS ENIGMES (EN PROVA)

**Estat:** documentació només. **No implementar** fins autorització Jose.  
**Concepte:** entorn il·lustrat d’investigació (no només menú de minijocs).  
**Cinc candidats a fer primer:** veure §4.

---

## 1. Orientació espacial i laberints

| Activitat (nom proposat) | Mecànica | Relació catàleg existent |
| --- | --- | --- |
| EL LABERINT ENCANTAT | Traçar camí amb dit/làpis; criatura fins destí; errors còmics, sense game over | **P-017** laberints; **E01+** (làpis) catàleg; **X-001** personatges |
| ELS CAMINS IMPOSSIBLES | Girar fragments per connectar camins | Proper **P-0xx**; inspiració G3 |
| EL PONT TRENCAT | Arrossegar, girar, encaixar peces del pont | **P-011** drag; **P-002** puzle (variant); candidat **#3** |
| LES RAJOLES MÀGIQUES | Recorregut amb condicions | **P-028** orientació espacial (parcial) |
| EL MAPA SECRET | DRETA, ESQUERRA, DAMUNT, DAVALL | **P-028**; comandaments curts en català |

---

## 2. Lògica i raonament

| Activitat | Mecànica | Relació |
| --- | --- | --- |
| LES PEDRES MÀGIQUES | Seqüències visual (colors, formes…) activen mecanisme | **P-007** seqüències; **P-020** color/forma; candidat **#2** |
| L'INTRÚS MISTERIÓS | Quin objecte no pertany al grup | **P-007** (variant); lògica classificació |
| LA PORTA DELS SÍMBOLS | Combinacions senzilles | Ga amb claus (fase2 `keys`) — narrativa, no duplicar joc claus |
| LES CLAUS PERDUDES | Relacionar claus i panys amb pistes | Joc de **claus** existent a fase2; **ampliar**, no substituir |
| ELS INTERRUPTORS BOJOS | Provar interruptors, llums, portes | Nou motor «toggle» |
| LA MÀQUINA EMBULLADA | Ordre correcte d’elements | **P-007**; ordre causal |

---

## 3. Investigació i observació

| Activitat | Mecànica | Relació |
| --- | --- | --- |
| QUI HA PASSAT PER AQUÍ? | Petjades → criatura | G10 catàleg misteri |
| EL MISTERI DE LES PETJADES | Seguir rastres | Investigació seqüencial |
| LA LLANTERNA MÀGICA | Llum amb lápis/dit; trobar ocult | Màscara canvas/SVG; candidat **#5** |
| EL COFRE SECRET | Pistes encadenades | Cofre biblioteca existent; candidat **#4** |
| ON S'HA AMAGAT? | Criatures ocultes al paisatge | REGISTRO «buscar en la imagen» |
| EL PETIT DETECTIU | Històries curtes amb evidències | **P-025** endevinances (to diferent) |

---

## 4. Construcció, física i enginy

| Activitat | Mecànica | Relació |
| --- | --- | --- |
| LA TORRE IMPOSSIBLE | Apilar amb equilibri | Física simple |
| LES CANIQUES MÀGIQUES | Circuit per a bola | Traç + col·lisions |
| ELS ENGRANATGES ENCANTATS | Connectar engranatges | SVG animat |
| LA BALANÇA MISTERIOSA | Equilibrar pesos | **P-019** (concepte, mecànica diferent) |
| ELS IMANTS BOJOS | Atracció / repulsió | C01–C06 catàleg física (inspiració) |
| EL PUZLE VIU | Il·lustració que s’anima en completar | **P-002** + animació lleugera |

### Primers cinc (selecció ChatGPT)

1. EL LABERINT ENCANTAT  
2. LES PEDRES MÀGIQUES  
3. EL PONT TRENCAT  
4. EL COFRE SECRET  
5. LA LLANTERNA MÀGICA  

---

## 5. Solapaments i jocs ja existents (no duplicar)

| Ja a la web | Ond són | Relació amb pont |
| --- | --- | --- |
| Parelles | Torre `pairs` | Memòria — queda a torre / paraules |
| Cerca 5 objectes | Fase2 | Similar a «on s’amaga» — motor reutilitzable |
| Diferències | Pilot publicat | **P-003** — pot ser repte pont o torre |
| Joc de claus | Fase2 | Ampliar narrativa pont, no clonar |
| Laberint (si prototip) | — | **P-017** prioritzat al pont |

**Grup PENDIENTES G3** (puzles, seqüències, laberints) → **ubicació preferent futura: pont**.  
**G4** nombres → preferent **castell**, no pont (excepte equilibris / peces).

---

## 6. Possibilitats tècniques (futures)

| Tecnologia | Ús al pont |
| --- | --- |
| Canvas 2D | Laberints, traçories, llum |
| SVG interactiu | Peces, engranatges, camins |
| Pointer Events | Dit + lápis Yoga |
| Màscares | Llanterna màgica |
| Generació procedural | Laberints / seqüències |
| Física simple | Caniques, torre, balança |

Stack acordat: **HTML, CSS, JS natius**; identitat visual comuna (lila/daurat/crème on escaigui).

---

## 7. IDs nous proposats (PENDIENTES, quan Jose autoritzi)

Prefix suggerit: **P-PONT-** o entrades a `PENDIENTES.md` secció «Pont dels Enigmes» amb referència a aquest catàleg. **No** afegir al repo encara; registrar primer al user store.

---

## 8. Enllaços

- Organització mons: `ORGANITZACIO-MONS-MAPa-2026-11-30.md`
- Hotspots: `/cursor/stores/user/MAPA-HOTSPOTS-Y-ESPACIOS-LIBRES.md`