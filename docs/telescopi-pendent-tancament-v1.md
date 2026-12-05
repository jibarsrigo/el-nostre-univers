# Telescopi — Què falta per donar la V1 per tancada

**Data:** 5 desembre 2026 · **Estat:** EN PRUEBA (referència per Cursor i ChatGPT).  
**Ús:** Quan Jose digui «acabem el telescopi», «què queda del telescopi» o similar, l’agent llegeix **aquest fitxer** abans de respondre i genera el **PROMPT PARA CHATGPT** de la secció final.

**Estat tècnic verificat (revisar SHA abans de merge):**

| Què | On |
| --- | --- |
| **Pages avui** | `main`: telescopi **antic** (2 passos, `telescopeView` a `js/app.js`). |
| **Motor V1** | Branca `cursor/telescope-v1`, [PR #210](https://github.com/jibarsrigo/el-nostre-univers/pull/210) oberta, **no fusionada**. |
| **Art V1** | 10 WebP a la PR (9 `imagenes/telescopi/` + `investiguem-ui-destell.webp`). |
| **Doc continuïtat** | Esborrany ampli: Context; resum tècnic relacionat: `docs/investiguem-telescopi-v1.md` (copiar quan Jose autoritzi). |

---

## Explicació en llenguatge natural

El telescopi **ja està gairebé fet** com a primera versió jugable a la branca de la PR, però **la nena encara no el veu** a la web publicada: GitHub Pages segueix mostrant l’experiència vella del mapa.

**Per donar la V1 per tancada** cal:

1. **Publicar** — fusionar la PR #210 (o el que Jose autoritzi) perquè el motor nou arribi a `main` / Pages, amb fallback al vell si falla el JSON.

2. **Provar a la tablet Yoga** — arrossegar el cel, descobrir els sis objectes, arribar al castell, botó **HO HE VIST!**. Sospita de micro-salt en l’arrossegament (`telPanBind` / `startShift`); només es confirma provant amb el dit.

3. **Arreglar la prova automàtica** — a la branca, `node docs/checks_telescopi.cjs` **falla** (assert del Júpiter després de la fase castell). Corregir el test o el comportament abans de confiar en el merge.

4. **Decisions de disseny** — en entrar de nou, els descobriments **es reinicien**. El castell **no exigeix** els 6/6 al codi (només arrossegar fins la zona); comprovar si els textos prometen més del que fa el motor. Acordar si és acceptable per a V1.

5. **Documentació** — portar al repo el document de continuïtat (`investiguem-telescopi-v1.md`) i mantenir aquest pendents actualitzat després del merge.

6. **Registre d’activitats** — encara **sense** fila a `data/activitats.json`; només `remember('telescope')` en culminar (com el F1).

**No és bloqueig de V1** (després): microinteraccions als 6 objectes (V1.5), constel·lacions interactives, quadern del cel, missions Gran Aventura (V2). Veure plan director §3.1 / §H.

---

## Llista de comprovació V1 (ordre recomanat)

- [ ] Prova Yoga horitzontal completa (pan, descobriments, castell, tornada torre).
- [ ] Decidir merge PR #210.
- [ ] `node docs/checks_telescopi.cjs` en verd a la branca mergejada.
- [ ] Revisar copy vs lògica (6 descobriments vs castell; persistència).
- [ ] Copiar/actualitzar `docs/investiguem-telescopi-v1.md` al repo si cal.
- [ ] Actualitzar `docs/colaboracio/ENTREGA-ACTUAL.md` a `desenvolupament` (SHA, branca) quan Jose ho demani.
- [ ] (Opcional V1) `activitats.json` + contracte `activitatCompleta` — **només** amb OK explícit Jose.

---

## Incidències conegudes (5/12/2026)

| Tema | Detall |
| --- | --- |
| Checks KO | Assert Júpiter post-`castell`; sprites no visibles en aquella fase per disseny. |
| Pan | Possible salt primer drag; revisió codi `telPanBind`. |
| Doble telescopi | F1 a Pages fins merge; PR inclou fallback. |
| `checks_telescopi.cjs` | **No** existeix a `main`; només branca PR fins merge. |

---

## PROMPT PARA CHATGPT — Plantilla «acabar telescopi V1»

Copiar sota; substituir `SHA` i estat PR si han canviat.

```
PROMPT PARA CHATGPT — INVESTIGUEM — Tancar telescopi V1
Data: [avui]. Estat: EN PRUEBA.

Context (repo jibarsrigo/el-nostre-univers):
- Motor V1 a PR #210, branca cursor/telescope-v1, SHA [SHA].
- main / Pages: encara telescopeView antic (2 passos).
- Art: 10/10 WebP integrats a la PR.
- Pendent human: prova Yoga, merge, fix checks_telescopi.cjs (assert Júpiter post-castell).

Document de referència al repo: docs/telescopi-pendent-tancament-v1.md

La teva feina (sense merge ni push des de ChatGPT):
1. Prioritzar màx. 6 ítems per tancar V1 (QA, copy, decisió persistència, documentació, ENTREGA).
2. NO regenerar art telescopi salvo bug visual provat.
3. V1.5: només llistar microinteraccions (Lluna, Saturn, cometa, constel·lació, Júpiter, nau) sense prometre implementació.
4. V2: recordatori backlog plan director; no obrir nous mons des del telescopi ara.
5. Si cal art: seguir GUIA-PRODUCCION-IMAGENES-CHATGPT.md; només WebP al repo.

Resposta: llista numerada d’accions, decisions per Jose, i cap PROMPT redundant si no queden dubtes.
```

---

## PROMPT PARA CHATGPT — Plantilla «què queda» (només estat)

```
PROMPT PARA CHATGPT — Telescopi: què queda?
Llegeix al repo docs/telescopi-pendent-tancament-v1.md i docs/investiguem-telescopi-v1.md (si existeix).
Resumeix en català, llenguatge natural, en 8–12 línies: què falta per V1, què és V1.5/V2, i una sola pregunta a Jose si bloqueja.
```

---

## Historial

| Data | Canvi |
| --- | --- |
| 2026-12-05 | Creat per Jose: resum natural + checklist + plantilles prompt (verificació PR #210 / main). |

---

*Mantenir aquest fitxer quan canviï l’estat de la PR o després del merge a `main`.*