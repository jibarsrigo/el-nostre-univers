# INVESTIGUEM! — Bola màgica (V1): com implementar i què queda per al futur

| Camp | Valor |
| --- | --- |
| **Estat** | Decisió de disseny acordada — **sense implementació de codi** fins autorització de Jose |
| **Hotspot torre** | `orb` → escena actual `crystalView` (`js/app.js`, `remember('crystal')`) |
| **Plan director creatiu (referència)** | Document ChatGPT *INVESTIGUEM! — Plan director creativo* (PDF); índex al Context del projecte: `investiguem-plan-director-creativo-chatgpt.md` / `INVESTIGUEM-plan-director-creativo-chatgpt.pdf`. Secció bola: **§3.2**, ranking **§9**, ordre històric §11, ampliacions **§H** del dossier de selecció |
| **Selecció torre (8 accessos)** | `investiguem-seleccio-activitats-cobertura-torre-2026-12-04.md` (Context Cursor) — bola com a hub amb identitat «Els impossibles» |
| **Anàlisi tècnica** | `investiguem-contraste-ranking-motores-2026-12-04.md`, `investiguem-complement-planificacio-2026-12-04.md`, `investiguem-auditoria-i-idees.md` (Context) |

**Nota:** Aquest fitxer és la **font al repo** per començar la bola màgica. No substitueix el plan director: el complementa amb **alcance V1/V2** i decisió explícita de **no** reduir a una sola activitat per rapidesa ni carregar les vuit modalitats del PDF d’un cop.

---

## 1. Decisió de disseny (resum)

Després de l’anàlisi previo (plan director, auditoria, motors, selecció de cobertura de torre):

**La Bola màgica surt en V1 amb 3 activitats principals + 1 ampliació immediata opcional.**

Així es conserva el millor de la idea original amb un abast raonable dins l’objectiu d’omplir INVESTIGUEM sense bloquejar els altres set accessos.

### V1 nucli

1. **Què s’amaga dins la bola?**
2. **Petits i gegants**
3. **El món a l’inrevés**

### V1 ampliació propera (recomanada)

4. **La bola dels disbarats**

### Reservat per V2 (no descartat — plan director §3.2 intacte)

| Modalitat (plan director) | Motiu d’aplacament ara |
| --- | --- |
| La bola dels records | Més «joc clàssic»; cal fer-lo molt bé per no semblar prova escolar |
| Endevina, endevinalla | Millor quan es vol més llenguatge i oralitat |
| El rellotge que va enrere | Molt original però més abstracte; mereix iteració dedicada |
| Què passarà ara? | Pot solapar-se amb disbarats i inrevès si no es diferencia bé |

Totes resten al **plan director creativo** (PDF) com a full de creixement; aquest document només marca **prioritat d’implementació**.

---

## 2. Per què aquesta selecció (V1)

Les quatre propostes V1 (3 + disbarats) comparteixen:

- Alta càrrega **visual** i poc text
- Comprensió ràpida per a ~5 anys
- Humor, sorpresa i magia
- **Llenguatge visual compartit** (mateixes famílies d’escena, personatges reutilitzables)
- Possibilitat d’un **sistema comú** (hub → escena → reacció → tornar)

Les modalitats V2 són bones però, sense disseny extra, poden sentir-se més «prova» o escolars (records, endevinalla) o més conceptuals (rellotge, predicció).

---

## 3. Concepte general

No és un sol minijoc d’un toc.

És un **petit univers d’impossibles**: la nena entra en un espai màgic amb diverses sorpreses.

**Identitat del racó:**

- El estrany, el divertit, el impossible
- Transformacions i canvis inesperats
- Sorpresa visual
- Més **lúdic** que educatiu formal (observació, causa-efecte, imaginació i llenguatge en segon pla natural)

**Diferència amb altres mons:** no duplicar la **bola del món** de la biblioteca Llegim (REGISTRO / decisió complement Cursor).

---

## 4. Estructura d’entrada (hub)

### Pantalla inicial

- **Títol:** La bola màgica
- **Text breu:** *Dins la bola hi passen coses impossibles!*

**Quatre accessos** grans, bonics i tàctils:

| Accés hub | Entra a V1? |
| --- | --- |
| Què s’amaga? | Sí (nucli) |
| Petits i gegants | Sí (nucli) |
| El món a l’inrevés | Sí (nucli) |
| Disbarats | Sí (ampliació recomanada) |

**Botons de navegació:**

- **Torna a la torre** (fora del card o estil secundari lila, com contracte sala)
- **Un altre cop** (en sortir d’una activitat)

El hub **no** ha de ser un menú sec: boira, destells, reflexos, elements flotants al voltant de la bola (art + CSS lleuger; sense sobrecarregar tablet Yoga horitzontal).

### Implementació futura (orientació tècnica, no ara)

- Subescena nova o ampliació de ruta `orb` (substituir progressivament `crystalView` F1 de 2 passos)
- Patró d’accés: mateix contracte que altres minijocs de torre (fons sala / marc daurat quan cal prep; veure `docs/pantalla-acces-sala.md` al store del projecte)
- Persistència: valorar si `remember('crystal')` es manté com a «has visitat la bola» o es desacobla de la V1 jugable

---

## 5. Les tres activitats principals (especificació creativa V1)

### A. Què s’amaga dins la bola?

**Idea:** Fregar o netejar boira màgica i revelar l’escena amagada dins la bola.

**Per què és obligatòria:** Modalitat més clara, intuïtiva i visual; **primer gran WOW**: l’invisible apareix sota el dit/llapis.

**Mecànica:**

- Bola coberta de bruma o pols estel·lar
- D dit o llapis (Yoga)
- L’escena apareix a poc a poc
- En revelar prou, una **reacció** (animal, salutació, il·luminació, estrelles, papallona…)

**Escenes proposades (4):**

1. Bosc de bolets gegants  
2. Núvol amb castell amagat  
3. Tassa amb drac petitó  
4. Jardí amb criatura sorpresa  

**Textos orientatius (català):** *Frega la boira màgica* · *Oh! Què hi havia aquí?* · *Ja ho veig!*

**Motor tècnic de referència (repo):** revelat per àrea (concepte catàleg A10); radi/traç similar a **Ombres**; canvas dues capes o màscara SVG — detall a implementació.

---

### B. Petits i gegants

**Idea:** Dins la bola, elements marcats poden fer-se enormes o minúsculs.

**WOW:** Les coses canvien de mida i el món **reacciona** (còmic o sorpresa).

**Mecànica:**

- Una o dues zones/elements per escena
- Botons **petit** / **gran** (grans, tàctils)
- Canvi d’escala + reacció (flor que es doblega, núvol pluja minúscula, rosset que no passa, bolet-casa…)

**Escenes proposades (4):**

1. Maduixa gegant al bosc  
2. Núvol petitíssim que gairebé desapareix  
3. Cargol enorm al jardí  
4. En Rosset petitó o gegant (escena divertida)  

**Textos:** *Fes-ho gran!* · *Ara, petit!* · *Mira com canvia!*

**Motor tècnic:** capes DOM/CSS `transform: scale` + estats d’escena; sense motor físic obligatori.

---

### C. El món a l’inrevés

**Idea:** Escena «del revés»; regles normals deixen de funcionar.

**WOW:** Gravetat i lògica visual invertides amb **petites accions**, no només mirar.

**Mecànica:**

- Palanca o botó màgic → gir / inversió
- Elements flotants, penjats o amb comportament canviat
- Tocs sobre objectes (col·locar, rebot, invertir un altre cop)

**Escenes (3–4):**

1. Habitació capgirada (cartes o llibres flotant)  
2. Cel a l’inrevés (núvols cap avall)  
3. Jardí capgirat (gotes que pugen)  
4. Taula de berenar (coses suspeses)  

**Textos:** *Capgirem el món?* · *Ups! Tot va a l’inrevés* · *Torna-ho a provar!*

**Motor tècnic:** dues variants d’il·lustració (normal / invertida) o capes + `transform: rotate(180deg)` amb hitboxes adaptades; interaccions per tap.

---

## 6. Ampliació immediata recomanada

### D. La bola dels disbarats

**Idea:** Combinar dos elements → resultat absurd i memorable.

**Per què fora del nucli estricte:** Una mica més de lògica/UI; encara així **molt recomanada** en V1 ampliada per personalitat.

**Mecànica simple (sense drag obligatori):**

- Tap objecte A → tap objecte B → resultat disparatat  
- Exemples: núvol + tassa → tassa amb pluja; bolet + sabata → sabata-bolet; peix + globus → peix volador; flor + barret → barret florit  

**Textos:** *Què passa si ho ajuntam?* · *Quin disbarat!* · *Prova’n un altre!*

**V1 ampliada:** 3 escenes o combinacions predefinides (no cal motor de combinació lliure encara).

---

## 7. Optimització de desenvolupament (sense empobrir)

**No** quatre minijocs totalment separats per dins.

### Famílies visuals compartides (4 escenaris base)

Reutilitzables entre totes les modalitats V1:

1. Bosc màgic  
2. Jardí impossible  
3. Cel de núvols  
4. Racó interior fantàstic  

### Personatges (pocs, reconeixibles)

- En Rosset  
- El mussol (si cal cameo)  
- Alguna criatura petita original  
- Animals simpàtics i objectes amb caràcter  

### Estructura comuna per activitat

- Una escena  
- Consigna breu  
- Reacció divertida  
- Repetir + tornar al hub  

### Estètica bola

Morats, blaus nocturns, daurats, brillos, boira, transparencies, reflexos — coherent amb `torre.webp` i plan director §3.2.

---

## 8. Abast exacte V1 (ideal i realista)

| Bloc | Contingut |
| --- | --- |
| **Hub** | La bola màgica + 4 entrades (les 4 modalitats V1) |
| **Què s’amaga?** | 4 escenes |
| **Petits i gegants** | 4 escenes |
| **El món a l’inrevés** | 3–4 escenes |
| **Disbarats** (ampliació) | 3 escenes / combinacions |

Això cobreix el hotspot `orb` amb identitat forta sense bloquejar la resta de torre.

---

## 9. Paquet creatiu d’art (orientatiu per ChatGPT / Jose)

No és el llistat final de fitxers tècnics (`webp`, mides); és el **paquet de treball**.

| Àrea | Peces |
| --- | --- |
| **A. Hub** | 1 il·lustració principal; 4 icones/plaques modalitat |
| **B. Què s’amaga?** | 4 escenes base; 4 capes boira/revelat; 4 reaccions finals |
| **C. Petits i gegants** | 4 bases; 4 variants «gran»; 4 variants «petit» |
| **D. Inrevés** | 3–4 normals; 3–4 invertides; elements flotants per capes si cal |
| **E. Disbarats** | 3 bases; resultats de combinació |
| **F. Comú** | Botons, destells, overlays màgics, transicions il·lustrades lleugeres |

Tablet: **16:9 horitzontal** (Lenovo Yoga); text llegible, botons grans.

---

## 10. Vinculació amb el plan director creativo (PDF)

| Tema al PDF | On es reflecteix aquí |
| --- | --- |
| §3.2 Bola — *Els impossibles* (llista d’activitats) | V1 = subconjunt prioritzat; V2 = la resta del mateix apartat |
| §7 Univers viu (bola reacciona, combinacions) | Disbarats + micro-reaccions a hub; V2 per més combinacions secretes |
| §9 Ranking (bola 10,0) | Es manté prioritat creativa; l’abast V1 és el triat aquí, no el ranking sol |
| §11 Ordre històric bola primer | Compatible amb ordre de cobertura torre (veure selecció: cofre/porta poden precedir per clau; bola segueix senda alta prioritat) |
| §H Ampliacions futures (document selecció) | V2 d’aquest document = part de §H «Bola: petits/gegants, inrevés, rellotge…» |

**Conservació íntegra:** cap idea del PDF s’elimina; només es **seqüencia**.

---

## 11. Pròxims passos (quan Jose autoritzi)

1. Jose / ChatGPT confirmen o ajusten escenes i textos d’aquest document.  
2. ChatGPT: art segons §9 (hub + primera modalitat o paquet per fases).  
3. Cursor: prototip aïllat o branca — hub + «Què s’amaga?» primer vertical slice, després escales de mida i inrevès; disbarats segons carga.  
4. Proves Yoga; integració hotspot `orb`; revisió `remember('crystal')` i copy torre.  

**No implementar codi** fins ordre explícita de Jose.

---

*Document creat a petició de Jose, 5 desembre 2026.*