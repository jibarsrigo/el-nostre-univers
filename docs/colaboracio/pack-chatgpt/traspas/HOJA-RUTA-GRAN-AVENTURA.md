# Hoja de ruta — El nostre univers (v4, documento vivo)

2026-11-27 (vespre). Documento maestro: v4 + matices de ChatGPT (revisión 4.2). **Planificación estratégica cerrada: toca construir.** Estat GA: 5a `main`, **5b EN PRUEBA** (`RECAP-BALANCE-2026-11-27.md`). No se hace v5; se actualiza aquí. La niña tiene casi 5 años y **lee sola**. Objetivo: un universo propio que la acompañe toda la infancia, sin apps de terceros.

## 1. Tres líneas paralelas

| Línea | Contenido | Dónde se trabaja |
|---|---|---|
| 📖 Narrativa | Cuentos ilustrados, personajes, cartas | PC de Jose + ChatGPT (continua, no espera a los juegos) |
| 🎮 Juegos | Mecánicas, actividades, niveles | Cursor |
| 🏰 Universo | Mapa, salas, Gran Aventura, recuerdos | Cursor + arte ChatGPT |

Tres modos de jugar: **LA GRAN AVENTURA** (3 misiones al día), **LES AVENTURES DELS CONTES** (historias de varios días; la primera: La Llum del Bosc) y **EXPLORA LLIUREMENT** (como ahora).

## 2. Principios

**Cuatro principios transversales (Jose, 27/11/2026):**

1. **UNIVERS VIU** (§2.1)
2. **SIMPLICITAT MÀGICA** — ensenyar primer, deixar actuar després
3. **COHERÈNCIA VISUAL I D’INTERACCIÓ** — celebracions, selectors, jerarquia de botons (homogeneïtzar sense motor comú prematur)
4. **INTEGRACIÓ DES DE L’ORIGEN** (§2.2) — LA GRAN AVENTURA no s’afegeix després; cada activitat es dissenya pensant com pot formar part d’una missió

Reglas generales:

1. Exploración libre siempre. La aventura invita, no obliga.
2. Sin rachas, rankings, penalizaciones ni tiempo límite. El error provoca humor.
3. Catalán, pensado para que lea sola. **Leer sirve para hacer magia**, no para hacer fichas.
4. Personajes propios con retrato real; personalidad coherente con los cuentos aprobados.
5. Sesiones cortas. La web no empuja a seguir.
6. Contenido en JSON; Jose añade contenido sin programar.
7. Sin servidor (GitHub Pages). Offline real solo cuando se prepare y pruebe caché en la tablet.
8. Cambios pequeños y comprobables. Nunca reconstruir la web entera.
9. Las claves de guardado actuales no se tocan sin migración **probada con datos reales** (dibujos, criaturas, recuerdos).
10. **Variedad ≠ dificultad.** Crecer no es hacerlo todo más difícil: un juego fácil puede tener cientos de partidas distintas (más fondos, objetos, pedidos, historias).
11. **Revisión en tablet al cerrar cada etapa**, antes de empezar la siguiente.
12. **Trabajo en paralelo** (PC, tablet, agente de cuentos, agente de varios): antes de cada cambio, comprobar `origin/main` y los PR abiertos que toquen los mismos archivos; avisar de posibles conflictos.

### 2.1 Principi transversal — Univers viu (v4.2, Jose 2026-11-27)

**No és un guió de implementació.** Orienta disseny i futures propostes. Detall tècnic Cartes: `PROPOSTA-CARTES-DELS-AMICS.md` (sense canvis).

Els personatges són **amics** que es poden descobrir, reconèixer, recordar, ajudar i retrobar — no només fitxes gràfiques. Construïm un **univers viu**, no una col·lecció de minijocs desconnectats.

**Integració transversal** (quan la connexió és natural): continuïtat de personatges, vincles, personalitat coherent, activitats connectades, art existent, significat narratiu, valor especial en **retrobar** un conegut.

**Evitar la repetició mecànica:** no tots els jocs desbloquegen personatges, donen estrelles, col·leccions ni quatre nivells. Cada activitat manté identitat pròpia. Varietat d’experiències (descobrir, reconèixer, ajudar, acompanyar, carta, crear, sorpresa, recordar, conèixer millor…).

**Exemples orientatius** (idees, no autoritzen codi ni guió): Cartes → descobrir/retrobar; Ombres → reconèixer; Paraules → ajudar; Diferències → què ha canviat; Maleta / Restaurant / Correu / Contes / Llibre d’aventures / Gran Aventura → com al briefing Jose.

**Continuïtat futura:** experiències anteriors poden enriquecer les següents si el **progrés real** (etapa 3+) ho permet — mai fingir vivències no fetes.

**Criteri abans de crear o millorar una activitat:** qui participa, per què, personalitat, experiència de la nina, connexió, diferència respecte altres jocs, missió futura, naturalitat, reutilització d’art. Si no aporta valor, no forçar.

**Llibertat:** mantenir **EXPLORA LLIUREMENT** — sense obligació de col·leccions, penalitzacions, pressió, pèrdua per abandonar, bloqueig de l’univers. **NOVA AVENTURA** (Cartes) reinicia una aventura concreta, **no** assoliments permanents (col·lecció B → etapa 3).

**Cartes + Ombres + Diferències (pilots etapa 2):** **TANCADA** (`beaee57`, #81–#85). Tag `estable-celebracions-jocs-2026-11-27`. **Etapa 3:** debat Jose+ChatGPT (`PROMPT-CHATGPT-ETAPA3.md` + `PROPOSTA-ETAPA3-PROGRES-UNIFICAT.md`); Cursor proposa implementació tècnica després d’objectius acordats; sense codi fins autorització. Paraules sense autorització.

### 2.2 Principi transversal — Integració des de l’origen (Jose, 2026-11-27)

LA GRAN AVENTURA **no** ha de ser una funcionalitat afegida al final als jocs. Des del disseny inicial de qualsevol activitat (nova o revisió) cal definir:

- Objectiu jugable clar i condició **real** de finalització (separada de celebració i navegació).
- Com es registrarà (`activitatCompleta`, `sessionId`, dedupe) i què persisteix (sessió vs permanent vs futur missió).
- Ubicació a l’univers, entrada, i si pot ser `candidataMissio` / `validadaMissio` a `activitats.json`.

**Activitats existents:** adaptació **progressiva** en revisar cada joc; sense refactor massiva. **Referències funcionals del contracte:** Cartes + Ombres (`main` post-#80).

**Activitats futures:** la compatibilitat amb LA GRAN AVENTURA entra als **criteris d’acceptació** des del primer PR; una activitat no es considera validada com a missió fins comprovar-ne la integració real (quan el motor de missions existeixi).

## 3. Cimientos

| | Cimiento | Decisión |
|---|---|---|
| A | Registro de actividades | Sí, por pasos: primero los juegos nuevos, luego migrar los viejos uno a uno |
| B+L | **Catálogo único** de objetos y personajes. Campos separados: `id`, `nom` visible, `etiquetes`, `estatArt` (pendent/aprovat), `fitxer` (local/repo), `actiu` (disponible en el juego), juegos compatibles. Aprobado ≠ publicado. Campo `versio`. Etiquetas: lista inicial ampliable (añadir con criterio, sin límite fijo). Estado no confirmable → `pendent` | Primero |
| C | Fin de misión común | Tras A |
| D | Progreso local preparado para perfiles futuros (sin construirlos) | Con C |
| E | Copia de seguridad (exportar/importar) | Con D |
| G | **Dificultad por capacidad, no por edad**: 4 niveles por familia (Exploradora, Aventurera, Investigadora, Mestra de la màgia). Al principio solo 2 niveles reales por juego | Con **EL RACÓ DE PAPA** |
| H | **EL RACÓ DE PAPA** básico: copia, sonido, dificultad por familia, activar actividades, **modo prueba** | Antes de la Gran Aventura |
| J | Ficha narrativa de cada personaje (personalidad, especialidad, frases) | Jose la valida antes de usarla |
| K | Mecánicas reutilizables | Solo cuando un **segundo** juego necesite la misma |
| M | Pruebas automáticas que se ejecutan en cada cambio (juegos, guardado, imágenes) | Ampliar las actuales |
| N | **Gustos reales** (solo local, sin evaluar): juegos elegidos, repetidos, abandonados, últimos usados, personajes en sus creaciones. Se consulta en **EL RACÓ DE PAPA** para decidir qué construir | Con D y H |
| O | **Control de calidad para la Gran Aventura**: un juego entra solo si tiene instrucciones claras, duración razonable, final definido y prueba en tablet superada. Si abandona una misión, conserva las estrellas ya ganadas | Con la etapa 5 |
| F | Voz | Opcional, baja prioridad |
| I | Offline real (caché) | Más adelante, probándolo en la tablet |

## 4. Orden de construcción

| # | Etapa | Notas |
|---|---|---|
| 0 | **Cerrada** (Jose, 2026-11-27): pruebas auto #66 en `main`; validación tablet por Jose (**sin la niña**: regalo de Navidad). Errores en tablet → solo correcciones puntuales. | `main` `a33b9ff` (#62–68, #66). Arte acordado: ✅ gat, nàcar. |
| 1 | **Catálogo único (B+L)** — **CERRADA** (Jose, tablet + #70) | `main` `f7011e0`: `cataleg.json`, `aprovacions-art.json`, build/checks. Juegos aún leen JSON antiguos (migración gradual después). |
| 2 | Registro de actividades + fin de misión común | **CERRADA** (27/11): contracte + runtime + UX #84/#85; tag `estable-celebracions-jocs-2026-11-27`. |
| 3 | Progreso unificado + copia de seguridad | **TANCADA** (3a–3d + #91 a `main`; tag `estable-etapa3-2026-11-27`) |
| 4 | **EL RACÓ DE PAPA** básico + dificultad por familia | |
| 5 | **Gran Aventura v1** | **5a** motor a `main`; **5b** hub dia 1 EN PRUEBA (branca); cartes secrets; festa UNIVERS VIU. Futuro: buzón mágico |
| 6 | **El monstre que menja paraules** | Reutiliza el Monstret existente. Barato |
| 7 | La maleta impossible | Primer juego del catálogo |
| 8 | El llibre dels encanteris | Lectura → acción mágica |
| 9 | El correu del castell | |
| 10 | La fàbrica dels somnis + La màquina de fer frases | **Mismo motor** de componer escenas |
| 11 | El restaurant dels embulls (pedidos escritos) | |
| 12 | El llibre de les aventures | Recuerdos |
| 13 | Salas nuevas (castell, bosc, sala de Bruna, gran menjador) | Solo con ≥2 juegos por sala |
| ∞ | **JUGAM JUNTS!** (padre e hija en la misma tablet, sin perfiles: memory por turnos, cuento a frases alternas, criatura a dos manos, adivinar objeto, pedidos del restaurant) | Visión futura |
| ∞ | Cuentos, El meu primer conte, Ploma màgica, Missatge a la botella, Conte desordenat, Mapa secret, mirall, sons, jardí… | Según sus gustos reales |

### Checklist tablet — cierre etapa 0 (2026-11-27)

**Jose** revisa en tablet (la niña no participa hasta el regalo de Navidad). Si algo falla, se corrige antes de seguir con el catálogo.

En horizontal, con la web publicada:

- **Diferències:** los 5 fondos; 7 por ronda; tocar fuera no penaliza; pantalla de fondo completado y SEGÜENT FONS.
- **Ombres trapelles:** la luz deja ver figura y texto; arrastrar no encuentra, hay que tocar (TOCA'M!); UPS! NO SOM JO! en la equivocada; panel HAS TROBAT con la siguiente; personaje en color; pantalla final.
- **Cartes de l'univers:** dorso y giro 3D fluidos; caras sin recortar y nombres legibles; EXPLORADORA (2×4) y AVENTURERA (2×5); fallo visible 1,5 s; celebración; queda registrado sin volver a la torre. **Probar El gat** (#67) y **NA NÀCAR** (#68) en color; **El moix** aparte.
- **General:** botones fáciles de tocar, nada tapado por la barra superior, sin tirones.

Si todo va bien → etapa 1 (catálogo único, campos de B+L).

## 5. Lectura y escritura (5–6 años)

| Juego | Mecánica | Prioridad |
|---|---|---|
| El monstre que menja paraules | Clasificar palabras | Muy alta |
| Cartes secretes (dentro de la Gran Aventura) | Leer y buscar | Muy alta |
| El llibre dels encanteris | Leer una orden y hacerla | Alta |
| La màquina de fer frases | Componer frase → escena absurda | Alta |
| El conte desordenat | Ordenar escenas | Media |
| El mapa secret | Instrucciones espaciales | Media |
| El missatge dins la botella | Completar mensaje | Media |
| La ploma màgica | Escribir palabra → aparece | Media (teclado catalán con acentos, probar en tablet) |
| El meu primer conte | Crear su libro | Futura estrella |

## 6. Ejemplo de crecimiento por nivel (sin rehacer juegos)

| Juego | N1 | N2 | N3 | N4 |
|---|---|---|---|---|
| Diferències | 3 objetos | 5 | 7 | cambios de color/posición (requiere arte nuevo) |
| Memory | 4 parejas | 6 | 10 | imagen ↔ palabra |
| Restaurant | 1 ingrediente | 3 | pedido escrito | precios |
| Pocions | experimentar | seguir receta | deducir | inventar |

## 7. Decisiones

| Decisión | Estado |
|---|---|
| Registro de actividades | Sí, por pasos (Cursor + ChatGPT) — ✅ confirmado por Jose 2026-11-27 (respetar aprobaciones explícitas: estar en main o activo ≠ aprobado) |
| Zorro | «En Rosset» visible, `guineu` id técnico — ✅ confirmado por Jose 2026-11-27 (respetar aprobaciones explícitas: estar en main o activo ≠ aprobado) |
| Perfiles | Guardado preparado, sin interfaz — ✅ confirmado por Jose 2026-11-27 (respetar aprobaciones explícitas: estar en main o activo ≠ aprobado) |
| Personajes no existentes en el catálogo | El **mussol** es `buho`. **Gat** vs **moix** independientes (#67/#68). **Na Pipa** = axolot rosa (no humana). **En Groc** = lobo distinto de Rosset. Traspaso completo: `CHATGPT-TRASPAS-CURSOR.md`. **PUBLICADO ≠ APROBADO** en catálogo |
| Regalo Navidad | Niña fuera de pruebas hasta el regalo; Jose valida tablet; observación sola después |
| Personalidades (ficha J) | Propuesta ChatGPT; Jose valida contra los cuentos |
