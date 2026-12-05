# Guía ChatGPT — Ideas e implementación · El nostre univers

**Para:** ChatGPT (y Jose) cuando diseñe contenido, guiones, arte o propuestas técnicas.  
**No autoriza código** por sí sola: las decisiones que mandan están en REGISTRO (PC) y `FUENTES-PENDIENTES.md`.  
**Repo público:** `el-nostre-univers` · GitHub Pages · interfaz en **catalán**.  
**Actualizado:** 30 nov 2026 (Europe/Madrid).

---

## 1. Qué es el proyecto

| | |
|---|---|
| **Qué** | Web interactiva infantil (~5 años), universo de fantasía con la hija y el zorro como referencias visuales. |
| **Idioma UI** | Catalán; textos cortos, muchas instrucciones en **MAYÚSCULAS**. |
| **Dispositivo** | **Tablet en horizontal** (aviso «GIRA LA TAULETA EN HORITZONTAL»). Funciona en escritorio abriendo `index.html`. |
| **Publicación** | Estática en **GitHub Pages** (sin backend). Raíz: `index.html`, `css/`, `js/`, `imagenes/`, `data/`. |
| **Fases** | Fases 1–3 **entregadas** en código; **Fase 4** (pulido tablet, regresiones, ortografía) pendiente (`docs/HOJA-DE-RUTA.md`). |
| **Contenido editorial** | Los **7 contes** (56 dobles páginas) los prepara Jose en PC; el agente en nube suele tocar **juegos y lógica**, no reescribir libros sin encargo. |
| **Privacidad** | Sin cuentas ni servidor de juego; progreso y creaciones en el navegador del dispositivo. |

**Metáfora de navegación:** el **dibujo es el menú** — zonas táctiles sobre ilustraciones `.webp`, no menús genéricos debajo del escenario.

---

## 2. Capacidades técnicas (límites reales)

### Stack (obligatorio — `AGENTS.md`)

- HTML, CSS, JavaScript **nativos**; sin frameworks, npm en producción ni BD.
- Rutas **relativas** (GitHub Pages).
- Sin enlaces externos dentro del juego; sin publicidad.
- Cambios **mínimos**; reutilizar `nav`, `go`, `f2Scene`, `hotspot`, `activitats.js`.

### Carga en `index.html` (orden relevante)

```
js/app.js → activitats.js → progres.js → missions.js → granaventura.js
→ fase2.js → fase3.js → contes.js → jocs.js → mm-llegir-magia-prod.js
→ monstre-menja.js → racopapa.js → estrella-margarida.js → granaventura-ui.js
```

CSS por módulo: `estilos.css`, `fase2.css`, `fase3.css`, `contes.css`, `jocs.css`, `monstre-llegir-magia.css`, `racopapa.css`, `estrella-margarida.css`, `granaventura.css`.

### Persistencia

| Clave / módulo | Uso | Almacén |
|----------------|-----|---------|
| `nostre-fase1-records` | Desbloqueos Fase 1 (`remember(id)`) | `localStorage` |
| `progres.js` (`PROGRES_LS_KEY`) | Progreso unificado, Gran Aventura, misiones | `localStorage` |
| `activitats.js` | Sesiones y registro de actividades | `localStorage` |
| Ombres / Cartes / Monstre | Progreso de sesión de juego | `sessionStorage` |
| `fase3.js` (`F3_KEY`) | Galería del Taller (dibujos/criaturas) | `localStorage` |
| Racó de PAPA / Estrella padrina | Opcional afecte (retrato local) | `localStorage` / `sessionStorage` |

**Implicación para ideas:** rankings globales, login multi-dispositivo o retos diarios «en la nube» **no encajan** sin decisión explícita de Jose (contradice arquitectura actual). Retos diarios **sí** son viables con `localStorage` + fecha local (**P-004**).

### Assets

- Escenarios: `imagenes/*.webp` (mapa, biblioteca, torre, taller, bosc, etc.).
- Juegos: `imagenes/jocs-ombres/`, `imagenes/jocs-diferencies/`, `imagenes/jocs-monstre/`, `imagenes/personatges/`.
- Hotspots: SVG sobre imagen, viewBox **1672×941** (`js/app.js`); puntos blancos «luciérnaga» en `FIREFLY`.

### `mockups/` (solo prototipo, no producción)

- `mockups/mm-ui-prototype/` — UI Monstre menjapàgines (layout, reacciones, assets SVG/WebP). Integración real: `js/monstre-menja.js`, `js/mm-llegir-magia-prod.js`, `data/monstre-menja*.json`.

### Comprobación Fase 4

- `node tests/fase4-regression.cjs` (Node en PC).
- `docs/FASE-4-CONTROL.md`, `docs/VERIFICACION.md`.

---

## 3. Mapa de navegación (mundo → salas → hotspots → juegos)

### Flujo general

```
welcome (benvinguda.webp)
  → map (mapa.webp)
    → library | tower | workshop
    → secret | bridge (escenas)
  → state.place = escenas SCENES[...] (historias, juegos, contes…)
```

Funciones clave: `nav(place)`, `go(id)`, `back()` — estado en `state.place` (`js/app.js`).

### MAPA (`imagenes/mapa.webp`) — `js/app.js`

| Hotspot ID | Destino |
|------------|---------|
| `library` | Sala LLEGIM |
| `tower` | Sala INVESTIGUEM |
| `workshop` | Sala INVENTEM |
| `secret` | Escena porta diminuta |
| `bridge` | Escena pont |

Footer mapa: botón **✨ LA GRAN AVENTURA** (`fase2.js` → `granaventura-ui.js`).

**Pintado sin hotspot (candidatos futuros):** castillo nubes, cascada, cartel Explora, niña/zorro decorativos.

### LLEGIM (`imagenes/biblioteca.webp`)

| ID | Fase | Destino |
|----|------|---------|
| `book` | 1 | `book` — libro mágico |
| `contes` | contes | `contes` — prestatgeria 7 contes (`js/contes.js`) |
| `chest` | 1 | Cofre / llave |
| `window` | 1 | Vista bosc → mapa |
| `cards` | 1 | Carta (puerta pequeña), **no** parejas |
| `owl` | 1 | Búho |
| `ladder` | 1 | `attic` — escala |
| `monster` | fase2+ | `monsterHub` → historia + **Monstre menjapàgines** |
| `rabbit` | fase2 | `rabbit` — conejito |

Hotspots extra en `js/contes.js` / `js/fase2.js` (push sobre `hotspots.library`).

### INVESTIGUEM (`imagenes/torre.webp`)

| ID | Destino |
|----|---------|
| `telescope` | Castillo nubes (vista, sin sala propia) |
| `orb` | Bola mágica |
| `owl` | **Escola de la llum** → `school`, hechizos, nido… |
| `pairs` | **Cartes de l'univers** (memoria, `fase2.js` + `jocs.js`) |
| `words` | **Paraules secretes** (ahorcado catalán, `data/paraules.json`) |
| `lupa` | Menú **LA LUPA MÀGICA** → Ombres o Diferències (`js/jocs.js`) |
| `nest` | Historia niu del bosc |
| `map`, `chest`, `stairs`, `small-door` | Escenas / enlaces Fase 1 |

### INVENTEM (`imagenes/taller.webp`)

| ID | Destino |
|----|---------|
| `creature` | Taller criatures (`fase3.js`) |
| `colors` | Quadern dibujo / lápiz |
| `stars` | Objectes màgics (inventor) |
| `chest` | Àlbum creaciones (`f3gallery`) |
| `search` | **Capsa de jocs** (`go('jocs')`) o **Bosc amagat** (`search` fase2) |

**Capsa de jocs** (`jocsMenuScene`): Poció, Bosc amagat (enlace), Comptem, Puzzle portada.

### Entrada juegos registrados (`data/activitats.json`)

| Actividad | Entrada UI | `state.place` / escena |
|-----------|------------|------------------------|
| Cartes | Torre · `pairs` | `pairs` |
| Ombres | Torre · `lupa` → Ombres | `jocsOmbres` |
| Diferències | Torre · `lupa` → Diferències | `jocsDiferencies` |
| Monstre menjapàgines | Biblioteca · `monster` | `monsterHub` → `jocsMonstreMenja` |

### Otros módulos

| Módulo | Acceso típico | Archivos |
|--------|---------------|----------|
| Contes | Biblioteca · estantería | `js/contes.js`, `biblioteca-contes-vius-para-cursor/.../contenido/contes.json` |
| Gran Aventura | Mapa footer | `js/granaventura.js`, `granaventura-ui.js`, `data/gran-aventura-*.json` |
| Racó de PAPA | Secreto mapa (adulto) | `js/racopapa.js`, `css/racopapa.css` |
| Estrella padrina | Mapa (inyección UI) | `js/estrella-margarida.js` |

**Documento detallado hotspots:** user store `MAPA-HOTSPOTS-Y-ESPACIOS-LIBRES.md` y `PLAN-UBICACION-ACTIVIDADES-LEGIBLE.md`.

---

## 4. Inventario: implementado · prototipo · pendiente

### Implementado en `main` (repo)

| Área | Qué | Notas |
|------|-----|--------|
| Exploración F1 | Mapa, 3 salas, cofre, llave, puerta, libro | `js/app.js` |
| Fase 2 | Escuela, monstruo historia, conejo, nido, búsqueda 5 cosas, parejas, palabras, capsa jocs | `js/fase2.js`, `js/jocs.js` |
| Fase 3 | Taller criaturas, colores, inventor, galería | `js/fase3.js` |
| Contes | Lector 7 libros (texto + maquetas; ilustraciones interiores según estado) | `js/contes.js` |
| Cartes | Memoria con personajes, niveles, sesión GA | `data/personatges.json`, `jocs.js` |
| Ombres trapelles | 4 niveles, luz, siluetas | `data/ombres-trapelles.json` |
| Diferències | Escenas capas, 7 diferencias, precarga | `data/diferencies.json` |
| Monstre menjapàgines | Hub + juego lectura/magia | `monstre-menja.js`, `mm-llegir-magia-prod.js`, `data/monstre-menja*.json` |
| Gran Aventura | Días, misiones, estrellas, UI mapa | `progres.js`, `missions.js`, `granaventura*.js` |
| Registro actividades | JSON central + runtime | `data/activitats.json`, `js/activitats.js` |

### En prototipo / pulido (código existe, trabajo abierto)

| ID | Estado | Resumen |
|----|--------|---------|
| **P-OMBRES-NIVELLS** | en curs | Invitación dificultad, estrellas, copy final torre (`PENDIENTES.md`) |
| **P-DIF-PULIT** | en curs | Marcos entrada/salida ronda Diferències |
| **P-DIF-CARREGA** | hecho | Precarga + COMENÇAR |
| **P-003** | en curs | Diferències en prueba tablet |
| **P-029 / P-029b** | idea/en curs | Modo misiones Ombres, pulido post-v1 |
| **mm-ui-prototype** | mockup | UI marcos Monstre — ver `mockups/mm-ui-prototype/` |
| **Fase 4** | pendiente | QA tablet, alineación firefly, ortografía |

### Ideas P-xxx en backlog (`/cursor/stores/user/PENDIENTES.md`)

| ID | Tema (resumen) |
|----|----------------|
| **X-001** | Reutilizar arte contes en minijuegos |
| **P-001** | Cuento con la hija protagonista |
| **P-002** | Zona puzles (muchas variantes) |
| **P-004** | Retos diarios + puntuación local |
| **P-005** | Huesos/músculos (etiquetar cuerpo) |
| **P-006–P-028** | Laberintos, inglés, piano, mayúsculas, vestir, caligrafía, cartes contes, puntos color, reloj, mates, emociones, orientación… |
| **P-GRAN-INVENTEM** | Cofre amigos → piezas permanentes INVENTEM |
| **P-MESSATGES-PAPI** | Mensajes secretos afecto |
| **GA-V1** | Checklist publicación Gran Aventura (`PENDIENTES-GRAN-AVENTURA-v1.md`) |

### Pulido web (no es P-xxx; manda REGISTRO)

Espejo en user store **`REGISTRO-WEB-PULIDO.md`**: firefly/puentes, **bola del mundo**, buscar en imagen, bucle música mapa, defectos aceptados Troc/Bosc.

### Inspирación sin prioridad

`CATALOGO-INSPIRACION-EL-NOSTRE-UNIVERS.md` + `CATALOGO-INDICE.md` (user store). Clasificación por mundos: Context `CATALEG-DISTRIBUCIO-PER-MONS.md`, `ORGANITZACIO-MONS-MAPa-2026-11-30.md` (**EN PROVA**).

---

## 5. Dónde implementar cada tipo de cambio

| Quieres… | Archivos / carpetas típicos |
|----------|----------------------------|
| Nueva zona táctil en mapa/sala | `js/app.js` (`hotspots`, `FIREFLY`); si es extensión torre/biblio: `fase2.js` o `contes.js` push |
| Nueva escena narrativa corta | `js/app.js` o `js/fase2.js` → `SCENES`, `sceneFrame` / `f2Scene` |
| Nuevo minijuego en torre | `js/jocs.js` + `css/jocs.css` + `data/*.json` + `imagenes/jocs-*/` |
| Entrada desde hotspot existente | `hotspot` encadenado en `fase2.js` / `jocs.js` / `monstre-menja.js` |
| Registrar actividad / GA | `data/activitats.json`, `data/gran-aventura-missions-v1.json`, `js/activitats.js`, `missions.js` |
| Contenido cuento nuevo | `biblioteca-contes-vius-.../contenido/contes.json` + portadas en repo; lector `js/contes.js` |
| Personajes cartes/ombres | `data/personatges.json`, `data/ombres-trapelles.json`, `imagenes/personatges/` |
| Diferencias nueva escena | `data/diferencies.json`, assets `imagenes/jocs-diferencies/` |
| Monstre: demandas / layout | `data/monstre-menja.json`, `demandes-llegir-magia-v1.json`, `monstre-menja-layout.json` |
| Taller / persistir dibujo | `js/fase3.js`, `css/fase3.css`, clave `F3_KEY` |
| Progreso global | `js/progres.js` (cuidado migraciones y backup keys) |
| Estilos globales / tablet | `css/estilos.css`, `css/fase2.css` |
| Prueba regresión | `tests/fase4-regression.cjs`, `docs/checks_*.cjs` |
| Solo diseño UI Monstre | `mockups/mm-ui-prototype/` antes de tocar prod |

**Cuatro formas de ubicar juegos** (sin código): ver `PLAN-UBICACION-ACTIVIDADES-LEGIBLE.md` — (1) mejorar hotspot existente, (2) menú hub, (3) nuevo hotspot en mismo dibujo, (4) habitación nueva.

---

## 6. Índice de documentos para profundizar

### Repo GitHub (`/agent/repos/el-nostre-univers/`)

| Ruta | Contenido |
|------|-----------|
| `AGENTS.md` | Reglas agente Cursor (stack, catalán, mínimo cambio) |
| `LEEME.md` | Cómo probar, publicar, Fase 4, privacidad |
| `docs/HOJA-DE-RUTA.md` | Fases 1–4 y criterios aceptación |
| `docs/FASE-2-ENTREGA.md`, `FASE-3-ENTREGA.md` | Entregas fases |
| `docs/FASE-4-CONTROL.md`, `VERIFICACION.md` | Control y pruebas |
| `docs/ACTIVITATS-JOSE.md`, `CATALEG-JOSE.md` | Actividades y catálogo (Jose) |
| `docs/CARTES-*.md` | UX cartes tablet |
| `data/*.json` | Datos juegos y GA (ver §2) |
| `biblioteca-contes-vius-para-cursor/.../INSTRUCCIONES-PARA-CURSOR.md` | Contrato contes |

### User store (`/cursor/stores/user/`)

| Ruta | Contenido |
|------|-----------|
| `FUENTES-PENDIENTES.md` | **Jerarquía** qué documento manda |
| `PENDIENTES.md` | Ideas P-xxx y estado |
| `REGISTRO-WEB-PULIDO.md` | Espejo pulido web (PC: `REGISTRO.md`) |
| `MAPA-HOTSPOTS-Y-ESPACIOS-LIBRES.md` | Hotspots técnicos + huecos |
| `PLAN-UBICACION-ACTIVIDADES-LEGIBLE.md` | Ubicación juegos (humano) |
| `PLAN-UBICACION-ACTIVIDADES.md` | Misma planificación, más técnica |
| `INFORME-PARA-CHATGPT-EL-NOSTRE-UNIVERS.md` | Informe largo copy-paste |
| `WORKFLOW-CHATGPT-CURSOR.md`, `CHATGPT-TRASPAS-CURSOR.md` | Flujo entre chats |
| `CATALOGO-INDICE.md`, `CATALOGO-INSPIRACION-...` | Inspiración |
| `HOJA-RUTA-GRAN-AVENTURA.md`, `PENDIENTES-GRAN-AVENTURA-v1.md` | GA |
| `OMBRES-CHATGPT-PACK.md`, `DIFERENCIES-*.md` | Briefs arte/juego |
| `BIBLIA-ARTISTICA.md`, `FLUX-CHATGPT-IMATGES.md` | Arte e imágenes |

### Project store / Context (`/cursor/stores/self/docs/`)

| Ruta | Contenido |
|------|-----------|
| `INVENTARI-FUENTES-CHATGPT.md` | Catálogo ampliado rutas y vigencia |
| `00_INICIO_NUEVO_CHAT_CHATGPT.md` | Arranque chat ChatGPT |
| `PROTOCOL-CONTINUIDAD-CHATGPT.md` | Continuidad entre sesiones |
| `CATALEG-DISTRIBUCIO-PER-MONS.md` | Ideas por mundo (no autoriza código) |
| `ORGANITZACIO-MONS-MAPa-2026-11-30.md` | Mapa y mons EN PROVA |
| `ombres-trapeles-proposta-revisio.md` | Contrato revisión Ombres |

**PC-only (ChatGPT no ve sin que Jose adjunte):** `Info para Nuevo Chat/REGISTRO.md`, memoria revisada.

---

## 7. Convenciones para propuestas ChatGPT

1. **UI siempre en catalán**; evitar castellanismos en botones visibles al niño.
2. **No proponer React, Vue, backend, npm en producción** salvo autorización expresa de Jose.
3. **No duplicar** juegos en dos hotspots sin plan de mover (tabla «ya ocupado» en mapa hotspots).
4. **Separar contenido y código:** guiones/JSON de aventuras vs lógica JS; los contes viven en JSON, no hardcodeados en JS.
5. **Tablet primero:** botones grandes, poco texto, sin párrafos obligatorios; instrucciones cortas.
6. **Ilustración:** inspiración propia (Harry Potter / escuelas monstruo como referencia, **sin copiar** IP).
7. **Ideas ≠ implementación:** catálogo e `PENDIENTES.md` son backlog; REGISTRO y acuerdos de chat mandan sobre `HOJA-DE-RUTA.md` en conflictos de pulido.
8. **Trabajo dividido (acordado):** PC Jose = libros/arte pesado; nube Cursor = juegos y integración (`DIVISION-TRABAJO-CHATS-2026.md`).
9. Al entregar propuestas técnicas a Cursor: indicar **hotspot ID**, `state.place`, archivos JSON afectados y si hace falta arte nuevo en `imagenes/`.

---

### Checklist rápido antes de proponer un juego nuevo

- [ ] ¿Encaja en mapa/sala según `PLAN-UBICACION-ACTIVIDADES-LEGIBLE.md`?
- [ ] ¿Hay hueco libre o hay que usar menú hub (capsa/lupa)?
- [ ] ¿Datos en `data/*.json` + pantalla en `jocs.js` o `fase2.js`?
- [ ] ¿Progreso: `remember`, `activitats.js`, o `progres.js`?
- [ ] ¿Textos y niveles adecuados prelector ~5 años?
- [ ] ¿Jose ha autorizado en REGISTRO o mensaje explícito?

---

*Documento de research (sin cambios en repo). Para sincronizar con código reciente, contrastar commit `main` en GitHub.*