# Pantalla d’accés (sala → joc)

Contracte visual i de codi per **tota activitat o minijoc** que s’obre des d’una sala de la torre (hotspot o equivalent). Referència: **primer accés Ombres** (`dif-ready--ombres-entry`).

Data: 2026-11-28 (Jose).

## Quan s’aplica

- **Sí:** primera entrada al joc des de la sala on viu l’activitat (Torre → Ombres, Cartes, Diferències; futurs hotspots iguals).
- **No:** partida en curs, pantalles de victòria/nivell, briefing compacte entre nivells, menú genèric de jocs, flux **La Gran Aventura** quan escurça el prep.

## Capes (de darrere a davant)

| Ordre | Element | Regla |
| --- | --- | --- |
| 1 | **Fons** | Imatge de la **sala** on estàs (p. ex. `torre`), amb vel lila `linear-gradient(90deg,#1d1536c4,#1d1536b8)` — **no** fons pla de joc. Classe escena `*--prep`. |
| 2 | **Marco daurat** | Un sol card `.dif-ready-card`: vora `#ffe4a8`, interior morat; **sense** segon marc gris darrere (`.f2-illustrated` transparent al prep). |
| 3 | **Títol** | Nom del repte dins el card (`.dif-ready-title`). Evitar «PREPARA'T!» redundant; subtítol de sala opcional i curt. |
| 4 | **Demo visual** | Animació o mini-preview del mecanisme (llum, dos quadres, cartes que giren, etc.) dins el card. |
| 5 | **Personatge** | Guia amb globus (per defecte **En Rosset**): `.ombres-prep-guide--entry` + `.ombres-prep-bubble`. |
| 6 | **CTA principal** | **Groc/daurat** dins el card: `COMENÇAR` / `COMENÇAR NIVELL 1` (`.ombres-level-btn--primary`). **Únic** botó d’acció dins el marco. |
| 7 | **Tornar a la torre** | **Fora** del `.dif-ready-card`, a `.f2-actions`: `↩ TORNAR A LA TORRE`, estil **lila** (`f2btn` / secundari). Mai groc. |

## Implementació (reutilitzar)

- Escena: `f2Scene(..., bg='torre', cls='…--prep')` o equivalent (`ombresF2Scene(..., prep=true)`).
- Contingut: `dif-ready` + variant `--ombres-entry` | `--dif-entry` | `--cartes-entry`.
- Torre: actions de escena amb `prepTorreBtn` / `f2btn('↩ TORNAR A LA TORRE', …)`; **no** `ombresLevelBtn` secundari dins `.dif-ready-btns` al prep.
- Comprovacions: `docs/checks_jocs.cjs`, `docs/checks_cartes_aventura.cjs`.

## Estat 2026-11-28

| Joc | Fons sala | Card daurat | Demo | Rosset | CTA groc dins | Torre fora+lila |
| --- | --- | --- | --- | --- | --- | --- |
| Ombres | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ (model) |
| Diferències | ✅ | ✅ | ✅ | ✅ | ✅ | PR **#141** |
| Cartes | ✅ | ✅ | ✅ | ✅ | ✅ | PR **#141**; sense «PREPARA'T» (**#140** merged) |

## Futur

Qualsevol joc nou des de sala ha de copiar aquest ordre abans de text o layout propi. Si el guia no és Rosset, mateixa fila imatge + globus.