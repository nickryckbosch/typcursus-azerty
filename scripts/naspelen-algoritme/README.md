# Naspelen: het algoritme met kinderen die beter worden

Dit is deel 2 van projectdocument 110. De uitkomst staat in projectdocument 111.
Er verandert hier niets aan de app: de map `src/` blijft zoals ze is.

## Wat het doet

Een nagespeeld kind typt de hele cursus, les 1 tot 16. De computer speelt het kind: hij typt de teksten van de app en maakt af en toe een fout.

- **Per les:** zoek de toets, oefenregels, het spel, oefenregels en de eindoefening. Na les 6, 9, 13 en 16 ook het rustpunt (de lettercheck en het overtypen).
- **Na elke les:** een of twee keer extra oefenen (gemiddeld anderhalve keer). Meestal "Mijn oefening van vandaag" van 10 minuten, af en toe "Extra" bij de les.
- **Kind J** doet in plaats daarvan een oude les opnieuw, voor de stempels.
- **Het kind wordt beter van oefenen:** hoe vaker het een zwakke letter typt, hoe minder fouten het erop maakt.

Elk kind wordt 300 keer gespeeld, in twee groepen:

- **met richten:** zoals de app nu werkt (een derde van de beurt op de moeilijke of de nieuwste letters);
- **zonder richten:** alle letters door elkaar. De app bewaart dan toch wat ze gekozen zou hebben.

De twee groepen krijgen hetzelfde toeval (dezelfde zaden). Zo komt het verschil van het richten.

## De echte code van de app

Het naspelen gebruikt de code van de app zelf, niet een kopie:

| Wat | Uit de app |
|---|---|
| De teksten van de lessen en de rustpunten | `src/content` |
| De kaarten "druk op de toets die je ziet" | `zoekReeks` |
| De regels van elk spel | `beekStenen`, `overgooiRegels`, `woordRegels` |
| "Extra" bij een les | `regelsVanExtraBeurt` |
| "Mijn oefening van vandaag" | `maakPlan`, `volgendStuk` |
| Het typen en de samenvatting van een poging | `typ`, `vatSamen`, `voegPogingToe`, `meetLesVan` |
| De eindoefening en de stempels | `registreerEindoefening`, `moetKortZijn` |
| De regel en de kaart "Mijn moeilijke letters" | `moeilijkeLetters`, `werkKaartBij`, `kaartLetters` |

**Een stuk is nagebouwd:** welk nummer een poging krijgt (de les, het meetnummer, het blok). In de app zit dat in een scherm (`src/schermen/les.ts`), en een scherm kan je niet los oproepen. Het staat in `nummers` in `cursus.ts`.

`gelijk-aan-app.naspeel.ts` toont dat het klopt. Daar draait het echte lesscherm van de app in een nagebootste browser, en een kind typt alles juist. De test kijkt na dat de app dezelfde nummers bewaart als het naspelen, en dat de app met hetzelfde toeval letter voor letter dezelfde tekst toont (een beurt van de oefenpagina, "Extra", en het spel van elke les).

## Draaien

Vanuit de hoofdmap van de repository:

```
npx vitest run --config scripts/naspelen-algoritme/vitest.config.ts
node scripts/naspelen-algoritme/tabellen.mjs
```

- De eerste regel speelt alles (ongeveer 20 minuten op twee processorkernen) en schrijft `uitkomst/deel-1.json` en `uitkomst/deel-2.json`.
- De tweede regel maakt daarvan `uitkomst/tabellen.md`.
- Sneller proberen: zet er `AANTAL=20` voor (20 kinderen per groep in plaats van 300).
- `npm test` en `npm run build` draaien het naspelen niet mee.
- De types nakijken: `npx tsc -p scripts/naspelen-algoritme/tsconfig.json`.

## De bestanden

| Bestand | Wat erin staat |
|---|---|
| `kinderen.ts` | De kinderen en alle aannames (de getallen). Hier pas je aan na de klastest. |
| `cursus.ts` | Een kind typt de hele cursus, met de code van de app. |
| `spelen.ts` | Speelt elk kind 300 keer en telt op. |
| `naspelen-1.naspeel.ts`, `naspelen-2.naspeel.ts` | De twee helften, zodat ze tegelijk draaien. |
| `gelijk-aan-app.naspeel.ts` | Het bewijs dat het nagebouwde stuk hetzelfde geeft als de app. |
| `tabellen.mjs` | Maakt de tabellen. |
| `uitkomst/` | De uitkomst van 9 december 2026. |

## De aannames

Dit zijn eigen keuzes, geen metingen. Ze staan in `kinderen.ts`.

| Aanname | Waarde |
|---|---|
| Gewone kans op een fout per teken | 4% (kind A: 2%, kind F: 15%) |
| Een nieuwe letter | 8 procentpunt meer fouten en anderhalve keer trager in haar eigen les; dat halveert elke les |
| Een zwakke letter | begint op 20% fouten (ook gespeeld met 12%) |
| Tijd per aanslag | mediaan 650 ms, scheef verdeeld |
| Elk teken | los van het vorige |
| Extra oefenen | na elke les een of twee keer; 85% oefenpagina (10 minuten), 15% "Extra" bij de les |
| Kind J | na elke les een of twee keer een oude les opnieuw (de les met de minste stempels); 1 keer op 10 toch de oefenpagina |
| De eindoefening niet gehaald | opnieuw, hoogstens drie keer; daarna gaat de klas verder |
| **Beter worden (nieuw)** | het extra foutpercentage van een zwakke letter halveert na elke 600 (traag), 300 (middel) of 150 (snel) aanslagen op die letter. Elke aanslag telt even zwaar, waar het kind ze ook typt. |
| Gevoeligheid | een keer gespeeld met "een aanslag in een gerichte beurt telt dubbel" (bij middel) |

**Wat niet gespeeld is:** het verhaal (de machines), het dictee van een rustpunt (de app bewaart het niet), de gerichte beurt na een rustpunt, en een kind dat een les overslaat.

## Na de klastest

Met echte metingen uit de database kan dit opnieuw draaien:

1. Vervang in `kinderen.ts` de getallen van `AANNAMES` (de foutkans, de tijd per aanslag, hoe vaak een kind extra oefent) door wat de klas toont.
2. Kijk in de metingen hoe snel een zwakke letter echt beter wordt, en zet dat in `SNELHEDEN`.
3. Draai de twee regels hierboven opnieuw.

De simulatie toont hoe het algoritme werkt. Ze zegt niet hoe groot het effect bij echte kinderen is.
