# Decisions Jose — personalització i mapa (30/11/2026)

**Font:** qüestionari familiar i prioritats Jose.  
**Jerarquia:** aquest document resumeix decisions explícites; si entra en conflicte amb esborranys antics → preval aquesta data.  
**Implementació:** **Estrella Na Margarida** publicada (PR #152). Monstret = focus tècnic immediat. Resta = **planificació** + lots de mapa **un a un**. Cuestionario familiar Jose (30/11) al user store privat; perfil provisional: `PERFIL-FAMILIAR-PROVISIONAL.md` (user store). Esperar cuestionario mare abans de replanificar tot el catàleg.

---

## 1. L'ESTRELLA DE NA MARGARIDA — APROVAT (prova)

| Aspecte | Decisió |
|---------|---------|
| Ubicació | Cel del **mapa principal**, integrada al fons existent |
| Visual | Estrella daurada, brillantor suau; zona tàctil còmoda (≥48 px) |
| Accés | Sempre visible, **sense** desbloqueig |
| Contingut | Retrat circular padrina + cor + textos: **L'ESTRELLA DE SA PADRINA** / **T'ESTIM MOLT, PETITA!** |
| Animació | Transició màgica delicada, llum suau; respectar `prefers-reduced-motion` |
| Recompenses | **Cap** vincle amb encerts, errors, missió diària ni progressió |
| Retrat | Per defecte públic a Pages: `imagenes/univers-assets/estrella-padrina-retrat.webp`; Racó de Papa pot substituir via `localStorage` |
| Gestió | Opcional substituir/eliminar des de **EL RACÓ DE PAPA** |
| Clau nova | `nostre-estrella-padrina-retrat-v1` (no tocar `nostre-fase1-records`, `nostre-creacions-v3`, `nostre-univers-progres-v1`, `racopapa-adult-v1`) |
| Retrat de referència (Cursor, privat) | Project store `media/private/estrella-margarida-retrat-privat.webp` |

**Estat tècnic:** fusionat a `main` (PR #152).

---

## 2. EL CASTELL DE LA MÀGIA — PLANIFICAT (decisió Jose 30/11)

**Mapa principal:** el castell visible al cel ha de ser una **escola de màgia** (estil Harry Potter com a referència d’ambient, **identitat pròpia**, sense copiar personatges ni art protegit).  
**Contingut dins el món:** Fàbrica de pocions (comptar, sumes/restes, colors, experiments), Escola d’encanteris (làpis/varita, símbols, hechizos), misteris/pistes/portes secretes (memòria i observació; descobrir > premis).

Pedagogia: sumes/restes, comptatge, experimentació, lectures d'encanteri, llapis com a vareta, memòria, lògica, claus — **matemàtiques dins l'aventura**, no fitxa escolar.

**No redibuixar el mapa** ara. Correlació amb mapa actual: veure `MAPA-FUTURS-MONDS-CORRESPONDENCIA.md`.

---

## 3. EL REGNE DE LES SIRENES — PLANIFICAT (decisió Jose 30/11)

Accés des de la **cascada del mapa principal** (element ja dibuixat). Món submarí: exploració, criatures, tesors, misteris. **Hotspot cascada:** pendent coordenades + art; Jose confirma aquesta entrada.

---

## 4. EL MÓN D'EN ROSSET — PLANIFICAT

Accés des de la **porta petita** del mapa. Rosset: afectuós, curiós, valent, màgic, entremaliat, maldestre i divertit. Conservar ideas del catàleg (casa, poders, accessoris). **Sense** obligacions de cura ni culpa per no jugar.

Anclatge actual: hotspot mapa `secret` (PORTA DIMINUTA), torre `small-door`, conill biblioteca.

---

## 5. TRADUCTOR MÀGIC — PRIORITAT EDUCATIVA (decisió Jose 30/11)

**Mateix apartat** que El Monstre que menja llibres / lletres (biblioteca), **no** entrada de mapa. Majúscules ↔ minúscules per transformacions màgiques; encaixa amb que la nena ja reconeix minúscules. Implementar **després** de tancar la revisió del prototip Monstre; no abans.

---

## 6. EL PONT DELS ENIGMES — PLANIFICAT (proposta Jose/ChatGPT 30/11)

- **Entrada:** hotspot `bridge` del mapa principal (avui escena «Pont de les llums»).
- **Finalitat:** lògica, laberints, orientació, investigació, enginy (no menú sec).
- **Catàleg:** `CATALOLEG-PONT-DELS-ENIGMES.md` (EN PROVA).
- **Invariant:** no bloquejar altres mons per no resoldre un enigma.
- **Codi:** no implementar fins autorització; mantenir navegació actual.

## 7. EL MÓN DE LES PARAULES (nom proposat)

- **Entrada:** biblioteca / sala LLEGIM — agrupa lectura, monstre, traductor, escriptura.

## 8. Ordre de treball (actualitzat EN PROVA)

1. **Fet:** Estrella (publicada).  
2. **Ara:** Monstre A7b → integració oficial + Traductor després.  
3. **Després:** castell (pocions/números) → escola encanteris → **pont** (5 candidats) → Rosset → sirenes.  
4. **No** obrir tots els mons en paral·lel.  
5. Revisar ordre amb cuestionario mare + tablet.

---

## Enllaços

- Correspondència mapa / hotspots: `MAPA-FUTURS-MONDS-CORRESPONDENCIA.md`  
- Actualització catàleg: `ACTUALITZACIO-CATALEG-2026-11-30.md` (User Store + resum)  
- Continuïtat ChatGPT: `00_INICIO_NUEVO_CHAT_CHATGPT.md` § personalització  
- Prova estrella: `estrella-na-margarida-prova-local.md` (quan l'acabi l'agent)