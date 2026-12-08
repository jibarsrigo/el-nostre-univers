# CONTINUITAT — LES CARTES DE LLEGIM!

**Actualització:** 8 de desembre de 2026 (Europe/Madrid). **Estat:** **PUBLICAT** a `main` / Pages (encàrrec BIB-PUBLISH-01, autorització Jose). Candidat integrat: `ecfb922e591cd7f967a94773b6d9ed66163989ca`. Respatller pre-publicació: snapshot supervisió `snapshot-20261208-020`, tag `bib-restore-chatgpt-pre-apply-2026-12-08` → `623264ed…`. Validació tablet Yoga: **pendent Jose**. Aquest document és la referència de continuïtat; no reobrir la investigació històrica.

## Incidència i evidències

- BIB-REG-01/02: a la taula de cartes de la biblioteca LLEGIM! faltaven QUINA CARTA FALTA? i ON DORM LA LLUNA?; LA CARTA MISTERIOSA tornava a aparèixer al menú. No són els jocs de la torre. Jose recorda haver provat els tres jocs; les captures i transcripts confirmen les implementacions locals dels dos desapareguts. La presència del hub de tres entrades està documentada al codi reconstruït, però no hi ha captura del hub complet ni prova de publicació històrica dels dos jocs a Pages.
- 4/12 (hora Mallorca): 12:44, variant ENTREMALIADES; 15:23, quatre rondes; 15:49, PR #187 integrat. 15:54:09, encàrrec QUINA CARTA FALTA? (substitueix la targeta visible de MISTERIOSA); 16:06:07, ampliació a dotze seqüències; 16:09:15, ON DORM LA LLUNA? com a tercer joc; 16:15–16:52, correccions de progressió, nit, dock, objectiu i fila. #188 (llibres, 19:26) indica explícitament que no inclou treball de cartes en curs. No s'ha demostrat el mecanisme exacte de la pèrdua. No atribuir-la a caché, confusió amb la torre o al blackout d'ENTREMALIADES.
- BIB-REC-01/02: sense font dels dos jocs al Git o clons examinats; BIB-REC-03: captures recuperades, ENUJ-258/259 i posterior extracció POSIX de transcripts. BIB-REC-05: recursos i nit provisional. Els mtime del store no proven data de desplegament ni prova física a la Yoga.
- BIB-REG-03: puzle cofre, TANCAT per Jose; nivells 2×2/3×3/4×4 disponibles. No intervenir.

## Fonts i grau de certesa

Els materials complets són a l'arxiu privat d'arrencada (inventari SHA256SUMS.txt). Conservar-lo fora del repo públic i verificar la seva ubicació persistent. No incorporar transcripts, JSON ni captures amb dades sensibles al repo públic o a un mirror sense autorització específica. Els informes BIB-REC originals es mantenen com a fonts; no duplicar-los en aquesta fitxa.

- `BIB-REC-CODIGO-ORIGINAL-RECUPERADO.zip`: 35 fitxers, reconstrucció estricta de les operacions `isApplied=true` del transcript històric `bc-cbf50a59`, fins abans dels llibres (missatge 1366, índex zero). README i SHA256SUMS interns. Últims diffs: QCF manca JS 688, ODLL JS 1334/CSS 1338, shared 595, entremaliades 765. ChatGPT ha verificat integritat del ZIP, manifest intern i `node --check` de 5 JS. No certifica identitat byte a byte amb la VM ni funcionament sobre main actual.
- `BIB-REC-03-TRANSCRIPTS-4-DES-2026.md`, `BIB-REC-03-transcripts-dec4-verbatim.zip` (28 TXT), `BIB-REC-03-transcripts-json-source.zip` (3 JSON conservats del període; no són necessàriament el batch complet del 8/12), `BIB-REC-03-EVIDENCIAS` actualitzat, ENUJ-258/259, dissenys originals i `BIB-REC-03-media-bib-rec-03.zip` (15 WebP).
- `BIB-REC-05-recursos-grafics.zip` i informe: dos recursos prep recuperats a partir de captures, un alternatiu d'ENTREMALIADES només de referència. No són fitxers de VM certificats. Les dues prep coincideixen byte a byte amb les captures BIB-REC-03; les tres imatges són WebP RGB 1024×768 verificades.

## Restauració (BIB-RESTORE, després del MVP de protecció)

Treballar sobre base actualitzada identificada i entorn local separat, amb còpia recuperable. Preservar tel6 abans de tocar fitxers compartits: base coneguda `623264ed54735654bd8ba595d60c076a224ad337`, arbre candidat `69fc1baa8082e77f31a4ca6cd578e20eb6705e52`, patch staged definitiu i set de fitxers. Comprovar referències actuals; no aplicar/eliminar stashes, reset o clean. Si main canvia, tel6 requerirà una nova integració sobre la base nova, no alterar el candidat congelat.

### Integració mínima

- Hub `quinaCartaHub`: exactament LES CARTES ENTREMALIADES (`qcf-open`), QUINA CARTA FALTA? (`qcf-manca-open`) i ON DORM LA LLUNA? (`odll-open`). Retirar només la targeta visible LA CARTA MISTERIOSA; mantenir `letter` i accés narratiu extern. No confondre amb `pairs` o Lupa.
- Main històric examinat tenia ENTREMALIADES a `js/quina-carta-falta.js` i CSS corresponent; el ZIP conté també una separació històrica en shared + `cartes-entremaliades.js`. **Conservar el motor actual que funciona**; no carregar simultàniament mòduls amb globals duplicats, ni substituir CSS/base actual a cegues. Contrastar helpers `qcfSym`, `qcfCardFaceHtml`, `qcfGuideHtml`, `qcfBtnPri/Sec`, `QCF_MESA_BG`, identificadors `luna`/`hoja`/`seta` i wrappers `action`/`bindExtras`. Reutilitzar helpers compatibles o adaptar mínimament la connexió. Mantenir BOLET a les preguntes i textos catalans mallorquins en majúscules.
- Recuperar `js/quina-carta-falta-manca.js`, `css/quina-carta-falta-manca.css`, `js/on-dorm-la-lluna.js`, `css/on-dorm-la-lluna.css`, amb shared només si és necessari. Fitxers històrics `js/quina-carta-falta.js`, `css/quina-carta-falta.css`, `js/cartes-entremaliades.js` i diffs de `app.js`, `fase2.js`, `index.html` són referència, **no overlay**.
- Registrar `jocsQuinaCartaManca` i `jocsOnDormLluna` amb pare `quinaCartaHub` i context biblioteca (`BIB_LIBRARY_CTX` o equivalent actual). Afegir càrrega ordenada dels mòduls després de dependències. Revisar cancel·lació de temporitzadors en tots els camins de sortida (`back`, HUB CARTES, INICI); un toc, una acció. Conservar les claus `nostre-fase1-records` i `nostre-creacions-v3`, llibres, Bola Màgica, cofre i resta d'activitats.

### LES CARTES ENTREMALIADES

Conservar les quatre rondes i la versió actual si supera les proves. Observació lliure, JA HO TENC!, apagada breu del fanal, dues pulsacions per intercanviar cartes, comprovar ordre per figures (còpies equivalents), recuperació amb TORNA-HO A MIRAR, UNA ALTRA? i retorn a la primera ronda. Ronda 4 pot requerir dos intercanvis. Conservar els dorsos millorats PR #211, incloses cantonades i proporcions; no restaurar dors antic.

### QUINA CARTA FALTA? (segon joc)

Prep: captura, Rosset, «MIRA LA SÈRIE. QUINA CARTA HI FALTA?» i COMENÇAR. Fons mesa dia; SÈRIE (sis posicions, cinc figures i un buit) / TRIA (tres opcions; úniques interactives). Encert: omplir buit, brillantor successiva d'esquerra a dreta, MOLT BÉ! i UNA ALTRA?. Error: balanceig breu de l'opció, tornar a triar sense penalització. Mantenir proporció vertical 4:5 i layout de la captura. El **codi històric final** comença amb una seqüència aleatòria (diferent de l'encàrrec inicial, que demanava la primera de benvinguda), recorre les dotze sense repetició i evita repetir immediatament l'última en començar un cicle nou. No canviar això sense aprovació.

Taula exacta (L=LLUNA, E=ESTRELLA, F=FLOR, U=FULLA, B=BOLET, `_`=buit), contrastada amb `QCF_MANCA_ROUNDS` del ZIP:

| # | Sèrie | Opcions en ordre | Solució |
|---|---|---|---|
| 1 | L E L E L _ | E F B | E |
| 2 | F U _ U F U | L F U | F |
| 3 | B B L B _ L | U L B | B |
| 4 | _ F U E F U | F E B | E |
| 5 | U F U _ U F | B F L | F |
| 6 | _ E B E B E | B U E | B |
| 7 | L L E L _ E | E F L | L |
| 8 | F B _ F B U | L U B | U |
| 9 | E U U E U _ | U E F | U |
| 10 | B _ F B L F | F B L | L |
| 11 | F F L L B _ | L B F | B |
| 12 | U B E _ B E | U B E | U |

### ON DORM LA LLUNA? (tercer joc)

Prep: captura, Rosset «MIRA ON ÉS CADA CARTA ABANS DE LA BONA NIT!», COMENÇAR. R1 fixa BOLET · LLUNA · FLOR, cerca LLUNA. R2/R3 quatre figures distintes, dues cerques; R4+ cinc figures, quatre objectius distints i DESPERTA L'ÚLTIMA! per girar la darrera. Posicions barrejades després de ronda guia, immutables dins la ronda. MIRA ON ÉS CADA CARTA, temps d'observació lliure, BONA NIT!, gir i nit. Objectiu il·luminat centrat sobre la fila, fora de la fila, pregunta segons figura. Encert: queda desperta amb halo; passa al següent objectiu. Error: revela breument (900 ms, 650 amb moviment reduït al codi recuperat) i oculta, sense moure cartes ni canviar objectiu. Últim encert: amanecer, BON DIA!, UNA ALTRA?. En fase guanyada es mostren totes les cares. Conservar layout final, dock reservat i mateixa posició fila dia/nit; fanal amb llum càlida, vel blau i estrelles. No confondre amb blackout d'ENTREMALIADES. Respectar moviment reduït i etiquetes accessibles.

### Recursos

Rutes sota `imagenes/jocs-cartes/`: fons dia `jocs-cartes-mesa-fons.webp`, cinc `carta-*-cara.webp`, prep ENTREMALIADES `cartes-entremaliades-partida-post-comencar-1024.webp` ja a main examinat. Afegir només `quina-carta-falta-prep-r1.webp` i `on-dorm-la-lluna-prep.webp` del ZIP BIB-REC-05, sense recomprimir. Alternativa `*-store-alt.webp` només referència, no substituir main. Dorsos actuals (PR #211) conservar, inclòs `imagenes/cartes-dors-mesa.webp` quan correspongui. No crear `jocs-cartes-mesa-nit.webp`: no localitzat i la versió provada utilitzava tint CSS i estrelles. La ruta opcional del codi històric no és un recurs obligatori; evitar que una absència prevista es confongui amb un recurs requerit perdut. No generar art nou.

## Acceptació i protecció

Reutilitzar checks existents i els scripts històrics `qcf_verify_rounds.py`, `qcf_manca_verify.py`, `odll_verify.py`, `odll_layout_check.py` com a referència (adaptar paths/servidor, no rebaixar expectatives). Provar des de mapa → biblioteca → mesa, entrada/prep/COMENÇAR i retorn, no només `go()` o estat injectat. Comprovar quatre rondes ENTREMALIADES incloent R4; dotze seqüències QCF, opcions/solucions i cicle sense repeticions, error i encert; ODLL R1–R4+, segon objectiu, error, despertar darrera, dia/nit, posicions, doble toc i sortida durant animació. Recursos necessaris carregats, ruta externa letter intacta, regressions rellevants i persistència. Captures comparables 1024×768 i prova en tablet horitzontal de Jose. Conservar comprovacions essencials com a regressió permanent. No convertir aquesta restauració en una auditoria general.

## Publicació BIB-PUBLISH-01 (8/12/2026)

| Camp | Valor |
|------|--------|
| **URL Pages** | https://jibarsrigo.github.io/el-nostre-univers/ |
| **SHA `main`** | `ecfb922e591cd7f967a94773b6d9ed66163989ca` |
| **Diff publicat** | 14 fitxers (només àmbit cartes; sense telescopi/TEL6) |
| **Proves permanents** | `docs/checks_bib_cartes_engine.cjs`, `docs/bib_restore_acceptance.py` |
| **Evidència HTTP local pre-push** | `C:\Users\Jose\El Nostre Univers - privat\bib-publish-01-qa-http-1024\results.json` |
| **Pages `index.html` SHA-256** | `50253a2ee1499146e46b03942f7a4733ec30fadef8a050ab12b88304c0f5dbba` (coincideix amb candidat) |
| **Hub Pages (3 jocs + COMENÇAR)** | 3 targetes; flux mínim ENTREM / QCF manca / ODLL fins escena de joc (Playwright, 8/12/2026 ~17:00 Europe/Madrid) |
| **LA CARTA MISTERIOSA** | No al hub; `action('qcf-letter')` → `letterView`; `localStorage` clau `nostre-fase1-records`; `secret-door` actiu |

**Següent pas:** validació visual/tàctil en tablet horitzontal de Jose; opcional snapshot supervisió post-publicació. TEL6 (`privat\tel6-candidat-2026-12-08-1416`) no integrat.
