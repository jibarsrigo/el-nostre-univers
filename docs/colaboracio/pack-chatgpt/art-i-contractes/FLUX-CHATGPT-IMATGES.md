# Flux de treball amb imatges de ChatGPT

**Guia de producció (2026-12-05):** abans de cada tanda d’imatges, ChatGPT consulta `GUIA-PRODUCCION-IMAGENES-CHATGPT.md` (user store; mateix contingut al Context i `docs/` del repo quan estigui publicat).

**Acord Jose (2026-11-27):** ChatGPT tarda minuts per encàrrec i no ha d'estar aturat.

Cada vegada que Jose envia una imatge:

1. **Primer**, sense analitzar-la: donar el **prompt del següent** objecte/imatge de la cua.
2. **Després**, preguntar si es treballa amb la imatge rebuda (validar, integrar, PR).
3. Només amb el «sí» de Jose: analitzar i integrar.

## Merges (acord Jose 2026-11-27)

Jose ja **no avisarà** de «merged». Cada PR que l'agent li ofereixi, Jose el fusiona. L'agent ha de **suposar-ho** i, abans de la següent feina, **comprovar** a `origin/main` (o `gh pr view`) que els canvis hi són; si un PR segueix obert, avisar-ho.

## Cua actual — objectes cuina de na Bruna

| # | id | Estat |
| --- | --- | --- |
| 1 | `olla-fum` | integrat (#54 fusionat) |
| 2 | `pastisset` | integrat (#54 fusionat) |
| 3 | `cullera-daurada` | integrat (#54 fusionat) |
| 4 | `taronja` (abans `taronja-rodona`) | integrat PR #57 (pendent revisió tablet) |

5è objecte de la cuina: reutilitzar `magdalena`. Després: compartits `nuvol-mini`, `llapis-magic` (taller/biblioteca), i pujar a 7 diferències.