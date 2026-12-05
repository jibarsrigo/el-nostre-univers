# Pendientes — El nostre univers (y ideas del proyecto)

**Uso:** lista viva de ideas y tareas que Jose anota en chats (navegador o PC).

**Para el agente:** si Jose pide *revisión de pendientes*, *qué hay pendiente*, *mis pendientes* o similar:

1. Lee **`FUENTES-PENDIENTES.md`** (qué documento manda).
2. **Pulido web / registro PC** → `REGISTRO-WEB-PULIDO.md` (espejo; en PC manda `Info para Nuevo Chat/REGISTRO.md`).
3. **Dónde colocar juegos** → `PLAN-UBICACION-ACTIVIDADES.md` (grupos y decisión) + `MAPA-HOTSPOTS-Y-ESPACIOS-LIBRES.md` (listado técnico).
4. **Ideas de juegos** → este archivo (`PENDIENTES.md`).

No hace falta tocar el repo salvo que pida implementar algo.

**Convención:** cada entrada tiene fecha, origen opcional (`navegador` | `pc`), estado (`idea` | `en curso` | `hecho` | `cancelado`).

---

## Pendientes activos

### P-OMBRES-NIVELLS — Revisió Ombres (contracte 28/11, **prioritari**)

| Camp | Valor |
| --- | --- |
| **Data** | 2026-11-28 |
| **Origen** | Jose (tablet + ChatGPT + Cursor) |
| **Estat** | en curs (anàlisi feta; **implementació pendent**) |
| **Resum** | Invitació «UN POC MÉS DIFÍCIL?» · nivells vs estrelles (mockups) · duplicats siluetes · progressió 4–12 distractors · principi transversal nivells · pantalla final tots els nivells (copy/agratiment sobre la torre). |
| **Contracte** | `docs/ombres-trapeles-proposta-revisio.md` (Context Projecte / user store enllaços segons on estigui publicat) |
| **Següent pas** | Jose autoritza fases; després de proves tablet. |

### P-DIF-PULIT — Diferències: pulir entrada i fi de ronda

| Camp | Valor |
| --- | --- |
| **Data** | 2026-11-28 |
| **Origen** | Jose (tablet) |
| **Estat** | en curs (PR #101–104 a main; **revisió visual pendent**) |
| **Resum** | Marc compacte, foto escena, fi de ronda SET DIFERÈNCIES + miniatures. Jose vol acabar de polir després de Cartes. |
| **Següent pas** | Provar tablet i ajustos finos (mides miniatures, marcs). |

### P-DIF-CARREGA — Diferències: precàrrega i entrada

| Camp | Valor |
| --- | --- |
| **Data** | 2026-11-28 |
| **Origen** | Jose (tablet) |
| **Estat** | hecho (PR #95 fusionat 28/11/2026) |
| **Resum** | De vegades es veien les capes abans del fons. Ara: precàrrega + pantalla COMENÇAR (primera entrada) + càrrega automàtica entre rondes. |
| **Següent pas** | Prova tablet Jose; text `startTitle`/`startHint` al JSON si cal ajust. |

### GA-V1 — Checklist etapa 5b → publicació

Detall operatiu: **`PENDIENTES-GRAN-AVENTURA-v1.md`** (recap 27/11 vespre).

### P-GRAN-INVENTEM — Recompenses creatives permanents (LA GRAN AVENTURA)

| Camp | Valor |
| --- | --- |
| **Data** | 2026-11-27 |
| **Origen** | Jose (etapa 3) |
| **Estat** | idea (només backlog) |
| **Resum** | Completar LA GRAN AVENTURA: **cofre d’amics** (regal creatiu) amb peces permanents a INVENTEM! (ales, cues, barrets…). Festa final pensada per al missatge «has ajudat els amics»; cofre **futur** a la mateixa pantalla. Sense penalitzacions. |
| **Vincle** | Etapa 5b festa + `RECAP-BALANCE-2026-11-27.md` §11 + INVENTEM! (revisió disseny Jose) |
| **Següent pas** | Després de tancar GA v1; **no codi** fins disseny Jose+ChatGPT. |

### X-001 — Transversal: art dels contes i personatges a les activitats

| Campo | Valor |
| --- | --- |
| **Fecha** | 2026-11-24 |
| **Origen** | navegador (agente en la nube) |
| **Estado** | idea |
| **Resumen** | Aprofitar **imatges dels contes** (surt **portades**, pàgines aprovades, personatges) per **puzles, parells, memòria, laberints**, etc., i **vincular personatges del web** en la majoria d’activitats (no només la biblioteca). |
| **Aplica a** | P-002, P-003, P-014, P-017, P-025, P-010 (imatge que comença per la lletra), endevinances, emocions, etc. |
| **Siguiente paso** | Inventari d’assets usables (sense errors coneguts, p. ex. gos de Pipa) i regla: cada minijoc nou prioritza personatge del univers si encaixa. |

### P-001 — Cuento con la hija como heroína

| Campo | Valor |
| --- | --- |
| **Fecha** | 2026-11-24 |
| **Origen** | navegador (agente en la nube) |
| **Estado** | idea |
| **Resumen** | Crear un cuento donde la hija sea la protagonista / heroína del relato. |
| **Encaje técnico** | Nuevo libro en la Biblioteca de Contes Vius: entrada en `contenido/contes.json`, portada al estilo de la colección, 8 dobles páginas; lector en `js/contes.js`. |
| **Falta decidir** | Nombre en el cuento, tema/tono, si cruza con personajes existentes (Pipa, Bruna…), solo texto+maqueta o también ilustraciones. |
| **Siguiente paso** | Pasar nombre + tema + esbozo de 8 escenas; el agente puede redactar el JSON sin publicar. |

### P-002 — Zona de puzles (rompecabezas)

| Campo | Valor |
| --- | --- |
| **Fecha** | 2026-11-24 |
| **Origen** | navegador (agente en la nube) |
| **Estado** | idea |
| **Resumen** | Añadir un **lugar del mundo** donde jugar a puzles; de partida se imagina el puzle clásico (piezas que encajan para formar una imagen), pero hay **muchas variantes** posibles. |
| **Art dels contes** (ampliació 2026-11-24) | **Portades** i il·lustracions aprovades com a font de puzles i altres activitats (**X-001**). |
| **Variantes a valorar** (sin elegir aún) | Puzle de imagen (piezas irregulares o cuadrículas) con **arrastrar y soltar** (**P-011**); deslizante (15), por parejas de escenas, por orden de páginas de un cuento, por piezas de un dibujo guardado en el Taller, dificultad por número de piezas, etc. |
| **Encaje técnico** (orientativo) | Web estática HTML/CSS/JS; **drag-and-drop** táctil como interacción principal del puzle clásico; encajar en un entorno del mapa (biblioteca, torre, taller…) como los juegos de Fase 2 (parejas, etc.); reutilizar ilustraciones aprobadas (portadas, páginas de cuento) como fuente del puzle; táctil en tablet. |
| **Relación** | El «juego de arrastrar y soltar» puede **vivir dentro de P-002** (piezas del rompecabezas) en lugar de ser un apartado suelto; motor común **P-011**. |
| **Falta decidir** | Dónde del mapa, qué tipo(s) de puzle en la v1, si hay un solo juego o menú de tipos, imágenes concretas y si guarda progreso. |
| **Siguiente paso** | Elegir **un** tipo de puzle y **un** lugar del mundo; definir piezas/dificultad para niña de ~5 años. |

### P-003 — Juegos de «troba les diferències»

| Campo | Valor |
| --- | --- |
| **Fecha** | 2026-11-24 |
| **Origen** | navegador (agente en la nube) |
| **Estado** | en curso (prova tablet) |
| **Resumen** | Variant A aprovada: base + 5 capes, menú lupa, escena **biblioteca enquadrada** nova (no modificar `biblioteca.webp`). |
| **Encaje técnico** | `data/diferencies.json`, `imagenes/jocs-diferencies/`, estrelles com Ombres (codi després d’art). |
| **Siguiente paso** | Provar a tablet; ajustar `x`/`y`/`w` a `data/diferencies.json` si cal. |

### P-004 — Usuario (o similar) + retos diarios y puntuación

| Campo | Valor |
| --- | --- |
| **Fecha** | 2026-11-24 |
| **Origen** | navegador (agente en la nube) |
| **Estado** | idea |
| **Resumen** | **Buscar opciones** para identificar al jugador (usuario, apodo, perfil local, etc.) y montar **retos diarios** con **puntuación** que incentive volver: al día siguiente poder **superar la marca anterior**. Objetivo: dar **motivo para regresar** aunque ya se haya visto el mundo. Idea amplia; puede combinar muchas piezas. |
| **Variantes a valorar** (sin elegir aún) | Reto del día fijo por fecha; minireto aleatorio dentro de un catálogo; tabla «rècord d’ahir» vs «avui»; racha de días; medalla solo en ese dispositivo; varios niños con perfiles en la misma tablet (local); login clásico (solo si hay backend o servicio externo autorizado). |
| **Actividades reutilizables** | Sacar retos de apartados existentes o pendientes: parejas, ahorcado, búsqueda en mapa, juegos de la gran aventura, Taller (crear y nombrar), contes, y en el futuro **P-002** puzles y **P-003** diferencias — **randomizar** o rotar por calendario/pool JSON. |
| **Encaje técnico** (orientativo) | Hoy el proyecto es **GitHub Pages, sin servidor ni BD**. Opciones realistas sin cambiar arquitectura: `localStorage` / datos locales, apodo + avatar, fecha del reto, puntuación y «mejor de ayer» en el mismo navegador; reto diario **determinista** (semilla = fecha) para que todos vean el mismo reto ese día sin servidor. Login multi-dispositivo, rankings globales o cuentas reales implicarían **investigar alternativas** (auth externa, backend…) y requerirían **decisión explícita** por contradecir la regla actual de «sin servidores». |
| **Relación con otras ideas** | Encaja con P-002 y P-003 como posibles tipos de reto; puede ser el «contenedor» que unifica minijuegos. |
| **Recompenses virtuals** (ampliació 2026-11-24) | **Logros / enhorabuena** al completar (amb o sense puntuació); activitats **random** del pool o per separat; medalles, estrelles o missatge curt («molt bé!»); sense necessitat de moneda complexa en v1; opcional desar a `localStorage`. |
| **Falta decidir** | ¿Solo local en el dispositivo o cuenta entre dispositivos? ¿Un reto/día o varios? ¿Puntuación comparable entre juegos distintos? ¿Público solo familiar (sin ranking online) o leaderboard? Privacidad infantil (COPA/GDPR sensibles). |
| **Siguiente paso** | Hacer una **matriz de opciones** (local vs cuenta; 3 niveles de complejidad técnica) y elegir una **v0**: p. ej. apodo + un minijuego al día + «supera la puntuación de ayer» solo en `localStorage`. |

### P-005 — Apartado d’ossos i músculs (etiquetar el cos)

| Campo | Valor |
| --- | --- |
| **Fecha** | 2026-11-24 |
| **Origen** | navegador (agente en la nube) |
| **Estado** | idea |
| **Resumen** | Crear un **apartado** (lugar del mundo o pantalla de actividad) con un **cuerpo humano** visible y **palabras** que son **huesos o músculos**, que el niño ha de **colocar** en el sitio correcto (drag-and-drop o tocar zona + elegir etiqueta). |
| **Variantes a valorar** (sin elegir aún) | Solo esqueleto, solo músculos, o modos separados; vocabulario en **catalán** (fèmur, canell, bíceps…); número de piezas según edad (~5 años: pocos elementos grandes); pistas visuales; modo práctica libre vs reto con puntuación; ilustración infantil respetuosa (no médica cruda). |
| **Encaje técnico** (orientativo) | HTML/CSS/JS; cuerpo como ilustración o SVG con zonas de soltar; palabras como fiches táctiles; reutilizar patrón de juegos de Fase 2; podría alimentar el pool de retos diarios (**P-004**). Ubicación posible: torre / «investiguem» como aprendizaje del cuerpo. |
| **Falta decidir** | Dónde entra en el mapa, lista concreta de huesos/músculos (cuántos), arte (nuevo dibujo vs esquema simple), si hay versiones niño/niña del cuerpo, validación pedagógica de nombres. |
| **Siguiente paso** | Definir **5–8 piezas** para una v1 (nombres en catalán) y si el modo es **ossos**, **músculs** o ambos por separado; boceto de la ilustración del cuerpo. |

### P-006 — Unir punts amb números (fitxes)

| Campo | Valor |
| --- | --- |
| **Fecha** | 2026-11-24 |
| **Origen** | navegador (agente en la nube) |
| **Estado** | idea |
| **Resumen** | Actividad de **conectar puntos siguiendo números** (1, 2, 3…) hasta revelar un dibujo; típico para practicar orden numérico y motricidad en tablet. |
| **Variantes a valorar** (sin elegir aún) | Dibujo solo con números o también letras (silabes); pocos puntos para 4–5 años; varias figuras (personajes del univers, animales); trazo con dedo; ayuda que resalta el siguiente número; incluir en retos diarios (**P-004**). |
| **Encaje técnico** (orientativo) | Canvas o SVG: puntos con coordenadas + secuencia; detección de toque/trazo entre puntos consecutivos; un o varios niveles en JSON; sin dependencias externas; encajar en biblioteca, taller o minijuegos de la torre. |
| **Falta decidir** | Cuántos puntos máximo, qué imágenes (nuevas vs contour de arte existente), ubicación en el mundo, si hay sonido al completar. |
| **Siguiente paso** | Elegir **una** silueta sencilla (p. ej. 8–12 puntos) y dónde vive la actividad en el mapa. |

### P-007 — Juego de seqüències lògiques

| Campo | Valor |
| --- | --- |
| **Fecha** | 2026-11-24 |
| **Origen** | navegador (agente en la nube) |
| **Estado** | idea |
| **Resumen** | Minijuego de **secuencias lógicas**: mostrar una serie (patrón) y que el niño elija **qué viene después** o complete el hueco (forma, color, tamaño, personaje, número, historia en 3 viñetas, etc.). |
| **Variantes a valorar** (sin elegir aún) | ABAB, ABC, creciente/decreciente; solo iconos sin leer; 3–4 opciones grandes para tocar; niveles cortos; narrativa con escenas del univers; verbal en catalán («quin ve després?»); encadenar con **P-004** (reto del día). |
| **Encaje técnico** (orientativo) | Banco de secuencias en JSON (pasos + respuesta correcta + distractores); pantalla táctil reutilizando estilo de parejas/opciones de Fase 2; sin servidor; dificultad por edad (~5 años: patrones muy visibles). |
| **Falta decidir** | Tipo de patrón en la v1 (color/forma vs personajes), cuántas rondas, lugar en el mapa, si hay feedback animado mínimo. |
| **Siguiente paso** | Definir **3–5 secuencias** de ejemplo con dibujos o símbolos y elegir mecánica (elegir 1 de 4 vs arrastrar la pieza que falta). |

### P-008 — Vocabulari en anglès (imatge + tres paraules)

| Campo | Valor |
| --- | --- |
| **Fecha** | 2026-11-24 |
| **Origen** | navegador (agente en la nube) |
| **Estado** | idea |
| **Resumen** | Minijuego de **vocabulario en inglés**: se muestra **una imagen** y **tres palabras** posibles; el niño toca la palabra correcta (p. ej. foto de un gato → *cat* / *dog* / *fish*). |
| **Variantes a valorar** (sin elegir aún) | Instrucciones de interfaz en **catalán** («quin diu en anglès?») con palabras objetivo en inglés; niveles por temas (animals, colors, body…); audio de pronunciación más adelante (pospuesto como la narración); sin texto largo; imágenes del univers o set nuevo; rondas cortas; pool para retos diarios (**P-004**). |
| **Encaje técnico** (orientativo) | JSON con `imagen`, `correcta`, `opciones[]` (3); botones grandes táctiles; mismo patrón que preguntas de opción múltiple; GitHub Pages estático. |
| **Falta decidir** | ¿Inglés solo como actividad aparte o mezclar idiomas en más sitios? Temática inicial, fuente de imágenes, si las palabras van en minúsculas y con artículo (*a cat* vs *cat*). |
| **Siguiente paso** | Elegir **un tema** (p. ej. 8 animales) y redactar el primer lote en JSON; decidir ubicación en el mundo. |

### P-009 — Instruments musicals (piano, saxo, flauta…)

| Campo | Valor |
| --- | --- |
| **Fecha** | 2026-11-24 (ampliat el mateix dia) |
| **Origen** | navegador (agente en la nube) |
| **Estado** | idea |
| **Resumen** | Racó de **música senzilla**: començar amb un **piano** tàctil i ampliar amb **elecció d’instrument** (**piano**, **saxò**, **flauta travessera** i potser més). A la filla li agraden molt **saxo** i **flauta**. Es pot **mostrar el dibuix de l’instrument** mentre es toca; tant mode **llibre** com **melodia molt senzilla** guiada (o moltes variants: «repeteix», notes il·lumades, etc.). |
| **Instrumentos prioritarios** (família) | Piano (tecles), **saxò**, **flauta travessera**; ampliar més endavant (violí, ukulele, tambor…) si té sentit. |
| **Variantes a valorar** (sin elegir aún) | Selector d’instrument amb icona/il·lustració infantil; mateix «teclat» de notes però **timbre** diferent per instrument (sintetitzat o samples curts); una octava o menys; mode lliure vs 1–2 melodies de 4–8 notes («Ba Ba Black Sheep», fragment de «La màgia ens espera», escala ascendent); pistes visuals sense partitura; Web Audio API sense llibreries externes. |
| **Encaje técnico** (orientativo) | HTML/CSS/JS; `AudioContext` amb perfils de so per instrument o MP3 de notes quan Jose en doni; no competir en volum amb el botó de cançó del menú; taller / escola / racó nou del mapa; retos diaris (**P-004**) opcional («toca la melodia del dia»). |
| **Falta decidir** | v1 només piano o ja 3 instruments; si el saxo/flauta són il·lustracions fixes + teclat comú vs UI diferent per instrument; llista de melodies aprovades; accessibilitat i volum. |
| **Siguiente paso** | Triar **v0**: selector **piano | saxò | flauta**, 8 tecles, so diferent per instrument (sintesi simple) i una **melodia guiada** d’exemple de 5 notes. |

### P-010 — Majúscules i minúscules

| Campo | Valor |
| --- | --- |
| **Fecha** | 2026-11-24 |
| **Origen** | navegador (agente en la nube) |
| **Estado** | idea |
| **Resumen** | Juego para practicar **mayúsculas y minúsculas** (catalán): emparejar, ordenar o elegir la forma correcta de cada letra o palabra corta. |
| **Variantes a valorar** (sin elegir aún) | Parell **A** ↔ **a**; arrossegar lletra grossa a la minúscula que toca (**P-011**); tres opciones táctiles; palabras conocidas del univers; sin frases largas; refuerzo visual (color o tamaño). |
| **Amb imatges** (ampliació 2026-11-24) | Mostrar **imatge** (personatge/objecte del univers) que **comença per aquella lletra** en majúscula/minúscula i associar-la al parell de lletres (**X-001**). |
| **Encaje técnico** (orientativo) | JSON con pares o palabras; reutilizar estilo de botones grandes; biblioteca / escola; encaja con retos diarios (**P-004**). |
| **Falta decidir** | ¿Solo letras sueltas o también palabras? ¿Límite del abecedario (vocales primero)? Ubicación en el mapa. |
| **Siguiente paso** | Elegir mecánica v1: **5 letras** (A, E, I, O, U) emparejadas majúscula/minúscula. |

### P-011 — Arrastrar y soltar (mecánica / minijuegos)

| Campo | Valor |
| --- | --- |
| **Fecha** | 2026-11-24 |
| **Origen** | navegador (agente en la nube) |
| **Estado** | idea |
| **Resumen** | **Arrastrar y soltar** en tablet como interacción reutilizable: no tiene por qué ser un «apartado» aparte; encaja sobre todo con **puzles (P-002)** (colocar piezas), y también con **ossos/músculs (P-005)**, **majúscules (P-010)**, etc. |
| **Variantes a valorar** (sin elegir aún) | Piezas que encajan con imán/snap; zona que rechaza si no toca; feedback al encajar; mismo motor HTML5 drag o pointer events para todos los juegos que lo necesiten. |
| **Encaje técnico** (orientativo) | Un módulo JS compartido (zonas + fichas) en lugar de duplicar lógica por juego; prioridad táctil horitzontal. |
| **Falta decidir** | Si se implementa solo dentro de P-002 primero o ya como librería común; umbral de «snap» en dedos pequeños. |
| **Siguiente paso** | Decidir: **fusionar con v1 de P-002** (rompecabezas) como primer uso del motor drag-and-drop. |

### P-012 — Vestir una nena (posar roba)

| Campo | Valor |
| --- | --- |
| **Fecha** | 2026-11-24 |
| **Origen** | navegador (agente en la nube) |
| **Estado** | idea |
| **Resumen** | Minijuego para **vestir a una chica / nena**: silueta o personaje infantil y **prendas** (vestido, camiseta, pantalón, zapatos, accesorios…) que se **eligen o arrastran** hasta quedar vestida. |
| **Variantes a valorar** (sin elegir aún) | Tocar prenda en lista vs **arrastrar y soltar** (**P-011**); capas (cos/base); conjuntos temáticos (magia, mar, escola); guardar el «outfit» en el Taller o `localStorage`; personaje genérico o estilo coherente con la aventurera del mapa (sin sustituirla en la historia principal); posible enlace con cuento personal (**P-001**) si la protagonista es la hija. |
| **Encaje técnico** (orientativo) | Ilustración en capas (SVG o WebP superpuestos) o sprite por slot; HTML/CSS/JS; sin servidor; racó del **taller** o vestidor nuevo en el mapa; interfaz en catalán. |
| **Falta decidir** | ¿2D plano con slots fijos o piezas libres? Número de prendas en v1; si hay chico/chica o solo nena; arte nuevo vs reutilizar estilo del proyecto. |
| **Siguiente paso** | Definir **v0**: una nena, 5 prendas intercambiables (roba, calçat, accessori) amb botons grans o drag simple. |

### P-013 — Cal·ligrafia / escriure amb llapis (tablet)

| Campo | Valor |
| --- | --- |
| **Fecha** | 2026-11-24 |
| **Origen** | navegador (agente en la nube) |
| **Estado** | idea |
| **Resumen** | Activitat de **caligrafía / escribir a mano** con el **lápiz de la tablet** (o el dedo): p. ej. mostrar una **página de un cuento** (solo ilustración o huecos) y que escriban **el texto del cuento** encima o en líneas guía; u **otras ideas**: copiar palabras sueltas, vocales, su nombre, dictado visual muy corto. |
| **Variantes a valorar** (sin elegir aún) | Página del **Contes Vius** como plantilla con líneas fantasma; palabras del día (**P-004**); abecedario junto con **P-010**; «escribe como en el libro» letra grande; goma y desfer (como el **Quadern màgic** de Fase 3); guardar captura del intento; sin corrección automática estricta (infantil); modelo de letra catalana impresa / de palo si conviene. |
| **Encaje técnico** (orientativo) | Reutilizar patrón del canvas de **Fase 3** (`Inventem!`, llapis digital); capa de trazo sobre imagen de página; o pantalla solo con guías y palabra objetivo; estático en GitHub Pages; biblioteca o taller. |
| **Falta decidir** | ¿Extensión del Taller o apartado nuevo en la biblioteca? ¿Trazar sobre el texto impreso del cuento o solo en zonas en blanco? Longitud máxima; si hace falta arte de páginas con «huecos» preparados. |
| **Siguiente paso** | Elegir **v0**: una palabra o frase corta (3–5 paraules) amb guia visual + canvas amb goma/desfer, sense puntuació. |

### P-014 — Cartes de memòria amb cares dels contes

| Campo | Valor |
| --- | --- |
| **Fecha** | 2026-11-24 |
| **Origen** | navegador (agente en la nube) |
| **Estado** | idea |
| **Resumen** | En el **juego de tarjetas / parejas** (memoria), usar **caras (o retratos)** de los **personajes de los cuentos** de la web (portadas, escenas aprobadas: Bruna, Pipa, Nàcar, Ona, Boira, Troc, Nus, etc.) en lugar de (o además de) las cartas actuales. |
| **Variantes a valorar** (sin elegir aún) | Pareja = dos iguales o cara + nombre; 6–12 cartas según edad; reverso común infantil; solo personajes con arte aprobado; mezclar en **retos diarios** (**P-004**); ampliar cuando haya nuevo cuento (**P-001**). |
| **Encaje técnico** (orientativo) | Mejorar el juego de **parejas** existente (Fase 2): mazo en JSON con `id`, `imatge`, `nom` opcional; WebP recortados de caras o ilustraciones dedicadas (coherencia con identidad visual de CONTINUIDAD); mismo flujo voltear–emparejar–cerrar. |
| **Falta decidir** | Recortes de arte existente vs dibujos nuevos «cara en carta»; si la pareja es la misma cara duplicada o cara + objeto del personaje; qué personajes entran en la v1 (evitar el perro de Pipa no aprobado). |
| **Siguiente paso** | Listar **6 personajes** con imagen usable hoy y enlazar rutas; probar una partida de 6 parejas solo con esas caras. |

### P-015 — Unir punts del mateix color (sense creuar línies)

| Campo | Valor |
| --- | --- |
| **Fecha** | 2026-11-24 |
| **Origen** | navegador (agente en la nube) |
| **Estado** | idea |
| **Resumen** | Puzle tipo **flow**: en una cuadrícula hay **puntos o casillas de colores** en parejas; hay que **unir los dos del mismo color** con un camino, **sin cruzar** las líneas de otros colores (ni solapar caminos). |
| **Nota** | No confundir con **P-006** (unir punts amb **números** per dibuixar una figura). Aquí la regla es **color + no cruces**. |
| **Variantes a valorar** (sin elegir aún) | Cuadrícula pequeña (4×4, 5×5); 3–4 colores en v1; trazo con dedo; pista «deshacer»; niveles en JSON; dificultad infantil; temática mágica del univers; incluir en retos (**P-004**) o junto a **P-002**. |
| **Encaje técnico** (orientativo) | Grid HTML/canvas; detección de trazo celda a celda; validar que cada color conecta par a par, llena opcional o solo caminos simples; comprobar intersecciones entre colores; JS nativo. |
| **Falta decidir** | ¿Camino debe llenar todo el tablero o solo unir pares? Tamaño de celda en tablet; número de niveles iniciales; ubicación en el mapa. |
| **Siguiente paso** | Diseñar **un nivel** 5×5 con 4 colores en papel y pasarlo a JSON; prototipo solo táctil. |

### P-016 — Rellotge: aprendre les hores

| Campo | Valor |
| --- | --- |
| **Fecha** | 2026-11-24 |
| **Origen** | navegador (agente en la nube) |
| **Estado** | idea |
| **Resumen** | Actividad con un **reloj** para **aprender a leer las horas**: enseñar **en punto** y, más adelante, medias; ajustar manecillas o elegir la hora correcta. |
| **Variantes a valorar** (sin elegir aún) | Reloj analógico grande; arrastrar manecillas (**P-011**) o elegir entre 3 opciones («les tres»); solo horas enteras en v1; catalán («Quina hora és?», «Són les cinc»); reloj digital como refuerzo opcional; acierto con feedback suave; niveles cortos; retos diarios (**P-004**). |
| **Unitats de temps** (ampliació 2026-11-24) | Relacionar **hora / minut / dia** a nivell molt simple (60 min en 1 h, parts del dia: matí/tarda/nit); sense sobrecarregar la v0 del rellotge analògic. |
| **Encaje técnico** (orientativo) | SVG o canvas con ángulos de manecillas; validación por hora objetivo en JSON; torre / escola; sin servidor. |
| **Falta decidir** | ¿Manipular el reloj o solo contestar? ¿1–12 o también 24 h? Formato verbal («la una» vs «una en punto»). Ubicación en el mapa. |
| **Siguiente paso** | **v0**: enseñar **1–12 en punto**; modo «mueve la manilla curta/grande» hacia la hora que dice el narrador en catalán (texto corto). |

### P-017 — Laberints (pintar la línia fins a la sortida)

| Campo | Valor |
| --- | --- |
| **Fecha** | 2026-11-24 |
| **Origen** | navegador (agente en la nube) |
| **Estado** | idea |
| **Resumen** | **Laberinto**: trobar la **sortida** dibuixant/pintant una **línia** amb el dit (sense sortir-se dels passadissos). |
| **Variantes a valorar** (sin elegir aún) | Fons generat o laberint sobre il·lustració del univers (**X-001**); nivell en JSON; goma; un laberint curt per ronda; bosc / biblioteca com a tema. |
| **Siguiente paso** | Un laberint 8×8 en prova amb detecció «mur vs camí». |

### P-018 — Comptar i seqüències numèriques

| Campo | Valor |
| --- | --- |
| **Fecha** | 2026-11-24 |
| **Origen** | navegador (agente en la nube) |
| **Estado** | idea |
| **Resumen** | Bloc de jocs de **nombres**: comptar fins **20**; després **desenes fins a 100**; «quin número va **darrere** d’un altre»; **completar seqüències**; comptar **enrere**; comptar **de dos en dos**. |
| **Siguiente paso** | Triar **una** mecànica v1: comptar objectes (personatges **X-001**) fins 10 amb toc successiu. |

### P-019 — Sumes i restes molt senzilles

| Campo | Valor |
| --- | --- |
| **Fecha** | 2026-11-24 |
| **Origen** | navegador (agente en la nube) |
| **Estado** | idea |
| **Resumen** | **Sumes** i **restes** mínimes: completar una suma; aconseguir un número amb sumes; restes **molt** simples; aconseguir un número amb una resta (manipulatiu/visual, sense decimals). |
| **Siguiente paso** | v0: suma amb **xifres 1–5** i objectes dibuixats (2+3). |

### P-020 — Ordenar per color i forma

| Campo | Valor |
| --- | --- |
| **Fecha** | 2026-11-24 |
| **Origen** | navegador (agente en la nube) |
| **Estado** | idea |
| **Resumen** | **Ordenar / classificar** elements per **color** i/o **forma** (arrossegar a caixes o seqüència). |
| **Siguiente paso** | 6 peces, 2 colors, 2 formes; usar **P-011**. |

### P-021 — Mesurar amb regla

| Campo | Valor |
| --- | --- |
| **Fecha** | 2026-11-24 |
| **Origen** | navegador (agente en la nube) |
| **Estado** | idea |
| **Resumen** | Activitat de **mesurar** amb **regla** virtual (alinear, comparar quin objecte és més llarg, llegir unitats grans). |
| **Siguiente paso** | Comparar **més llarg / més curt** entre 2 objectes sense números encara. |

### P-022 — Figures planes (2D): nom i costats

| Campo | Valor |
| --- | --- |
| **Fecha** | 2026-11-24 |
| **Origen** | navegador (agente en la nube) |
| **Estado** | idea |
| **Resumen** | Identificar **figures bidimensionals** (cercle, triangle, quadrat…), **comptar costats**, associar nom en català. |
| **Siguiente paso** | 4 figures bàsiques; «quants costats té?» amb opció de 3 botons. |

### P-023 — Memòria de detalls (tria la imatge correcta)

| Campo | Valor |
| --- | --- |
| **Fecha** | 2026-11-24 |
| **Origen** | navegador (agente en la nube) |
| **Estado** | idea |
| **Resumen** | Mostrar **personatge o escena**; després **triar entre dues** imatges per veure si **recorda el detall** (la que es va veure). Relacionat amb memòria visual, no amb P-003 (diferències). |
| **Siguiente paso** | 1 personatge del conte, 2 opcions (una sense un accessori). |

### P-024 — El monstre menja lletres (menjapàgines)

| Campo | Valor |
| --- | --- |
| **Fecha** | 2026-11-24 |
| **Origen** | navegador (agente en la nube) |
| **Estado** | idea |
| **Resumen** | Variante del **monstre de la web** (menjallibres, «ñac ñac»): demana **«dóna’m una lletra»** i cal **marcar-la** entre altres; o **«dóna’m totes les Q»** (mateixa mecànica amb múltiples). |
| **Encaje** | Enllaç amb Fase 2 monstret menjapàgines i personatges **X-001**. |
| **Siguiente paso** | Pantalla amb 8 lletres barrejades; monstre demana una lletra concreta (vocal primer). |

### P-025 — Endevinances fàcils

| Campo | Valor |
| --- | --- |
| **Fecha** | 2026-11-24 |
| **Origen** | navegador (agente en la nube) |
| **Estado** | idea |
| **Resumen** | **Adivinanzas** curtes en català; resposta per imatge o 2–3 opcions; personatges del univers (**X-001**). |
| **Siguiente paso** | Redactar 5 endevinances amb resposta dibuixada. |

### P-026 — Comprensió lectora curta (frase → imatge)

| Campo | Valor |
| --- | --- |
| **Fecha** | 2026-11-24 |
| **Origen** | navegador (agente en la nube) |
| **Estado** | idea |
| **Resumen** | **Comprensió oral/lectora**: mostrar **frase curta** (llegir junts) i triar entre **opcions o imatges** la que **correspón** a la frase. |
| **Siguiente paso** | 3 frases de 4–6 paraules + 2 imatges cada una. |

### P-027 — Emocions (regular / reconèixer)

| Campo | Valor |
| --- | --- |
| **Fecha** | 2026-11-24 |
| **Origen** | navegador (agente en la nube) |
| **Estado** | idea |
| **Resumen** | Jocs per **regular / reconèixer emocions**; la nena té **llibres de referència** — es poden **inspirar personatges** (respectant no copiar il·lustracions protegides; disseny propi coherent). |
| **Falta decidir** | Quins llibres, quins personatges Jose pot aportar com a referència visual. |
| **Siguiente paso** | Jose indica 1 llibre i 3 emocions objectives; esbós d’una pantalla «com estàs?» / emparellar cara-emoció. |

### P-028 — Orientació espacial

| Campo | Valor |
| --- | --- |
| **Fecha** | 2026-11-24 |
| **Origen** | navegador (agente en la nube) |
| **Estado** | idea |
| **Resumen** | **Orientació espacial**: dalt/baix, esquerra/dreta, dins/fors, sobre/sota; possible **arrossegar i deixar anar** (**P-011**) per col·locar objecte «a la dreta del…». |
| **Siguiente paso** | 4 exercicis amb un personatge i una posició objectiu. |

### P-029b — Mode missions ombres (MVP equilibrat)

| Campo | Valor |
| --- | --- |
| **Fecha** | 2026-11-26 |
| **Estado** | hecho (v1 missions a `main`, PR #18; 2026-11-26) |
| **Resumen** | Mode missions equilibrat llest. Decisions: `OMBRES-MISSIONS-DECISIONS.md`. |
| **Siguiente paso** (opcional) | WebP torre «celebració» propi; ajust radi/mides post-tablet; idea 9a ombra (P-029). |

### P-029 — Les ombres trapelles (pulido post-v1)

| Campo | Valor |
| --- | --- |
| **Fecha** | 2026-11-26 |
| **Origen** | navegador (agente en la nube) |
| **Estado** | en curso |
| **Resumen** | **Brief ChatGPT aprovat** (2026-11-26): 8 siluetes pròpies, textos PEEK/REVEAL, paleta torre. **`data/ombres-trapelles.json`** + carpeta `imagenes/jocs-ombres/`. Falta **generar i copiar** els WebP (veure `OMBRES-CHATGPT-PACK.md`). Lupa a `torre.webp` = REGISTRO PC. |
| **Encaje en mapa** | Mantenir **torre · lupa** (`PLAN-UBICACION`: hub G2 a la torre). |
| **Què falta / idea ChatGPT** (orientativo) | **Mur o fons propi** de teatre d’ombres (pedra/taula, cortines, llanterna veïna a la zona del mapa); **siluetes dissenyades** (gestos, animals, objectes misteriosos), no només filtres sobre portades; **més capes** (ombres que es mouen suaument, sorolls curts opcionals, sorpreses sense exigir «encert»); **lupa visible** al `torre.webp` per trobar el hotspot sense llegir coordenades; textos catalans més narratius («qui s’amaga darrere…?»). |
| **v1 tècnica (ja a `main`)** | `js/jocs.js` (`jocsOmbres`), hotspot `lupa` a `fase2.js`, estils `jocs.css`. PR #3. |
| **Arte** | Pack ChatGPT / tablet (com poció): fons paret, 6–10 silhouettes originals, opcional detall lupa a la il·lustració de torre. |
| **Falta decidir** | Si la v2 és **només** ombres o un **menú lupa** (diferències / memòria detalls més endavant); llista final de secrets i si algun és personatge nou. |
| **Idea (després)** | **Ombra 9ª — la nena** (filla de Jose): silueta **més petita** que la resta, **difícil de trobar**; mateixa nena que a la portada/benvinguda (ulls verds), nom en català encara per triar. No forma part del pack ChatGPT inicial; cal silueta + text PEEK/REVEAL + coordenades `x/y/r` petites. Veure també **P-001** (heroïna). |
| **Siguiente paso** | Jose genera WebP segons ordre del bloc «GENERACIÓ OMBRES» (chat 2026-11-26) i copia a `imagenes/jocs-ombres/`. Agent: commit + ajust `x/y` si cal. |

### P-MESSATGES-PAPI — Missatges secrets de papi (afecte transversal)

| Camp | Valor |
| --- | --- |
| **Data** | 2026-11-29 |
| **Origen** | Jose (agent Jocs / Monstret) |
| **Estat** | idea |
| **Resum** | Petits moments especials mentre la filla explora EL NOSTRE UNIVERS: cartes amagades, missatges afectuosos, veu de papi, sorpreses personals, records. **L’afecte no condicionat a encerts ni recompenses.** |
| **Doc projecte** | `/cursor/stores/self/docs/idea-missatges-secrets-papi.md` (Context Jocs) |
| **Següent pas** | Taller Jose + ChatGPT; no implementar fins decidir àmbit i privacitat. |

---

## Hechas / archivadas

| Fecha | Nota |
| --- | --- |
| 2026-11-26 | **Ombres trapelles v1** (MVP torre + lupa). Pulido = **P-029**. |