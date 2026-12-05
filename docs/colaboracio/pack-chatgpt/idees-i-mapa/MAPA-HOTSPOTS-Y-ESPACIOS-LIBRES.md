# Mapa de exploración — hotspots y espacios libres

Referencia para decidir **qué juego va dónde**. Coordenadas en `js/app.js` (viewBox **1672×941**); extensiones en `contes.js`, `fase2.js`, `fase3.js`.

**Bienvenida** (`imagenes/benvinguda.webp`): sin hotspots de exploración. Solo **COMENCEM**, música y pantalla completa.

---

## Mapa (`imagenes/mapa.webp`)

| En el dibujo | ID código | Destino |
| --- | --- | --- |
| Casita árbol · cartel Llegim | `library` | Sala **LLEGIM** |
| Torre piedra · Investiguem | `tower` | Sala **INVESTIGUEM** |
| Casita taller · Inventem | `workshop` | Sala **INVENTEM** |
| Puerta redonda rosa (loma) | `secret` | Escena **porta diminuta** (llave del cofre → conejo) |
| Puente madera | `bridge` | Escena **pont** → biblioteca o porta |

**Problema conocido (REGISTRO):** punto visual del puente en el agua; rectángulo `[758,528,1142,742]` es más ancho.

**Sin hotspot en el dibujo:** castillo nubes, cascada, niña, zorro, conejo arroyo, cartel «Explora».

**No es hotspot:** botón footer **✨ LA GRAN AVENTURA** (`fase2.js`) → lista estrellas / quest.

### Espacios libres en mapa (candidatos)

| Elemento | Idea encaje (de Jose / pendientes) |
| --- | --- |
| **Castillo entre nubes** | Habitación nueva o vista ampliada del telescopio; retos, cuentos en «cielo» |
| Puerta diminuta | Hoy escena corta; opcional **habitación real** |
| Explora (cartel sin punto) | Nuevo acceso genérico a minijuegos / retos (**P-004**) |

---

## LLEGIM (`imagenes/biblioteca.webp`)

| En el dibujo | ID código | Destino |
| --- | --- | --- |
| Libro abierto alfombra | `book` | **Llibre de les sorpreses** → conejo |
| Estantería central | `contes` | Escena **prestatgeria** → lectores (Pipa, Sopar, Bosc, Boira, Troc, Nus, Bruna…) |
| Cofre morado | `chest` | Cofre → **llave** |
| Ventana bosque | `window` | Vista bosque + ir al mapa |
| Mesa cartas redonda | `cards` | **Carta** misteriosa (puerta pequeña) — *no* parejas |
| Búho rama | `owl` | Búho / carta escuela (entrada torre → escuela en fase2 vía torre) |
| Escalera libros | `ladder` | **Escala dels llibres** → abre libro mágico |
| Pila libros / monstruo | `monster` | **Monstre menjapàgines** (Fase 2) |
| Conejo cojín | `rabbit` | **Conill valent** (Fase 2) |

**Sin hotspot:** bola estrellas mesa izquierda (**bola del mundo** — REGISTRO), barco botella, dragón estantería, niña y zorro.

### Espacios libres en Llegim

| Elemento | Ideas pendientes encaje |
| --- | --- |
| **Bola del mundo** | Continentes, países, fotos (REGISTRO) |
| **Barco en botella** | Minijuego mar / Pipa / vocabulario inglés |
| Mesa cartas | Si **parejas (P-014)** se mueven aquí desde torre |
| Ventana | Si el **bosque** pasa de vista a **habitación** jugable |
| Dragón estantería | Actividad ligada a contes o criaturas |

---

## INVESTIGUEM (`imagenes/torre.webp`)

| En el dibujo | ID código | Destino |
| --- | --- | --- |
| Telescopio | `telescope` | Vista mapa → **castillo nubes** |
| Bola cristal mesa | `orb` | **Bola màgica** |
| Cofre cómoda | `chest` | Mismo cofre llave |
| Mapa pared | `map` | Mapa enlaces → Llegim / Inventem |
| Puerta bajo escalera | `small-door` | Porta diminuta (como mapa) |
| Escalera caracol | `stairs` | No sube a sala: búho o telescopio |
| Búho repisa | `owl` | → **Escola de la llum** (Fase 2 `school`) |
| Ventana cielo | `nest` | **Niu del bosc** (Fase 2) |
| Suelo delante mesa | `pairs` | **Parelles màgiques** (memoria) |
| Estantería botes (izq.) | `words` | **Paraulas secretes** (ahorcado catalán) |

**Sin hotspot:** mapa sobre mesa, lupa, brújula, esfera aros techo, mariposas, cúpula cristal, cesto rollos, cajones, niña y zorro.

### Espacios libres en Investiguem

| Elemento | Ideas encaje |
| --- | --- |
| **Mapa mesa** | Distinto del mapa pared: laberinto, orientación (**P-028**) |
| **Escalera** | Sala arriba real (nueva escena / más juegos) |
| Lupa | Diferencias (**P-003**), buscar en imagen (REGISTRO) |
| Brújula / orientación | **P-028** |
| Mariposas / cúpula | Secuencias, colores, figuras 2D (**P-020**, **P-022**) |
| Castillo (vía telescopio) | Sin punto en mapa; coherencia castillo ↔ punto mapa futuro |

---

## INVENTEM (`imagenes/taller.webp`)

| En el dibujo | ID código | Destino actual (Fase 3) |
| --- | --- | --- |
| Dragón trapo mesa | `creature` | **Taller de criatures** |
| Pinturas abajo izq. | `colors` | **Quadern màgic** (dibujo / lápiz — **P-013**) |
| Estrellas colgadas | `stars` | **Objectes màgics** (inventor) |
| Cofre derecha | `chest` | **Àlbum** creaciones (`f3gallery`) |
| Ventana izq. | `window` | Vista bosque (como Llegim) |
| Caja estantería der. | `search` | **Cerca 5 coses** (Fase 2 bosc amagat) |

**Fase 1 legacy:** `dragon` → escena drac simple; `box` en cofre antiguo si no se cargara F3 — hoy manda F3 en creatura/colors/stars/chest.

**Sin hotspot:** botes amarillo/azul/rosa, pinceles, tijeras, botones, ovillos, rollos papel, seta campana, tarros, dragón cúpula, bicho blanco, pollito, lámpara, niña, zorro.

### Espacios libres en Inventem (muchos)

Candidatos naturales para **P-002** puzles, **P-009** instrumentos, **P-012** vestir, **P-020** ordenar, piano, regla (**P-021**), emociones (**P-027**), juegos de mate (**P-018–19**), etc. Un **menú «capssa de jocs»** por zona o un hotspot por bote de color son opciones de diseño.

---

## Ya ocupado (no duplicar sin mover)

| Idea de Jose | Realidad código |
| --- | --- |
| Puerta pequeña mapa | Escena `secret`, no habitación |
| Castillo nubes | Solo texto telescopio; **sin hotspot mapa** |
| Torre piedra | Ya es Investiguem |
| Cartas Llegim | Carta texto, **no** parejas |
| Parejas en mesa Llegim | Están en **suelo Investiguem** (`pairs`) |
| Ventana → bosque | Vista, no sala bosque jugable |
| Botes Investiguem | Toda estantería = **words** |
| Escalera | No lleva a sala arriba |
| Cofre / conejo / contes | Ocupados |

---

## Retos y actividades existentes (pool para P-004)

| Actividad | Dónde se entra |
| --- | --- |
| Parelles | `tower` → `pairs` |
| Paraulas (ahorcado) | `tower` → `words` |
| Cerca 5 objectes | `workshop` → `search` |
| Escola: encanteris, conill, niu | `tower` → `owl` → `school` |
| Gran aventura / estrelles | Mapa footer |
| Contes vius (7 libros) | `library` → `contes` |
| Taller F3: criatura, dibuix, objecte, àlbum | hotspots taller |

Ideas **P-001…P-028** en `PENDIENTES.md`: asignar a **hueco libre** + coherencia narrativa (biblioteca = leer; torre = investigar; taller = crear/jugar).

---

## Siguiente paso de planificación (acordado implícito)

1. Elegir 2–3 juegos de `PENDIENTES.md` para una v0.
2. Asignar cada uno a un **espacio libre** (o ampliar hotspot existente si encaja).
3. Respetar **REGISTRO** antes de publicar cambios de puntos blancos.
4. Mantener `MAPA-HOTSPOTS-Y-ESPACIOS-LIBRES.md` al día cuando se añada un hotspot en el repo.