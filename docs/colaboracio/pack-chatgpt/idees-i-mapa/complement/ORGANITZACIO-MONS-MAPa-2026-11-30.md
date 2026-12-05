# Organització dels mons — mapa principal (EN PROVA)

**Data:** 30/11/2026. **Font:** proposta ChatGPT + decisions Jose (castell, cascada, porta, cuestionario).  
**Estat:** EN PROVA — només planificació; **cap codi, art ni publicació** sense autorització.  
**No substitueix** `docs/HOJA-DE-RUTA.md` del repo; la complementa com a visió de mons.

---

## 1. Taula identitat (proposta de noms)

| Lloc visible / accés | Nom del món | Finalitat principal | Hotspot / accés avui (`js/app.js`) |
| --- | --- | --- | --- |
| Biblioteca (sala LLEGIM) | **EL MÓN DE LES PARAULES** | Lectura, escriptura, comprensió | `library` → sala biblioteca (molts hotspots interns) |
| Castell al cel | **EL CASTELL DE LA MÀGIA** | Matemàtiques, encanteris, pocions, experiments | **Sense** hotspot al mapa; telescopi (torre) en parla del castell |
| Pont | **EL PONT DELS ENIGMES** | Lògica, laberints, orientació, investigació, enginy | `bridge` → escena **EL PONT DE LES LLUMS** (hub navegació) |
| Cascada | **EL REGNE DE LES SIRENES** | Exploració, natura, descobriments | **Sense** hotspot encara |
| Porta petita | **EL MÓN D'EN ROSSET** | Humor, creativitat, companyia, aventures | `secret` → porta diminuta |
| Taller | **INVENTEM!** | Construcció, expressió artística | `workshop` |
| Cel del mapa | **L'ESTRELLA DE SA PADRINA** | Afecte familiar (sense progrés) | Capa UI (publicada) |
| Torre (sala) | **INVESTIGUEM** (món propi) | Memòria, observació, misteri visual — **≠ castell** (mates/màgia al cel) | `tower` — sala Investigarem; pilots Ombres/Cartes/Diferències/Paraules + microhistòries |

**Acordats amb nom fix:** estrella, Rosset (narratiu), INVENTEM!, sirenes/castell com a direcció Jose.

---

## 2. Compatibilitat amb el codi actual (pont)

- Hotspot `bridge`: rect `[758,528,1142,742]` (REGISTRO: àrea més ample que el dibuix del pont).
- Avui: `bridgeView()` — títol **EL PONT DE LES LLUMS**, imatge retall del mapa, botons **A LA BIBLIOTECA**, **A LA PORTA SECRETA**, **MAPA**.
- **No eliminar** aquest flux sense migrar navegació; el futur «món enigmes» pot ser **evolució** de l’escena (entorn il·lustrat) o **hub** dins la mateixa escena.
- **Invariant proposat:** resoldre enigmes **no** ha de bloquejar accés a biblioteca, castell, sirenes o Rosset.

---

## 3. Ordre de desenvolupament proposat (ChatGPT + Jose)

| Prioritat | Lot | Nota |
| ---: | --- | --- |
| 1 | EL MONSTRE QUE MENJA LLIBRES (+ integració prototip A7b) | Focus actual |
| 2 | EL TRADUCTOR MÀGIC (majúscules/minúscules) | Mateix bloc biblioteca / monstre |
| 3 | Escriptura i jocs de paraules (làpis) | G1 |
| 4 | Castell — primera activitat (pocions + nombres) | |
| 5 | L'ESCOLA D'ENCANTERIS | |
| 6 | Pont — primeres experiències (veure catàleg pont) | No cal castell 100 % fet |
| 7 | Món d'En Rosset | Porta petita |
| 8 | Ampliació castell + pont | |
| 9 | Regne de les sirenes | Cascada |
| ∥ | Contes aprovats | Quan Jose indiqui; objectiu llegir sola |

**Revisió:** cuestionario de la mare + primeres sessions tablet.

Estratègia: **1–2 experiències de qualitat per món**, després ampliar (no obrir tots els mons alhora).

---

## 4. Connexions entre mons (sense implementar)

- Biblioteca ↔ Monstre / Traductor / paraules.
- Pont ↔ claus i cofres (narrativa) ↔ torre / biblioteca.
- Castell (nombres) ↔ pocions ↔ memòria d’observació.
- Rosset ↔ humor transversal (errors, torpesa).
- Sirenes ↔ exploració sensorial.

---

## 5. Torre INVESTIGUEM — resum activitats (doc mestre)

**Publicades / pilots:** Cartes (`pairs`), Ombres (lupa torre), Diferències (GA+lliure), Paraules secretes (En Troc), escenes telescopi / escola llum / niu / cofre / mapa mural.

**Planificades ★ (12):** memòria visual, lupa variant, excavació, ossos/músculs, endevinances, més nivells Ombres — veure `CATALEG-DISTRIBUCIO-PER-MONS.md` §2.3.

**Distinció castell:** l’**Escola d’encanteris** i pocions futur → cel **castell**; la torre conserva **investigació** sense convertir-se en escola de màgia.

---

## 6. Enllaços

- **Catàleg mestre distribució (tots els mons):** `CATALEG-DISTRIBUCIO-PER-MONS.md`
- Catàleg detallat pont: `CATALOLEG-PONT-DELS-ENIGMES.md`
- Correspondència hotspots: `MAPA-FUTURS-MONDS-CORRESPONDENCIA.md`
- Perfil familiar: `/cursor/stores/user/PERFIL-FAMILIAR-PROVISIONAL.md`
- Plan operatiu: `PLAN-TRES-FOCUSOS-2026-11-30.md`
- Ideas P-xxx: `/cursor/stores/user/PENDIENTES.md`
- Índex catàleg inspiración: `/cursor/stores/user/CATALOGO-INDICE.md` §10 (misteri)