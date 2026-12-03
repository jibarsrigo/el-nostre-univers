# CONTINUITAT — LA MÀQUINA DE FER FRASES

**Branca:** `desenvolupament` (sense merge `main` fins autorització de Jose).

## Estat V1 (desembre 2026)

| Àmbit | Estat |
| --- | --- |
| Accés | Hub **LLIBRES MOSSEGATS** (`monsterHub`) — targeta «LA MÀQUINA DE FER FRASES» (`mf-open`) |
| Pantalla d'accés | Contracte `dif-ready-card` (com Monstre / Detectiu) |
| Motor | 3 sujets × 3 accions × 6 objectes = **54 combinatòries** (mode lliure CONSTRUEIX) |
| Persistència | Només `jocs.maquinaFrases` en sessió (Set `phrasesSeen`; celebració als 3 combos únics via **DONA VIDA!**) |
| GA / activitats.json | **No** integrat encara |
| Arte nou | **Cap** — personatges i objectes del catàleg existent |

## Gramàtica (54 combos)

**Sujetes (MAJÚSCULES / minúscules):** EN NUS / En Nus · EN TROC / En Troc · LAIA / Laia.

| Acció | Plantilla |
| --- | --- |
| créixer | `{QUI} FA CRÉIXER {UN/UNA} {OBJ_SING}` (article per gènere objecte; aneguet → UN/un) |
| al cap | `{QUI} ES POSA {UN/UNA} {OBJ_SING} AL CAP` |
| ploure | `{QUI} FA PLOURE {OBJ_PLU}` (sense article) |

**Plurals:** MAGDALENES, ANEGUETS, SABATES, PILOTES, CORONES, TASSES.

**Animacions (CSS):** `grow`, `onHead`, `rain` + `prefers-reduced-motion`.

## Fitxers clau

- `js/maquina-frases.js` — escena `jocsMaquinaFrases`, hub, accions
- `css/maquina-frases.css` — layout i famílies d'animació
- `index.html` — càrrega CSS/JS

## Següent fase (no V1)

- Mode **COMPLETA LA FRASE** (retos inequívocs; referència ficha §5.3 del pla)
- Integració **GA** i entrada `activitats.json` quan Jose validi el lliure
- Ampliació de banc (més personatges/accions) només amb art provat
- Botó minúscules com a progresió pedagògica (ja hi ha interruptor MAJÚSCULES/minúscules al mateix motor)

## Proves manuals Jose

1. Mapa → Biblioteca → hotspot llibres del terra → menú monstret (dues targetes).
2. **LA MÀQUINA DE FER FRASES** → COMENÇAR → MAJÚSCULES o minúscules.
3. Tria tres paraules (o SORPRESA!) → **DONA VIDA!** → POF!/PATAPAM!/PLOF!
4. Tres combinatòries **diferents** amb DONA VIDA → pantalla de celebració; després SEGUIR.

## Captures

Instruccions i noms de fitxer: `docs/colaboracio/captures/maquina-frases/INSTRUCCIONS-CAPTURES.md`.