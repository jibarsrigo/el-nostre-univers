# Direcció artística i possibilitats tecnològiques — IL·LUSTRACIONS QUE COBREN VIDA

**Data:** 29 novembre 2026 (Europe/Madrid)  
**Estat:** Proposta transversal — sense implementació  
**Àmbit:** Projecte EL NOSTRE UNIVERS (prioritat inicial: **EL MONSTRE QUE MENJA LLIBRES**)  
**Principi nou:** Complementa UNIVERS VIU, SIMPLICITAT MÀGICA, COHERÈNCIA VISUAL, INTEGRACIÓ DES DE L’ORIGEN.

---

## 0. Enunciats del principi

**IL·LUSTRACIONS QUE COBREN VIDA**

Les activitats han d’aprofitar les possibilitats de la web (capes, moviment, humor, sorpresa) perquè dibuixos i personatges **no semblin fitxes escolars** damunt un fons decoratiu. Cada pantalla valorarà:

| Dimensió A — Mecànica | Dimensió B — Experiència artística |
|----------------------|----------------------------------|
| Llegir, classificar, escriure, arrossegar, construir, investigar, descobrir | Entorn, personatges, humor, animacions, transformacions, reaccions, sorpreses, interaccions ambientals |

La creativitat **no** queda limitada als assets del repo avui: ChatGPT pot crear il·lustracions noves quan aportin valor; reutilitzar continua sent desitjable.

**Registre:** `preferences.md` del Project store (29/11/2026).

---

## 1. Monstret — cinc postures i composició dinàmica

### 1.1 Postures (art ChatGPT → Jose)

| Fitxer | Rol |
|--------|-----|
| `imagenes/personatges/monstret-famolenc.webp` | Espera / petició / drop |
| `imagenes/personatges/monstret-menjant.webp` | Encert (transició curta) |
| `imagenes/personatges/monstret-content.webp` | Satisfet post-menjar |
| `imagenes/personatges/monstret-sorpres.webp` | Error suau |
| `imagenes/personatges/monstret-fastic.webp` | Error còmic (PUAF…) |

Format: **800×800**, WebP RGBA transparent, sense pèrdua (`BIBLIA-ARTISTICA.md`). Primera aprovació: **famolenc**; la resta **mateixa identitat, escala, enquadrament, posició de boca**.

### 1.2 Objectes fora del WebP del cos

**Regla:** cap menjar, corona, pilota ni accessori **pintat permanentment** a les postures (excepte microdetalls de narrativa one-shot).

**Runtime (quan es codi):** contenidor fix del Monstret amb:

```
[capa fons opcional] → [img postura] → [capa accessoris DOM] → [capa partícules] → [globus text]
```

- Menjar triat: `img` del catàleg o overlay WebP petit a `overlayFood` (coordenades %).
- Accessoris (corona, bigotis, ales): `img` addicional o SVG simple, `position: absolute`.

### 1.3 Evitar salts visuals entre postures

| Tècnica | Ús |
|---------|-----|
| Mateix `width`/`height` + `object-fit: contain` | Caixa estable |
| Anchor comú (punts % documentats al JSON) | Boca i peus alineats |
| Crossfade `opacity` 200–300 ms en canvi `src` | Transició postura |
| No barrejar SVG narrativa i WebP joc a la mateixa escena sense fade | Coherència |
| `prefers-reduced-motion`: salt directe sense animació | Accessibilitat tablet |

---

## 2. Catàleg d’humor per paraula (classificació tècnica)

**MVP:** 3–5 reaccions demostratives; la resta definida a JSON sense codi obligatori.

| Paraula / cas | Efecte desitjat | Dificultat | Art nou? | Tècnica principal | MVP? |
|---------------|-----------------|------------|----------|-------------------|------|
| **GAT** | Bigotis + MIAU | Baixa | Bigotis WebP petit o SVG | Overlay + `data-action` text | Sí |
| **DRAC** | Fum nasal | Baixa | No (reutilitzar lògica fum olla/Dif) | Partícules CSS o imatge fum existent | Sí |
| **MITJÓ** | Nuvolet olor | Mitjana | Nuvolet (`text` o sprite petit) | Fade in/out + globus PUAF | v1.1 |
| **CORONA** | Corona al cap | Mitjana | `overlay-corona.webp` | Capes, posició % fixa al cap | v1.1 |
| **LLIMONA** | Cara àcida | Mitjana | Postura `fastic` ja cobreix | Swap postura + filter hue | Futur |
| **PAPALLONA** | Ales | Mitjana | Ales WebP (2 capes) | Transform `rotateY` lleu | Futur |
| **PILOTA** | Panxa rebot | Baixa | No | `transform: scale` sequència (com `ombres-star--pop`) | Sí |
| **PLOMA** | Pessigolles + esternut | Mitjana | Plomes partícula | Shake + partícules | v1.1 |
| **BOMBETA** | Llum al cap | Mitjana | Glow CSS + `obj-bombeta` overlay | `box-shadow` pulsant | v1.1 |
| **ESTRELLA** | Brillar | Baixa | No | `filter: brightness` + sparkles `f2-spark` | Sí |
| **SABATA** | Fàstic | Baixa | `monstret-fastic.webp` | Swap postura | Sí |

### 2.1 Reaccions més fàcils (prioritzar MVP)

1. Swap postura (content / fastic / sorprès).  
2. Globus text còmic (`reaccio.text`).  
3. Shake / bounce CSS al cos.  
4. Partícules existents (estrelles, confetti lleuger).  
5. Filtre CSS (`brightness`, `saturate`) breu.  
6. Fum / brillantor reutilitzant patrons Ombres i Diferències.

### 2.2 Reaccions que demanen art nou (ChatGPT)

- Pack **accessoris** transparents: `monstret-acc-bigotis.webp`, `monstret-acc-corona.webp`, `monstret-acc-ales-papallona.webp`, `monstret-acc-nuvolet-olor.webp` (~200–400 px, RGBA).  
- **Overlay menjar** genèric (paraula/paper mossegat) opcional si no es vol només el catàleg.  
- **Racó futur:** `imagenes/biblioteca/monstret-raco-fons.webp` (escenari propi, no substitueix `biblioteca.webp`).

### 2.3 Reaccions per capes (sense art addicional)

DRAC (fum), PILOTA (bounce), ESTRELLA (brillar), GAT (text MIAU + vibració), molts errors via `fastic` + copy.

---

## 3. Esquema de dades proposat (`reaccionsPerParaula`)

**No és un motor universal:** és un objecte JSON extensible per activitat. Exemple conceptual:

```json
{
  "GAT": {
    "encert": {
      "postura": "content",
      "text": "MIAU!",
      "overlays": [
        { "type": "accessory", "src": "imagenes/jocs-monstre/monstret-acc-bigotis.webp", "xPct": 48, "yPct": 28, "wPct": 35 }
      ],
      "motion": "wiggle",
      "durationMs": 1200
    },
    "error": null
  },
  "SABATA": {
    "encert": { "postura": "fastic", "text": "PUAF! FA OLOR DE PEUS!", "motion": "shake" },
    "error": { "postura": "fastic", "text": "AIXÒ NO M'AGRADA!", "motion": "shake" }
  }
}
```

**Camps opcionals** (afegir sense redissenyar l’app): `filter`, `particles` (`spark` | `smoke` | `confetti`), `sound` (id intern futur), `accessories[]`, `overlayFood` (ús imatge catàleg), `envShake`.

**Sincronització amb menjar:** `overlayFood` mostra la imatge del catàleg **després** de triar (ja decidit); en encert, animar menjar cap a boca (CSS `translate`) abans de canviar postura a `menjant`.

---

## 4. Possibilitats tècniques web (natives, tablet Lenovo Yoga Tab)

| Tècnica | Veredicte | Notes |
|---------|-----------|--------|
| **CSS transitions / @keyframes** | **Primera línia** | Shake, bounce, fade, fum simple |
| **Web Animations API** | Opcional | Seqüències multi-pas si CSS massa fràgil |
| **SVG** | Sí | Bigotis, línies simples, fum vectorial lleu |
| **Canvas 2D** | Sí puntual | Partícules densitives; compartir amb Quadern si cal |
| **Pointer Events** | **MVP** | Drag menjar (patró Ombres) |
| **Web Audio API** | Opcional post-MVP | Un so «ñac» / esternut; sense autoplay obligatori |
| **Capes WebP + `mix-blend-mode`** | Sí | Ombres accessoris |
| **Masks / `clip-path`** | Moderat | Revelació menjar |
| **Filters** | Sí | Brillar estrella, cara àcida |
| **WebP animat** | Només si 1 asset ho justifica | Preferir CSS sobre APNG/WebP animat |
| **Vídeo curt** | Evitar MVP | Pesi i càrrega |
| **WebGL** | **No** per Monstret MVP | Massa cost; CSS suficient |
| **Llapis** | Futur Ploma / traç | Reutilitzar `fase3` quan hi hagi 2 usos |

**No npm.** Rendiment: animacions curtes (<2 s), `will-change` puntual, desactivar partícules en `prefers-reduced-motion`.

---

## 5. Combinació de recursos (fórmula)

```
experiència = posturaBase + overlays[] + motion + textGlob + (so opcional)
```

Aquests mateixos blocs es poden reutilitzar en:

- **En Rosset** — comandaments (acció → animació personatge).  
- **Ombres** — revelació + feedback llum (`inLightWrong`, `nopeShake` a `jocs.js`).  
- **Diferències** — marques, fum celebració.  
- **Creatures (fase3)** — swap SVG per espècie.

---

## 6. Roadmap d’incorporació (Monstret)

| Fase | Contingut |
|------|-----------|
| **MVP codi** | 5 postures (o placeholders SVG); swap postura + text; 3–5 reaccions JSON; menjar catàleg en capa; drag boca |
| **v1.1** | Pack accessoris ChatGPT; 8–12 reaccions per paraula; pessigolles/esternut/corona |
| **v1.2** | So opcional; més partícules |
| **v2** | Racó il·lustrat (fons propi, hotspots menú quan 2+ modes) |
| **Catàleg** | Resta famílies A–F (veure `proposta-monstre-menja-llibres-v2.md` §12) |

---

## 7. Recursos addicionals per ChatGPT (prioritat)

### MVP / v1.1 (Monstret menjar)

1. Cinc postures (§1.1).  
2. Pack accessoris (§2.2) — 4–6 PNG/WebP petits.  
3. Il·lustració celebració sessió (Monstret + estrelles, opcional).  
4. Icones categoria **pista visual** (🐾 abstracte dibuixat, no foto animal) — 6 icones coherents.

### Post-MVP

5. Fons `monstret-raco-fons.webp` (llibres mossegats, papers, lletres flotants).  
6. Elements decoratius animables (fulla que caigui, llibre que tremola).  
7. Pack expressions per **En Troc** (independent).  
8. Il·lustracions **Traductor màgic** (parelles MAJ/min en targetes).

---

## 8. Idees creatives addicionals (Cursor)

1. **Menjar fantasma:** la paraula triada «vola» cap a la boca (CSS path simple) abans de revelar postura menjant — reforça sensació d’alimentar sense art extra.  
2. **Monstret parla amb la panxa:** petit bocadillo que surt del cos (no només del cap) en errors absurds.  
3. **Biblioteca reacciona:** en encert gran (nivell 4), un llibre de fons fa `wiggle` (capa decor no interactiu) — prep per racó futur.  
4. **Mode «prova lliure» post-MVP:** donar qualsevol paraula del pool i descobrir reacció secreta (exploració sense objectiu tancat).

---

## 9. Criteri transversal per noves activitats

Abans d’aprovar disseny d’una pantalla, preguntar:

1. Què **passa** visualment quan la nena encerta o s’equivoca (no només text)?  
2. Es pot expressar amb **capes** + dades sense tocar `SCENES`?  
3. Cal art nou o basta amb postures / assets del catàleg?  
4. Funciona el **dit i el llapis** sense precisió de cal·ligrafia?  
5. Respecta **majúscules**, humor i **sense penalitzar**?

---

## 10. Referències

| Document / codi |
|-----------------|
| `proposta-monstre-definitiva-mvp.md` |
| `brief-art-monstret-famolenc.md` |
| `inventari-grafic-monstre-menjar.md` |
| `/cursor/stores/user/BIBLIA-ARTISTICA.md` |
| `js/jocs.js` (Ombres, Diferències, drag) |
| `js/fase3.js` (canvas) |
| `css/fase2.css`, `css/jocs.css` |

---

*Sense modificacions al repo `el-nostre-univers`. Jose prioritza després de valorar aquesta proposta i l’art famolenc.*