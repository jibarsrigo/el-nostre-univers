# EL NOSTRE UNIVERS — Instrucciones para Cursor

## Proyecto
Web interactiva infantil en catalán, publicada mediante GitHub Pages.

## Tecnología
- HTML, CSS y JavaScript nativos.
- Sin frameworks, servidores ni bases de datos.
- Sin dependencias externas salvo autorización expresa.
- Utilizar rutas relativas compatibles con GitHub Pages.
- Diseño adaptable, priorizando tablets en horizontal.

## Arquitectura
- Antes de una actividad nueva (sobre todo INVESTIGUEM/torre): leer y reutilizar `docs/MOTORS-RECURSOS-REUTILITZABLES.md`; actualizarlo en el mismo lote si formalizas un patrón nuevo.
- Mantener una estructura de archivos sencilla.
- Separar HTML, CSS, JavaScript y recursos gráficos.
- Reutilizar componentes y funciones existentes.
- Separar el contenido de las aventuras de la lógica de programación.
- Evitar duplicar código.

## Interfaz
- Idioma de interfaz: catalán.
- Botones grandes, legibles y fáciles de tocar.
- Navegación coherente entre pantallas.
- Mantener el mismo aspecto para controles que realizan la misma acción.
- Evitar animaciones innecesarias.
- Sin publicidad ni enlaces externos dentro del juego.

## Forma de trabajar
- Implementar únicamente lo solicitado.
- No añadir funcionalidades por iniciativa propia.
- No modificar decisiones arquitectónicas sin autorización.
- No reescribir archivos completos cuando basten cambios localizados.
- Consultar únicamente los archivos necesarios para cada tarea.
- No realizar refactorizaciones no solicitadas.
- No instalar paquetes sin autorización.
- No generar documentación adicional salvo petición expresa.
- No ejecutar pruebas extensas si no son necesarias para el cambio.
- Mantener las respuestas breves.

## Al finalizar cada tarea
Indicar únicamente:
1. Archivos modificados.
2. Qué se ha implementado.
3. Errores o problemas detectados, si los hay.

## Prioridad
Código sencillo, funcional, mantenible y reutilizable.
Minimizar el consumo de tokens sin comprometer el funcionamiento.

---

## ELS LLIBRES QUE XIUXIUEGEN — patró motor (reutilitzable)

Guia breu per tocar `js/llibres-xiuxiuegen.js` + `css/llibres-xiuxiuegen.css` sense trencar el dit petit.

**a) Hotspots** — Coords en viewBox de la imatge (`LX_*` + `lxHitRect`); rects amplis (varis punts al smoke); `play: true` només a la cartela d’instrucció; validar clics amb `docs/lx_six_adventures_smoke.py` (viewBox → pantalla), no només DOM. Per FX o punts visuals (fum, naixements), les coordenades de prova han de venir del **dibuix** (art / xemeneia), no només dels cantons del rect del hotspot — provar només punts derivats del hotspot no demostra l’alineació visual.

*Exemple ampli:* `LX_PEDRETA_HIT = [1598, 923, 1804, 1031]` + `lx_rect_vb_points(LX_PEDRETA_HIT, 30)` al smoke; fum drac: `LX_SHELF_SMOKE_BIRTH_VB = [1760, 520]`.

**b) Cartelas** — Avanç manual amb toc (cartela `›` via `lxCanAdvanceDialogue()`); **mai** escenes `silent` amb auto-avanç per timer; instruccions clares abans de l’objecte; textos d’una línia — fases consecutives si cal (`drac-despres`: «HA, HA, HA!» → «HE TORRAT EL PA AMB EL NAS!»); fletxa `›` només si `lxCanAdvanceDialogue()`; **mai** cartela buida (`if (!t) return ''`). Respectar sempre mecàniques i textos acordats.

*Exemple fases:* `'drac-abans': { phases: [{ line: '…' }, { line: "ACOSTA'M EL PA!", play: true }] }`. *Descoberta farina:* `'drac-farina-descoberta': { line: 'ERA DARRERE MEU!' }` → toc → `drac-farina-sorpresa`.

**c) Imatges intermèdies** — Objecte = un salt d’escena (`lxTransitionTo`); després, cartela llegible i toc per continuar (sense timers narratius que saltin cartelas tocables).

**d) Final** — Botons inferiors petits, estil topbar (`lx-btn` + vora daurada); «UN ALTRE COP?» + «← TORNA ALS LLIBRES»; `f2-actions:empty` ocult.

*Smoke sense auto-cartela:* a `verd-fulla`, el text no canvia als 15s (`fulla_hold_15s`).

---

## Resum per a Jose (06/12/2026 — llibres31, poliment LX)

**Fitxers:** `js/llibres-xiuxiuegen.js`, `css/llibres-xiuxiuegen.css`, `index.html` (`llibres31`), `docs/lx_six_adventures_smoke.py`, `docs/lx_eric_dual_smoke.py`, `AGENTS.md`.

**Implementat:** final drac torrada en dues cartelas; farina descoberta «ERA DARRERE MEU!» (toc manual); fum drac des de xemeneia `[1760, 520]`; botons finals tipus pill; guia motor a AGENTS.md.

**Proves:** `node --check js/llibres-xiuxiuegen.js`, `python3 docs/lx_six_adventures_smoke.py`, `python3 docs/lx_eric_dual_smoke.py`.

**Problemes:** cap bloquejant conegut.

---

## Resum per a Jose (06/12/2026 — llibres30, 6 aventures LX)

**Fitxers:** `js/llibres-xiuxiuegen.js`, `index.html` (cache `llibres30`), `docs/lx_six_adventures_smoke.py`, `docs/lx_eric_dual_smoke.py`.

**Implementat:** coords bombolla/pa/lombreras; motor únic per fases (cartela → objecte → cartelas); sense autos ni hints; 6 fluxos amb textos acordats; objecte només un salt d’escena.

**Proves:** `node --check js/llibres-xiuxiuegen.js`, `python3 docs/lx_six_adventures_smoke.py`, `python3 docs/lx_eric_dual_smoke.py` → OK.

**Problemes:** cap bloquejant; art esternut = fitxer `drac-esternut.webp` (vista `drac-estornut`).

---

## Resum per a Jose (03/12/2026 — 24 misteris Petit Detectiu)

**Fitxers:** `data/petit-detectiu-casos.json`, `js/petit-detectiu.js`, `js/jocs.js`, `css/petit-detectiu.css`, `docs/checks_petit_detectiu.cjs`, `docs/pd_all_cases_capture.py`, `docs/pd_capture_aventura2.py`, `docs/pd_flow_aventures_test.py`, `docs/colaboracio/ENTREGA-ACTUAL.md`, `docs/colaboracio/CONTINUITAT-PETIT-DETECTIU.md`, captures D16–D24 i prep aventures.

**Implementat:** D16–D24 (`aventura: "2"`); selector prep **PRIMERS MISTERIS** / **NOUS MISTERIS**; filtre motor i finals per aventura; D01–D15 sense edició de contingut; decor `porta-tancada` (D22); D24 plaques Bruna/Boira/Troc + regla `exclou ales`.

**Proves:** `node docs/checks_petit_detectiu.cjs`, `node docs/checks_jocs.cjs`, `python3 docs/pd_flow_aventures_test.py` → OK; captures D16–D24 dual viewport.

**Problemes:** cap bloquejant; 404 ruta lupa CSS (conegut).

---

## Resum per a Jose (02/12/2026 — poliment Petit Detectiu, ChatGPT)

**Fitxers:** `css/petit-detectiu.css`, `js/petit-detectiu.js`, `data/petit-detectiu-casos.json`, `data/petit-detectiu-assets.json`, `docs/colaboracio/*` (INSTRUCCIONS, ENTREGA, captures D10), `docs/pd_d10_capture.py` (eina puntual).

**Implementat:** targetes més amples amb noms de dues línies; crops coherents D01–D05; D11 llista més gran i pistes «EL MAPA»/«LA PLOMA»; pictogrames i petjades més llegibles D06–D09; intro amb Rosset petit; menys marc porpra al joc; botó tornar estil Ombres; captures D10 generades.

**Proves:** `node docs/checks_petit_detectiu.cjs` i `node docs/checks_jocs.cjs` → exit 0.

**Problemes:** cap bloquejant; la ruta CSS de la lupa segueix sent relativa (404 en servidor pla, ja conegut).