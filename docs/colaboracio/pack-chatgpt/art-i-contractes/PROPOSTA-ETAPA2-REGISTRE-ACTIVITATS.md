# Proposta tècnica — Etapa 2: registre d'activitats

**Data:** 27 novembre 2026 (revisió ChatGPT acceptada)  
**Fulla de ruta:** v4.2  
**Base tècnica:** `main` `f7011e0` (catàleg #69 + #70)  
**Estat:** **TANCADA** (27/11/2026) — implementada a `main` `185365ce` (Cartes + Ombres pilots). Document històric + contracte de referència (§11).

**Objectiu principal:** preparar LA GRAN AVENTURA sense implementar-la encara.

---

## Decisions acceptades (tècnicament)

| Decisió | Valor |
|---------|--------|
| Id d'activitat | `cartes` |
| Clau legacy records | `legacyRecordKey: pairs` → `remember('pairs')` |
| Registre declarativo | `data/activitats.json` |
| Runtime mínim | `js/activitats.js` |
| Clau sessions | `nostre-activitats-sessions-v1` |
| Ordre d'entrega | PR **A** → revisió → PR **B** |
| Pilot inicial | Només **Cartes** |
| Segona activitat possible | **Paraules secretes** (després de validar pilot a tablet amb Jose) |
| PR C / D | **No** iniciar automàticament |

---

## 1. Arquitectura proposada

### Tres capes (sense confondre)

| Capa | Fitxer / lloc | Responsabilitat |
|------|----------------|-----------------|
| **Catàleg** | `data/cataleg.json` | Recursos (personatges, objectes, fitxers) |
| **Registre d'activitats** | `data/activitats.json` | Què es pot fer, com s'entra, com es dona per feta, nivells, ubicació |
| **Progrés** (etapa 3) | futur + `nostre-fase1-records` / `nostre-creacions-v3` | Què ha fet la nina (**fora d'abast etapa 2**) |

### Mòdul runtime (mínim)

- **`js/activitats.js`**: carrega `activitats.json` (quan estigui disponible), exposa:
  - `activitat(id)` → metadades declaratives
  - `activitatCompleta(id, detall)` → contracte de finalització + dedupe sessió (memòria + local)
  - Pont legacy: una crida a `remember(legacyRecordKey)` quan correspongui
  - **Fallback:** si el JSON no es pot carregar, Cartes segueix el comportament anterior (veure §6).

- **Integració pilot (PR B):** només `js/fase2.js` (Cartes). Sense refactor global de `app.js`, `jocs.js`, `contes.js`.

### LA GRAN AVENTURA (només declaratiu)

Diferenciar dues flags al JSON:

- **`candidataMissio`** — pot entrar en el futur al sistema de missions (preparació).
- **`validadaMissio`** — aprovada per Jose per formar part efectiva de LA GRAN AVENTURA (cap joc encara les consumeix).

**Fora d'abast etapa 2:** selecció de missions, cartes secretes, bústia, interfície narrativa.

### Diagrama (flux pilot Cartes)

```mermaid
flowchart LR
  JSON[data/activitats.json]
  RT[js/activitats.js]
  SP[setupPairs sessionId]
  F2[js/fase2.js clickCard]
  EP[end-pairs només nav]
  REM[remember pairs una vegada]
  SESS[nostre-activitats-sessions-v1]

  JSON --> RT
  SP --> F2
  F2 -->|"darrera parella"| RT
  RT --> SESS
  RT --> REM
  EP --> torre[Torre]
```

---

## 2. Exemple del JSON (`data/activitats.json`)

```json
{
  "versio": 1,
  "titol": "Registre d'activitats",
  "famílies": [
    { "id": "memoria", "nom": "MEMÒRIA" },
    { "id": "lectura", "nom": "LECTURA" },
    { "id": "exploracio", "nom": "EXPLORACIÓ" },
    { "id": "creativitat", "nom": "CREATIVITAT" }
  ],
  "activitats": [
    {
      "id": "cartes",
      "nom": "CARTES DE L'UNIVERS",
      "familia": "memoria",
      "ubicacio": { "sala": "torre", "hotspot": "pairs" },
      "entrada": {
        "tipus": "hotspot",
        "place": "tower",
        "hotspotId": "pairs"
      },
      "nivells": {
        "font": "personatges",
        "claus": ["exploradora", "aventurera"]
      },
      "disponible": true,
      "legacyRecordKey": "pairs",
      "finalitzacio": {
        "tipus": "condicio",
        "condicio": "totes_parelles",
        "puntUnic": "darrera_parella"
      },
      "granAventura": {
        "candidataMissio": true,
        "validadaMissio": false
      }
    }
  ]
}
```

**Notes:**

- `id` **`cartes`**; persistència torre/fase1 continua amb clau **`pairs`**.
- `nivells.font: personatges` — sense duplicar dades de nivell al registre.
- Altres activitats: migració **una cada vegada**, després de validar el pilot.

---

## 3. Sessions (`setupPairs`)

Cada crida a **`setupPairs()`** genera un **identificador de sessió nou** (UUID o equivalent curt, **no** hash de les cartes).

| Esdeveniment | Sessió |
|--------------|--------|
| Primera partida / entrar a Cartes amb nova partida | Nova sessió |
| **↻ Tornar a jugar** (`reset-pairs` → `setupPairs`) | Nova sessió |
| Canvi de nivell (`pairs-level-*` → `setupPairs`) | Nova sessió |
| Dues partides amb el mateix conjunt de símbols | **Sessions diferents** (el contingut de cartes **no** és l'id) |
| Sortir de Cartes i reentrar **sense** nova partida | **Conservar** `sessionId` i estat de partida (si el joc ja conserva la partida) |

El `sessionId` viu a l'estat de `f2` (memòria) i s'associa a la finalització registrada a `nostre-activitats-sessions-v1` només quan hi ha victòria.

---

## 4. Contracte de finalització (Cartes)

### Estat actual a `main` (`f7011e0`)

- `remember('pairs')` a **`clickCard`** quan `f2.matched.length === f2.match.length`.
- `remember('pairs')` també a **`end-pairs`** (doble punt de finalització).

### Comportament acordat (PR B)

1. **Únic punt de finalització:** darrera parella coincident a `clickCard`.
2. **`end-pairs`:** només `nav('tower')` — **sense** `remember` ni `activitatCompleta`.
3. **`activitatCompleta('cartes', { sessionId, nivell, ... })`** (o API equivalent) en la darrera parella:
   - Dedupe **en memòria** per `sessionId` (no registrar dues vegades el mateix guany).
   - Dedupe **local** a `nostre-activitats-sessions-v1`.
   - **Una** crida a `remember('pairs')` (idempotent si ja era true).
4. **Partida abandonada** (sortir sense completar): **cap** finalització ni escriptura de sessió guanyada.
5. Sortir **després** de guanyar i tornar a entrar: no ha de duplicar finalització per la mateixa sessió.

### Crida d'exemple

```javascript
activitatCompleta('cartes', {
  sessionId: f2.sessionId,
  nivell: 'aventurera',
  intent: f2.attempts,
  meta: { parelles: total }
});
```

---

## 5. Emmagatzematge (`nostre-activitats-sessions-v1`)

- **Només** informació mínima i local (per activitat/sessió guanyada o flag de dedupe).
- **Sense** historial il·limitat (límit raonable per activitat, p. ex. última sessió completada + set curt de ids recents).
- **Dedupe també en memòria** dins `activitats.js` / `f2`.
- **Tolerància:** JSON parse corrupte → objecte buit; `setItem` ple → continuar joc sense trencar (sense crash).
- **No tocar** `nostre-fase1-records` ni `nostre-creacions-v3` (estructura ni claus).
- **No anticipar** model de progrés d'etapa 3.

Exemple orientatiu (no normatiu fins PR A):

```json
{
  "cartes": {
    "lastCompleteSessionId": "…",
    "completedSessionIds": ["…", "…"]
  }
}
```

---

## 6. Robustesa

| Situació | Comportament |
|----------|----------------|
| `activitats.json` inaccessible | Cartes funciona com avui; `remember` a darrera parella; sense dependre del registre |
| `activitats.js` no carregat | Mateix fallback |
| `localStorage` corrupte / ple | Ignorar o truncar dades de sessions; joc juga |
| Dades antigues de jugador | `pairs` a records continua vàlid; clau nova opcional |

El registre nou **no pot** ser punt únic de fallada.

---

## 7. Fitxers afectats

| PR | Fitxers |
|----|---------|
| **A** | `data/activitats.json`, `docs/checks_activitats.cjs`, `docs/ACTIVITATS-JOSE.md` |
| **B** | `js/activitats.js`, `index.html`, `js/fase2.js` (`setupPairs`, `clickCard`, `end-pairs`, `reset-pairs`, canvi nivell), ampliacions `docs/checks_fase2.cjs`, `docs/checks_persistencia.cjs` |

**Límits (etapa 2):** sense jocs nous, redissenys, art nou, contes, perfils, UI Gran Aventura, proves amb la nina abans de Nadal.

---

## 8. Divisió en PRs

| PR | Contingut | Gate |
|----|-----------|------|
| **A** | Esquema, `activitats.json`, checks, documentació | Autorització explícita Jose |
| **B** | Runtime mínim + integració **exclusiva** Cartes + proves + legacy | Revisió PR A aprovada; **no** abans |
| **C** | (futur) Paraules secretes o altra activitat | Pilot Cartes validat tablet Jose |
| **D** | (futur) Hooks missions declaratius | Decisió explícita |

Cada PR: executar suite `docs/checks*.cjs`.

---

## 9. Proves automàtiques (obligatòries)

Els tests han d'**executar realment** `activitats.js` (carregar mòdul / simular entorn) i verificar el contracte nou.

### `checks_activitats.cjs` (PR A)

- Schema, ids únics, famílies, entrada, `legacyRecordKey`, `granAventura.candidataMissio` / `validadaMissio`.

### Ampliacions (PR B)

| Escenari | Esperat |
|----------|---------|
| Dues partides consecutives | Dos `sessionId` diferents |
| Doble finalització (mateixa sessió) | Un sol registre de completat + un `remember` efectiu |
| Sortir després de guanyar i reentrar | Sense duplicar finalització |
| Sortir sense guanyar | Sense registre de finalització |
| Reiniciar o canviar nivell amb temporitzador actiu | Sense crash; nova sessió; timer netejat (`setupPairs` ja neteja `pairsTimer`) |
| JSON registre inaccessible | Cartes juga; fallback legacy |
| `localStorage` corrupte o ple | Joc continua; sense excepció no capturada |
| Conservació dades antigues | `nostre-fase1-records` intacte |
| Nivell | `activitatCompleta` rep identificador de nivell correcte (`exploradora` / `aventurera` segons `f2.pairsLevel` / jocs) |

### Regressió

- `checks.cjs`, `checks_fase2.cjs`, `checks_persistencia.cjs`, `checks_jocs.cjs`.

---

## 10. Checklist validació tablet (Jose, sense nina)

- Torre → Cartes → completar parelles: record visible / coherent **sense** obligar «tornar torre».
- `end-pairs` (si s'utilitza): torna torre **sense** repetir registre.
- ↻ Tornar a jugar: nova partida, nova sessió, sense anomalies de «doble guany».
- Canvi de nivell: nova sessió; partida coherent.
- Abandonar a mig joc: sense badge/record nou.
- Reinici amb temporitzador després d'error: estable.
- Regressió ràpida: contes, ombres, diferències, paraules sense canvis.
- **No** proves amb la nina fins després de Nadal (regal).

---

## 11. Contracte comú d’activitats (tancament etapa 2)

Cada activitat ha de poder definir (declaratiu + runtime quan toqui):

1. Identificador únic i estable (`id`).  
2. Ubicació dins l’univers (`ubicacio`, `entrada`).  
3. Punt d’entrada (place + hotspot).  
4. Objectiu clar per al jugador.  
5. Dificultat configurable **quan correspongui** (no obligatori per tots).  
6. Condició **real** de finalització (p. ex. darrera parella, 3a ombra).  
7. Identificador de sessió per partida.  
8. Registre via `activitatCompleta` + dedupe (`nostre-activitats-sessions-v1`).  
9. Comportament en abandonar i repetir (documentat + proves).  
10. Recompenses: sessió vs permanent vs futur missió.  
11. Possibilitat de formar part d’una missió (`candidataMissio` / `validadaMissio`).

**Separació obligatòria:** finalització real ≠ celebració ≠ navegació (torre, CONTINUA, `end-pairs`, etc.).

**Tres progrés:** joc (sessió) · permanent (univers) · LA GRAN AVENTURA (etapa 5+).

**Pilots de referència:**

| Activitat | Finalització real | Celebració / nav |
|-----------|-------------------|------------------|
| Cartes | `clickCard` última parella | Pantalla victòria; `end-pairs` només torre |
| Ombres | `ombresTryFind` 3r encert (+ desbloqueig nivell #80) | CONTINUA → `levelDone`; `end-jocs-ombres` guarda sessió |
| Diferències | **Pendent** — veure `PROPOSTA-DIFERENCIES-REGISTRE-ACTIVITATS.md` | Avui: `remember` a `end-jocs-diferencies` |

**Tancament etapa 2:** requereix integrar **Diferències** abans d’iniciar etapa 3.

**Principi Jose (2026-11-27):** *Integració des de l’origen* — veure HOJA §2.2.

**Següent etapa:** `PROPOSTA-ETAPA3-PROGRES-UNIFICAT.md` (bloquejada fins Diferències).

---

**Objectiu principal:** LA GRAN AVENTURA — registre i contracte sense duplicar lògica de joc ni UI de missions.