# Prenten van 2 december

De prenten uit de tweede tekenronde, klaar om in de app te zetten. Getekend in ChatGPT (project "Fien en Jef - tekenwerk") in de stijl van het verhaal: kroontjespenlijn, gedempte drukkleuren, papierkorrel, licht papier. Het waarom staat in projectdocumenten 54 en 55.

Deze map is alleen bronmateriaal: de app gebruikt nog niets hieruit. Hoe de prenten in de app komen, staat in projectdocument 57 (opdracht).

## Wat er in staat

| Map | Wat | Code in docs/prentenlijst.md |
|---|---|---|
| `decors/` | Dertien decors van 3 op 1 (2172 x 724), een per les: `les-01-beek` tot `les-13-wegwijzer` | P1, P6a tot P9a, en de nieuwe decors van les 2 tot 5 en 10 tot 13 |
| `raster/` | Dezelfde decors, kleiner, met lijnen om de 10% en de lijn van de voeten (500, blauw). Alleen om plaatsen te meten | |
| `knipsels/` | Een bestand per voorwerp, transparant, per plek in een map | P2, P6b tot P9b, en de knipsels van les 2 tot 5 en 10 tot 13 |
| `figuren/` | Fien en Jef (zwaai, blij, duim, nadenkend, aanmoedigend), samen (wijzen, zwaaien, trots) en de hond (staand, zittend, snuffelend). Zelfde namen als in `src/beelden/` | P6c tot P9c, K5 |
| `houding/` | Voeten plat, rug recht, schouders los | H1 tot H3 |
| `machines/` | Lantaarn, verkenner, ridder, 600 x 600 | M2 tot M4 |
| `titelprenten/` | Les 2 tot 5, 810 x 540 (3 op 2) | T2 tot T5 |
| `bladen/` | De bladen waaruit de knipsels gesneden zijn | |
| `overzicht.json` | Per bestand de bron in het Claude-project, de maat, en voor knipsels de plek op het blad | |
| `snij-knipsels.py` | Het script dat de bladen in stukken sneed (werkt met de originele PNG's, niet met de webp's hier) | |

## Waar je op moet letten

- **Voorwerpen die lager staan dan de voeten (69%, 500 van boven):** de mand in les 7 (58% tot 77%), de voorste rij lampjes in les 9 (rond 77%), de wielen van de kar in les 10 (rond 78%), en het water van de dijk in les 3. De plaatsen in de app moeten op de echte prent gemeten worden, niet uit de oude placeholders overgenomen.
- **De mand (les 7)** is een hele lage mand, geen losse voorrand. Wil je appels achter de rand, dan snijdt de app de voorkant als aparte laag uit, of liggen de appels er bovenop.
- **Het poortje in les 12** staat in de vrije zone links, waar Fien en Jef bij de start staan.
- **Het sleutelgat** staat op de machineprenten getekend. Ongeveer (gemeten in de viewer): lantaarn 55% van links en 47% van boven, verkenner 62% en 63%, ridder 59% en 34%. Opnieuw meten voor `verhaal.json`.
- **Jef op de slee** staat bij de knipsels van les 4 (`knipsels/sneeuw/jef-op-slee`).
- Prenten hebben nooit tekst en niets dat naar een godsdienst verwijst. Fien staat links, Jef rechts.
