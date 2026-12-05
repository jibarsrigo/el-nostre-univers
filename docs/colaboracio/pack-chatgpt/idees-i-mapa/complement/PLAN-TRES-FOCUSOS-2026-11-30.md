# Plan — tres focusos (30/11/2026)

Document de següent pas per Jose. **No autoritza codi** fins que marquis cada lot. Jerarquia: REGISTRO (PC) > decisions 30/11 > aquest pla.

Referències: [MAPA-FUTURS-MONDS-CORRESPONDENCIA.md](MAPA-FUTURS-MONDS-CORRESPONDENCIA.md), [PLAN-UBICACION-ACTIVIDADES.md](/cursor/stores/user/PLAN-UBICACION-ACTIVIDADES.md), prototip `mockups/mm-ui-prototype/`.

---

## Resum

| Focus | Estat avui | Següent pas lògic |
|-------|------------|-------------------|
| Personalització mapa | Estrella **publicada** (#152); perfil familiar Jose registrat (privat) | Lots de mapa: **porta Rosset**, **cascada sirenes**, **castell escola màgia** (pocions+encanteris+números); traductor amb Monstre |
| Monstre | Prototip **A7b** a Pages; joc oficial `js/monstre-menja.js` encara UI antiga | Revisió tablet del prototip + llista de canvis abans de fusionar al oficial |
| Publicació i prova | Mapa + prototip desplegats | Checklist Yoga Tab; pushes per lots amb la teva autorització |

**Principi acordat:** no obrir quatre mons en paral·lel; un lot visible al mapa cada vegada.

---

## 1. PERSONALITZACIÓ DEL MAPA

### Ja fet
- Estrella al cel + modal (retrat públic a `imagenes/univers-assets/estrella-padrina-retrat.webp`).

### Traductor màgic (clarificació)
- **No va al mapa.** És mecànica dins **El Monstre que menja llibres** (majúscules/minúscules). Es planifica **després** de tancar la revisió del prototip Monstre, com a mòdul o nivell apart.

### Ordre d’integració visual (proposat)

#### Pas M1 — En Rosset (porta petita)
- **On:** hotspot `secret` (mapa) + coherència `small-door` (torre) i conill (biblioteca).
- **Què (només visual primer):** reforç al mapa a la porta rosa (brillantor suau, optional etiqueta narrativa curta en català); sense canviar la missió del cofre/conill.
- **Decisió Jose abans de codi:** només decoració vs. obrir un **hub petit** (2–3 botons) cap a “Món d’En Rosset” encara sense habitació nova.
- **Acceptació:** la porta segueix obrint el que obre ara; no regressió GA ni pont.

#### Pas M2 — Castell de la màgia (escola de màgia, identitat pròpia)
- **On:** castell al **cel del mapa principal** (no copiar Harry Potter; ambient escola de màgia).
- **Contingut previst dins el món:** Fàbrica de pocions (sumes/restes, comptar), Escola d’encanteris (làpis/varita), misteris i portes secretes (qüestionari: memòria, descobrir > premis).
- **Decisió Jose abans de codi:** entrada directa al castell del mapa vs. via telescopi; hub vs. habitació il·lustrada nova.
- **No fer ara:** art definitiu ni quatre interiors alhora.

#### Pas M3 — Regne de les sirenes
- **On:** **cascada** al mapa — **avui sense hotspot** al codi.
- **Requisit previo:** coordinades viewBox 1672×941 sobre la cascada + prova de que no tapa pont/biblioteca.
- **Què (visual):** primer pols/aigua/brillantor; després hotspot “ENTRAR A L’AIGUA” quan aprovis.
- **Decisió Jose:** només ambientació vs. escena submarina (habitació nova).

#### Pas M4 — Documentació i art
- Actualitzar [MAPA-HOTSPOTS…](/cursor/stores/user/MAPA-HOTSPOTS-Y-ESPACIOS-LIBRES.md) quan es confirmi cada zona.
- ChatGPT / il·lustració: esborranys de castell i sirenes abans de més codi si vols identitat forta.

### El que necessito de tu (mapa)
1. Ordre: confirmes **M1 Rosset → M2 Castell → M3 Sirenes**?
2. Per cada pas: **només visual** o **visual + entrada** (hub/escena)?
3. Cascada: puntar amb el dit a la tablet on ha d’anar la zona tàctil (foto o marcatge).

---

## 2. EL MONSTRE QUE MENJA LLIBRES

### Separació actual
| | Prototip A7b | Joc oficial |
|---|--------------|-------------|
| URL | `…/mockups/mm-ui-prototype/` | Biblioteca → hotspot `monster` → `monstre-menja.js` |
| UI | Canvas 2400×1350, HUD 2 files, reaccions JSON fusionat | Implementació anterior |
| Dades | `dades-reaccions-prototip.json` | `data/monstre-menja.json` |

### Pas B1 — Revisió final prototip (tablet Lenovo, prioritari)
Checklist ràpid per Jose (horitzontal, pantalla completa):
- [ ] Text demandes llegible (≈19–21 px efectius).
- [ ] HUD RONDA/NIVELL i estrelles clares.
- [ ] Demandes llargues + globus reacció sense moure layout.
- [ ] Pista / ajuda amagades durant reacció.
- [ ] Ritme: temps mínim lectura + **CONTINUAR**.
- [ ] Errors amb humor, sense penalització injusta.
- [ ] Identitat lila/daurat/crème coherent amb EL NOSTRE UNIVERS.

**Sortida:** llista “OK / cal canviar” (captures opcionals).

### Pas B2 — Decisions tècniques pre-integració
Abans de tocar `monstre-menja.js` oficial:
1. **Arquitectura:** portar tot el motor del prototip o només capes (CSS + HUD + reaccions)?
2. **JSON:** unificar `dades-reaccions-prototip.json` amb `monstre-menja.json` (sense duplicar PATCH).
3. **Gran Aventura / missió diària:** mantenir contracte actual `mmGaActive()` i estrelles de nivell.
4. **Traductor màgic:** **fora** d’aquest merge; lot posterior.

### Pas B3 — Integració al joc oficial (un sol PR quan B1+B2 OK)
- Copiar/adaptar estils i flux de reaccions al flux biblioteca existent.
- Provar mateixes URLs relatives per GitHub Pages.
- **Sense** publicar el canvi oficial fins nova autorització explícita després de B1.

### El que necessito de tu (Monstre)
1. Passar el checklist B1 a la tablet (enllaç amb `?v=2026-11-30-prot-a7b`).
2. Confirmar si el prototip està **aprovat per integrar** o cal una ronda **A7c** (petits ajustos).
3. Prioritat traductor: després de Monstre estable o en paral·lel documental només.

---

## 3. PUBLICACIÓ I PROVA

### Ja publicat (30/11)
- Mapa + estrella: https://jibarsrigo.github.io/el-nostre-univers/
- Prototip Monstre: https://jibarsrigo.github.io/el-nostre-univers/mockups/mm-ui-prototype/?v=2026-11-30-prot-a7b

### Pas P1 — Validació Yoga Tab (ara)
| Prova | On | Què mirar |
|-------|-----|-----------|
| Estrella | Mapa | Estrella al cel, modal, retrat |
| Monstre prototip | URL mockup | Checklist B1 |
| Monstre oficial | Biblioteca → monstre | Regressió: encara ha de funcionar com abans |
| Navegació | Mapa ↔ sales | Cap botó trencat (fase 4 HOJA-DE-RUTA) |

Si no es veuen canvis: pestanya nova o esperar 1–2 min després d’un merge.

### Pas P2 — Publicació per lots (regla del projecte)
Cada lot nou → autorització Jose → PR → merge `main` → Pages.
- Lot mapa visual M1: PR petit.
- Integració Monstre B3: PR separat, més gran.
- Mai retrat/família sense el teu OK (ara autoritzat per estrella).

### Pas P3 — Tancament fase 4 (quan diguis)
- Actualitzar REGISTRO (PC) si hi ha defectes acceptats.
- Opcional: script de smoke tests existent al repo si cal.

### El que necessito de tu (publicació)
1. Resultat P1 (OK / incidències per pantalla).
2. Autorització escrita per **M1** (Rosset visual) quan acabis P1.
3. Si REGISTRO local té canvis pendents (pont, punts blancs…), dir si manen sobre el mapa.

---

## Ordre global recomanat

```
P1 Tablet (mapa + prototip + regressió oficial)
  → B1 feedback Monstre
  → M1 Rosset visual (si autoritzes)
  → B2 decisions + B3 integració (si prototip aprovat)
  → M2 Castell → M3 Sirenes (sequencial)
  → Traductor (fase posterior dins Monstre)
```

---

## Enllaços store

- Correspondència mapa: `MAPA-FUTURS-MONDS-CORRESPONDENCIA.md`
- Decisions 30/11: `DECISIONS-PERSONALITZACIO-MAPa-2026-11-30.md` (estrella: actualitzar nota “publicada” quan Jose repassi)
- Prova estrella: `estrella-na-margarida-prova-local.md`