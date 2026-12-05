# Plan: dónde colocar juegos y actividades

Documento de **decisión**, no implementación. Parte de las **habitaciones** (ilustraciones 1672×941), de los **hotspots que ya existen** en código, de los **huecos sin pulsar** y del acuerdo REGISTRO (nuevas habitaciones solo cuando el guion lo pida).

Referencia técnica: `MAPA-HOTSPOTS-Y-ESPACIOS-LIBRES.md`. Ideas: `PENDIENTES.md`.

---

## 1. Cómo encaja cada actividad en la arquitectura actual

La web ya usa **cuatro modos** de enlazar juego ↔ lugar:

| Modo | Qué es | Ejemplo hoy | Cuándo usarlo |
| --- | --- | --- | --- |
| **A. Escena dentro de un hotspot** | Pulsar objeto → pantalla con botones / juego (mismo fondo de sala) | Parelles, paraules, monstre, Taller F3 | La mayoría de minijuegos; **no hace falta** nuevo dibujo |
| **B. Hub desde un hotspot** | Un objeto abre un **menú pequeño** (2–6 opciones grandes) | Escola de la llum → 3 salas | Muchos juegos del mismo **grupo** sin saturar el dibujo |
| **C. Nuevo hotspot en la misma ilustración** | Nuevo `rect` + firefly en biblioteca/torre/taller/mapa | Aún pocos libres; taller tiene más margen | Una actividad **icónica** ligada a un objeto visible |
| **D. Nueva habitación o escena ilustrada** | Nueva imagen o escena larga (contes, castillo, bosque real) | Prestatgeria contes, REGISTRO bola del mundo | Cuando la fantasía pide **otro espacio** o el juego es largo |

**Regla de calidad (AGENTS.md):** el dibujo es el menú; conviene **no** multiplicar puntos diminutos. Si entran 10 juegos nuevos, lo sano suele ser **menos puntos nuevos** y más **hubs (B)** o **ampliar un punto (A)**.

**P-011 (drag)** y **X-001 (personatges contes)** son transversales: no son un sitio, son requisitos al implementar en A/B/C.

---

## 2. Grupos de actividades

Agrupación por **qué pide la niña** y por **qué sala del mundo encaja narrativamente**.

### G1 — Lectura, llengua i comprensió

| ID | Actividad |
| --- | --- |
| P-010 | Majúscules / minúscules (+ imatge per lletra) |
| P-024 | Monstre menja lletres (ampliar monstre actual) |
| P-025 | Endevinances |
| P-026 | Comprensió: frase → imatge |
| P-008 | Anglès (imatge + 3 paraules) |
| P-013 | Cal·ligrafia / escriure (estreta amb Quadern màgic) |
| (F2) | Paraules secretes *(ja existeix)* |

**Coherencia:** biblioteca, monstre, escola; personatges dels contes (**X-001**).

### G2 — Memòria i atenció visual

| ID | Actividad |
| --- | --- |
| P-014 | Parelles amb cares dels contes *(millora de parejas)* |
| P-003 | Troba les diferències |
| P-023 | Memòria de detalls (2 imatges) |
| REGISTRO | Buscar en la imagen (escondite) |
| (F2) | Parelles *(ja)* · Cerca 5 objectes *(ja)* |

### G3 — Lògica, puzles i traçats

| ID | Actividad |
| --- | --- |
| P-002 | Puzles (portades / contes) |
| P-006 | Unir punts amb números |
| P-007 | Seqüències lògiques |
| P-015 | Flow (colors sense creuar) |
| P-017 | Laberints (línia fins sortida) |

### G4 — Nombres, operacions i ordenació

| ID | Actividad |
| --- | --- |
| P-018 | Comptar, desenes, seqüències numèriques |
| P-019 | Sumes i restes senzilles |
| P-020 | Ordenar color / forma |
| P-022 | Figures planes, costats |

### G5 — Cos, espai, temps i mesura

| ID | Actividad |
| --- | --- |
| P-005 | Ossos i músculs |
| P-016 | Rellotge (+ unitats de temps) |
| P-021 | Mesurar amb regla |
| P-028 | Orientació espacial |

### G6 — Música i so

| ID | Actividad |
| --- | --- |
| P-009 | Piano / saxo / flauta |
| REGISTRO | Bucle instrumental mapa *(no és hotspot)* |

### G7 — Creativitat, rol i expressió

| ID | Actividad |
| --- | --- |
| (F3) | Criatures, objectes, dibuix, àlbum *(ja)* |
| P-012 | Vestir nena |
| P-013 | Cal·ligrafia *(solapament G1)* |

### G8 — Món, geografia i narrativa nova

| ID | Actividad |
| --- | --- |
| REGISTRO | Bola del món (continents, llocs, fotos) |
| P-001 | Conte protagonista filla |
| (contes) | Nous llibres = nous guions / a vegades **noves habitacions** |

### G9 — Sistema meta (tornar a jugar)

| ID | Actividad |
| --- | --- |
| P-004 | Usuari/apodo, retos diaris, puntuació, random de activitats |

No es un juego: **envuelve** G1–G7. Convive con botón mapa «Gran aventura» y con `localStorage`.

### G10 — Contenido ya en el mundo (no replanificar desde cero)

| Qué | Dónde |
| --- | --- |
| Contes vius + lector | `library` → `contes` |
| Històries monstre / conill | `monster`, `rabbit` |
| Escola + encanteris / pati | `tower` → `owl` → `school` |
| Niu | `nest` |
| Gran aventura / estrelles | Mapa footer |

---

## 3. Rol de cada habitación (carga actual y “capacidad”)

### Mapa

- **Rol:** orientación; grandes viajes (biblioteca, torre, taller); secretos (porta, pont).
- **Hotspots:** 5 (casi al límite razonable para niños).
- **Extra:** footer «Gran aventura» (no es punto del dibujo).
- **Estrategia:** casi **no** añadir un minijuego por hotspot. Mejor: **P-004 retos** enlazados al footer o a un **único punto nuevo** (p. ej. cartel «Explora» → hub de retos). Castillo: **nuevo hotspot** solo si hay **habitación D** detrás (coherente con telescopio).

### LLEGIM

- **Rol:** lectura, cartas, contes, misterio suave.
- **Hotspots:** 8 (denso). Muchos ya son historias.
- **Estrategia:** priorizar **G1** y **G2** ampliando **`monster`**, **`contes`**, **`cards`/`book`**, no 6 puntos nuevos. **Bola del mundo (G8)** = **C** un hotspot dedicado → pantalla **D**. Barco / ventana / dragón: solo si cada uno lleva una actividad **muy clara**.

### INVESTIGUEM

- **Rol:** observar, medir, resolver, escuela.
- **Hotspots:** 9 (el más cargado).
- **Estrategia:** **G3–G5** encajan bien. Evitar otro juego suelto en el suelo: mejor **hub «aula»** desde **`map` mesa** o **`lupa`** (nuevo C) con submenú: diferències, buscar escondido, memòria detalls. **Escalera:** o se deja como atajo narrativo **o** REGISTRO convierte escalera en **D sala de arriba** (una vez, con ilustración o escena estable).

### INVENTEM

- **Rol:** crear, jugar, manipular.
- **Hotspots:** 6 usados; **más objetos libres en el dibujo**.
- **Estrategia:** cabecera ideal para **G3, G4, G6, G7** vía **B**:
  - Ampliar **`search`** → **«Capsa de jocs»** (menú: flow, laberint, ordenar, figures…).
  - Nuevos **C** en botes / pinzells / ovillos solo para 1–2 actividades muy visuales (p. ej. **P-009** música cerca de «estrellas» ya usadas → otro objeto sonoro).
  - **P-012** vestir: hotspot nuevo (armario / ovillos / espejo) o submenú del àlbum.

---

## 4. Matriz: grupo → ¿sitio existente o nuevo?

Leyenda: **(A)** escena desde hotspot ya usado · **(B)** hub desde hotspot existente o nuevo · **(C)** hotspot nuevo misma sala · **(D)** habitación / escena nueva

| Grupo | Preferencia de ubicación | Comentario |
| --- | --- | --- |
| **G1** | **(A)** `monster` P-024; **(A/B)** escola o prestatgeria; **(A)** ampliar `words` o gemelo «lletres» | Cal·ligrafia **(A)** ja quasi coberta per `colors` → F3 dibuix + variante guion |
| **G2** | **(A)** millora `pairs` P-014; **(B)** hub lupa/mesa torre; **(D)** buscar escondido si escena gran | Parelles a **biblioteca** `cards` = **(C)+mudança** (canvi narratiu; decidir a part) |
| **G3** | **(B)** Capsa jocs taller; **(C)** mapa mesa torre si un sol joc «estrella» | Puzles P-002 amb portades poden viure dins **contes** (tancar llibre → puzle) = **(A)** sense mapa |
| **G4** | **(B)** Escola nova sala o hub mapa mesa; **(C)** botes tallers | Matemàtics encaixen «aula»; no escampar 5 punts |
| **G5** | **(B)** Escola; **(C)** regla/brújula torre; **(A)** `nest`/finestra si és «dins/fora» | Rellotge: millor **sala rellotge** des d’escola **(B)** que hotspot a mitja torre |
| **G6** | **(C)** objecte musical taller; so mapa = UI/música, no hotspot | |
| **G7** | **(A)** F3 ja; **(C)** vestidor taller | |
| **G8** | **(D)** bola del món; **(D)** conte filla a prestatgeria; castillo **(D)** si escena pròpia | |
| **G9** | Footer mapa + **(B)** hub Explora/retos; opcional entrada des de cada hub | Randomitza activitats de pools G1–G7 |
| **G10** | Mantener; solo extensiones | |

---

## 5. Propuesta de “sitios nuevos” a pulsar (mínimos y con sentido)

Objetivo: cubrir huecos **sin** llenar cada rincón.

| Sala | Objeto nuevo (C) | Abriría | Grupos |
| --- | --- | --- | --- |
| **Mapa** | Cartel / zona «Explora» *(hoy sin punto)* | Hub **Retos del dia** (P-004) + accés ràpid 1–2 jocs | G9 |
| **Mapa** | Castillo en nubes *(opcional)* | **(D)** Sala del castell (retos, història) | G8, G3 |
| **Llegim** | Bola estrellas mesa izquierda | **(D)** Bola del món | G8 |
| **Llegim** | Barco en botella | **(B/A)** Mini hub mar (anglès P-008, Pipa temàtic) | G1, G8 |
| **Llegim** | Ventana bosque *(redefinir)* | **(D)** Bosch jugable *(només si es vol habitació; avui és vista)* | G3, G2, P-017 |
| **Torre** | Mapa sobre la mesa | **(B)** «Sala d’observació»: diferències, detall memòria, buscar | G2 |
| **Torre** | Lupa | Mateix hub o entrada directa «Mira bé» | G2 |
| **Torre** | Escalera *(canvi acordat)* | **(D)** Planta superior (poc jocs, ambient) | G4, G5 |
| **Taller** | 1 bote de pintura (ex. groc) | **(B)** Capsa de jocs ampliada | G3, G4 |
| **Taller** | Seta / campana o «armari» | Vestir P-012 o música P-009 | G6, G7 |

**No recomendado de inicio:** un hotspot por cada P-00x; saturar Investiguem con más de 2 puntos nuevos; duplicar cofre/mapa/llibre sin historia.

---

## 6. Reubicaciones (solo si Jose lo decide)

| Idea | Implicación |
| --- | --- |
| Parelles en mesa de cartas (Llegim) | Toca **`cards`**: deixar carta narrativa **o** fusionar (carta → «juguem a cartes»). Torre `pairs` quedaría libre para otro hub (matemáticas, flow). |
| Ventana = bosque habitación | Sustituye vista corta por **D**; enlaza laberintos, flow, escondite. |
| Escalera = sala arriba | Cambio narrativo fuerte; coherente con REGISTRO «escenarios nuevos». |
| Porta diminuta = habitación | Expande `secret` de escena a **D** pequeña. |

Nada de esto es obligatorio; son palancas si queréis **menos menús abstractos** y **más lugar** en el dibujo.

---

## 7. Orden de decisión recomendado (para Jose y Cursor)

1. **Elegir 1 grupo** para la primera tanda (p. ej. G2 memòria o G4 nombres), no 28 cosas a la vez.
2. **Elegir modo A/B/C/D** por juego del grupo (usar tabla §4).
3. **Fijar máximo de hotspots nuevos** por sala en esa tanda (sugerencia: mapa 0–1, llegim 1, torre 1, taller 1).
4. **Confirmar** si P-004 es hub «Explora» o solo footer + catálogo interno.
5. **REGISTRO primero** si el mismo objeto (puntos blancos, puente) se toca al mover fireflies.
6. Documentar en este plan la decisión (fecha + «P-0xx → hotspot X, modo B»).

---

## 8. Ejemplo de tanda coherente (ilustración, no compromiso)

Solo muestra cómo aplicar el plan:

| Decisión | Modo | Motivo |
| --- | --- | --- |
| P-014 cares contes | **(A)** sobre `pairs` | Misma mecánica, mejor tema |
| P-003 diferències + P-023 memòria | **(B)** hub mapa mesa torre **(C)** | Un punto, varios juegos |
| P-002 puzle portada Sopar | **(A)** tras tancar llibre o botó dins lector | Usa art existente X-001 |
| P-004 retos | **(B)** mapa footer o Explora | G9 sin robar salas |
| P-009 música | **(C)** un objeto taller | Inventem = so i joc |
| Bola món REGISTRO | **(C)→(D)** bola Llegim | Proyecto aparte, no mezclar con G4 |

---

## 9. Mantenimiento

Cuando se implemente un juego en el repo:

1. Actualizar `MAPA-HOTSPOTS-Y-ESPACIOS-LIBRES.md` (ocupado / libre).
2. Anotar en `PENDIENTES.md` estado `en curso` / `hecho`.
3. Si contradice REGISTRO PC, copiar decisión al REGISTRO local.