# Viabilitat — branca `desenvolupament` (Cursor ↔ ChatGPT ↔ Jose)

**Data:** 2 desembre 2026  
**Estat:** estudi · **cap commit ni push** sense autorització de Jose.

## Conclusió

**És viable** usar una branca de treball al GitHub públic `jibarsrigo/el-nostre-univers` perquè ChatGPT llegeixi codi, JSON i informes sense adjunts, mentre `main` segueix sent la versió oficial i GitHub Pages només es publica després del merge autoritzat.

## Situació actual (comprovada)

| Aspecte | Dada |
|---------|------|
| Repo | [el-nostre-univers](https://github.com/jibarsrigo/el-nostre-univers) · **públic** |
| Branca oficial | `main` · commit `fb71ce77` (1 des 2026, 23:38 UTC) |
| GitHub Pages | Actiu (`pages-build-deployment`); en la pràctica publica el que hi ha a **`main`** |
| Branques de treball | Moltes `cursor/...` (PRs puntuals); **no** hi ha encara una branca única `desenvolupament` |
| Petit Detectiu 12 casos | **No** a `main` (només mockup local); implementació completa només al VM agent (sense push) |
| Documentació al repo | `docs/HOJA-DE-RUTA.md`, controls, proves — sí a `main` |
| Documentació només Context | Informes Detectiu, captures, REGISTRO, qüestionaris — **no** al GitHub |
| `.gitignore` | **Absent** al repo — risc si algú puja fitxers locals sense revisió |

## Permisos i ChatGPT

| Qui | Què cal |
|-----|---------|
| **ChatGPT** (Jose) | Connexió **GitHub** al compte de Jose (lectura del repo públic). Enllaçar `main` per producció i `desenvolupament` per WIP. No cal token al chat si la integració oficial de GitHub està activa. |
| **Cursor / agents** | Push a branca `desenvolupament` amb el mateix permís de Jose que avui (collaborador/admin del repo). |
| **Pages** | Cap canvi de configuració necessari si la font continua sent `main`. Pushes a `desenvolupament` **no** han de disparar Pages si no es canvia la branca de publicació. |

**Repo privat:** ChatGPT també pot llegir-lo amb OAuth, però perd el lectura «oberta» i complica convidats; amb el repo ja públic, la branca de dev és la solució més simple.

## Proposta de flux

```
main          ← merge + autorització Jose → Pages
  ↑
desenvolupament   ← pushes de treball (Detectiu, informes, art no privat)
  ↑
cursor/…      ← opcional: PRs petites; es fusionen a desenvolupament o directe a dev
```

### Regles

1. **`main`:** només codi validat per Jose; coincideix amb el que es pot publicar a Pages.
2. **`desenvolupament`:** integració contínua del que Cursor i Jose validen en prova; ChatGPT consulta aquesta branca per defecte en tasques de joc actiu.
3. **Cada entrega** (commit a `desenvolupament`): afegir o actualitzar un fitxer punter amb **branca, SHA curt, data, rutes** (vegeu plantilla).
4. **Pages:** merge `desenvolupament` → `main` **només** quan Jose digui explícitament «publica» / «push a main».
5. **Context Cursor:** segueix sent la còpia rica (captures PNG, ZIP si cal, REGISTRO espejo); al repo només es puja el que ChatGPT ha de llegir sense adjunts.

### On posar què al repo (branca `desenvolupament`)

| Tipus | Ruta suggerida | Exemple |
|-------|----------------|---------|
| Informe tècnic | `docs/colaboracio/INFORME-*.md` | 12 misteris Detectiu |
| Decisions | `docs/colaboracio/DECISIONS-*.md` | regles D08, layout |
| Continuïtat joc actiu | `docs/colaboracio/CONTINUITAT-PETIT-DETECTIU.md` | espejo del Context |
| Llista publicació | `docs/colaboracio/LLISTA-PUBLICACIO-*.md` | fitxers per Pages |
| Punter d’entrega | `docs/colaboracio/ENTREGA-ACTUAL.md` | sempre l’últim commit rellevant |
| Codi joc | mateixes rutes que `main` | `js/petit-detectiu.js`, `data/…`, `imagenes/jocs-detectiu/` |

### Plantilla `docs/colaboracio/ENTREGA-ACTUAL.md`

```markdown
# Entrega actual — EL PETIT DETECTIU (exemple)

- **Branca:** `desenvolupament`
- **Commit:** `abc1234` (enllaç GitHub)
- **Data:** 2026-12-02 (Europe/Madrid)
- **No publicat a Pages** (main encara a `fb71ce77`)

## Documents
- docs/colaboracio/CONTINUITAT-PETIT-DETECTIU.md
- docs/colaboracio/INFORME-12-MISTERIS-PETIT-DETECTIU.md

## Codi
- data/petit-detectiu-casos.json
- js/petit-detectiu.js
- css/petit-detectiu.css

## Prova local
git fetch && git checkout desenvolupament && python3 -m http.server 8080
```

## Llista de privacitat (abans de cada push)

**No pujar** a cap branca pública:

- Qüestionaris familiars, PDFs `media/private/`, `PERFIL-FAMILIAR-PROVISIONAL.md` (user store).
- Fotografies de família o retrats no autoritzats per web pública (p. ex. inventari aliments amb padrina — vege `PRIVACITAT-INVENTARI-ALIMENTS.md` al Context).
- `Info para Nuevo Chat/REGISTRO.md` del PC (mai al repo).
- Credencials, tokens, dades personals (GitHub ja té secret scanning actiu).

**Sí permès:** il·lustracions de joc aprovades (WebP Detectiu, Rosset, evidències sense persones reals), JSON de casos, informes tècnics sense dades personals.

## Riscos i mitigacions

| Risc | Mitigació |
|------|-----------|
| Pages publica per error una branca de dev | Confirmar a GitHub → Settings → Pages que la font és **`main`**; no canviar sense Jose. |
| Commit accidental de privat | Afegir `.gitignore` (REGISTRO local, `*.pdf` privats, `AgentStores/`) abans del primer push de dev. |
| Desalineació Context vs GitHub | `ENTREGA-ACTUAL.md` obligatori; ChatGPT llegeix el punter, no memòria del xat. |
| Massa branques `cursor/*` | Opcional: arxivar o esborrar després de merge; una sola `desenvolupament` per integració. |

## Pròxims passos (requereixen autorització Jose)

1. Crear branca `desenvolupament` des de `main` (o des del commit local amb Petit Detectiu quan estigui aprovat).
2. Afegir `.gitignore` + carpeta `docs/colaboracio/` + primera `ENTREGA-ACTUAL.md`.
3. Primer push: codi Detectiu 12 casos + informes espejo (sense captures PNG al repo si són pesades; enllaçar GitHub raw només per MD i codi).
4. Jose confirma a ChatGPT que la font WIP és `desenvolupament` i el commit del punter.

## Referències

- User store: `WORKFLOW-CHATGPT-CURSOR.md`, `FUENTES-PENDIENTES.md` (REGISTRO no GitHub).
- Context: `protocol-lliuraments-chatgpt-cursor.md`, `LLISTA-PUBLICACIO-PETIT-DETECTIU.md`.