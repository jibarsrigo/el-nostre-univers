# Dónde colocar los juegos — explicación en lenguaje claro

Versión para leer sin saber programación. La versión con más detalle técnico sigue en `PLAN-UBICACION-ACTIVIDADES.md`.

---

## Cómo funciona la web hoy

1. **Pantalla de bienvenida** — Solo «COMENCEM», música y pantalla completa. No hay objetos que explorar.

2. **Mapa grande** — Es el dibujo del pueblo con tres casas (libros, torre, taller). Tocas una zona y entras en esa sala. También hay puerta pequeña y puente.

3. **Tres salas** — Cada sala es **un dibujo a pantalla casi completa** (como un cuadro). Encima del dibujo hay **zonas invisibles**: cuando la niña toca ahí, pasa algo. El puntito blanco que parpadea marca más o menos el sitio (ahora a veces cae mal; eso está en el REGISTRO pendiente de arreglar).

4. **Dentro de cada sala** — Puede pasar:
   - una **historia corta** (como el cofre o el conejito),
   - un **juego** (parejas, palabras),
   - o pasar a **otra pantalla** (estantería de cuentos, escuela del búho, taller para crear).

5. **Botones de abajo** — «Tornar», «Inici», y en el mapa «La gran aventura» (lista de estrellas). No son parte del dibujo.

---

## Las cuatro maneras de añadir algo nuevo (sin programar aún)

**Manera 1 — Mejorar lo que ya se toca**  
Ejemplo: las parejas están en el suelo de la torre. No hace falta nuevo dibujo: solo cambiar el juego (caras de Bruna, Pipa, etc.).

**Manera 2 — Un objeto abre un menú de varios juegos**  
Ejemplo: tocas la «caja de juegos» del taller y salen tres botones grandes: laberinto, ordenar colores, unir puntos del mismo color. **Un solo sitio en el dibujo, varios juegos detrás.**

**Manera 3 — Añadir un sitio nuevo en el mismo dibujo**  
Hay cosas pintadas que **aún no se pueden tocar** (bola de estrellas en la biblioteca, lupa en la torre). Se define una zona nueva y listo. Hay que no llenar la imagen de puntos.

**Manera 4 — Una pantalla o habitación nueva**  
Ejemplo: la bola del mundo abre otra escena grande (mapamundi). O el castillo de las nubes deja de ser solo foto del telescopio y tiene su propia sala. Esto implica más trabajo (dibujo, historia).

---

## Qué hace cada sitio que YA se puede pulsar

### En el MAPA

| Si tocas… | Pasa… |
| --- | --- |
| Casita árbol «Llegim» | Entras en la biblioteca |
| Torre «Investiguem» | Entras en la torre |
| Casita «Inventem» | Entras en el taller |
| Puerta rosa en la colina | Historia de la puerta pequeña (con llave sale el conejo) |
| Puente | Pantalla del puente (puedes ir a biblioteca o puerta) |

**Cosas pintadas que NO se tocan:** castillo entre nubes, cascada, niña, zorro, conejo del arroyo, cartel «Explora».

**Abajo del dibujo:** «La gran aventura» (progreso con estrellas).

---

### En LLEGIM (biblioteca)

| Si tocas… | Pasa… |
| --- | --- |
| Libro abierto en la alfombra | Historia del libro → conejo |
| Estantería del centro | Los siete cuentos (prestatgería) |
| Cofre morado | Cofre y llave |
| Ventana al bosque | Miras el bosque y puedes ir al mapa |
| Mesa redonda de cartas | Carta sobre la puerta pequeña (no es el juego de parejas) |
| Búho en la rama | Búho y carta de la escuela |
| Escalera de libros | Escala → puedes abrir el libro mágico |
| Libros mordidos / monstruo | Historia del monstre menjapàgines |
| Conejo en el cojín | Historia del conejito |

**Cosas pintadas que NO se tocan:** bola de estrellas en mesa izquierda, barco en botella, dragón en estantería, niña y zorro del dibujo.

---

### En INVESTIGUEM (torre)

| Si tocas… | Pasa… |
| --- | --- |
| Telescopio | Ves el castillo entre nubes |
| Bola de cristal | Bola mágica |
| Cofre | El mismo cofre de la llave |
| Mapa en la pared | Mapa con enlaces a biblioteca y taller |
| Puertita bajo la escalera | La puerta diminuta |
| Escalera de caracol | No sube: ofrece ir con búho o telescopio |
| Búho | Escuela de la luz (y desde ahí más juegos) |
| Ventana del cielo | Historia del nido |
| Suelo delante de la mesa | **Juego de parejas** (memoria) |
| Estantería con botes de colores | **Juego de palabras** (tipo ahorcado) |

**Cosas que NO se tocan:** mapa encima de la mesa, lupa, brújula, mariposas, cúpula de cristal, cajones, niña y zorro.

---

### En INVENTEM (taller)

| Si tocas… | Pasa… |
| --- | --- |
| Dragón de trapo en la mesa | Crear criaturas |
| Zona de pinturas abajo a la izq. | Dibujar con lápiz o dedo |
| Estrellas colgadas arriba | Inventar objetos mágicos |
| Cofre de la derecha | Álbum de lo que has guardado |
| Ventana | Vista al bosque (como en biblioteca) |
| Caja en estantería derecha | Buscar 5 cosas escondidas en la imagen |

**Muchas cosas sin tocar:** botes amarillo, azul, rosa; pinceles; ovillos; seta; dragón de la cúpula; pollito; etc.

---

## Agrupar las ideas de juegos (para no perderse)

**Grupo A — Letras, leer y entender**  
Mayúsculas/minúsculas, el monstruo pide letras, adivinanzas, frase corta y elegir dibujo, inglés con tres palabras, escribir con el lápiz (y el juego de palabras que ya hay).

**Grupo B — Mirar bien y recordar**  
Parejas con caras de los cuentos, diferencias entre dos dibujos, «¿cuál era la imagen?», buscar a alguien escondido, y el de buscar 5 objetos que ya está en el taller.

**Grupo C — Rompecabezas y rutas**  
Puzzles (con portadas de cuentos), unir puntos con números, secuencias lógicas, unir colores sin cruzar, laberintos pintando con el dedo.

**Grupo D — Números**  
Contar hasta 20 y decenas, sumas y restas fáciles, ordenar por color o forma, figuras y contar lados.

**Grupo E — Cuerpo, tiempo y espacio**  
Huesos y músculos, el reloj (y después horas/minutos/días), medir con regla, arriba/abajo derecha/izquierda.

**Grupo F — Música**  
Piano, saxo, flauta en el taller (más adelante bucle de música suave en el mapa — eso no es un juego, es música de fondo).

**Grupo G — Inventar y vestir**  
Lo que ya hay en el taller (criaturas, dibujo, objetos) + vestir a la niña del dibujo.

**Grupo H — Mundo y cuentos nuevos**  
Bola del mundo, cuento donde tu hija es la heroína, castillo en las nubes si se convierte en sala.

**Grupo I — Motivo para volver**  
Retos del día, puntuación, «enhorabuena» al completar (puede mezclar juegos de los otros grupos).

---

## Dónde encaja mejor cada grupo (sin tecnicismos)

**Biblioteca (Llegim)** — Tiene sentido: cosas de **leer**, **cuentos**, **letras** con el monstruo, **inglés** ligado a un libro o al barco en botella. La **bola del mundo** va aquí porque está pintada en la mesa. No conviene meter aquí diez juegos sueltos: ya hay ocho zonas.

**Torre (Investiguem)** — Tiene sentido: **mirar con atención** (lupa, mapa de la mesa, diferencias, memoria de detalles), **números** y **reloj** como si fuera «clase» del búho, **parejas** (ya están). La lupa y el mapa de la mesa son sitios **libres** muy buenos para Grupo B.

**Taller (Inventem)** — Tiene sentido: **puzzles**, **ordenar**, **colores**, **música**, **vestir**, **laberintos**, **contar** con objetos del taller. Tiene **más sitios libres** en el dibujo; la **caja de buscar 5 cosas** podría convertirse en «caja de juegos» con muchas actividades detrás (varios juegos, un solo sitio que tocar).

**Mapa** — Poco espacio. Lo razonable: **retos del día** (Grupo I) en el botón de aventura o en un futuro cartel «Explora». El **castillo** solo si construís una **sala nueva** vista desde el telescopio.

**Dentro de los cuentos** — Puzzles hechos con **portadas** o páginas; no hace falta nueva habitación en el mapa.

---

## Qué pondría en sitio existente vs sitio nuevo (resumen claro)

### Sin tocar el dibujo (solo mejorar lo que ya abre algo)

- Caras de cuentos en **parejas** (torre).
- **Monstruo** que pide letras A, Q, etc.
- **Caligrafía** como variante del **dibujo** del taller.
- **Puzzles** al cerrar un cuento o desde una opción en la estantería.
- **Palabras secretas**: más palabras o temas con personajes.

### Un menú dentro de un objeto (un toque, varias opciones)

- **Caja del taller** (donde ahora buscas 5 cosas) → «Caja de juegos»: laberinto, flow de colores, ordenar, figuras…
- **Mapa sobre la mesa de la torre** → «Ojo de detective»: diferencias, memoria de dos imágenes, escondite.
- **Escuela del búho** → añadir aulas: números, reloj, emociones.

### Sitios nuevos en el mismo dibujo (cosas que ya están pintadas)

- **Bola de estrellas** (biblioteca) → bola del mundo (pantalla nueva).
- **Lupa** o **mapa de la mesa** (torre) → si no usas menú, al menos una actividad cada uno.
- **Un bote de pintura** (taller) → música o vestir (una cosa clara por objeto).
- **Cartel Explora** o castillo (mapa) → solo si queréis un acceso muy visible a retos o al castillo.

### Habitaciones nuevas (más trabajo)

- Sala del **castillo** entre nubes.
- **Bosque** al entrar por la ventana (ahora solo miras y vuelves).
- **Planta de arriba** de la escalera de la torre.
- **Puerta pequeña** como habitación en lugar de escena corta.
- Nuevo **libro** de tu hija en la estantería.

---

## Cómo decidir juntos (paso a paso)

1. Elegid **un grupo** primero (por ejemplo «mirar y recordar» o «números»), no toda la lista de pendientes.
2. Para ese grupo, mirad la tabla de arriba: ¿va mejor biblioteca, torre o taller?
3. Preguntad: ¿basta con **mejorar** algo que ya se toca, o hace falta **un menú** o **un sitio nuevo** en el dibujo?
4. Acordad **cuántos sitios nuevos** máximo por sala (recomendación: 0 en mapa al principio, 1 en biblioteca, 1 en torre, 1–2 en taller).
5. Solo entonces se programa y se dibuja.

---

## Ejemplo de una primera tanda (solo ilustración; no es obligatorio)

| Qué queremos | Dónde | Por qué |
| --- | --- | --- |
| Parejas con personajes de los cuentos | Torre, mismo sitio de parejas | Ya existe el juego |
| Diferencias entre dos dibujos | Torre, desde mapa de la mesa (menú o lupa) | Encaja con «investigar» |
| Laberinto y ordenar colores | Taller, ampliar la caja de juegos | Muchos huecos libres |
| Reto del día | Mapa, botón gran aventura o cartel Explora | No llena las salas |
| Bola del mundo | Biblioteca, bola de la mesa | Registro ya lo marca |

Cuando decidáis la primera tanda de verdad, se puede escribir en este mismo archivo la lista cerrada.