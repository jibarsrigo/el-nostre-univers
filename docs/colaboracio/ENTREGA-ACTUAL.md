# ENTREGA ACTUAL — branca `main` (GitHub Pages)

**Hub col·laboració · tot El Nostre Univers** · Repo: [jibarsrigo/el-nostre-univers](https://github.com/jibarsrigo/el-nostre-univers)

## Instrucció fixa ChatGPT

Copia l’[ARRANX-CHATGPT.md (raw)](https://raw.githubusercontent.com/jibarsrigo/el-nostre-univers/desenvolupament/docs/colaboracio/ARRANX-CHATGPT.md) en xat nou o continuat (inclou lectura ENTREGA + instruccions + FLUX).

## Flux universal

[FLUX-JOSE-CHATGPT-CURSOR.md](FLUX-JOSE-CHATGPT-CURSOR.md) · **Motors reutilitzables:** [MOTORS-RECURSOS-REUTILITZABLES.md](../MOTORS-RECURSOS-REUTILITZABLES.md) · Cursor: [INSTRUCCIONS-CURSOR-PENDENTS.md](INSTRUCCIONS-CURSOR-PENDENTS.md) · ChatGPT (repo, si autoritzat): [INSTRUCCIONS-CHATGPT-PENDENTS.md](INSTRUCCIONS-CHATGPT-PENDENTS.md) · Resum: [ESTAT-COLABORACIO.md](ESTAT-COLABORACIO.md)

## estatTasques

| Activitat / àmbit | Estat | Següent |
|-------------------|--------|---------|
| **ELS CONTES VIUS** | **Bruna** lector il·lustrat (12 dobles) + WebP arrel | Jose: prestatgeria → Bruna, prova tablet |
| **LA BOLA MÀGICA** | **BM-8** finals modalitat + `rot180` habitació/berenar (`?v=bola37`) | Jose: prova tablet torre → orb (15 escenes + 4 finals) |
| **EL PETIT DETECTIU** | **24 casos** D01–D24 (revisió D16–D23) | Jose: prova tablet Pages |
| **EL TELESCOPI** | **TEL-V1.5** secrets del cel (`?v=tel4`) · Lluna/Rosset/Nau · sobre TEL-IMP-1 + TEL-POL-1 | Jose: prova tablet torre → telescopi |
| **`main` / GitHub Pages** | Conte Bruna + Bola **BM-8** + Detectiu 24 + **Telescopi tel4** (07/12) | https://jibarsrigo.github.io/el-nostre-univers/ (1–5 min després del push) |
| **Hub documentació** | Flux universal + arrancada ChatGPT | Mantenir ENTREGA/SHA després de cada push |
| **Cua implementació Cursor** | Buida (lot revisió final ChatGPT tancat) | Nou feedback → INSTRUCCIONS |
| **Altres jocs (Ombres, Dif, …)** | Estables a `main` | Només si nou CONTINUITAT-* i encàrrec explícit |
| **LA MÀQUINA DE FER FRASES** | **V2 revisió** (layout, sorpresa, FX, UN aneguet) · captures V1 encara vàlides com a referència | Jose: prova tablet 1180×820; nou pack captures opcional |

## Commit

| Camp | Valor |
|------|--------|
| **SHA complet** | `b526818` |
| **Bola Màgica (motor)** | `560496b` |
| **Telescopi (motor)** | `1e150c1` |
| **Branca** | `main` · **Bola BM-8** (07/12) |
| **URL commit** | https://github.com/jibarsrigo/el-nostre-univers/commit/560496b |

## Changelog (LA BOLA MÀGICA BM-8, 07/12)

- **BM-08.1:** Darrer `SEGÜENT ›` de cada modalitat → pantalla `complete` (sense cicle); cartela `BM_MODE_COMPLETE_COPY`; `← TORNAR` (`bm-exit-hub`) + `↺ TORNAR A JUGAR` (`bm-replay` des d’escena 1).
- **BM-08.2:** Layout MIDA/INREVÉS — toolbar visible (1180×820 i 1366×768).
- **BM-08.3:** INREVÉS habitació i berenar: `bm-inreves-img--rot180` quan capgirat (cel i jardí sense rotació extra).
- **Fitxers:** `js/bola-magica.js`, `css/bola-magica.css`, `index.html`, `docs/checks_bola_magica.cjs`, `docs/bm1_viewport_playwright.js`.
- **Cache:** `css/bola-magica.css?v=bola37` · `js/bola-magica.js?v=bola37` (telescopi **`tel4`** sense canvi).
- **Proves:** `node --check js/bola-magica.js` · `node docs/checks_bola_magica.cjs` · `node docs/bm1_viewport_playwright.js` (15 escenes + 4 finals × 2 viewports).

## Changelog (EL TELESCOPI tel4 · TEL-V1.5, 07/12)

- **TEL-V1.5:** secrets del cel — Lluna (4 cràters + estrella especial), Rosset (8 estrelles + constel·lació), Nau (reaccions repetides + subzones).
- **Fitxers:** `js/telescopi.js`, `css/telescopi.css`, `data/telescopi.json`, `index.html`, `docs/checks_telescopi.cjs`, `docs/telescopi_viewport.py`.
- **Cache:** `css/telescopi.css?v=tel4` · `js/telescopi.js?v=tel4` · `data/telescopi.json?v=tel4`.
- **Proves:** `node --check js/telescopi.js` · `node docs/checks_telescopi.cjs` (`checkSecretsV15`) · `python docs/telescopi_viewport.py <url>`.

## Changelog (EL TELESCOPI tel3, 07/12)

- **TEL-IMP-1:** motor sis vistes amb fletxes (ocular fix, descobriment per toc, prep torre, comptador 6/6, `activitatCompleta` + castell).
- **TEL-POL-1:** transició lateral ~300 ms (parallax cel); reaccions repetibles per objecte (durades JSON); velatives castell ~800 ms; cartelas literals post-descobriment.
- **Fitxers:** `js/telescopi.js`, `css/telescopi.css`, `data/telescopi.json`, `index.html`, `docs/checks_telescopi.cjs`, `docs/telescopi_viewport.py`, `docs/MOTORS-RECURSOS-REUTILITZABLES.md`.
- **Cache:** `css/telescopi.css?v=tel3` · `js/telescopi.js?v=tel3` · `data/telescopi.json?v=tel3` (query al fetch del motor).
- **Proves:** `node docs/checks_telescopi.cjs` · `python docs/telescopi_viewport.py <url>` (1180×820 touch + 1366×768 mouse).

## Changelog (Conte Bruna, 07/12)

- **Lector:** `js/contes.js` — patró Boira/Bosc (`BRUNA_PORTADA`, `BRUNA_PAGINES`, `renderBruna`, hotspot prestatgeria `bruna`).
- **Assets (arrel repo):** `bruna-portada.webp`; `bruna-01-nomes-pagines.webp` … `bruna-12-nomes-pagines.webp` (font art `Bola_magica/`, gitignore).
- **Cache / index:** sense canvi (`js/contes.js` sense query version).

## Changelog (LA BOLA MÀGICA BM-7.3, 07/12)

- **AMAGA textos (JSON):** `FREGA LA BOIRA MÀGICA!` + 4 escenes amb `base` / `invite` / `outro` acordats (Caragol, Castell, Drac, Jardí); hotspots sense canvi.
- Proves: literals a `checks_bola_magica.cjs` i fallback boira a `bm1_viewport_playwright.js`.
- Cache: `css/bola-magica.css?v=bola36` i `js/bola-magica.js?v=bola36`.

## Changelog (LA BOLA MÀGICA BM-7, 07/12)

- **AMAGA:** niebla després del fregat fa fade sense reaparèixer (`fading` → `base`); sense fase `clearing` ni «MIRA! LA BOIRA…»; descobriment (›) → instrucció (òval) → resultat.
- **JSON:** `copy.amagaFog` comú; per escena `base` / `invite` / `outro` (hotspots sense canvi).
- **INREVÉS:** `bmStageImg` 3r arg = classes CSS; escena 4 `SEGÜENT ›` → escena 1 (sense pantalla buida «HAS CAPGITRAT»).
- **DISBARATS:** núvol **x=34%**, bolet i peix **x=36%**.
- **Prep:** crop torre zona orb (sense overlay `bm-prep-demo`).
- Cache: `css/bola-magica.css?v=bola35` i `js/bola-magica.js?v=bola35`.
- Proves: `node docs/checks_bola_magica.cjs` · `node docs/bm1_viewport_playwright.js` (15 escenes × 2 viewports).

## Changelog (LA BOLA MÀGICA BM-6, 07/12)

- **AMAGA react:** cartela amb `copy.outro` del JSON sota el marc + il·lustració final i glow; botons `↺ UN ALTRE COP?` i `SEGÜENT ›` (sense fletxa ni `bm-amaga-outro`).
- **AMAGA + MIDA (8 escenes):** cartelas crema **debaix** del stage (`.bm-cartela--slot` a `f2-story`), no superposades al dibuix; espai estable cartela + accions.
- Cache: `css/bola-magica.css?v=bola34` i `js/bola-magica.js?v=bola34`.
- Proves: `node docs/checks_bola_magica.cjs` · `node docs/bm1_viewport_playwright.js` (15 escenes × 2 viewports).

## Changelog (LA BOLA MÀGICA BM-5, 07/12)

- Poliment **LX**: cartela crema al stage, `object-fit:contain`, botons `SEGÜENT ›` / `↺ UN ALTRE COP?`, sense `← LA BOLA` ni timers narratius (900/1200 ms).
- **AMAGA:** boira → clearing → base → invite manual; hotspot → resultat directe; 4 escenes en bucle.
- **MIDA:** PETIT / NORMAL / GRAN + `SEGÜENT ›` (desbloqueig després de PETIT i GRAN); sense auto-outro.
- **INREVÉS:** mecànica BM-2; outro d’activitat després de 4 escenes (única modalitat amb pantalla final).
- **DISBARATS:** escena 3 `SEGÜENT ›` → **escena 1** (sense outro global «QUINS DISBARATS…»).
- Cache: `css/bola-magica.css?v=bola33` i `js/bola-magica.js?v=bola33`.
- Proves: `node docs/checks_bola_magica.cjs` · `node docs/bm1_viewport_playwright.js` (15 escenes × 2 viewports).

## Changelog (LA BOLA MÀGICA BM-1…BM-4, 06/12)

- Quatre modalitats jugables: **QUÈ S'AMAGA?**, **PETITS I GEGANTS**, **EL MÓN A L'INREVÉS**, **LA BOLA DELS DISBARATS**.
- Escenari comú (cartela, stage 16:9, navegació hub); copy tancament BM-4; cache `css/bola-magica.css?v=bola32` i `js/bola-magica.js?v=bola32`.
- Fitxers: `js/bola-magica.js`, `css/bola-magica.css`, `data/bola-magica.json`, `docs/checks_bola_magica.cjs`, `docs/bm1_viewport_playwright.js` (eina opcional).
- Check: `node docs/checks_bola_magica.cjs`

## Changelog (LA MÀQUINA DE FER FRASES V1, 03/12)

- Hub biblioteca (`monsterHub`): segona targeta **LA MÀQUINA DE FER FRASES** (`mf-open`).
- Escena `jocsMaquinaFrases`: prep `dif-ready`, MAJÚSCULES/minúscules, selectors només text, **DONA VIDA!**, SORPRESA, celebració 3 frases úniques (sessió `jocs.maquinaFrases` sense `sessionStorage`).
- Animacions CSS: créixer / al cap / ploure + SFX HTML POF!/PATAPAM!/PLOF!; `prefers-reduced-motion`.
- Fitxers: `js/maquina-frases.js`, `css/maquina-frases.css`; captures: `docs/colaboracio/captures/maquina-frases/INSTRUCCIONS-CAPTURES.md`.
- **Sense** canvis a Petit Detectiu, GA ni `activitats.json`.

## Validació V1 Màquina de Frases (03/12 — sense canvis de codi joc)

| Recurs | Ruta relativa repo |
|--------|---------------------|
| Gramàtica 54×2 modes | `docs/colaboracio/captures/maquina-frases/GRAMATICA-54-COMBINACIONS.json` |
| Check regenerable | `node docs/checks_maquina-frases.cjs` |
| Captures 1366×768 | `docs/colaboracio/captures/maquina-frases/1366x768/01-…07-*.png` |
| Captures 1180×820 | `docs/colaboracio/captures/maquina-frases/1180x820/01-…07-*.png` |
| Animacions (3 efectes) | `docs/colaboracio/captures/maquina-frases/animacions/*.webm` i `*.gif` |
| Regenerar captures | `python3 docs/mf_validation_capture.py` |

Frases demo GIF: `grow-nus-magdalena`, `onhead-laia-sabata`, `rain-troc-aneguet`.

## Changelog (prep thumb wrap Monstre, 03/12)

- `pd-prep-thumb-wrap` (sense `ombres-prep-stage` ni `dif-prep-scene`).
- Marc daurat + glow a la imatge; sense panell negre ample.
- Captures `intro/00-intro-prep-detectiu-*` regenerades.

## Changelog (marco prep + pont av1, 03/12)

- **Prep:** `pd-prep-stage` `fit-content` — marco daurat ajustat a la miniatura (sense franges laterals amples).
- **Final av1:** `CONTINUAR AMB ELS NOUS MISTERIS` (groc) → aventura 2 / D16; lila `← TORNA A LA LUPA`.
- Captures: `intro/00-intro-prep-detectiu-*`, `flux/final-15-casos-*` (finestra amb dos botons).
- `pd_flow_aventures_test.py` + checks pont `pd-continua-aventura-2`.

## Changelog (prep contracte pantalla accés, 03/12)

- **Fase `prep`:** marc daurat a `pd-prep-stage`; Rosset `investigant` + bombolla + `EN ROSSET`; desactivada animació `f2-friend-in` (zorro invisible).
- Captures `intro/00-intro-prep-detectiu-*` regenerades.
- Check: Rosset prep sense animació d’entrada de festa.

## Changelog (dues fases prep + pick, 03/12)

- **Fase `prep`:** contracte pantalla d’accés (`pd-prep-thumb`, Rosset+bombolla, **COMENÇAR** actiu) — sense targetes aventura.
- **Fase `pickAdventure`:** `ombres-level-pick` (PRIMERS · 15 / NOUS · 9) → `play` directe.
- Captures: `intro/00-intro-prep-detectiu-*`, `intro/00-intro-pick-aventura-*` (dual viewport).
- Scripts: `pd_flow_aventures_test.py`, `pd_all_cases_capture.py`, `pd_capture_aventura2.py`, `pd_d10_capture.py`.

## Changelog (prep només text, 03/12) — superat per dues fases

- Intro Detectiu: targetes **PRIMERS / NOUS MISTERIS** només text (`jocs-lupa-card--prep-text`); escena superior `pd-prep-thumb` única amb Rosset.
- Captures `intro/00-intro-prep-aventures-*` regenerades (1366×768 + 1180×820).

## Changelog (revisió ChatGPT 24 misteris, 03/12)

- **D16–D23:** pistes, regles, copy i decors (`blau`, `aigua`, `coa`); final aventura 2 «ETS UNA DETECTIU EXPERTA!».
- **D01–D15 / D24:** sense editar contingut de casos (D24 plaques/regles intactes).
- **Decors nous:** `blau`, `aigua`, `coa` a `pdCompDecorHtml` + CSS.
- **Captures:** `intro/00-intro-prep-aventures-*`, `casos/D16…D23-tot-revelat-*`, `flux/final-15-casos-*`, `flux/final-9-casos-*`.
- **Proves:** `node docs/checks_petit_detectiu.cjs`, `python3 docs/pd_flow_aventures_test.py`.

## Changelog (D13–D15, 03/12)

- **D13 EL SECRET DE LA CUINA:** `reglesDeduccio` cuina + exclou `olla` + `daurat` → cullera (Na Bruna al context).
- **D14 LES SABATES DEL BOSC:** calçat + exclou `petit` + `gran` → sabata gegant (`obj-sabata-gigant.webp`).
- **D15 LA LLUM DESAPAREGUDA:** `fa-llum` + exclou `espelmes` → bombeta.
- `distribucioTipus.que-falta` → 6; checks i captures D01–D15 (dual viewport).

## Changelog (revisió final ChatGPT, 03/12)

- **D02:** pista `llac` → `text-simbol` + `textOnly` (text «DUU UN LLAÇ VERMELL»; sense asset llibre daurat).
- **D04:** `context` → «HEM TROBAT UNA TARGETA I UNA PETJADA».
- **D11:** llista només `listText` (sense miniatures); pistes 2–3 «HI HA EL MAPA» / «HI HA LA PLOMA».
- **D03:** validat Playwright — decors `forat-tauler`, `ratlles-colors`, `punta-fina` OK (sense canvis).
- **D05–D09:** pass visual automatitzat; **cap defecte** → sense canvis CSS/JS.

## Estat actual

- **EL PETIT DETECTIU:** revisió ChatGPT **24 misteris** (D16–D23 + final av2 + captures dual viewport).
- **Històric:** D04 petjada (`036748e`); lot revisió ChatGPT 02/12 (ítems A–B).
- **Motor/UI:** `pdCompDecorHtml`; `pd-clue-label--in-card`; `data-pd-case` per estils per cas.
- **Estat:** 15 casos + lot revisió a **`main`** (`ee087a5`); **públic** a GitHub Pages.
- **Captures D13–D15:** `tot-revelat` dual viewport incloses al merge.
- **Captures:** D02, D04, D11 `tot-revelat` regenerats (1366×768 + 1180×820); resta casos del lot anterior.
- **Sense ZIP** entre xats; revisió via raw GitHub + PNG al repo.

## Proves

```text
$ node docs/checks_jocs.cjs              → exit 0
$ node docs/checks_petit_detectiu.cjs    → exit 0
$ python3 docs/pd_flow_aventures_test.py → exit 0
```

## Captures per revisió ChatGPT

Base al repo: `docs/colaboracio/captures/`  
Raw (exemple): `https://raw.githubusercontent.com/jibarsrigo/el-nostre-univers/desenvolupament/docs/colaboracio/captures/casos/D01-tot-revelat-1366x768.png`

### Checklist visual (4 ítems)

| # | Criteri | Estat |
|---|---------|--------|
| 1 | Dual viewport (1366×768 + 1180×820) casos D01–D15, intro Detectiu, final | ✅ |
| 2 | Menú Lupa amb **3 targetes** (Detectiu inclòs) | ✅ |
| 3 | Flux D01…D15 revelat + final (+ encert/error opcional) | ✅ |
| 4 | Coherència intro **Ombres** vs **Detectiu** | ✅ |

### Intro

| Fitxer | ✅ |
|--------|---|
| `intro/00-intro-prep-1366x768.png` | ✅ |
| `intro/00-intro-prep-1180x820.png` | ✅ |
| `intro/00-intro-prep-detectiu-1366x768.png` | ✅ |
| `intro/00-intro-prep-detectiu-1180x820.png` | ✅ |
| `intro/00-intro-pick-aventura-1366x768.png` | ✅ |
| `intro/00-intro-pick-aventura-1180x820.png` | ✅ |
| `intro/ombres-intro-prep-1366x768.png` | ✅ |
| `intro/ombres-intro-prep-1180x820.png` | ✅ |

### Flux

| Fitxer | ✅ |
|--------|---|
| `flux/lupa-menu-tres-targetes-1366x768.png` | ✅ |
| `flux/lupa-menu-tres-targetes-1180x820.png` | ✅ |
| `flux/final-12-casos-1366x768.png` | ✅ |
| `flux/final-12-casos-1180x820.png` | ✅ |
| `flux/final-15-casos-1366x768.png` | ✅ |
| `flux/final-15-casos-1180x820.png` | ✅ |
| `flux/final-9-casos-1366x768.png` | ✅ |
| `flux/final-9-casos-1180x820.png` | ✅ |
| `flux/encert-D01.png` | ✅ |
| `flux/error-D02.png` | ✅ |

### Casos D16–D23 (revisió 24 misteris)

Per cada `D16`…`D23`:

| Patró | ✅ |
|-------|---|
| `casos/DXX-tot-revelat-1366x768.png` | ✅ |
| `casos/DXX-tot-revelat-1180x820.png` | ✅ |

(`D24` sense canvis de contingut; captures anteriors al repo si n’hi ha.)

### Casos D01–D15 (pistes + respostes revelades)

Per cada `D01`…`D15`:

| Patró | ✅ |
|-------|---|
| `casos/DXX-tot-revelat-1366x768.png` | ✅ (tots) |
| `casos/DXX-tot-revelat-1180x820.png` | ✅ (tots) |

Arxius sense sufix de viewport (`D07-tot-revelat.png`, etc.): còpies legacy 1366; preferir les versions amb sufix per revisió.

### Emfasi (opcional, lot anterior)

`emfasi/D07-emfasi.png` … `D12-emfasi.png`, `D08-drac-respostes-color.png` — no obligatoris per la checklist de 4 ítems.

## Informes (raw)

| Document | Raw |
|----------|-----|
| **ENTREGA (aquest)** | https://raw.githubusercontent.com/jibarsrigo/el-nostre-univers/main/docs/colaboracio/ENTREGA-ACTUAL.md |
| Arranx ChatGPT | https://raw.githubusercontent.com/jibarsrigo/el-nostre-univers/desenvolupament/docs/colaboracio/ARRANX-CHATGPT.md |
| Flux Jose/ChatGPT/Cursor | https://raw.githubusercontent.com/jibarsrigo/el-nostre-univers/desenvolupament/docs/colaboracio/FLUX-JOSE-CHATGPT-CURSOR.md |
| Instruccions Cursor | https://raw.githubusercontent.com/jibarsrigo/el-nostre-univers/desenvolupament/docs/colaboracio/INSTRUCCIONS-CURSOR-PENDENTS.md |
| Instruccions ChatGPT | https://raw.githubusercontent.com/jibarsrigo/el-nostre-univers/desenvolupament/docs/colaboracio/INSTRUCCIONS-CHATGPT-PENDENTS.md |
| Estat col·laboració | https://raw.githubusercontent.com/jibarsrigo/el-nostre-univers/desenvolupament/docs/colaboracio/ESTAT-COLABORACIO.md |
| Continuïtat Detectiu | https://raw.githubusercontent.com/jibarsrigo/el-nostre-univers/desenvolupament/docs/colaboracio/CONTINUITAT-PETIT-DETECTIU.md |
| Continuïtat Màquina frases | https://raw.githubusercontent.com/jibarsrigo/el-nostre-univers/desenvolupament/docs/colaboracio/CONTINUITAT-MAQUINA-FRASES.md |
| **Informe pedagògic pistes** | https://raw.githubusercontent.com/jibarsrigo/el-nostre-univers/desenvolupament/docs/colaboracio/INFORME-PISTES-PEDAGOGIA-PETIT-DETECTIU.md |
| **Proposta revisió pistes D01–D12** | https://raw.githubusercontent.com/jibarsrigo/el-nostre-univers/desenvolupament/docs/colaboracio/PROPOSTA-REVISIO-PISTES-PETIT-DETECTIU.md |

**Compare:** https://github.com/jibarsrigo/el-nostre-univers/compare/main...desenvolupament

## Següent encàrrec

Jose obre **ENTREGA raw** a ChatGPT; revisió visual amb la checklist. Canvis → `INSTRUCCIONS-CURSOR-PENDENTS` o xat. Merge `main` només quan Jose autoritzi.