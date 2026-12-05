# EL NOSTRE UNIVERS — CATÁLOGO MAESTRO DE INSPIRACIÓN Y VIABILIDAD

**Fecha:** 28/11/2026 · **Destinatarios:** Jose, Cursor y ChatGPT

**Estado:** documento de ideas, no autorización de desarrollo. Las ideas nuevas están **sin aprobar**; cualquier prototipo que Jose autorice será EN PRUEBA hasta su validación. Lo publicado conserva su estado.

## 0. Encargo a Cursor

Conservar este documento completo en el User Context, como catálogo vivo de inspiración vinculado a la hoja de ruta general y a PENDIENTES.md. Comparar con los documentos vigentes, recuperar también las ideas anteriores que no estén aquí y evitar duplicar funcionalidades. No descartar variantes por parecer similares: identificar sus motores comunes y conservar el detalle narrativo de cada una. Mantener los identificadores de este catálogo como referencias documentales, no como IDs definitivos del código. No modificar código, instalar librerías, generar recursos, publicar, crear PR ni cambiar el orden de la hoja de ruta a raíz de esta lectura. Jose seleccionará las siguientes actividades; Cursor evaluará el mejor modo técnico de realizarlas; ChatGPT y Jose desarrollarán concepto, narrativa y arte cuando se solicite.

Este catálogo integra **el texto largo del mensaje y el archivo `Texto pegado(1).txt` (1.277 líneas)**. Se agrupan duplicados sin perder sus variantes. Las descripciones conservan el contenido de las fuentes; la asignación a salas, motores, condiciones de misión, dificultad y prioridades adicionales son propuestas de análisis, no decisiones aprobadas. El apéndice conserva el archivo original íntegro para no perder matices, ejemplos ni referencias. Las referencias de imágenes externas del texto son inspiración, no recursos autorizados para copiar. No se da por demostrada la afirmación de estudios citados genéricamente en el original: no aporta referencias bibliográficas comprobables.

## 1. Marco del proyecto que prevalece sobre las propuestas

- Web estática HTML/CSS/JS nativos, GitHub Pages (`jibarsrigo/el-nostre-univers`), tablet Lenovo Yoga Tab Android con lápiz activo según la información aportada. Modelo exacto, firmware, navegador y eventos reales del Pen aún por verificar. Uso preferente horizontal.
- Tres mundos actuales: **LLEGIM, INVESTIGUEM, INVENTEM** (no renombrar a las traducciones españolas de las fuentes). Mantener mapa, salas, hotspots, personajes y diseño ilustrado aprobados.
- Tres vías de juego: **LA GRAN AVENTURA**, **LES AVENTURES DELS CONTES** (conservar LA LLUM DEL BOSC), **EXPLORA LLIUREMENT**. Una aventura actual tiene tres cartas de personajes diferentes, libre orden, una estrella por misión, retorno al hub y agradecimiento final. No hay obligación diaria ni salto automático al siguiente juego. No añadir reinicio o nuevas mecánicas sin autorización.
- Catalán, mayúsculas de palo legibles, textos breves. Las ideas de minúsculas son una ampliación gradual y voluntaria: inicialmente palabra objetivo en minúscula junto a apoyo visual o su equivalente en mayúsculas. No convertir toda la interfaz ni los cuentos. Las palabras españolas de los textos fuente son ejemplos de mecánica; adaptar al catalán con revisión humana. Castellano opcional solo como idea futura, no decisión bilingüe.
- UNIVERS VIU; SIMPLICITAT MÀGICA; COHERÈNCIA VISUAL I D'INTERACCIÓ; INTEGRACIÓ DES DE L'ORIGEN; VARIETAT ≠ DIFICULTAT. El universo invita, recuerda y celebra, pero no exige. El error puede ser cómico, no una penalización. Sin rachas, rankings, temporizadores de presión, pérdida de premios, compras, anuncios ni enlaces externos para la niña. El juego libre, la calma, el humor, la imaginación y el juego sin objetivo tienen valor propio. Diferentes soluciones pueden ser válidas. La exploración siempre estará disponible.
- Mantener el canon artístico. El zorro es EN ROSSET (id `guineu`); no crear otro zorro ni sustituir a personajes existentes. No confundir a NÀCAR, PIPA, NA BRUNA, EN TROC, NUS, BOIRA, MONSTRET, GAT, MOIX, MUSSOL o los dragones del catálogo. Personalidades nuevas solo tras validación de Jose. No meter personajes externos en cuentos ya aprobados.
- No rediseñar la arquitectura ni publicar páginas ilustradas desde ChatGPT. Los recursos artísticos pasan por Jose; Cursor integra. Mantener las claves `nostre-fase1-records` y `nostre-creacions-v3` y el progreso nuevo `nostre-univers-progres-v1`; ninguna migración destructiva. No almacenar fotos reales de la niña en el repo. Cualquier grabación o material familiar futuro requiere decisión expresa, privacidad y guardado local.

## 2. Base comprobada y qué se puede reutilizar

Consulta de lectura de GitHub el 28/11: `main` en `afa83564d3c0a3cdb509431a614e4a94cc8f4394`, despliegue #128 confirmado correcto en el cierre anterior. La PR #94 publicó el primer día interactivo de la Gran Aventura. Cursor comunicó 308 comprobaciones OK; no se ha repetido aquí la ejecución ni la prueba en tablet.

| Base existente | Reutilización potencial |
|---|---|
| `data/personatges.json`, catálogo de objetos y estado artístico | Retratos, imágenes transparentes, identificación, etiquetas y asociaciones, sin duplicar personajes. Confirmar disponibilidad y aprobación de cada recurso. |
| `data/activitats.json`, `js/activitats.js` | Registro, actividad estable, nivel, final inequívoco, `activitatCompleta(id,detail)` con deduplicación. Solo tres actividades registradas en main consultado. |
| `js/missions.js`, `js/granaventura.js`, `js/granaventura-ui.js`, JSON de aventuras | Plantillas e instancias, sesiones, cartas, hub, progreso y retorno. Tres pilotos; días 2–7 aún sin textos. Los flags `validadaMissio` de los tres siguen en false en el registro consultado: no confundir integración publicada con validación final. |
| CARTES DELS AMICS | Cuatro niveles, parejas, imágenes y palabras, selección, barajado, revelado y descubrimientos. |
| LES OMBRES TRAPELLES | Cuatro niveles, 15 personajes, siluetas, iluminación, selección y descubrimiento. Base para búsquedas, pistas y linternas. |
| TROBA LES 7 DIFERÈNCIES | Cinco escenas, objetos superpuestos y coordenadas; 3 rondas libres, 1 en misión. Base para investigación visual y hotspots. |
| `js/fase2.js` y `js/jocs.js` | Navegación y actividades existentes; hay más experiencias antiguas que deben revisarse individualmente antes de reutilizarlas. No migrar todas de golpe. |
| `js/fase3.js` / EL QUADERN MÀGIC | Canvas 2D, Pointer Events, captura de puntero, pincel, goma, deshacer, guardado y galería. No empezar otro sistema de dibujo sin inspeccionar este. |
| INVENTEM | Criaturas y objetos SVG, colores, rasgos, nombre, galería. Base para stickers, personalización, nuevas piezas y recompensas. |
| `js/progres.js`, EL RACÓ DE PAPA | Recuerdos permanentes, misiones, exportación/importación con fusión o sustitución confirmada. Acceso adulto discreto; no seguridad fuerte. |
| Biblioteca, lector y aventuras de cuentos | Narración propia y arte ya aprobado; conservar formatos y separaciones. |

**Limitación actual importante:** en `granaventura-ui.js` todavía se seleccionan explícitamente Cartes nivel 0, Ombres nivel 0 y Diferències biblioteca/una ronda. No basta declarar otra actividad en JSON para que funcione como misión: Cursor debe conectar y validar cada nueva actividad. No construir un motor universal prematuro. Cuando dos actividades necesiten la misma mecánica, valorar extracción de un componente común. Preservar juego libre y los 3 pilotos.

## 3. Cómo leer la evaluación de cada idea

**B** = baja: prototipo sencillo con controles y datos existentes o lógica discreta nativa. **M** = media: necesita interacción nueva, arte, gestos precisos, validación o persistencia específica. **A** = alta: simulación, editor rico, audio/grabación compleja, varias escenas conectadas o rendimiento exigente. Se evalúa una versión mínima jugable, no un producto completo. El arte, la narrativa, la prueba táctil y la integración pueden hacer subir un nivel. No son estimaciones de horas ni presupuestos de Cursor.

**GA** = misión corta posible; la columna final propone un final observable. **Libre** = actividad abierta, sin obligación de completarla. **Ambos** = puede haber un objetivo concreto en misión y una modalidad libre sin presión. **Familia** = juego compartido o actividad real opcional. **Mundo** = entorno, herramienta, microinteracción o sistema, no minijuego por sí mismo. Toda ubicación es sugerida: usar primero una sala existente, crear sala nueva solo cuando esté justificada por al menos dos experiencias. En las tablas, L=LLEGIM; I=INVESTIGUEM; C=INVENTEM; mapa=universo transversal. Los códigos permiten rastrear variantes sin confundirlas con implementaciones nuevas.

## 4. Catálogo A — lectura, minúsculas, escritura, grafomotricidad y matemáticas del primer texto

| ID / idea | Mecánica original y variantes conservadas | Encaje, reutilización y final propuesto | Esfuerzo |
|---|---|---|---|
| A01 El traductor mágico / Emparejar sombras y palabras | CASA + dibujo ↔ casa entre distractores; unir mayúsculas y minúsculas con rayo del lápiz. | L; catálogo + conexiones; GA: 3 asociaciones; libre con más pares. | B–M |
| A02 Sopa de letras gigante / del bosque | Cuadrícula 4×4 o 5×5, 2–3 palabras en minúsculas, dibujos alrededor; rodear y validar al soltar, iluminar. | L/I; rejilla y selección por gesto con alternativa toque; GA: palabras objetivo encontradas. | M |
| A03 Cazadores de letras | Letras que llueven o globos con mayúsculas y minúsculas; tachar/pinchar solo las m, por ejemplo. | L; selección; empezar estático, movimiento opcional sin cronómetro; GA: encontrar las letras objetivo. | B–M |
| A04 Cazador de letras intrusas | p-a-t-o frente a p-a-b-o, letra incorrecta o invertida; tachar. | L; selección o trazo, palabra modelo con dibujo; GA: identificar 3 intrusas. | B |
| A05 Trazado de minúsculas guiado / Rastreo de huellas | Letra, número o camino punteado con flecha; huellas del zorro, purpurina/arcoíris; pasar por puntos clave en orden. | I/L; Canvas existente + checkpoints SVG; tolerancia amplia, progreso parcial, sin calificar caligrafía; GA: terminar caminos. | M |
| A06 Laberintos de precisión | Guiar al zorro hasta tesoro por caminos sobre WebP; tocar pared produce boing y reinicio en propuesta original. | I; corredores SVG/Canvas, colisión; adaptar error: ayuda o volver al último punto seguro, no perder todo; GA: llegar a meta. | M |
| A07 Unir puntos con sorpresa / Conecta las constelaciones | Números 1–20 o 1–15; letras a,b,c… en minúsculas; cielo nocturno, revelar animal/dibujo y colorearlo. | I/C; motor de conexiones ordenadas; GA: completar contorno, libre colorear. | B–M |
| A08 Colorear por código de lectura / Colorear por lectura | Zonas con sol, mar, flor, azul, rojo, verde, hoja; paleta de palabras, leer y rellenar. | C/L; ilustraciones SVG con regiones o máscaras; GA: zonas objetivo; libre otras paletas. | M (arte) |
| A09 Simetría en espejo / Espejo mágico | Dibujar mitad de mariposa, robot, casa, escudo o máscara sobre cuadrícula. | C/I; Canvas, espejo automático opcional, guía; GA: terminar dibujo sin juicio artístico. | M |
| A10 Rasca y gana educativo / Rasca y descubre | Dos Canvas/capa gris de polvo estelar, rascar hasta revelar WebP; variante identificar animal en minúsculas entre 3 opciones. | C/I/L; máscara de revelado, porcentaje suficiente; GA: descubrir e identificar si procede. | M |
| A11 Reparto justo | Dos monstruos y seis galletas; dibujar líneas hasta las bocas para repartir por igual. | I; conexiones o arrastre, catálogo; GA: reparto equilibrado. | B |
| A12 Contar y rodear | De 10 manzanas rodear exactamente 7 con un trazo continuo. | I; selección por contorno o toque alternativo, contar inclusiones; GA: cantidad correcta. | M |
| A13 Puente de las piedras mágicas | Río, piedras con palabras en minúsculas, zorro pronuncia «bosque», tocar piedra correcta para saltar. | L/I; selección + animación; usar texto/imagen si no hay voz catalana; GA: cruzar. | B–M |
| A14 Caldero de las sílabas | Burbujas ma, pa, sa, ca; escoger ca-sa según dibujo. | L; selección/ordenación, reutilizable para Monstre; GA: formar palabras. Sin prisa por burbujas móviles. | B |
| A15 Lectura con linterna mágica | Bosque oscuro, mover lápiz para iluminar círculo, encontrar 3 objetos y sus nombres en minúsculas. | I/L; reutilizar Ombres y catálogo; GA: descubrir y asociar nombres. | B–M |
| A16 Ordena la frase encantada | Arrastrar el/zorro/salta a huecos; el personaje ejecuta acción. | L/C; arrastre y composición; conexión con Màquina de fer frases; GA: una o varias frases. | B–M |
| A17 ¿Verdadero o fantasía? | «La luna es de queso» / «el sol da calor»; llevar frase al cofre verdad o sombrero bromas. | L/I; clasificación; distinguir realidad y fantasía, no castigar humor; GA: pequeñas elecciones. | B |
| A18 La lupa del detective | Dos escenas casi iguales, rodear 3 o 4 diferencias con el lápiz. | I; variante del juego publicado, no sustituirlo; GA: diferencias objetivo. | M |
| A19 Pócimas de números | Caldero pide 5 setas y 2 flores; arrastrar cantidades exactas. | I; Bruna, catálogo, conteo/receta; GA: receta preparada. | B |
| A20 Secuencias mágicas | Cristales/símbolos estrella-luna-estrella-luna; dibujar o arrastrar siguiente. | I; selección o arrastre; GA: completar patrones. | B |
| A21 Clasificación en mochilas | Animales, comida, herramientas mezclados; unir a mochila correspondiente. | I/L; etiquetas catálogo + conexiones; GA: clasificar conjunto. | B |
| A22 El peso de la balanza | Arrastrar piedras de números/tamaños diferentes hasta equilibrar balanza inclinada. | I; suma de pesos lógica y animación, sin física real en v1; GA: equilibrio. | B–M |
| A23 Memoria visual con lápiz / memory invertido | Mostrar 4 objetos 5 segundos, taparlos con hojas; ¿dónde estaba la llave? | I; reutilizar memoria/revelado; permitir mirar cuando quiera y empezar sin cuenta atrás; GA: recordar ubicaciones. | B |
| A24 Crea tu propia escena / Sticker Book | Fondo WebP vacío; arrastrar, redimensionar, rotar personajes, dibujar encima con arcoíris, estrellas o fuego. | C; editor por capas sobre INVENTEM, galería; libre o GA: guardar escena para un amigo. | M–A |
| A25 Pizarra de escritura libre con guía | Renglones Montessori: cuerpo, línea central punteada, ascendentes l y descendentes g; zorro dicta palabra. | C/L; Canvas + guías, dictado opcional en catalán, guardar intentos sin reconocimiento obligatorio; libre/GA voluntaria. | B–M |
| A26 Diseña vestido / armadura | Silueta de protagonista, dibujar patrones, rellenar texturas. | C; máscaras y editor; guardar diseño, usar más adelante en armario si se aprueba. | M |
| A27 Completa el dibujo | Círculo o curva inicial, ¿en qué puedes convertirla? Guardar en galería. | C; reutilizar Quadern Màgic; libre o GA: entregar creación. | B |
| A28 Mandalas mágicos | Dibujar con simetría radial 6 u 8 copias, flores/copos. | C; Canvas con transformaciones, libre/calmarse, misión creativa opcional. | B–M |
| A29 Buzón secreto | Cartas cortas en minúsculas del zorro, responder escribiendo o dibujando; expresión emocional. | L/C/mapa; evolucionar cartas y galería; libre y narrativa, no forzar respuesta. | M |
| A30 Excavación arqueológica | Retirar arena con pincel, descubrir fósiles, identificar y reconstruir animal. | I; revelado A10 + piezas/arrastre; GA: fósil reconstruido. | M |
| A31 Ingeniera del bosque | Dibujar puentes, rampas y caminos para que el zorro llegue a lugares inaccesibles; física sencilla. | I/C; primero camino validado por reglas y animación; simulación avanzada A; GA: ruta funcional. | M–A |
| A32 Escuela de hechizos | Reproducir símbolos, espirales, letras y figuras para activar poderes. | L/I; trazado A05 + escuela existente; GA: hechizos activados. | M |
| A33 Jardín de los descubrimientos | Plantar, dibujar canales de agua, observar cómo crecen plantas por cuidados. | I/C; conexiones/estados/animaciones, crecimiento en sesión, sin necesidades diarias; GA: regar/plantar. | M |
| A34 Mi primer cómic | Ordenar viñetas, colocar personajes, bocadillos, escribir palabras. | C/L; editor A24 + secuencias; GA: guardar una historia, libre crear. | M–A |
| A35 El robot dormido | Dibujar conexiones entre piezas de un circuito para despertarlo. | I; grafo lógico y conexiones; GA: circuito conectado. | B–M |
| A36 La música dibujada | Altura, longitud y velocidad del trazo cambian melodía/sonidos. | C; Canvas + síntesis de audio con activación voluntaria; libre/GA: crear melodía. | M |

## 5. Catálogo B — mundos y habitaciones nuevos (16 del archivo)

Cada mundo podría tener ambientación, sonidos, secretos, personajes secundarios y actividades propias. Las microexperiencias pueden vivir primero en salas existentes. El esfuerzo de un mundo completo es mayor que el de sus primeras actividades.

| ID / mundo | Todas las propuestas de interacción | Integración y MVP sugerido | Esfuerzo mundo / MVP |
|---|---|---|---|
| B01 Fábrica de pociones disparatadas | Mezclar líquidos e ingredientes; voz gigante del zorro, muebles flotantes, burbujas gigantes; recetario de descubrimientos. | Escuela/cuina de Bruna, combinaciones JSON; primeras 3 recetas, GA: preparar una. | A / B–M |
| B02 Reino bajo el mar | Explorar, abrir ostras, limpiar tortugas, rescatar objetos hundidos, comunicarse por sonidos, conducir submarino con lápiz. | Pipa/Nàcar si Jose valida, máscara/revelado/arrastre; un fondo submarino inicial. | A / M |
| B03 Pastelería de los imposibles | Amasar, cortar, decorar tartas, pedidos, helados inventados, reacciones cómicas. | Cuina, Restaurant; editor de ingredientes y decoración, GA: pedido. | A / B–M |
| B04 Archipiélago de las nubes | Islas flotantes, nubes con formas, dirigir viento, lluvia, nieve y arcoíris. | Boira si encaja, escena/partículas; laboratorio libre del clima. | A / M |
| B05 Correos interdimensional | Clasificar paquetes, regalos, diseñar sellos, entregar correspondencia, sorpresas absurdas. | Correu del castell + bústia; GA: entregar pedido/carta, libre diseño. | A / B |
| B06 Estación de trenes mágicos | Construir vías, enganchar vagones, transportar pasajeros, destinos secretos y entrada a actividades. | Mapa; grafo de vías + animación, GA: conectar destino. | A / M |
| B07 Guardería de monstruos adorables | Monstruo duerme con tambores, otro come colores, otro estornuda confeti. | INVENTEM/Monstret; combinar necesidades extravagantes y respuesta visual; sin cuidado obligatorio. | A / B–M |
| B08 Máquina del tiempo | Dinosaurios, antiguo Egipto, castillos medievales, ciudades futuristas; personajes/objetos/actividades por época. | Portal o aventuras de cuentos; validar contexto histórico por contenido; una época cada vez. | A / M |
| B09 Teatro de marionetas | Mover personajes con lápiz, decorados, efectos sonoros, obras, grabar propia voz. | INVENTEM/biblioteca; editor de posiciones y turnos, grabación opcional posterior. | A / M |
| B10 Lavandería de calcetines perdidos | Calcetines vivos que escapan, se esconden, atraparlos, encontrar parejas, descubrir destino. | Cartes/Ombres, variantes de objetos; GA: encontrar parejas. | M / B |
| B11 Mundo diminuto | Protagonista y zorro a tamaño hormiga: hoja barco, seta casa, gota lago. | Bosque, transformaciones de escala y nuevo fondo, búsqueda de objetos. | A / M |
| B12 Habitación de los sueños | Caminar techo, cambiar gravedad, peces vuelan, transformar objetos. | Fàbrica dels somnis; transformaciones discretas primero, física opcional futura. | A / M |
| B13 Feria de la luna | Pesca de patitos, aros, máquinas de juguetes, carreras de caracoles, noria panorámica. | Zona lúdica; selección/arrastre/animaciones sin presión o premios aleatorios. | A / M |
| B14 Taller de inventos absurdos | Ruedas, alas, muelles, globos y motores para fabricar y probar vehículos. | INVENTEM; editor por anclajes + resultado según piezas, luego física. | A / M |
| B15 Hotel de criaturas viajeras | Recibir huéspedes, habitaciones y peticiones: cama de hielo pingüino, bañera lava imaginaria dragón. | Catálogo, pedidos y decoración, GA: atender huésped. | A / B–M |
| B16 Biblioteca de libros vivos | Libros puerta a mundos; personajes salen, pierden objetos o piden recuperar fragmentos. | Biblioteca existente y LES AVENTURES DELS CONTES; no alterar estantería/lector aprobados. | A / M |

## 6. Catálogo C — actividades nuevas del archivo: física y experimentación

| ID / actividad | Mecánica | Encaje y misión mínima | Esfuerzo |
|---|---|---|---|
| C01 Circuito de canicas | Construir rampas, túneles, curvas, observar movimiento. | I/C; piezas encajables y trayectoria animada, después física; GA: canica llega. | M–A |
| C02 Globos voladores | Añadir globos a objetos hasta volar equilibrados. | I; reglas de peso/equilibrio, animación; GA: elevar objeto. | M |
| C03 Reacciones en cadena | Fichas de dominó y mecanismos activan otros. | I/C; grafo causal animado; simulación libre más compleja; GA: activar final. | M–A |
| C04 ¿Flota o se hunde? | Lanzar objetos al estanque y ver resultados. | I; propiedades por objeto, animación; GA: experimentar con varios, no inferir física real de fantasía. | B |
| C05 Imán travieso | Mover objetos metálicos con imán controlado por lápiz. | I; distancia y etiqueta material; GA: recuperar objetos. | B–M |
| C06 Torre imposible | Apilar objetos de formas raras sin caer. | I/C; anclajes/estabilidad discreta primero, colisiones reales después; libre o GA: altura objetivo. | M–A |

## 7. Catálogo D — humor y diversión (15 del archivo)

No requieren puntuación ni objetivo educativo. Las metas de misión son opcionales y no deben estropear el juego libre.

| ID / actividad | Mecánica | Integración / posible final | Esfuerzo |
|---|---|---|---|
| D01 Máquina de caras | Combinar ojos, bocas, narices, peinados absurdos. | C; piezas SVG/PNG sobre base, guardar cara. | B–M |
| D02 Zorro bailarín | Elegir movimientos para coreografías. | C/mapa; animaciones CSS encadenadas, reproducir baile. | B–M |
| D03 Atrapa los pedos de colores | Explotar nubes con ruidos graciosos. | I/libre; partículas y toque, sin tiempo; objetivo opcional. | B |
| D04 Monstruo hambriento | Lanzar comidas disparatadas, reacciones. | C/I; selección/arrastre + estados, Monstret si autorizado; no duplicar Monstre de palabras. | B |
| D05 Guerra de almohadas | Lanzar almohadas virtuales con zorro. | I/libre; toque/arrastre y trayectoria suave, humor no competitivo. | M |
| D06 Sombrero infinito | Sacar objetos inesperados de sombrero. | I/libre; catálogo, revelado; GA: encontrar objeto pedido si procede. | B |
| D07 Máquina de voces | Transformar sonidos en voces de robot, monstruo o ratón. | C; audio pregrabado/efectos primero, micrófono opcional posterior; sin envío externo. | M–A |
| D08 Fiesta de disfraces | Mezclar personajes, trajes y accesorios ridículos. | C; A24/armario, guardar disfraz. | M |
| D09 Suelo es lava | Moverse por plataformas/muebles sin tocar suelo. | I; caminos por nodos, ayuda y sin reinicio punitivo. | M |
| D10 Pulpo cosquilloso | Tentáculos con reacciones distintas. | I/mapa; hotspots y animaciones; libre descubrir. No asumir que el pulpo sea Nus. | B–M |
| D11 Fantasma asustadizo | Sorprender fantasma que teme todo. | I; toque y escondites, humor amable. | B |
| D12 Invasión de patitos | Capturar patitos en lugares inesperados. | I; objetos y hotspots de Diferències; GA: localizarlos. | B |
| D13 Estornudo mágico | Estornudos transforman objetos de habitación. | I/C; combinaciones y animaciones; libre. | B–M |
| D14 Gelatina gigante | Estirar, aplastar, deformar gelatina. | C/calma; SVG/Canvas deformable; libre. | M |
| D15 Concurso de caras raras | Reproducir expresiones eligiendo ojos y bocas. | C/I; D01 con modelo, sin concurso real; GA: recrear expresión o inventarla. | B–M |

## 8. Catálogo E — habilidad con lápiz (15 del archivo)

| ID / actividad | Mecánica | Integración / final | Esfuerzo |
|---|---|---|---|
| E01 Peluquería de monstruos | Cortar, peinar, teñir pelo virtual. | C; máscaras, gestos, piezas; guardar peinado. | M |
| E02 Pesca magnética | Mover caña y capturar peces. | I/B02; arrastre, distancia y animación; GA: rescatar/capturar objetivos. | M |
| E03 Cirugía de juguetes | Reparar peluches y juguetes con herramientas virtuales. | I/C; hotspots, secuencia, herramientas; sin procedimiento médico real. | B–M |
| E04 Esculturas de hielo | Tallar retirando capas. | C; máscaras/revelado; guardar figura o descubrirla. | M |
| E05 Cortar papel | Recortar siluetas por recorrido. | C; trazado con tolerancia y SVG máscara; GA: completar contorno. | M |
| E06 Coser botones | Pasar hilo virtual por agujeros. | C/I; conexiones ordenadas, sin física del hilo inicial; GA: coser botón. | B–M |
| E07 Lanzamiento de cometas | Controlar cometa evitando obstáculos. | I; camino y animación, viento opcional; GA: alcanzar punto. | M |
| E08 Hilo de la araña | Construir telaraña conectando apoyos. | I/C; motor conexiones A07; GA: unir nodos, libre crear. | B |
| E09 Burbujas de jabón | Longitud/velocidad del trazo crean burbujas. | C/sensorial; partículas y Canvas, libre. | M |
| E10 Grúa de juguetes | Recoger y colocar objetos mediante grúa. | I; arrastre con anclajes, animación; GA: colocar pedido. | M |
| E11 Limpiar ventanas mágicas | Retirar suciedad, descubrir escenas sorpresa. | I; revelado A10; GA: descubrir imagen. | B–M |
| E12 Alfarero | Moldear barro con lápiz. | C; perfil SVG/Canvas ajustable, guardar vasija; 3D real no necesario. | M–A |
| E13 Escultor de arena | Construir castillos y figuras sobre arena. | C; sellos y piezas, libre; simulación granular avanzada. | M–A |
| E14 Circuito eléctrico | Conectar componentes y encender luces. | I; A35, grafo lógico virtual, GA: iluminar. | B–M |
| E15 Cortador de frutas | Cortar frutas virtuales y hacer zumos. | C/cuina; gesto de corte, cambio de sprite y mezcla; GA: preparar zumo. | M |

## 9. Catálogo F — imaginación y construcción (6 del archivo)

| ID / actividad | Mecánica | Integración / final | Esfuerzo |
|---|---|---|---|
| F01 Creador de criaturas | Combinar partes animales, nombre, descubrir comportamiento. | C; INVENTEM ya existe; ampliar piezas y reacciones, no reconstruir. | M |
| F02 Mi pequeña ciudad | Colocar casas, caminos, tiendas, parques, habitantes que interactúan. | C; rejilla y editor, guardar ciudad; interacciones por reglas, simulación posterior. | A |
| F03 Arquitecta de casas | Diseñar habitaciones y casas para tamaños de personajes. | C; editor A24, reglas de tamaño; GA: casa para amigo, libre decorar. | M–A |
| F04 Diseña tu montaña rusa | Dibujar recorrido y ver al zorro viajar. | C/I; spline/camino animado sin física inicial; GA: recorrido conectado. | M–A |
| F05 Fabricante de planetas | Elegir habitantes, colores, océanos y propiedades. | C; capas, catálogo, guardar planeta; ampliar a astronomía. | M |
| F06 Cocina sin reglas | Pizzas de caramelos, bocadillos gigantes, recetas inventadas. | C/cuina; combinaciones B01/B03, libre; GA: regalar creación. | B–M |

## 10. Catálogo G — investigación y misterio (12 del archivo)

| ID / actividad | Mecánica | Integración / final | Esfuerzo |
|---|---|---|---|
| G01 ¿Quién se ha comido la tarta? | Pistas y descubrir personaje responsable. | I; biblioteca/cuina, datos de pistas, GA: resolver misterio. | B–M |
| G02 Sonido misterioso | Escuchar ruido e identificar procedencia. | I; audio local + selección, alternativa visual; GA: identificar. | B–M |
| G03 Caja de rayos X | Siluetas de objetos ocultos dentro de cajas. | I; Ombres + objetos, GA: identificar. | B |
| G04 Museo de objetos extraños | Adivinar usos de objetos desconocidos. | I/L; catálogo y opciones ilustradas; aceptar varios usos creativos cuando proceda. | B |
| G05 Detective de colores | Mezclar colores para reproducir muestra. | I/C; reglas de mezcla comprensibles y tolerancia, GA: aproximar. | B–M |
| G06 Mapa invisible | Herramientas revelan caminos secretos. | I; máscara, hotspots, Mapa secret; GA: revelar ruta. | M |
| G07 Animal camuflado | Localizar criaturas confundidas con paisaje. | I; fondos, superposiciones, Ombres/Diferències; GA: localizarlas. | B–M |
| G08 Mensaje cifrado | Interpretar símbolos simples y revelar mensaje. | L/I; tabla de equivalencias, selección; GA: descifrar. | B |
| G09 Máquina averiada | Encontrar pieza que impide funcionar. | I; selección, arrastre, causa-efecto; GA: reparar. | B–M |
| G10 Huevo desconocido | Pistas para averiguar qué criatura nace. | I; retratos, acertijo visual, revelado. | B |
| G11 Detective de olores imaginarios | Asociar flores, comidas y objetos con olores posibles. | I/L; categorías y narración, no pretender emitir olores reales; varios válidos. | B |
| G12 Microscopio mágico | Ampliar objetos cotidianos y ver detalles ocultos. | I; lente y recursos macro ilustrados; GA: descubrir detalle. | M (arte) |

## 11. Catálogo H — lectura que no parece ejercicio (10 del archivo)

| ID / actividad | Mecánica | Integración / final | Esfuerzo |
|---|---|---|---|
| H01 Restaurante de dragones | Leer pedidos y preparar platos. | L/cuina; variante Restaurant dels embulls, no juego duplicado; GA: servir pedido. | B–M |
| H02 Mando mágico | Leer «salta», «gira», «duerme» y controlar al zorro. | L; selección y animaciones, Encanteris; GA: ejecutar secuencia. | B |
| H03 Palabras que cobran vida | Completar palabra y aparece significado animado. | L; Monstre/Ploma màgica, catálogo; GA: formar palabras. | B–M |
| H04 Tienda de juguetes | Leer etiquetas y encontrar juguetes pedidos. | L/I; Maleta/Correu; GA: localizar y entregar objetos. | B |
| H05 Ascensor misterioso | Botones con palabras llevan a destinos. | L/mapa; navegación/escenas, objetivo opcional; no sustituir mapa. | B–M |
| H06 Radio de los animales | Escuchar conversaciones e identificar interlocutor. | L/I; audio y retratos, apoyo escrito opcional; GA: reconocer voz. | M (audio) |
| H07 Libro de los disparates | Cambiar palabra de una frase, representar escena absurda. | L/C; Màquina de fer frases, editor; GA: crear disparate. | B–M |
| H08 Monstruo que habla al revés | Escuchar palabras/frases desordenadas y ayudar a expresarse. | L; ordenar sílabas/palabras, audio opcional; GA: reconstruir. | B–M |
| H09 Máquina de nombres | Inventar nombres de criaturas con letras/sílabas. | L/C; A14 y F01; guardar nombre libre. | B |
| H10 Directora de cine | Elegir instrucciones escritas, personajes representan escena. | L/C; H02/A34/B09, guion simple; GA: reproducir escena. | M |

## 12. Zorro EN ROSSET — compañero y personaje del universo

No es un tutor que vigila ni una mascota que depende de conectarse. Mantener su apariencia y personalidad validadas. Probar primero microinteracciones, no un sistema permanente omnipresente que distraiga de las cartas o sustituya a los amigos. Las acciones de cuidado son voluntarias, sin hambre, enfermedad o tristeza por ausencia. Celebra el esfuerzo, no solo aciertos. Puede pedir ayuda y equivocarse deliberadamente para que la niña le enseñe algo que ya sabe.

### 12.1 Ideas del primer texto

| ID | Función y variante | Integración / esfuerzo |
|---|---|---|
| Z01 | Respiración y parpadeo sutiles, ejemplo scaleY(1.03) cada 3 s; parpadeo real requiere sprite/arte. | CSS, respetar movimiento reducido y lectura; B–M. |
| Z02 | Estado normal/feliz/pensativo, saltito/rebote de alegría, temblor si frío, estrellas al tocar. | Transformaciones CSS o 3 variantes aprobadas; B–M. |
| Z03 | Easter egg de cosquillas/toques, sonido gracioso, corazones y frase de ánimo aleatoria. | Hotspot, animación local y audio opcional; B. |
| Z04 | Guía: tras 15 s sin tocar, aparece con pista, pata o destello hacia respuesta. | La inactividad no demuestra dificultad; mejor botón de pista o sugerencia discreta configurable, sin revelar solución automáticamente. M. |
| Z05 | Bocadillos con efecto máquina de escribir, mayúscula/minúscula según nivel y voz. | Mostrar texto completo de inmediato para no dificultar lectura; animación opcional fuera del texto; voz manual. B–M. |
| Z06 | Recordar actividades anteriores y conversaciones, celebrar esfuerzo. | Progreso local y guiones por contexto, sin IA externa. B–M. |
| Z07 | Acariciar, alimentar y cepillar con lápiz, accesorios y disfraces. | Hotspots/arrastre, editor; libre, sin obligaciones. M. |
| Z08 | Chistes, adivinanzas, curiosidades, palabras absurdas. | JSON de diálogos aprobados; L/mapa; B. |
| Z09 | Ella enseña al zorro cuando se equivoca. | Reutilizar juegos con guion invertido, feedback divertido. B–M. |
| Z10 | Se duerme tras rato sin actividad, deja mensajes sorpresa en su casa. | Estado visual temporal, mensajes accesibles luego; B–M. |

### 12.2 Los 15 comportamientos adicionales del archivo

| ID / rol | Acción exacta propuesta | Motor / esfuerzo |
|---|---|---|
| Z11 Imitador | Reproduce movimientos que ella dibuja. | Trayectoria + animación, M. |
| Z12 Explorador | Descubre puertas o pasadizos. | Hotspots/eventos, B. |
| Z13 Fotógrafo | Fotografías virtuales de momentos divertidos. | Captura de escena propia, galería; M. |
| Z14 Bromista | Se esconde tras interfaz o boca abajo. | CSS/capas; no ocultar botones, B. |
| Z15 Detective | Sigue rastros con olfato imaginario. | Caminos/pistas, B–M. |
| Z16 Parlanchín | Inventa palabras y pregunta significado. | JSON + respuesta creativa, B. |
| Z17 Inventor | Presenta inventos de resultado inesperado. | Combinaciones/animación, M. |
| Z18 Actor | Interpreta personajes según mundo. | Estados/diálogos y disfraces, M. |
| Z19 Dibujante | Empieza dibujo, ella lo continúa. | A27, B. |
| Z20 Invisible | Solo huellas, localizarlo. | Trazado/búsqueda, B–M. |
| Z21 Mensajero | Lleva objetos entre habitaciones y amigos. | Correu/estados, M. |
| Z22 DJ | Mezcla ritmos, sonidos y efectos. | Audio, M. |
| Z23 Curioso | Interactúa con nuevos elementos. | Eventos y combinaciones, B–M. |
| Z24 Acróbata | Volteretas y movimientos encadenables. | D02, B–M. |
| Z25 Aventurero | Usa herramientas elegidas de mochila. | Herramientas/contexto, M. |

### 12.3 Seis poderes (reutilizables, no consumibles ni energía)

| Poder | Efecto | V1 / esfuerzo |
|---|---|---|
| ZP01 Hielo | Congela temporalmente agua/objetos. | Cambio de estado en escenas concretas, B–M. |
| ZP02 Vuelo | Acceder a lugares altos. | Ruta animada, B–M. |
| ZP03 Luz | Iluminar cuevas y revelar nocturnos. | Ombres/máscara, B–M. |
| ZP04 Miniaturización | Interior de objetos diminutos. | Escena B11, M. |
| ZP05 Fantasma | Atravesar paredes mágicas determinadas. | Portal/hotspot, B–M. |
| ZP06 Teletransporte | Viajar por portales. | Navegación existente, B. |

### 12.4 Mochila de aventuras — 12 herramientas reutilizables

| ID / herramienta | Utilidad | V1 / esfuerzo |
|---|---|---|
| ZT01 Lupa | Examinar objetos diminutos. | Zoom/máscara G12, M. |
| ZT02 Prismáticos | Observar lugares lejanos. | Vista alterna/hotspot, B. |
| ZT03 Grabadora | Capturar sonidos del universo. | Seleccionar sonidos existentes, grabación real posterior; M. |
| ZT04 Varita | Activar objetos encantados. | Reglas de escena, B. |
| ZT05 Cámara | Fotografiar descubrimientos. | Captura virtual, M. |
| ZT06 Cuerda | Recuperar objetos inaccesibles. | Conectar/arrastrar, B–M. |
| ZT07 Paraguas | Proteger de lluvias disparatadas. | Estado/animación, B. |
| ZT08 Aspiradora mágica | Recoger pequeños objetos. | Proximidad/selección, B–M. |
| ZT09 Detector de tesoros | Descubrir elementos ocultos. | Pistas/máscara, B–M. |
| ZT10 Mando del tiempo | Rebobinar animaciones determinadas. | Secuencia reversible, M. |
| ZT11 Traductor animal | Comprender criaturas. | Mostrar diálogo, B. |
| ZT12 Llave cambiante | Adoptar formas para abrir puertas. | Transformación/reglas, B–M. |

La gracia es descubrir usos inesperados de una misma herramienta en diferentes zonas. No construir un inventario complejo hasta que haya varios usos reales. No bloquear rutas básicas por recompensas que aún no se hayan obtenido.

### 12.5 Seis compañeros secundarios de la fuente (conceptos, no nombres ni diseños aprobados)

- Dragón torpe: estornuda humo de colores.
- Robot curioso: no entiende costumbres humanas.
- Búho despistado: pierde sus cosas.
- Ajolote risueño: se ríe de casi todo.
- Fantasma tímido: se esconde cuando lo miran.
- Nube viajera: cambia de forma constantemente.

Actividades, expresiones, sonidos y misiones propias. Antes de añadir, ver si un personaje canónico puede asumir el concepto: Pipa, Mussol, dragones y Boira ya existen, pero no adjudicarles rasgos no aprobados. B–M para diálogo/estado con retrato existente; M–A con nuevo arte y mecánicas.

## 13. LA GRAN AVENTURA — expansión narrativa

Conservar la versión publicada como piloto de tres cartas libres. La fuente propone una Gran Aventura Diaria modular, de 10–15 min en su ejemplo, y cadena automática de juegos con gema y `onComplete()`. **No adoptar esas condiciones automáticamente:** se traduce a la arquitectura existente de misiones, estrellas, retorno, orden libre y ritmo sin calendario. Una historia lineal o ramificada encaja también en LES AVENTURES DELS CONTES. El objetivo es dar sentido a las actividades: no son juegos que se encadenan porque sí.

### 13.1 Ejemplo del primer texto: El misterio de las estrellas perdidas

Carta misteriosa del zorro → huellas del bosque (A05) → río encantado (problema matemático A11/A19/A22) → constelación perdida (A07) → diseñar y colorear una estrella (A08/A27) → estrella propia permanente en el cielo. Ejemplo de 5 partes, no la nueva cantidad aprobada de misiones. Puede adaptarse a tres cartas o una historia larga. Esfuerzo M–A según motores y persistencia visual. Componer plantillas, personajes, escenarios y objetivos mediante JSON/JS; no hace falta IA generativa ni API externa.

### 13.2 Doce formatos de aventura de la fuente

| ID / formato | Ejemplo conservado | Encaje |
|---|---|---|
| AV01 Expedición | Isla recién descubierta. | Exploración/carta, M. |
| AV02 Rescate | Ayudar criatura atrapada. | Ruta/objetos, B–M. |
| AV03 Investigación | Relojes que van hacia atrás. | Pistas, M. |
| AV04 Construcción | Vehículo para otro mundo. | Inventos, M–A. |
| AV05 Celebración | Fiesta sorpresa. | Pedidos/decoración, M. |
| AV06 Comedia | Hechizo fallido. | Combinaciones, B–M. |
| AV07 Supervivencia imaginaria | Refugio ante lluvia de caramelos. | Construcción sin peligro real ni tiempo, M. |
| AV08 Infiltración divertida | Fábrica sin despertar robots dormidos. | Ruta tranquila, sin alarma punitiva, M. |
| AV09 Viaje | Preparar equipaje y destino. | Maleta/mapa, B–M. |
| AV10 Transformación | Convertirse temporalmente en otro personaje. | Estados y arte, M. |
| AV11 Exploración libre | Escenario sin objetivos. | EXPLORA LLIUREMENT, no misión forzada, B–M. |
| AV12 Cooperativa | Retos con mamá o papá. | JUGAM JUNTS, M. |

### 13.3 Diez historias completas del archivo + cómo componerlas

| ID / título | Trama y acciones que deben conservarse | Motores/recursos y alcance |
|---|---|---|
| AH01 El día que todo se puso del revés | Gravedad cambia; recuperar muebles flotantes, caminar techo, reparar máquina. | B12/G09/transformaciones; M–A. |
| AH02 Un dragón demasiado grande | No cabe en casa; construir cama, preparar comida y buscar solución. | F03/H01/tamaños; M. |
| AH03 El planeta que perdió su color | Viaje en nave, aterrizar, mezclar colores y devolver alegría. | F05/G05/escena; M. |
| AH04 Tormenta de caramelos | Recoger caramelos, desatascar caminos, investigar fábrica de nubes. | B04/A06/selección; M. |
| AH05 ¡Hay demasiados zorros! | Máquina lo multiplica; copias con personalidades, identificar original. | D01/G01/estados; M. No inventar nuevos personajes permanentes por error. |
| AH06 Cumpleaños del pulpo | Ocho regalos, decorar sala submarina, tarta y fiesta. | B02/B03/B05/A24; M–A. |
| AH07 Secreto de la mochila | Civilización diminuta dentro de mochila. | B11/ZT/escenas; M–A. |
| AH08 Rebelión de los juguetes | Juguetes organizan vacaciones; preparar transporte y destino. | B06/B14/A21; M. |
| AH09 Reino que perdió sus sonidos | Recuperar sonidos, construir instrumentos, devolverlos a su lugar. | G02/Z22/A36/conexiones; M–A. |
| AH10 La luna viene de visita | Baja del cielo, pasa un día con protagonista; mostrar universo y ayudarla a volver. | Mapa/A07/narrativa; M. |

### 13.4 Historia ramificada: El misterio del camino desaparecido

En Rosset descubre que el camino a casa ha desaparecido. Tres opciones reales: entrar en cueva brillante, seguir río o subir colina. Cada ruta puede tener un reto y desenlace distinto. No generar historias con IA; árbol/grafo de nodos escrito y aprobado, estados claros y retorno posible, sin decisiones malas o pérdida de progreso. M para ramas pequeñas, A para muchas historias y variantes. Conservar esta idea independiente del formato actual de tres cartas.

### 13.5 Integración técnica de futuras misiones (recomendación a Cursor)

Cada actividad debe declarar su id, familia, entrada libre, objetivo parametrizable, recursos, nivel, duración orientativa sin límite, evento de inicio y punto inequívoco de final. Una actividad puede ser creativa con final «guardar/entregar» y no tener evaluación. Usar el sistema existente de instancias y `activitatCompleta`, no introducir otro `onComplete()` global ni una arquitectura paralela. El `config = { dificultad: 1, modoAventura: true }` del texto es un ejemplo conceptual; Cursor decidirá la interfaz real y usará el mismo sessionId de la misión durante toda la ejecución. Modo libre: rondas o niveles elegibles; modo misión: objetivo concreto y breve. No finalizar si no coincide instancia, modo, sesión, actividad, nivel/escenario y objetivo. Una sola recompensa, persistencia antes de celebrar, retorno a hub, conservar misiones completadas al abandonar o recargar. No alterar juego libre. Sin saltos automáticos: la niña decide cuándo continuar. Probar orden variable y futura expansión sin imponer que todo tenga 3 estrellas o 4 niveles.

## 14. Objetos mágicos que modifican el mundo (14 del archivo)

| ID / objeto | Efecto | V1 / esfuerzo |
|---|---|---|
| O01 Dado de la locura | Transformación divertida del escenario. | Reglas explícitas, no lootbox, B–M. |
| O02 Reloj al revés | Animaciones retroceden. | ZT10, M. |
| O03 Gafas de los secretos | Revelan cosas invisibles. | Máscara/hotspot, B. |
| O04 Pincel encantado | Da vida temporal a lo dibujado. | Animar dibujo como sprite, M. Reconocer significado automático no requerido. |
| O05 Espejo contrario | Invierte escenario horizontal. | Transformar escena y coordenadas, no texto, M. |
| O06 Campana musical | Convierte objetos en instrumentos. | Mapear sonidos, M. |
| O07 Mando gravitatorio | Cambia dirección de caída. | Estados animados M; física general A. |
| O08 Paraguas de colores | Cambia colores al tocar. | Capas SVG/estados, B–M. |
| O09 Alfombra viajera | Visitar escenarios desde aire. | Animación de mapa, M. |
| O10 Caja de ecos | Repite sonidos capturados. | ZT03/audio, M. |
| O11 Goma mágica | Borra elementos especiales y revela secreto. | Máscara A10, B–M. |
| O12 Antena interplanetaria | Mensajes de otros mundos. | Buzón/correo JSON, B. |
| O13 Cubo transformador | Versiones pequeñas o gigantes de objetos. | Escala y lógica de hotspots, B–M. |
| O14 Puerta portátil | Acceso a habitaciones especiales. | Navegación/contexto, B–M. |

## 15. Universo vivo — habitaciones y consecuencias permanentes

### 15.1 Cuatro espacios del primer texto y su relación con la base

| ID | Espacio | Consecuencia / integración / esfuerzo |
|---|---|---|
| U01 Bosque de las palabras | Árboles recuperan hojas y flores al hacer lectura. | Bosque existente; persistir hitos y superponer ilustraciones, M (arte). |
| U02 Observatorio de descubrimientos | Coleccionar conocimientos, experimentos, curiosidades. | Llibre de les aventures/bestiario; ficha al descubrir, M. |
| U03 Taller de la imaginación | Exponer dibujos y creaciones. | Ampliar INVENTEM y galería, M. |
| U04 Casa del zorro | Refugio decorable, mensajes y personalización. | Nueva sala solo tras aprobación, editor A24/F03, M–A. |

No sustituir estrellas actuales por puntos: añadir consecuencias visibles con sentido (hojas, flores, cielo, objetos, decoración, escenas). El estado permanente no debe obligar a jugar. Distinguir recuerdo permanente de efecto temporal.

### 15.2 Habitaciones interactivas

Tocar lámpara y encenderla; abrir cajón; mover cortinas; llamar por teléfono a otro personaje; descubrir a alguien bajo alfombra. El escenario se juega por sí mismo, no es un menú con fondo bonito. Reutilizar hotspots existentes y estados por objeto. B para una interacción, M–A para una sala rica y arte en capas. Los elementos interactivos no deben bloquear controles ni distorsionar el dibujo aprobado.

### 15.3 Ocho combinaciones secretas

| Combinación | Resultado de la fuente |
|---|---|
| Sombrero + ventilador | Sale volando el sombrero. |
| Hielo + dragón | Nube de vapor. |
| Semilla + agua mágica | Planta gigantesca. |
| Radio + fantasma | Fantasma baila. |
| Imán + robot | Pierde tornillos. |
| Globo + mochila | Mochila flota. |
| Linterna + cristal | Arcoíris. |
| Queso + puerta diminuta | Sale ratón a buscarlo. |

Reglas declarativas JSON (dos ids, requisitos, resultado/animación, si se recuerda). B–M por conjunto; no simulación general. Las reglas de ficción no deben presentarse como ciencia real.

### 15.4 Diez eventos ambientales (repetibles y nunca perdidos por ausencia)

Barco volador cruza cielo; criatura llama a ventana; lluvia de burbujas; hablan en rima; muebles bailan; puerta a habitación inesperada; visitante de otro planeta; espectáculo improvisado; todos con sombreros disparatados; banda animal toca música por pueblo. Motor simple de eventos contextuales, disparados al explorar y sin interrupciones de lectura. B–M por evento, más arte/audio si hace falta. No notificaciones ni cuenta atrás de disponibilidad.

## 16. Actividades fuera de la pantalla (14 del archivo)

Pueden llegar como cartas narrativas de familia, no exigen fotos, sensores ni verificación de su realización. Una aventura digital puede terminar con una invitación real y finalizar ahí, sin volver a la tablet. La mayoría son B en software; el adulto prepara, acompaña y supervisa lo necesario.

| ID / propuesta | Actividad original | Integración |
|---|---|---|
| R01 Expedición por casa | Encontrar 3 objetos redondos reales. | Carta de exploración. |
| R02 Safari de colores | Localizar objetos de un color. | Carta/pista visual. |
| R03 Arquitecta real | Construir con LEGO estructura propuesta por zorro. | Diseño/pista impresa o visual. |
| R04 Caja misteriosa | Objeto real en caja y adivinar. | Juego familiar. |
| R05 Recetas familiares | Preparar receta sencilla con adulto. | Restaurant/cuina, seguridad y supervisión. |
| R06 Misión naturaleza | Observar hoja, flor o piedra durante paseo. | Bosque/diario. |
| R07 Baile secreto | Secuencia de movimientos fuera de pantalla. | Zorro bailarín. |
| R08 Teatro de sombras | Figuras con manos y linterna real. | Ombres/teatro, adulto. |
| R09 Exploradora de sonidos | Escuchar sonidos habitación. | G02, sin grabar. |
| R10 Búsqueda del tesoro | Pistas escondidas por padres. | Mensaje personalizado. |
| R11 Construcción de marionetas | Personaje de papel. | Teatro/manualidad con supervisión. |
| R12 Diario de exploración | Incorporar dibujos en papel. | Diario real o registro manual; digitalización opcional privada. |
| R13 Experimentos familiares | Experimentos sencillos y seguros supervisados. | Carta informativa validada por adulto. |
| R14 Misión de los abrazos | Gestos de cariño en familia. | Invitación voluntaria; respetar consentimiento, sin premio por contacto. |

## 17. Rincones especiales para jugar sin objetivos (6 del archivo)

| ID / rincón | Experiencia | Integración / esfuerzo |
|---|---|---|---|
| Q01 Calma | Observar peces, mover luces, escuchar lluvia, ondas de agua. | Libre; animación suave y audio opcional, B–M. |
| Q02 Cabaña de emociones | Elegir cómo se siente, expresarlo con personajes, colores y escenarios. | C; sin diagnósticos, sin guardar datos íntimos por defecto, M. |
| Q03 Pequeño cine | Ver escenas creadas con personajes. | Reproducir editor/galería, M. |
| Q04 Hoguera de historias | Cuentos narrados y sonidos nocturnos. | Biblioteca, audio opcional, M (grabación). |
| Q05 Habitación sensorial | Líquidos, partículas, arena, luces, burbujas. | Canvas y límites de rendimiento, M–A. |
| Q06 Sala de movimiento | Hacer saltar y rebotar personajes sin puntuación. | Animaciones simples B–M; física libre A. |

## 18. JUGAM JUNTS — compartir tablet con la familia

Mantener modo familiar local, sin cuentas ni perfiles separados. No convertirlo en competición obligatoria.

| ID / juego | Dinámica original | Reutilización / esfuerzo |
|---|---|---|---|
| J01 Dibujo por turnos | Cada uno añade parte sin saber qué hará el otro. | Quadern + turnos/capas, B–M. |
| J02 Adivina mi dibujo | Uno dibuja, otro adivina. | Quadern, turnos manuales, B. |
| J03 Historias encadenadas | Cada uno elige qué pasa después. | Narrativo/cómic, M. |
| J04 Batalla de inventos | Construir dos vehículos, comprobar funcionamiento. | B14; comparar sin ganador obligatorio, M–A. |
| J05 Director y explorador | Uno ve instrucciones, otro controla personaje. | Roles por turnos y pistas, M. |
| J06 Tres en raya mágico | Tablero con personajes. | Rejilla/turnos, B. |
| J07 Restaurante familiar | Uno prepara pedidos, otro cliente. | H01/Restaurant, B–M. |
| J08 Carrera cooperativa | Cada persona controla parte del mismo vehículo. | Preferir turnos/controles separados simples; multitouch real a probar, M–A. |
| J09 Monstruo compartido | Cada persona diseña una parte. | INVENTEM, B–M. |
| J10 Escape room familiar | Resolver misterios juntos. | G01/G08/hotspots, M. |
| J11 Memory por turnos (hoja de ruta anterior) | Compartir tablero con elección alterna. | Cartes, B–M. |
| J12 Adivinar objeto (hoja de ruta anterior) | Pistas orales/visuales y selección. | Catálogo, B. |

**Personaje secreto de papá o mamá (fuente):** panel adulto para preparar misión propia, mensaje de voz, pista escondida, fotografía familiar o felicitación personalizada que aparezca dentro del universo. Valor personal alto, esfuerzo M–A según contenido, edición y privacidad. Empezar por texto local validado, sin subir nada familiar a GitHub. La posibilidad de fotos no revoca la regla vigente de no fotos reales de la niña. Grabación/foto requieren autorización específica y pruebas; no activar cámara o micrófono por defecto.

## 19. Recompensas con utilidad y memoria

El cofre de agradecimiento de los tres amigos con pieza nueva para INVENTEM es la propuesta ya debatida (`P-GRAN-INVENTEM`), todavía pendiente. Alas (mariposa/dragón), colas, cuernos, antenas, colores, sombreros, accesorios y decoraciones. No implementar ni convertir en bloqueo de opciones básicas.

La fuente amplía el catálogo de recompensas. Conservar las doce:

| ID / recompensa | Uso futuro | Encaje / esfuerzo |
|---|---|---|
| RW01 Sonido nuevo | Usarlo en historias. | Audio/galería, M. |
| RW02 Animación | Enseñar movimiento al zorro. | D02, B–M. |
| RW03 Ingrediente mágico | Descubrir recetas. | B01/B03, B. |
| RW04 Herramienta | Abrir posibilidades de exploración. | ZT, M. |
| RW05 Efecto visual | Nuevos pinceles. | Quadern, B–M. |
| RW06 Pieza de construcción | Fabricar objetos. | INVENTEM/B14, M. |
| RW07 Semilla extraña | Planta fantástica. | A33, B–M. |
| RW08 Canción | Reproducir en habitaciones. | Audio, M. |
| RW09 Visitante | Incorporar personaje. | Catálogo/escena, M. |
| RW10 Fragmento de historia | Amplía mundo. | Biblioteca/narrativo, B–M. |
| RW11 Billete de viaje | Destino adicional. | Mapa, M. |
| RW12 Nueva interacción | Hacer algo nuevo en escena conocida. | Hotspots/estados, B–M. |

Más consecuencias del primer texto: estrella propia en cielo, hojas y flores del bosque. Persistir por id, una concesión por instancia, compatible con backup. Nada caduca, nada se pierde por ausencia, sin cajas de pago, rachas, gemas como economía ni premios aleatorios para alargar sesión. Las estrellas ya aprobadas sirven para representar avance, no moneda. Las sorpresas narrativas pueden ser repetibles.

## 20. Celebraciones personalizadas y largo plazo

| Idea de la fuente | Desarrollo posible / esfuerzo |
|---|---|
| Cumpleaños | Fiesta personalizada de habitantes; contenido opcional, B–M. |
| Tradiciones | Mallorca, Sant Antoni, Sant Jordi; guion y arte propios, B–M. |
| Vacaciones | Playa, viajes, lugares visitados; contenido familiar privado, B–M. |
| Navidad | Preparar regalos, decorar, ayudar personajes, B–M. |
| Día Internacional de los Zorros | Fiesta inventada, B–M. |
| Fiesta de Calcetines Desparejados | B10, humor, B. |
| Festival de Inventos que No Sirven para Nada | B14, exposición, M. |
| Bestiario mágico | Enciclopedia de animales/criaturas descubiertos; Llibre dels amics, M. |
| Mi museo | Galería permanente de dibujos, U03, M. |
| Cuentos interactivos | Decisiones cambian final, AV/AH, M–A. |
| Estaciones del universo | Escena cambia con época del año, capas y arte, M. |
| Armario mágico | Personalizar protagonista y zorro, A26/D08/Z07, M. |
| Colecciones | Minerales, hojas, conchas, estrellas, objetos especiales, M. |

Eventos estacionales y fiestas no desaparecen si no entra en la fecha. Acceso por descubrimiento o álbum, sin calendario obligatorio. No cambiar el mapa aprobado para cada festividad sin decisión de Jose.

## 21. Aprendizaje adaptativo, lectura y evolución — propuesta, no evaluación

El texto inicial propone guardar cada habilidad por separado y ajustar automáticamente sin que parezca un examen. La hoja de ruta vigente ya contempla dificultad **por capacidad, no por edad**, cuatro nombres de niveles (EXPLORADORA, AVENTURERA, INVESTIGADORA, MESTRA DE LA MÀGIA), y gustos locales sin evaluación. Empezar por niveles configurables y observación de Jose, no por algoritmo que juzga. Si se estudia adaptación automática, transparente para adulto, fácil de desactivar, no cambiar a mitad de misión, sin inferir diagnóstico, inteligencia, capacidad escolar ni etiquetas permanentes. El error y la inactividad no son evidencia suficiente.

| Habilidad | Inicial → ampliación del primer texto |
|---|---|
| Lectura | Asociar letras → comprender frases. |
| Escritura | Repasar trazos → escribir palabras. |
| Matemáticas | Contar hasta 5 → sumas/restas. |
| Lógica | Series de dos elementos → patrones complejos. |
| Memoria | Recordar 2 objetos → secuencias. |
| Precisión | Caminos anchos → estrechos. |
| Atención | Encontrar un objeto → diferencias. |

Evolución orientativa del archivo (no etapas que deba alcanzar):

| Mundo | 5–6 | 7–8 | 9–10 |
|---|---|---|---|
| Pastelería | Decorar tartas | Seguir recetas | Presupuestos |
| Trenes | Colocar vías | Planificar rutas | Redes ferroviarias |
| Pociones | Mezclar | Interpretar recetas | Proporciones |
| Planetas | Personalizar | Astronomía | Simular sistemas planetarios |
| Teatro | Mover personajes | Escribir diálogos | Películas animadas |
| Detective | Pistas visuales | Acertijos | Deducciones |
| Inventos | Combinar piezas | Mecanismos | Programar comportamientos |
| Ciudad | Colocar edificios | Gestionar servicios | Planificar recursos |
| Mundo marino | Explorar animales | Ecosistemas | Cadenas alimentarias |
| Máquina del tiempo | Dinosaurios | Civilizaciones | Misiones históricas |

También se plantean catalán y castellano como opciones independientes: se conserva como idea de largo plazo, no obligación ni migración de textos. Los contenidos científicos e históricos requerirán revisión cuando se escriban.

### EL RACÓ DE PAPA: ideas de ampliación

Ya existe export/import. Las fuentes añaden PIN, habilidad a reforzar, nuevas palabras, duración de aventuras, estadísticas de actividades/creaciones/aventuras y evolución. Ejemplo ilustrativo original, **no datos reales de la niña**: minúsculas 65%, grafomotricidad 85%, matemáticas 75%, lógica 90%, memoria visual 70%; 42 actividades, 16 creaciones, 8 aventuras. Estos porcentajes no se adoptan como evaluación; preferir objetivos concretos practicados o dominados con criterio explícito, o datos descriptivos, siempre locales. Consultar gustos (elegidos/repetidos/abandonados/últimos usados, personajes de creaciones) para decidir qué construir, no para juzgarla. Ajustes de idioma, voz, sonido, presión, solo lápiz, dificultad por familia, activación de actividades y modo de prueba quedan como ideas pendientes. B–M por ajuste; M–A para informes fiables y editor adulto. No enviar telemetría. Mantener acceso adulto actual y no llamarlo seguridad fuerte.

## 22. Motores reutilizables: mapa técnico completo

Los ocho motores del primer texto y los catorce adicionales del archivo son **familias de mecánicas**, no 22 librerías o sistemas que haya que construir antes de jugar. Extraer una pieza común al segundo uso real. Cursor decide si basta DOM, SVG o Canvas. Priorizar la solución nativa más simple, compatible con los cimientos aprobados.

| Motor del primer texto | Permite | Coste / base |
|---|---|---|
| Trazado | Letras, caminos, hechizos, números | M; Quadern + puntos/zonas. |
| Conexiones | Parejas, constelaciones, clasificación | B–M; nodos y rutas SVG. |
| Arrastrar y soltar | Sílabas, puzles, matemáticas | B–M; Pointer Events, toque alternativo. |
| Selección | Lectura, preguntas, atención | B; juegos existentes. |
| Dibujo libre | Pintura, escritura, mandalas | B–M; Canvas existente. |
| Revelado | Excavaciones, linterna, rasca y gana | M; Ombres y máscara Canvas. |
| Narrativo | Cuentos y aventuras interactivas | M; cartas y escenas, JSON. |
| Audio | Dictados, música, discriminación auditiva | M–A; audio local, Web Audio, voz opcional. |

| Motor adicional del archivo | Función original | Coste fuente / criterio V1 |
|---|---|---|
| Física 2D | Gravedad, colisiones, rampas, objetos | A; primero reglas/animaciones para casos discretos. |
| Partículas | Humo, nieve, burbujas, agua | M; limitar número y resolución. |
| Combinaciones | Interacciones entre objetos | B; pares de ids + resultado. |
| Escenas interactivas | Puertas, muebles, interruptores | M; hotspots ya existen. |
| Transformaciones | Tamaño, forma, color | M; SVG/CSS y coordenadas correctas. |
| Personajes secundarios | Comportamientos y diálogos | M; catálogo + estados/guiones. |
| Construcción | Colocación y conexión de piezas | A; rejilla o anclajes V1. |
| Herramientas | Objetos reutilizables entre mundos | M; acciones disponibles según contexto. |
| Eventos | Sucesos y visitas especiales | B; lista declarativa. |
| Cocina | Mezclas, recetas, decoración | M; cantidades/etiquetas/capas. |
| Aventuras ramificadas | Decisiones y finales alternativos | M; grafo narrativo acotado. |
| Grabación | Sonidos y mensajes familiares | M; permisos, codecs, persistencia privada, pruebas. |
| Turnos | Multijugador local | B; estado actual/jugador, sin cuenta. |
| Entorno | Iluminación, gravedad, efectos ambientales | M; capas y animaciones. |

### Mapa de reutilización de mayor rendimiento

- Selección + catálogo → A03/A04/A14/A17/A20/A23, G03/G04/G08/G10/G11, H02/H03/H04/H05/H08/H09, Monstre, Maleta, Correu y Restaurant. Es la familia inicial de menor coste.
- Conexiones/arrastre → A01/A07/A11/A19/A21/A22/A35, E06/E08/E14, patrones, circuitos, trenes y puzles. Unir por toque alternativo permite jugar sin lápiz.
- Trazado y Canvas → A05/A06/A08/A09/A12/A25/A27/A28, A32, E05/E09; guardar en galería sin rehacer el quadern.
- Máscaras y revelado → A10/A15/A30, E04/E11, G06/G12, ZP03/O03/O11; aprovechar iluminación y detección actual de Ombres.
- Componer escenas → A24/A26/A34, F01–F06, B03/B09/B14/B15, D01/D08/D15, Fàbrica dels somnis, frases y cómic. Capas persistibles, luego reacciones y narración.
- Combinaciones/transformaciones → B01/B04/B07/B12, C02/C04/C05, D03/D04/D06/D13/D14, G05, herramientas, recetas y secretos. Resolver con datos antes de física.
- Física/construcción → A31, C01/C03/C06, F02/F04, B06/B14, E07/E10, J04/J08. Primera versión guiada, simulación avanzada solo si aporta valor.
- Narrativa/sonido/turnos → A29/A36, G01/G02, H06/H10, B09, Zorro, historias ramificadas y JUGAM JUNTS. Grabación no es prerequisito para ninguno.

## 23. Lenovo Yoga Tab + lápiz + HTML: todas las recomendaciones técnicas de las fuentes y su adaptación

Estas son opciones de análisis, no tareas autorizadas. Compatibilidad real debe probarse en la Lenovo; no asegurar que el lápiz expone presión, inclinación, botones o rechazo de palma perfecto.

| Propuesta original | Aplicación prudente al proyecto |
|---|---|
| Pointer Events en vez de Mouse/Touch separados. | Ya hay pointerdown/move y captura en `fase3.js`. Revisar y reutilizar; pointerup, pointercancel, lostpointercapture y coordenadas relativas al canvas escalado; no dejar trazos activos. |
| Rechazo de palma filtrando `event.pointerType === 'pen'`. | Opción solo lápiz en áreas de dibujo; permitir dedo por defecto o según ajuste; ignorar punteros no activos mientras dibuja; no bloquear navegación. No garantiza rechazo de palma a nivel hardware/SO. |
| `event.pressure`, `tiltX`, `tiltY`; grosor y carboncillo según inclinación. | Detectar valores reales, calibrar rango, suavizar y limitar grosor; presión/inclinación opcional con fallback fijo. No exigir presión para validar. |
| Botones laterales `event.buttons === 2` o `32` para goma. | Son ejemplos del original; comprobar eventos y bits reales (no igualdad rígida), evitar contexto al dibujar, goma en pantalla siempre. |
| `touch-action: none`, `overscroll-behavior: none`, `user-select: none`, `-webkit-user-select: none`, `oncontextmenu="return false;"`. | Aplicar de forma localizada en lienzos/zonas de arrastre si procede. No bloqueo global de scroll/zoom, menú, selección de texto o gestos del SO. Mantener accesibilidad y lectura. Una página web no puede garantizar bloquear gestos del sistema. |
| PWA: `manifest.json`, Service Worker, añadir a inicio, ocultar barra. | Posible como mejora independiente. Manifest con iconos, start_url/scope correctos para subruta, modo standalone, caché versionada y actualización segura. Añadir a inicio no garantiza pantalla completa ni offline. Probar actualización y recuperación en dispositivo. |
| Precarga silenciosa de todos los WebP. | Precarga selectiva del siguiente escenario/recursos próximos, lazy loading para resto; no precargar todos los mundos ni saturar RAM. Medir decodificación, almacenamiento y transiciones. No recomprimir ilustraciones aprobadas sin permiso. |
| `window.speechSynthesis`, voces `es-ES`, Google locales, rate 0.9. | En este proyecto priorizar voz `ca`/`ca-ES` si existe, no imponer español. Lista de voces variable, soporte/offline no garantizado; botón manual, parar al salir, texto como vía principal, sin necesidad de voz para jugar. Audio grabado propio opcional, aprobado. |
| Sonidos generados Web Audio API o pequeños MP3. | Reproducir tras interacción, volumen y silencio, no superponer instrucciones; efectos opcionales, sin forzar altavoz. |
| Animación CSS @keyframes, filtros, translateY, partículas, máquina de escribir. | Microanimaciones suaves, `prefers-reduced-motion`, no distraer al leer; evitar escalado que deforme arte o mueva hotspot. |
| Dos Canvas para rascar/revelar. | Máscara sobre imagen o canvas compuesto, calcular área suficiente sin leer píxeles cada frame; respetar transparencia y resolución. |
| Canvas/HTML5/SVG para escritura y gestos. | DOM para controles accesibles, SVG para caminos/regiones/conexiones, Canvas para dibujo/partículas. DPI, coordenadas normalizadas, tolerancia infantil, undo acotado. |
| IndexedDB para dibujos y progreso. | Posible para blobs/creaciones grandes. No migrar hoy localStorage. Backup versionado, migración reversible comprobada con datos reales, cuotas y borrados del navegador. No prometer persistencia ilimitada. |
| Librerías sugeridas: Matter.js (física 2D), PixiJS (render), GSAP (animación), Howler.js (audio), Tone.js (música). | Registrar las cinco como opciones de la fuente, NO instalar. Norma vigente: nativo/sin frameworks. Solo estudiar una dependencia concreta si Jose autoriza cambiar esa regla, con licencia, peso, compatibilidad, privacidad, mantenimiento y ventaja frente a solución nativa; evitar CDN externo innecesario. |
| Grabaciones de voz/fotos familiares. | Permiso específico, almacenamiento local, previsualizar/borrar, sin subida a repo o servicios, no fotos de niña según regla vigente. Si se autoriza grabación, probar API, codecs y permisos. |
| Soplar, escuchar y experimentación sensorial. | Soplar aparece como interacción propuesta: gesto alternativo sin micro en v1; micrófono solo si autoriza y hay uso real. No recoger audio ambiental por defecto. |

### Prueba técnica mínima antes de construir un conjunto de juegos de lápiz

Propuesta para cuando Jose elija esta línea: probar un pequeño prototipo aislado, no publicar un laboratorio nuevo en la web infantil. Comprobar Pen/dedo/palma/botones, presión/inclinación y fallback, captura/cancelación, orientación horizontal, resolución, escalado de coordenadas, trazos largos, cambio de app y retorno. Probar mantener la mano apoyada sin disparar botones. Medir fluidez y memoria en el quadern existente. Verificar guardar, cerrar y reabrir, backup y restaurar. Para PWA, probar primera carga, pérdida de red, actualización y retorno a versión correcta antes de marcar offline. Para audio, probar voces catalanas reales, permisos y parada al navegar. No asegurar compatibilidad por documentación genérica.

## 24. Hoja de ruta anterior: conservar todos los candidatos y no reemplazarla por este catálogo

La etapa 5 sigue abierta: cartas de lectura/comprensión, 18 cartas restantes, 7 aventuras completas y avance posterior, tablet, guardado/abandono/backup, nuevos escenarios de misión, ampliación de contenido y validación formal. Los tres juegos publicados siguen intactos. Prioridades anteriores: más retratos y niveles de Cartes, más sombras, más fondos/objetos de Diferències (incluido número variable y variante de rodear), priorizar amigos desconocidos, libro de amigos, fichas narrativas de habitantes, revisión de INVENTEM, regalos creativos, música instrumental, sonido, pantalla completa, offline, aventuras de cuentos y producción artística de cuentos.

| Etapa previa | Vinculación con el nuevo catálogo / primer alcance posible |
|---|---|
| 6 EL MONSTRE QUE MENJA PARAULES | Clasificar palabras por imagen/categoría, reacción humorística; A03/A14/H03/H08/H09/D04. Selección nativa, B. Mantener Monstret canónico. |
| 7 LA MALETA IMPOSSIBLE | Leer lista, arrastrar objetos, preparar viajes; A21/H04/AV09, B. |
| 8 EL LLIBRE DELS ENCANTERIS | Lectura → acción mágica; H02/A32/A16, B–M. |
| 9 EL CORREU DEL CASTELL | Mensajes/destinatarios, sellos, regalos; A29/B05, B–M. |
| 10 LA FÀBRICA DELS SOMNIS + LA MÀQUINA DE FER FRASES | Componer escena y frase absurda; A16/A24/A34/H07/H10/B12, M. |
| 11 EL RESTAURANT DELS EMBULLS | Pedidos escritos, ingredientes, cantidades, recetas, precios futuros; A19/B03/F06/H01/J07, B–M. |
| 12 EL LLIBRE DE LES AVENTURES | Amigos, creaciones, cartas, regalos, historias, bestiario/museo/colecciones; U02/U03/RW, M. |
| 13 Salas nuevas | Castell, bosc, sala Bruna, gran menjador y nuevas ideas B, solo si ≥2 experiencias; M–A. |
| Futuro: EL MEU PRIMER CONTE | Cuento propio, A34/J03/B09, M. |
| Futuro: LA PLOMA MÀGICA | Palabra escrita → aparece, A25/H03, M. |
| Futuro: EL MISSATGE DINS LA BOTELLA | Completar mensaje, A29/G08, B–M. |
| Futuro: EL CONTE DESORDENAT | Ordenar escenas, A34/A16, B–M. |
| Futuro: EL MAPA SECRET | Instrucciones espaciales, G06/A06, B–M. |
| Futuro: EL MIRALL MÀGIC | Reflejos y transformaciones, A09/O05, M. |
| Futuro: JOC DELS SONS | Escuchar y asociar, G02/H06/A36, B–M. |
| Futuro: JARDÍ MÀGIC | A33/RW07, M. |
| Futuro: POCIONS | Experimentar → receta → deducir → inventar, B01/A19, B–M. |
| Futuro: BÚSTIA MÀGICA | Novedades, cartas, agradecimientos y sorpresas dentro del mundo, A29/O12, M. |
| Futuro: JUGAM JUNTS! | J01–J12 y aventuras familiares/vida real, B–M al empezar. |

Narrativa y arte continúan en paralelo: Pipa 1–2 aprobadas/publicadas, 3–5 publicadas en prueba y aprobación individual a contrastar, 6–8 correcciones locales no sustituir; Sopar 1–2 aprobadas/publicadas, páginas 3–12 y cuatro solapas pendientes, guion aprobado de 12 no alterar contes.json sin autorización; otros cinco cuentos pendientes de interiores. Esta recapitulación no autoriza dibujarlos. Consultar las decisiones de canon vigentes, no inventar prompts antiguos.

## 25. Las 25 prioridades EXACTAS propuestas por el segundo texto (no votadas ni aprobadas)

Conservar la selección original por su valor como fuente de inspiración, no interpretarla como prioridad actual del proyecto.

| Grupo | Ideas originales y referencia |
|---|---|
| Mundos (6) | Fábrica de pociones disparatadas B01; Guardería de monstruos B07; Taller de inventos absurdos B14; Habitación de los sueños B12; Reino submarino B02; Pastelería de los imposibles B03. |
| Actividades (7) | Creador de criaturas F01; Circuito de canicas C01; Máquina de caras D01; Peluquería de monstruos E01; Máquina de voces D07; Diseña tu montaña rusa F04; Reacciones en cadena C03. |
| Compañero (4) | Poderes especiales ZP01–06; Mochila de herramientas ZT01–12; Personajes secundarios recurrentes §12.5; Comportamientos espontáneos Z01–25. |
| Universo (4) | Combinaciones secretas §15.3; Habitaciones completamente interactivas §15.2; Objetos que modifican reglas O01–14; Rincón sensorial y de calma Q01/Q05. |
| Aventuras (4) | Historias ramificadas §13.4; Misiones mundo real R01–14; Aventuras preparadas por padres §18; Cooperativo familiar J01–12. |

## 26. Análisis de selección para próximos juegos — propuesta de ChatGPT a debatir con Jose y Cursor

**No confundir facilidad con valor creativo.** El mejor siguiente juego puede ser sencillo, pero debe aportar una experiencia nueva. En la fase actual interesa reutilizar arte y catálogo, probar una sola interacción nueva, y conseguir una misión real antes de construir motores generales.

| Candidato | Motivo | Esfuerzo provisional |
|---|---|---|
| Monstre que menja paraules | Siguiente etapa ya prevista; lectura, humor y catálogo; base para A14/H03. | B |
| Maleta impossible / clasificación | Motor de selección/arrastre con numerosas reutilizaciones; misión clara. | B–M |
| Mando mágico / Llibre dels encanteris | Leer produce acción; el zorro puede adquirir vida con pocas animaciones. | B–M |
| Pócimas de números / reparto justo | Matemáticas nuevas sin pantalla de examen, conecta con cuina y Restaurant. | B |
| Unir puntos / constelaciones | Primer uso específico del lápiz, reutilizable para caminos y circuitos. | B–M |
| Rasca y descubre / ventanas / fósiles | Revelado táctil sorprendente, muchos fondos y objetos reutilizables. | M |
| Completa dibujo / mandalas | Ampliar Quadern sin rehacer taller; valor creativo y sesiones abiertas. | B–M |
| Máquina de caras / disfraces | Humor, conexión con regalos de INVENTEM; arte modular. | B–M |
| Misterios / caja rayos X / camuflados | Aprovecha siluetas y escenas, diversifica aventuras. | B–M |
| Escenas interactivas y En Rosset | Una o dos interacciones visibles dan vida a una sala sin crear mundo entero. | B–M |
| Editor Sticker Book / frases / cómic | Motor de capas de gran potencial, exige diseño, guardado y prueba. | M–A |
| Física avanzada, trenes, ciudades, mundos completos | Mucho potencial de juego; coste y arte mayores, probar con reglas sencillas antes. | A |

Estas son recomendaciones de exploración, no un nuevo orden aprobado. En paralelo se pueden redactar cartas y fichas narrativas o producir arte, solo bajo encargo. No es preciso que todo sea educativo. Si una actividad es muy querida, ampliar su contenido sin aumentar automáticamente dificultad.

## 27. Ficha de decisión que debe completar Cursor cuando Jose seleccione una idea

Para cada candidato elegido, recuperar su ID documental, variantes y ejemplos; comprobar si existe ya una actividad equivalente. Proponer:

1. Qué experiencia infantil aporta, para qué sala y personaje (canon).
2. Qué reutiliza realmente del repositorio, archivos existentes y recursos aprobados.
3. V1 mínima jugable, objetivo y cómo termina; modo libre y posibilidad de misión.
4. Ampliaciones por contenido, no solo dificultad; variantes de lápiz/dedo, lectura y accesibilidad.
5. Complejidad técnica, narrativa, artística, tablet y persistencia por separado; riesgos y alternativas nativas; estimación de esfuerzo de Cursor solo tras inspección.
6. Datos necesarios y si requieren nuevos recursos, ficha de contenido o extracción de un componente común.
7. Pruebas de regresión, objetivos, sesión única, abandono, retorno, guardado, backup, controles y arte; prueba real en tablet.
8. Dependencias y orden incremental; cambios no autorizados que NO se harán.

No implementar por tener un ID en este documento. La selección corresponde a Jose. El diseño de la solución técnica corresponde a Cursor.

## 28. Auditoría de cobertura y conservación

El catálogo anterior organiza las ideas del mensaje inicial (lectura, lápiz, matemáticas, creación, mascota, cinco espacios/contextos incluyendo el ejemplo de aventura, adaptación, panel adulto y ocho motores) y las 15 secciones del archivo de expansión. En particular contiene las 16 habitaciones, los 6 juegos físicos, 15 de humor, 15 de lápiz, 6 de construcción, 12 de misterio, 10 de lectura, 15 roles adicionales del zorro, 6 poderes, 12 herramientas, 6 compañeros, 12 formatos de aventura, 10 historias, una aventura ramificada, 14 objetos, 8 combinaciones, 10 eventos, 14 propuestas reales, 6 rincones, 10 dinámicas familiares originales, 12 recompensas, celebraciones, evolución, 14 motores adicionales y las 25 prioridades originales. Las variantes repetidas se referencian, no se eliminan como ideas. Los añadidos del análisis y de la hoja de ruta anterior se distinguen de los originales.

No se conserva el ruido de navegación de la búsqueda («Todo», «Imágenes», «Vídeos», «Noticias», «Libros», «Finance», «Pregunta lo que quieras») como funcionalidades. Las referencias visuales textuales del primer mensaje (aldea de setas, Dreamy, TechTotz, casa del zorro, cartas, fósiles, ilustraciones, cómic, jardín, circuitos, instrumentos, expresiones del zorro, armario, colecciones) se entienden como inspiración visual, no propuestas para usar esas imágenes o marcas. El texto original preguntaba por intereses (dinosaurios, princesas, espacio, animales), tablet (iPad/Apple Pencil o Samsung/S-Pen), preferencias (tiempo, coleccionar, pintar). Conservar esas preguntas como criterio de selección futura, no asumir que son sus gustos ni adoptar retos cronometrados. También ofrecía tres siguientes pasos: prompt de palma/presión/PWA, arquitectura modular, diseños detallados de 2–3 actividades; quedan como posibles encargos cuando Jose los solicite, no ejecutarlos ahora.

**Estado al terminar:** catálogo de inspiración, sin cambios en la web. Los costes son orientativos, no resultados de prototipos. La fuente 4.1 de la hoja de ruta y decisiones posteriores disponibles se han usado como referencia; Cursor debe confrontar su User Context vigente. Los documentos exactos 01/02/03 citados en instrucciones del proyecto no están disponibles en los archivos consultados; se ha utilizado la memoria revisada y registro accesibles, sin inventar datos de esos documentos. No se han instalado ni probado APIs, librerías ni dispositivos.

---

# APÉNDICE — Fuente original íntegra: Texto pegado(1).txt

El siguiente bloque conserva el archivo completo en su orden original, incluidos ejemplos, textos de interfaz, espacios y referencias. Las sugerencias de este original no sustituyen las decisiones aprobadas arriba.

~~~~text
El Nostre Univers: expansión del mundo mágico
Plantearía El Nostre Univers como una mezcla de videojuego de aventuras, casa de muñecas interactiva, laboratorio de experimentos y mundo de fantasía personal. Un lugar en el que tu hija pueda entrar simplemente porque le apetece jugar, descubrir algo nuevo o pasar un rato con su zorro.

A los cinco años, no todas las actividades tienen que tener una finalidad educativa explícita. Algunas pueden ser simplemente divertidas, absurdas, sorprendentes o relajantes. El aprendizaje puede surgir de forma natural mientras juega.

He evitado repetir las propuestas anteriores y he pensado en mecánicas que puedas ampliar progresivamente según sus gustos, capacidades y edad, manteniendo la Lenovo Yoga Tab y su lápiz como herramientas principales.
1. Nuevos mundos y habitaciones
Cada habitación podría tener su propia ambientación, sonidos, secretos, personajes secundarios y actividades exclusivas.










1. La fábrica de pociones disparatadas

Mezclar líquidos, elegir ingredientes y descubrir efectos inesperados. Una poción puede hacer que el zorro tenga voz de gigante, que los muebles floten o que aparezcan burbujas gigantes. Un recetario registra las combinaciones descubiertas.













2. El reino bajo el mar

Explorar el fondo marino, abrir ostras, limpiar tortugas, buscar objetos hundidos y comunicarse con criaturas mediante sonidos. Puede conducir un pequeño submarino con el lápiz.













3. La pastelería de los imposibles

Amasar, cortar, decorar tartas, preparar pedidos de criaturas mágicas y fabricar helados de sabores inventados. Los clientes reaccionan de manera divertida a sus creaciones.













4. El archipiélago de las nubes

Viajar entre islas flotantes, fabricar nubes con distintas formas, dirigir el viento y crear lluvia, nieve o arcoíris. Puede experimentar con el clima sin reglas complicadas.













5. La oficina de correos interdimensional

Clasificar paquetes, preparar regalos, diseñar sellos y entregar correspondencia a habitantes de diferentes mundos. Algunos paquetes contienen sorpresas absurdas.













6. La estación de los trenes mágicos

Construir vías, enganchar vagones, transportar pasajeros y dirigir trenes a destinos secretos. Cada tren puede llevarla a una actividad diferente.













7. La guardería de monstruos adorables

Cuidar pequeñas criaturas con necesidades extravagantes: un monstruo que solo duerme escuchando tambores, otro que come colores y otro que estornuda confeti.













8. La máquina del tiempo

Viajar a la época de los dinosaurios, al antiguo Egipto, a castillos medievales o a ciudades futuristas. Cada época incorpora personajes, objetos y actividades propias.













9. El teatro de las marionetas

Mover personajes con el lápiz, cambiar decorados, elegir efectos sonoros y representar pequeñas obras. Podría grabar su propia voz para interpretar a los personajes.













10. La lavandería de los calcetines perdidos

Una habitación cómica donde los calcetines cobran vida, se esconden y escapan. Debe atraparlos, encontrar sus parejas y descubrir adónde desaparecen.













11. El mundo diminuto

Una máquina reduce a la protagonista y al zorro al tamaño de una hormiga. Una hoja se convierte en un barco, una seta en una casa y una gota de agua en un lago.













12. La habitación de los sueños

Mundos donde las reglas normales no existen. Puede caminar por el techo, cambiar la gravedad, hacer que los peces vuelen o transformar objetos en otros completamente diferentes.













13. La feria de la luna

Minijuegos de feria, pesca de patitos, lanzamiento de aros, máquinas de juguetes, carreras de caracoles y una noria desde la que observar todo su universo.













14. El taller de inventos absurdos

Combinar ruedas, alas, muelles, globos y motores para fabricar vehículos disparatados. Después puede probarlos y ver qué ocurre.













15. El hotel de las criaturas viajeras

Recibir huéspedes, preparar habitaciones y atender peticiones especiales. Un pingüino quiere una cama de hielo y un dragón necesita una bañera de lava imaginaria.













16. La biblioteca de los libros vivos

Cada libro es una puerta a un mundo diferente. Los personajes pueden salir de sus páginas, perder objetos o pedir ayuda para recuperar partes de sus historias.



2. Nuevas actividades y minijuegos
Intentaría que existiera mucha variedad de interacciones: soplar, tocar, arrastrar, dibujar, escuchar, investigar, construir, experimentar y tomar decisiones.
Juegos de física y experimentación










Circuito de canicas

Construir recorridos con rampas, túneles y curvas para observar cómo se desplazan las canicas.











Globos voladores

Añadir globos a diferentes objetos hasta conseguir que vuelen sin perder el equilibrio.











Reacciones en cadena

Colocar fichas de dominó y mecanismos que activen otros mecanismos.











¿Flota o se hunde?

Experimentar lanzando objetos a un estanque mágico y descubrir qué sucede.











El imán travieso

Mover objetos metálicos con un imán controlado mediante el lápiz.











La torre imposible

Apilar objetos de formas extrañas intentando que no se caigan.


Juegos de humor y diversión
Estos juegos no necesitan una puntuación ni un objetivo educativo obligatorio.
Actividad	Mecánica
La máquina de caras	Combinar ojos, bocas, narices y peinados absurdos.
El zorro bailarín	Inventar coreografías seleccionando movimientos.
Atrapa los pedos de colores	Explotar nubes de colores que producen sonidos graciosos.
El monstruo hambriento	Lanzarle comidas disparatadas y observar sus reacciones.
La guerra de almohadas	Jugar con el zorro lanzando almohadas virtuales.
El sombrero infinito	Sacar objetos inesperados de un sombrero mágico.
La máquina de voces	Transformar sonidos en voces de robots, monstruos o ratones.
La fiesta de disfraces	Mezclar personajes, disfraces y accesorios ridículos.
El suelo es lava	Moverse entre plataformas y muebles sin tocar el suelo.
El pulpo cosquilloso	Descubrir qué tentáculos provocan distintas reacciones.
El fantasma asustadizo	Intentar sorprender a un fantasma que tiene miedo de todo.
La invasión de patitos	Atrapar patitos que aparecen en lugares inesperados.
El estornudo mágico	Provocar estornudos que transforman los objetos de una habitación.
La gelatina gigante	Estirar, aplastar y deformar una gelatina interactiva.
El concurso de caras raras	Reproducir expresiones seleccionando ojos y bocas.

Juegos de habilidad con el lápiz
Actividad	Mecánica
Peluquería de monstruos	Cortar, peinar y teñir pelo virtual.
Pesca magnética	Capturar peces moviendo una caña.
Cirugía de juguetes	Reparar peluches y juguetes con herramientas virtuales.
Esculturas de hielo	Tallar una figura retirando pequeñas capas.
Cortar papel	Recortar siluetas siguiendo un recorrido.
Coser botones	Pasar un hilo virtual por diferentes agujeros.
Lanzamiento de cometas	Controlar una cometa evitando obstáculos.
El hilo de la araña	Construir una telaraña conectando puntos de apoyo.
Burbujas de jabón	Crear burbujas variando la longitud y velocidad del trazo.
La grúa de juguetes	Recoger y colocar objetos con una grúa.
Limpiar ventanas mágicas	Retirar suciedad para descubrir escenas sorprendentes.
El alfarero	Moldear una pieza de barro moviendo el lápiz.
El escultor de arena	Construir castillos y figuras sobre arena virtual.
El circuito eléctrico	Conectar componentes sencillos para encender luces.
El cortador de frutas	Cortar frutas virtuales para preparar zumos.

Juegos de imaginación y construcción










Creador de criaturas

Combinar partes de diferentes animales, ponerles nombre y descubrir cómo se comportan.











Mi pequeña ciudad

Colocar casas, caminos, tiendas, parques y habitantes que interactúan entre sí.











Arquitecta de casas

Diseñar habitaciones y construir casas para personajes de diferentes tamaños.











Diseña tu montaña rusa

Dibujar el recorrido y observar cómo viaja el zorro por él.











Fabricante de planetas

Inventar planetas, elegir sus habitantes, colores, océanos y características.











La cocina sin reglas

Crear pizzas de caramelos, bocadillos gigantes y recetas completamente inventadas.


Juegos de investigación y misterio
Actividad	Mecánica
¿Quién se ha comido la tarta?	Investigar pistas y descubrir al personaje responsable.
El sonido misterioso	Escuchar un ruido e identificar de dónde procede.
La caja de rayos X	Observar siluetas de objetos escondidos dentro de cajas.
El museo de objetos extraños	Adivinar para qué sirven objetos desconocidos.
El detective de colores	Mezclar colores para reproducir una muestra misteriosa.
El mapa invisible	Descubrir caminos secretos utilizando diferentes herramientas.
El animal camuflado	Localizar criaturas que se confunden con el paisaje.
El mensaje cifrado	Interpretar símbolos sencillos para descubrir mensajes.
La máquina averiada	Encontrar la pieza que impide funcionar a una máquina.
El huevo desconocido	Investigar pistas para averiguar qué criatura nacerá.
El detective de olores imaginarios	Asociar flores, comidas y objetos con sus posibles olores.
El microscopio mágico	Ampliar objetos cotidianos y descubrir sus detalles ocultos.

Juegos de lectura que no parecen ejercicios de lectura
Actividad	Mecánica
Restaurante de dragones	Leer los pedidos de los clientes y preparar sus platos.
El mando mágico	Leer órdenes como «salta», «gira» o «duerme» para controlar al zorro.
Palabras que cobran vida	Al completar una palabra, su significado aparece animado en pantalla.
La tienda de juguetes	Leer etiquetas para encontrar los juguetes que solicitan los personajes.
El ascensor misterioso	Cada botón tiene una palabra que determina el destino del ascensor.
La radio de los animales	Escuchar pequeñas conversaciones e identificar quién está hablando.
El libro de los disparates	Cambiar una palabra de una frase para crear situaciones absurdas que se representan visualmente.
El monstruo que habla al revés	Escuchar palabras o frases desordenadas y ayudarle a expresarse.
La máquina de nombres	Inventar nombres para criaturas utilizando letras y sílabas.
La directora de cine	Elegir instrucciones escritas para que los personajes representen una escena.

3. Convertir al compañero de aventuras en un personaje inolvidable
El zorro podría ser mucho más que una mascota virtual. Puede convertirse en un personaje con comportamientos propios, sentido del humor, habilidades y pequeñas historias.
Nuevas interacciones con el zorro
Funcionalidad	Comportamiento
Zorro imitador	Reproduce los movimientos que ella dibuja en pantalla.
Zorro explorador	En ocasiones descubre puertas o pasadizos escondidos.
Zorro fotógrafo	Hace fotografías virtuales de momentos divertidos de las aventuras.
Zorro bromista	Se esconde detrás de elementos de la interfaz o aparece boca abajo.
Zorro detective	Sigue rastros imaginarios con su olfato.
Zorro parlanchín	Inventa palabras absurdas y le pregunta qué podrían significar.
Zorro inventor	Presenta inventos que funcionan de maneras inesperadas.
Zorro actor	Interpreta personajes diferentes según el mundo visitado.
Zorro dibujante	Empieza un dibujo y ella decide cómo continuarlo.
Zorro invisible	Solo se ven sus huellas y tiene que localizarlo.
Zorro mensajero	Lleva objetos entre habitaciones y otros personajes.
Zorro DJ	Mezcla sonidos, ritmos y efectos musicales.
Zorro curioso	Interactúa con elementos nuevos de los escenarios.
Zorro acróbata	Realiza volteretas y movimientos que ella puede encadenar.
Zorro aventurero	Utiliza las herramientas que ella selecciona de la mochila.

Poderes especiales del compañero










Poder de hielo

Congela temporalmente agua y objetos.











Poder de vuelo

Accede a lugares elevados.











Poder de luz

Ilumina cuevas y revela criaturas nocturnas.











Poder de miniaturización

Permite explorar el interior de objetos diminutos.











Poder fantasma

Atraviesa determinadas paredes mágicas.











Poder de teletransporte

Viaja entre escenarios mediante portales.


Estos poderes podrían utilizarse para solucionar problemas de distintas maneras. Evitaría que fueran consumibles o que necesitara acumular energía para utilizarlos.
La mochila de aventuras
Una mochila interactiva que contenga herramientas reutilizables en diferentes habitaciones.
Herramienta	Utilidad
Lupa	Examinar objetos diminutos.
Prismáticos	Observar lugares lejanos.
Grabadora	Capturar sonidos del universo.
Varita	Activar objetos encantados.
Cámara	Fotografiar descubrimientos.
Cuerda	Recuperar objetos inaccesibles.
Paraguas	Protegerse de lluvias disparatadas.
Aspiradora mágica	Recoger pequeños objetos.
Detector de tesoros	Descubrir elementos ocultos.
Mando del tiempo	Rebobinar determinadas animaciones.
Traductor animal	Comprender lo que dicen las criaturas.
Llave cambiante	Adoptar diferentes formas para abrir puertas.

Lo interesante es que una herramienta pueda tener usos inesperados en varias zonas. Así, experimentar con los objetos se convierte en otra actividad.
Otros compañeros secundarios
Mantendría al zorro como protagonista principal, pero introduciría personajes recurrentes.










Dragón torpe

Estornuda humo de colores.











Robot curioso

No entiende las costumbres humanas.











Búho despistado

Siempre pierde sus cosas.











Ajolote risueño

Se ríe de casi todo.











Fantasma tímido

Se esconde cuando alguien lo mira.











Nube viajera

Cambia de forma constantemente.


Cada uno podría tener sus propias actividades, expresiones, sonidos y pequeñas misiones.
4. Una Gran Aventura Diaria mucho más variada
No todas las aventuras deberían tener la misma estructura. Introduciría diferentes formatos para que nunca sepa exactamente qué tipo de historia encontrará.
Tipo de aventura	Ejemplo
Expedición	Visitar una isla recién descubierta.
Rescate	Ayudar a una criatura atrapada.
Investigación	Averiguar por qué todos los relojes van hacia atrás.
Construcción	Preparar un vehículo para llegar a otro mundo.
Celebración	Organizar una fiesta sorpresa.
Comedia	Solucionar un hechizo que ha salido mal.
Supervivencia imaginaria	Preparar un refugio durante una lluvia de caramelos.
Infiltración divertida	Entrar en una fábrica sin despertar a los robots dormidos.
Viaje	Preparar equipaje y elegir destino.
Transformación	Convertirse temporalmente en otro personaje.
Exploración libre	Descubrir un escenario sin objetivos establecidos.
Aventura cooperativa	Resolver retos junto a mamá o papá.

Diez aventuras completas de ejemplo










El día que todo se puso del revés

La gravedad ha cambiado. Hay que recuperar muebles flotantes, caminar por el techo y reparar la máquina responsable.













Un dragón demasiado grande

Un dragón aparece en el pueblo y no cabe en ninguna casa. Tiene que construirle una cama, preparar comida y buscar una solución.













El planeta que perdió su color

Viajar en una nave, aterrizar y experimentar con mezclas de colores para devolver la alegría a sus habitantes.













La tormenta de caramelos

Recoger caramelos, desatascar caminos y descubrir qué está sucediendo en la fábrica de nubes.













¡Hay demasiados zorros!

Una máquina ha multiplicado al compañero de aventuras. Cada copia tiene una personalidad diferente y hay que encontrar al original.













El cumpleaños del pulpo

Preparar ocho regalos, decorar una sala submarina, inventar una tarta y organizar una fiesta.













El secreto de la mochila

La protagonista descubre que dentro de su mochila existe una civilización diminuta.













La rebelión de los juguetes

Los juguetes han decidido organizar sus propias vacaciones. Hay que prepararles un transporte y un destino.













El reino que perdió sus sonidos

Recuperar sonidos perdidos, construir instrumentos y devolver cada sonido a su lugar.













La luna viene de visita

La luna baja del cielo para pasar un día con la protagonista. Tiene que enseñarle su universo y ayudarla a regresar.



Aventuras en las que ella decide
Podrías introducir pequeñas decisiones que cambien realmente el recorrido de la aventura.








vhterapias.com.br


El misterio del camino desaparecido
Demostración de aventura ramificada

El zorro ha descubierto que el camino de vuelta a casa ha desaparecido. ¿Por dónde quieres ir?
💎 Entrar en la cueva brillante🌊 Seguir el río☁️ Subir a la colina
Este sistema permite reutilizar una misma historia y ofrecer experiencias distintas sin necesidad de generar contenido con IA.
5. Objetos mágicos que cambian todo el universo
Crearía objetos que no pertenezcan a una actividad concreta, sino que modifiquen las reglas del entorno.
Objeto	Efecto
El dado de la locura	Activa una transformación divertida del escenario.
El reloj al revés	Hace que determinadas animaciones retrocedan.
Las gafas de los secretos	Revelan cosas invisibles.
El pincel encantado	Da vida temporalmente a objetos dibujados.
El espejo contrario	Invierte el escenario horizontalmente.
La campana musical	Convierte los objetos en instrumentos.
El mando gravitatorio	Modifica la dirección de caída de los objetos.
El paraguas de colores	Cambia los colores de aquello que toca.
La alfombra viajera	Permite visitar escenarios desde el aire.
La caja de ecos	Repite sonidos anteriormente capturados.
La goma mágica	Borra elementos especiales del escenario para descubrir qué esconden.
La antena interplanetaria	Recibe mensajes de otros mundos.
El cubo transformador	Convierte objetos en versiones pequeñas o gigantes.
La puerta portátil	Abre accesos a habitaciones especiales.

6. Mecánicas para que el universo parezca realmente vivo
Escenarios con elementos interactivos
Una habitación no debería ser únicamente un fondo con botones para seleccionar juegos.

Por ejemplo, en una habitación cualquiera podría tocar una lámpara para encenderla, abrir un cajón, mover las cortinas, llamar por teléfono a otro personaje o descubrir que hay alguien escondido debajo de una alfombra.

Incluso cuando no esté jugando a una actividad, estaría jugando con el propio universo.
Combinaciones secretas
Determinados objetos interactúan entre sí de maneras inesperadas.
Combinación	Resultado
Sombrero + ventilador	El sombrero sale volando.
Hielo + dragón	Aparece una nube de vapor.
Semilla + agua mágica	Crece una planta gigantesca.
Radio + fantasma	El fantasma comienza a bailar.
Imán + robot	El robot pierde algunos tornillos.
Globo + mochila	La mochila empieza a flotar.
Linterna + cristal	Aparece un arcoíris.
Queso + puerta diminuta	Sale un ratón a buscarlo.

No hace falta implementar una simulación compleja. Bastaría con definir las combinaciones posibles y sus animaciones en archivos JSON.
Eventos ambientales
Pequeñas situaciones que pueden ocurrir ocasionalmente mientras explora:
- Un barco volador cruza el cielo.
- Una criatura llama a la ventana.
- Aparece una lluvia de burbujas.
- Los personajes hablan temporalmente en rima.
- Los muebles comienzan a bailar.
- Una puerta conduce a una habitación inesperada.
- Un visitante llega desde otro planeta.
- Un personaje organiza un espectáculo improvisado.
- Todos los habitantes llevan sombreros disparatados.
- Una banda de animales recorre el pueblo tocando música.
Estos eventos no deberían desaparecer para siempre si ella no entra ese día. Podrían repetirse o quedar disponibles para descubrirlos posteriormente.
7. Actividades que traspasan la pantalla
Una característica que diferenciaría mucho El Nostre Univers de otras aplicaciones infantiles sería conectar el universo digital con su vida real.
Actividad	Propuesta
Expedición por casa	Encontrar tres objetos redondos de verdad.
Safari de colores	Localizar objetos de un determinado color.
Arquitecta real	Construir con LEGO una estructura propuesta por el zorro.
La caja misteriosa	Introducir un objeto real en una caja y jugar a adivinarlo.
Recetas familiares	Preparar una receta sencilla con un adulto.
Misión naturaleza	Observar una hoja, una flor o una piedra durante un paseo.
El baile secreto	Realizar una secuencia de movimientos fuera de la pantalla.
Teatro de sombras	Crear figuras con las manos y una linterna real.
Exploradora de sonidos	Escuchar los sonidos de una habitación.
Búsqueda del tesoro	Seguir pistas escondidas por los padres.
Construcción de marionetas	Fabricar un personaje del universo con papel.
El diario de exploración	Incorporar dibujos en papel a su aventura.
Experimentos familiares	Realizar experimentos sencillos y seguros con supervisión.
La misión de los abrazos	Proponer pequeños gestos de cariño en familia.

Incluso podrías programar una aventura digital que termine con una misión en el mundo real, sin necesidad de volver a la tablet para validar que la ha realizado.
8. Rincones especiales para momentos diferentes
No siempre tendrá ganas de resolver problemas o completar aventuras.










El rincón de la calma

Observar peces, mover pequeñas luces, escuchar lluvia o crear ondas en el agua.











La cabaña de las emociones

Elegir cómo se siente y expresarlo mediante personajes, colores y escenarios.











El pequeño cine

Visualizar escenas creadas anteriormente con sus personajes.











La hoguera de las historias

Escuchar cuentos narrados y sonidos nocturnos.











La habitación sensorial

Jugar con líquidos, partículas, arena, luces y burbujas.











La sala de movimiento

Hacer saltar y rebotar personajes sin objetivos ni puntuaciones.


9. Funciones especiales para jugar juntos
Modo familiar
Podrías tener actividades específicamente diseñadas para compartir la tablet.
Juego	Dinámica
Dibujo por turnos	Cada persona añade una parte sin saber qué hará la otra.
Adivina mi dibujo	Un jugador dibuja y el otro intenta adivinarlo.
Historias encadenadas	Cada uno elige qué ocurre a continuación.
Batalla de inventos	Construís dos vehículos y comprobáis cómo funcionan.
El director y el explorador	Uno ve las instrucciones y el otro controla al personaje.
Tres en raya mágico	Tablero con personajes del universo.
El restaurante familiar	Uno prepara pedidos y el otro hace de cliente.
La carrera cooperativa	Cada jugador controla una parte del mismo vehículo.
El monstruo compartido	Cada persona diseña una parte diferente de una criatura.
Escape room familiar	Resolver pequeños misterios entre todos.

El personaje secreto de papá o mamá
Desde el panel de adultos podrías preparar intervenciones personalizadas para que aparezcan dentro del universo: una misión creada por ti, un mensaje de voz, una pista escondida, una fotografía familiar o una felicitación especial.

Me parece una de las funcionalidades con mayor valor personal, precisamente porque ninguna aplicación comercial puede ofrecerle un universo tan adaptado a su propia familia.
10. Recompensas diferentes a monedas, gemas o estrellas
Buscaría recompensas que aporten nuevas posibilidades de juego.
Recompensa	Qué aporta
Un sonido nuevo	Puede utilizarlo en sus historias.
Una animación	Enseña un movimiento divertido al zorro.
Un ingrediente mágico	Permite descubrir nuevas recetas.
Una herramienta	Abre posibilidades de exploración.
Un efecto visual	Se incorpora a sus pinceles.
Una pieza de construcción	Permite fabricar nuevos objetos.
Una semilla extraña	Desbloquea una planta fantástica.
Una canción	Puede reproducirla en diferentes habitaciones.
Un visitante	Incorpora un personaje al universo.
Un fragmento de historia	Amplía la historia de un mundo.
Un billete de viaje	Descubre un destino adicional.
Una nueva interacción	Permite hacer algo nuevo en un escenario conocido.

No utilizaría cajas de recompensas de pago, rachas obligatorias, pérdidas de objetos por ausencia ni recompensas aleatorias diseñadas para prolongar artificialmente el tiempo de juego.
11. Celebraciones personalizadas
También añadiría contenido relacionado con fechas que tengan significado para ella.










Su cumpleaños

Los habitantes preparan una fiesta personalizada.











Fiestas y tradiciones

Actividades inspiradas en Mallorca, Sant Antoni, Sant Jordi y otras celebraciones.











Vacaciones

Aventuras relacionadas con la playa, los viajes y los lugares que visita.











Navidad

Preparar regalos, decorar escenarios y ayudar a personajes navideños.


También podrías crear celebraciones completamente inventadas, como el Día Internacional de los Zorros, la Fiesta de los Calcetines Desparejados o el Festival de los Inventos que No Sirven para Nada.
12. Que El Nostre Univers evolucione con su edad
No diseñaría el universo exclusivamente para cinco años. Diseñaría sus mecánicas de manera que puedas añadir profundidad sin sustituir todo lo construido.
Mundo	5-6 años	7-8 años	9-10 años
Pastelería	Decorar tartas	Seguir recetas	Gestionar presupuestos
Trenes	Colocar vías	Planificar rutas	Diseñar redes ferroviarias
Pociones	Mezclar ingredientes	Interpretar recetas	Experimentar con proporciones
Planetas	Personalizar mundos	Aprender astronomía	Simular sistemas planetarios
Teatro	Mover personajes	Escribir diálogos	Crear películas animadas
Detective	Buscar pistas visuales	Resolver acertijos	Elaborar deducciones
Inventos	Combinar piezas	Construir mecanismos	Programar comportamientos
Ciudad	Colocar edificios	Gestionar servicios	Planificar recursos
Mundo marino	Explorar animales	Conocer ecosistemas	Simular cadenas alimentarias
Máquina del tiempo	Conocer dinosaurios	Explorar civilizaciones	Resolver misiones históricas

Son edades orientativas, no niveles que deba alcanzar obligatoriamente.

La investigación del MIT Media Lab y LEGO Foundation sobre juego digital destaca precisamente la importancia de permitir que los niños tomen decisiones, experimenten, creen y disfruten del proceso. La guía de Cambridge sobre aprendizaje mediante el juego también recomienda observar los intereses infantiles antes de decidir cómo ampliar los recursos disponibles. 
MIT Media Lab+2

13. Nuevos motores técnicos para Cursor
Para hacer realidad estas propuestas sin que el código se vuelva inmanejable, añadiría estos motores a los que ya te propuse anteriormente.
Motor	Funcionalidad	Complejidad orientativa
Motor de física 2D	Gravedad, colisiones, rampas, objetos	Alta
Motor de partículas	Humo, nieve, burbujas, agua	Media
Motor de combinaciones	Interacciones entre objetos	Baja
Motor de escenas interactivas	Puertas, muebles, interruptores	Media
Motor de transformaciones	Cambios de tamaño, forma y color	Media
Motor de personajes secundarios	Comportamientos y diálogos	Media
Motor de construcción	Colocación y conexión de piezas	Alta
Motor de herramientas	Objetos reutilizables entre mundos	Media
Motor de eventos	Sucesos y visitas especiales	Baja
Motor de cocina	Mezclas, recetas y decoración	Media
Motor de aventuras ramificadas	Decisiones y finales alternativos	Media
Motor de grabación	Sonidos y mensajes familiares	Media
Motor de turnos	Actividades multijugador local	Baja
Motor de entorno	Iluminación, gravedad y efectos ambientales	Media

Tecnologías que consideraría compatibles con tu planteamiento de web estática:
- Matter.js: física bidimensional.
- PixiJS: renderizado de escenarios complejos.
- GSAP: animaciones de personajes.
- Howler.js: efectos sonoros y música.
- Tone.js: instrumentos y experimentación musical.
- SVG y Canvas: actividades con el lápiz.
- IndexedDB: persistencia de objetos, partidas y contenido personalizado.
No instalaría todas estas librerías desde el principio. Introduciría cada una únicamente cuando una actividad realmente la necesite. Las grabaciones de voz y fotografías familiares deberían guardarse localmente y no publicarse en el repositorio de GitHub Pages.
14. Mis 25 propuestas prioritarias
De todas las nuevas ideas, estas son las que priorizaría por su potencial de diversión, variedad y posibilidades de ampliación.
Selecciona tus ideas favoritas

0/25
Mundos
[ ] Fábrica de pociones disparatadas
[ ] Guardería de monstruos
[ ] Taller de inventos absurdos
[ ] Habitación de los sueños
[ ] Reino submarino
[ ] Pastelería de los imposibles


Actividades
[ ] Creador de criaturas
[ ] Circuito de canicas
[ ] Máquina de caras
[ ] Peluquería de monstruos
[ ] Máquina de voces
[ ] Diseña tu montaña rusa
[ ] Reacciones en cadena


Compañero
[ ] Poderes especiales del zorro
[ ] Mochila de herramientas interactivas
[ ] Personajes secundarios recurrentes
[ ] Comportamientos espontáneos del zorro


Universo
[ ] Combinaciones secretas entre objetos
[ ] Habitaciones completamente interactivas
[ ] Objetos que modifican las reglas del mundo
[ ] Rincón sensorial y de calma


Aventuras
[ ] Historias con decisiones ramificadas
[ ] Misiones en el mundo real
[ ] Aventuras preparadas por los padres
[ ] Modo cooperativo familiar

 Copiar ideas seleccionadasDesarrollar las ideas seleccionadas
15. Una filosofía propia para El Nostre Univers
Si tuviera que establecer las reglas fundamentales de diseño del proyecto, serían estas:

Todo se puede tocar. Los escenarios invitan a descubrir cosas.

Equivocarse también es divertido. Una combinación incorrecta puede provocar un resultado gracioso en lugar de una cruz roja.

Hay diferentes maneras de solucionar los problemas. No siempre existe una única respuesta correcta.

Crear es tan importante como completar. Sus ideas tienen un lugar dentro del universo.

Puede jugar sin objetivos. No todo necesita puntos, instrucciones o validaciones.

El universo recuerda, pero no exige. Nunca pierde nada por dejar de jugar.

Los adultos también pueden participar. Es un espacio para compartir momentos familiares.

El mundo crece con ella. Las habitaciones pueden incorporar actividades cada vez más sofisticadas.

Estas propuestas son nuevas ideas de diseño, no funcionalidades que haya comprobado en tu repositorio. La viabilidad y el esfuerzo de implementación dependerán de la arquitectura que ya tengas y del rendimiento de la tablet. Las ilustraciones son referencias de inspiración.

Mi objetivo sería que, dentro de unos años, El Nostre Univers no fuese solamente una web educativa, sino una especie de universo de infancia personalizado, lleno de personajes, historias, dibujos, inventos y recuerdos que ella misma haya contribuido a construir.
~~~~

---

# ANEXO — Texto original chat (no solo en apéndice `Texto pegado`)

Documento conservado por Jose el 28/11/2026. **Inspiración, no prioridad de implementación.** Si choca con REGISTRO, hoja de ruta aprobada o lo publicado → mandan las decisiones del proyecto.

## A.1 Orden de implementación genérico (ChatGPT, mensaje intermedio)

**Hoja de ruta — 0 de 18** (plan orientativo del texto fuente, no sustituye la hoja de ruta real del proyecto).

### Fase 1 · Cimientos
- Motor común para el lápiz
- Arquitectura modular de actividades
- Guardado persistente y exportación
- PWA y funcionamiento offline

### Fase 2 · Personalidad
- Estados y animaciones del zorro
- Sistema de voz y pistas
- Casa del zorro
- Inventario de recompensas

### Fase 3 · Aprendizaje
- Trazado guiado de minúsculas
- Conexión de palabras
- Laberintos de precisión
- Matemáticas manipulativas
- Dibujo libre

### Fase 4 · Universo vivo
- Gran Aventura Diaria narrativa
- Dificultad adaptativa
- Mapa que evoluciona
- Galería de creaciones
- Panel de padres

## A.2 Filosofía de diseño (archivo expansión §15)

Duplicado aquí para búsqueda rápida (también en apéndice arriba):

1. Todo se puede tocar. Los escenarios invitan a descubrir cosas.
2. Equivocarse también es divertido. Una combinación incorrecta puede provocar un resultado gracioso en lugar de una cruz roja.
3. Hay diferentes maneras de solucionar los problemas. No siempre existe una única respuesta correcta.
4. Crear es tan importante como completar. Sus ideas tienen un lugar dentro del universo.
5. Puede jugar sin objetivos. No todo necesita puntos, instrucciones o validaciones.
6. El universo recuerda, pero no exige. Nunca pierde nada por dejar de jugar.
7. Los adultos también pueden participar. Es un espacio para compartir momentos familiares.
8. El mundo crece con ella. Las habitaciones pueden incorporar actividades cada vez más sofisticadas.
