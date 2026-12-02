# LLISTA PUBLICACIÓ — EL PETIT DETECTIU (GitHub Pages)

**Estat:** llista exacta per quan Jose autoritzi merge/push · **sense commit** en aquesta entrega.

## HTML / JS / CSS (arrel i `js/` / `css/` / `data/`)

| Fitxer | Rol |
|--------|-----|
| `index.html` | Enllaços `css/petit-detectiu.css` + `js/petit-detectiu.js` (ja integrat) |
| `js/jocs.js` | Menú lupa (`jocs-lupa-detectiu`), `pd-comencar`, navegació torre |
| `js/petit-detectiu.js` | Motor 12 casos, intro prep, FSM Rosset |
| `css/petit-detectiu.css` | Escena, intro Ombres, layout suro/taulell |
| `css/jocs.css` | Classes compartides Ombres (`dif-ready--ombres-entry`, `ombres-prep-*`, `ombres-level-btn`) |
| `css/fase2.css` | Marc `f2-scene` / finestra jocs |
| `data/petit-detectiu-casos.json` | 12 casos D01–D12 |
| `data/petit-detectiu-assets.json` | Layout %, claus rosset/fons/thumb |

## Imatges dedicades detectiu

```
imagenes/jocs-detectiu/jocs-detectiu-mesa-fons.webp
imagenes/jocs-detectiu/jocs-detectiu-thumb-lupa.webp
imagenes/jocs-detectiu/rosset-detectiu.webp
imagenes/jocs-detectiu/rosset-detectiu-investigant.webp
imagenes/jocs-detectiu/rosset-detectiu-pensatiu.webp
imagenes/jocs-detectiu/rosset-detectiu-idea.webp
imagenes/jocs-detectiu/rosset-detectiu-celebrant.webp
imagenes/jocs-detectiu/evidencies/pista-d10-*.webp
imagenes/jocs-detectiu/evidencies/petjades/pista-petjada-*.webp
imagenes/jocs-ombres/jocs-ombres-lupa-prop.webp
```

## Imatges referenciades als casos (reutilitzables univers)

Cal incloure tot el que apareix a `data/petit-detectiu-casos.json` (personatges, `univers-assets`, peces D03/D06, etc.). Comanda de verificació abans del push:

```bash
cd /agent/repos/el-nostre-univers
rg -o 'imagenes/[^"]+' data/petit-detectiu-casos.json | sort -u
```

Comprovar que cada ruta existeix al repo (26 entrades úniques a 02/12).

## Fora d’aquesta llista

- `docs/PETIT-DETECTIU-PROTOTIP-LOCAL.zip` — només prova local; no obligatori a Pages.
- Store Cursor (`/cursor/stores/.../docs/`, `media/`) — documentació i captures, no al site.

## Prova ràpida post-publicació

1. Torre → Lupa → **EL PETIT DETECTIU** (thumb + intro Rosset investigant).
2. **COMENÇAR** → CAS 1 DE 12; 3 lupes visibles; respostes després de 3/3 pistes.
3. Recórrer D12 + pantalla final «HAS RESOLT TOTS ELS CASOS!».

Captures de referència: `media/petit-detectiu-validacio-final/` (agent store).