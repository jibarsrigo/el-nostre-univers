# EL NOSTRE UNIVERS — MEMORIA VIVA DE PRODUCCIÓN ARTÍSTICA

**Fecha:** 5 de diciembre de 2026.  
**Estado:** EN PRUEBA — experiencia obtenida durante la producción de los 51 recursos gráficos de La bola màgica.

**Ubicaciones (consulta ChatGPT / Cursor):** Context del proyecto (este archivo); user store `GUIA-PRODUCCION-IMAGENES-CHATGPT.md`; repo `docs/GUIA-PRODUCCION-IMAGENES-CHATGPT.md` (cuando Jose autorice commit). Complementa `BIBLIA-ARTISTICA` y `BIBLIA-VISUAL-INVESTIGUEM`; no las sustituye.

## 1. Objetivo

Crear y conservar `docs/GUIA-PRODUCCION-IMAGENES-CHATGPT.md` como documento operativo de consulta obligatoria para ChatGPT antes de comenzar cualquier nueva producción artística.

Guardar también en el Context del proyecto y en el User Store, enlazándolo desde las memorias e índices correspondientes.

Complementa la biblia artística y la biblia visual de INVESTIGUEM. No las sustituye.

El objetivo es optimizar tiempo, recursos, continuidad y calidad artística final. No sacrificar calidad para producir más rápidamente.

## 2. Preparación antes de generar

ChatGPT debe:

- Consultar la biblia visual, el despiece técnico y esta guía.
- Conocer la función exacta de la imagen dentro del juego.
- Identificar las referencias visuales aprobadas.
- Conocer el nombre final, dimensiones, formato y necesidad de transparencia.
- Diseñar las escenas pensando también en sus transformaciones posteriores.
- Anticipar los errores conocidos antes de solicitar la primera generación.

No comenzar a dibujar sin saber para qué se utilizará el recurso.

## 3. Cómo solicitar una imagen al generador

Estructurar las instrucciones de generación en este orden:

1. **Función:** fondo jugable, variante, personaje, objeto independiente, efecto o tarjeta.
2. **Referencia visual:** utilizar la imagen original aprobada y no una descripción genérica de ella.
3. **Contenido:** describir concretamente qué debe aparecer.
4. **Composición:** posición, tamaño, perspectiva y espacio útil.
5. **Continuidad:** especificar qué elementos deben permanecer intactos.
6. **Estética:** acabado pictórico, texturas, paleta, iluminación y personalidad del universo.
7. **Prevención:** indicar expresamente los errores conocidos que no deben producirse.
8. **Restricciones:** sin texto, botones, marcas de agua ni fondos innecesarios.

Utilizar instrucciones concretas y visuales. Evitar contradicciones, adornos innecesarios y descripciones que no contribuyan al resultado.

Los nombres de archivo y las especificaciones técnicas deben controlarse posteriormente mediante código. No confiar al generador la creación del WebP final.

## 4. Producción de escenas relacionadas

La escena base constituye la referencia principal de todas sus variantes.

Para una transformación, utilizar instrucciones equivalentes a:

«Utiliza esta ilustración aprobada como referencia directa. Conserva el encuadre, perspectiva, iluminación, paisaje y posición de los elementos secundarios. Modifica exclusivamente el elemento indicado. No reinventes la escena».

Ejemplo de Petits i gegants:

- Versión normal: establecer el personaje y las referencias de tamaño.
- Versión gigante: aumentar únicamente el protagonista.
- Versión diminuta: reducir únicamente el protagonista.

Mantener flores, faroles, mobiliario, animales secundarios y demás referencias de escala.

No utilizar una variante descartada como referencia de otra variante.

## 5. Prevención de errores recurrentes

### CARACOL-001 — Ojos adicionales

Problema observado: el generador dibuja ojos en los tentáculos y también en la cara.

Prevención:

«Exactamente dos ojos, situados exclusivamente en los extremos de los tentáculos superiores. Cabeza lisa, sin ojos adicionales, cejas ni líneas que simulen párpados. Boca sonriente y mejillas sonrosadas».

Utilizar como referencia el caracol corregido.

### CONTINUIDAD-001 — Cambios de escenario

Problema: al solicitar una transformación, el generador rediseña el paisaje o modifica elementos que deberían permanecer fijos.

Solución: utilizar la base aprobada como referencia directa, enumerar los elementos que permanecen y limitar la modificación al protagonista.

### TRANSPARENCIA-001 — Transparencia aparente

Un fondo negro, blanco o cuadriculado no demuestra transparencia.

Solicitar un objeto aislado con fondo transparente real, sin escenario, suelo ni cuadrícula pintada.

Comprobar el canal alfa del archivo generado y del WebP final.

### ESCALA-001 — Cambian también las referencias

Cuando se modifica el tamaño de un personaje, los objetos secundarios deben conservar su escala.

Indicar expresamente qué elemento cambia y cuáles permanecen.

### ENTREGA-001 — Generación en bloque

La prueba realizada con las variantes grande y pequeña de En Rosset produjo dos imágenes, pero interrumpió el procedimiento habitual de preparación y entrega.

Decisión actual: volver a producir individualmente y completar cada entrega antes de avanzar.

No recuperar la generación múltiple sin comprobar previamente que permite completar correctamente todo el flujo.

## 6. Protocolo inteligente de corrección

No repetir indefinidamente una solicitud que está fallando.

- Primer intento incorrecto: identificar el defecto concreto y modificar las instrucciones para prevenirlo.
- Defecto localizado: solicitar una corrección limitada, preservando el resto de la imagen.
- Segundo intento con el mismo error: cambiar de estrategia, no repetir prácticamente las mismas instrucciones.
- Escenario incorrecto: recuperar la referencia aprobada.
- Transformaciones sencillas: valorar la composición gráfica mediante capas o elementos independientes cuando preserve mejor la continuidad.
- Defecto estructural importante: regenerar desde la última referencia válida.

Las correcciones localizadas solo se permiten cuando sean compatibles con las normas de la actividad. No aplicar este procedimiento a páginas de cuentos cuando sus reglas exijan redibujar la página completa.

No considerar necesario regenerar por pequeñas variaciones que no afecten a la identidad, comprensión, jugabilidad ni calidad artística.

No ocultar defectos al usuario.

## 7. Diseñar para reutilizar recursos

La bola dels disbarats ha demostrado la utilidad del siguiente sistema:

- Escenario base con espacio despejado.
- Objeto interactivo A independiente.
- Objeto interactivo B independiente.
- Escena final con la combinación mágica.

Permite que Cursor controle la selección, posición, iluminación y animación de los objetos sin modificar el dibujo.

Aplicar esta estrategia a futuras actividades cuando resulte conveniente.

Valorar también fondos reutilizables, personajes separados, máscaras, efectos luminosos y elementos decorativos comunes.

Reutilizar no significa repetir todos los escenarios ni empobrecer el universo.

## 8. Preparación técnica automatizada

ChatGPT debe preparar los archivos finales mediante código:

- Escalado proporcional sin deformaciones.
- WebP sin pérdida cuando así lo establezca el contrato.
- Conservar la transparencia original.
- Verificar las dimensiones reales.
- Verificar RGB o RGBA según corresponda.
- Inspeccionar el canal alfa, incluyendo las esquinas cuando deban ser transparentes.
- Confirmar que el archivo contiene codificación WebP sin pérdida.
- Verificar el peso y el nombre final.
- Preparar una vista previa JPG sobre fondo contrastado cuando sea necesario.

No imponer una resolución universal.

Referencia de la bola mágica:

| Recurso | Dimensiones |
|---|---|
| Escenarios completos | 1920 × 1080 |
| Tarjetas del menú | 640 × 360 |
| Objetos independientes | 768 × 512 |
| Destello común | 512 × 512 |
| Marco de la bola | 1920 × 1080 |

Las dimensiones de otras actividades se establecen en su propio despiece.

## 9. Entrega obligatoria en cada turno

No finalizar una respuesta mostrando únicamente la imagen generada.

Cada entrega debe contener:

1. Estado de aprobación.
2. Breve valoración artística y de continuidad.
3. Características técnicas verificadas.
4. Enlace al WebP final.
5. Enlace JPG de vista previa si procede.
6. Nombres exactos de los archivos entregados en esa tanda, en texto plano para copiar a Cursor.
7. Progreso de producción.
8. Identificación de la siguiente ilustración.

No entregar PNG como sustituto del WebP solicitado.

No enumerar los archivos de tandas anteriores.

Jose descarga directamente en la carpeta local acordada y comunica los nombres a Cursor. Cursor integra los recursos; no debe redibujarlos.

## 10. Control de calidad

Distinguir tres comprobaciones independientes:

- Calidad artística: identidad, anatomía, expresión, estética y continuidad.
- Calidad técnica: archivo, dimensiones, formato y transparencia.
- Calidad jugable: integración, funcionamiento, visibilidad y respuesta táctil en la Yoga.

Superar una comprobación técnica no demuestra que la ilustración sea artísticamente correcta ni que el juego funcione.

APROBADO no significa PUBLICADO.

## 11. Resultados y observaciones de La bola màgica

Se han inspeccionado los 51 WebP con nombre canónico disponibles en ChatGPT y confirmado su codificación sin pérdida.

Existen dos copias antiguas con sufijo `(1)` y compresión con pérdida que no deben utilizarse.

Las nieblas deben comprobarse durante el revelado real. La niebla del castillo presenta valores alfa entre 234 y 250 en toda su superficie; no contiene píxeles completamente transparentes. Esto no implica necesariamente un fallo funcional, pero requiere comprobar el resultado.

Las 51 producciones no equivalen a 51 aprobaciones definitivas ni acreditan la publicación del juego.

## 12. Mantener esta guía viva

Al finalizar cada nueva actividad, ChatGPT debe revisar qué ha aprendido durante la producción.

Registrar únicamente aprendizajes nuevos y útiles mediante:

- Fecha y actividad.
- Imagen o recurso afectado.
- Problema observado.
- Estrategias que no funcionaron.
- Solución que funcionó.
- Regla preventiva para futuras generaciones.
- Limitaciones de la solución.

Cuando sea posible, registrar los intentos y el tiempo empleado para evaluar objetivamente las mejoras.

Distinguir las instrucciones de generación realmente conservadas de los ejemplos reconstruidos posteriormente. No inventar prompts históricos.

Evitar duplicaciones y contradicciones. Conservar las decisiones anteriores y documentar sus modificaciones.

ChatGPT deberá consultar la versión vigente de esta guía antes de iniciar la producción artística de cada nueva actividad.