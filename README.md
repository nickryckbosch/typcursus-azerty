# Typcursus AZERTY

Gratis typcursus op **Belgisch AZERTY** voor kinderen vanaf het vierde leerjaar (9 a 10 jaar). Kinderen leren blind typen met tien vingers, samen met Fien (die op de F woont) en Jef (die op de J woont).

- Werkt in de browser, ook op Chromebooks. Niets installeren, geen account.
- Geen tracking, geen cookies, geen reclame, geen CDN's. De lettertypes zitten in de cursus zelf. De voortgang blijft op het toestel zelf.
- Elke les heeft een klassikaal deel voor de leerkracht en een online deel voor het kind.

**Stand van zaken:** prototype. Les 0 (kennismaking) en les 1 (f en j) zijn klaar om te testen, met extra oefenen bij les 1. Les 2 tot 5 staan al in de lesinhoud en volgen na de eerste klastest.

## Voor leerkrachten

- Open de cursus op de Chromebook en begin bij les 0. Les 0 en les 1 doe je in dezelfde eerste sessie.
- Het klassikale deel van elke les (wat jij zegt en doet, wat de kinderen doen) staat in de app zelf. Druk op **Ctrl + Shift + L** om het leerkrachtscherm te openen. Daar vind je ook:
  - of het toestel op Belgisch AZERTY staat, en hoe je dat aanpast;
  - de voortgang per les, en per toets het aantal fouten, de toets die het kind het vaakst verkeerd typt (met spiegelfout of buurfout), de tijd en de lange pauzes. Het kind ziet die cijfers nooit;
  - de instelling voor de hulp op het schermtoetsenbord (standaard altijd zichtbaar);
  - een knop om alle lessen open te zetten (om te testen);
  - een knop om de voortgang te wissen (bijvoorbeeld als een ander kind de Chromebook krijgt).
- Met **Esc** ga je altijd terug naar het begin.
- Het oefenbord (kleine knop bovenaan het startscherm) gebruik je tijdens het klassikale deel: het toont alleen de toets die je drukt, groot en in de kleur van de vinger.

Het didactische ontwerp staat in [docs/08-ontwerp-leerlijn-en-les-1.md](docs/08-ontwerp-leerlijn-en-les-1.md). De lesinhoud staat in `src/content/nl-BE/` (dat is de bron; [docs/11-lessen-data.md](docs/11-lessen-data.md) is een oudere kopie). De keuzes, met het onderzoek waarop ze steunen, staan in [docs/beslissingen.md](docs/beslissingen.md); de ontwerpregels voor elk scherm in [docs/stijlgids.md](docs/stijlgids.md).

## Lokaal draaien

Je hebt [Node.js](https://nodejs.org) nodig (versie 20 of nieuwer).

```bash
npm install
```

```bash
npm run dev
```

Open daarna de link die verschijnt (meestal http://localhost:5173).

Andere commando's:

| Commando | Wat het doet |
|---|---|
| `npm test` | voert de tests uit (Vitest) |
| `npm run build` | maakt de website in de map `dist/` |
| `npm run preview` | toont de gebouwde website |

## Hoe zit het in elkaar?

```
docs/                  ontwerp, beslissingen, stijlgids, testlijst
src/
  content/nl-BE/       ALLE tekst: les-0.json ... les-5.json, delen.json en teksten.json
  lettertypes/         Andika, Baloo 2 en Courier Prime (met hun licenties)
  geluid/              de stempelklank van het slotscherm (berekend met scripts/maak-stempelklank.py)
  beelden/             de prenten van Fien en Jef en de beekprent
  logica/              de typ-logica, zonder scherm (met tests)
  weergave/            schermtoetsenbord, handen, Fien en Jef, voorlezen
  schermen/            startscherm, les, oefenbord, leerkracht
  blokken/             de stappen van een les (intro, oefenregels, eindoefening, ...)
  spellen/             de spelletjes
tests/                 de tests
```

## Meedenken

Voorlopig worden er geen bijdragen (pull requests) van anderen aanvaard: zie [Licentie](#licentie).

- **Een fout of een idee?** Maak een issue aan op GitHub en beschrijf wat je zag (welke les, welke stap, welk toestel). Ideeen en meldingen zijn welkom.

Werkafspraken voor wie met toestemming aan de cursus werkt:

- **Teksten of oefeningen aanpassen?** Die staan in `src/content/nl-BE/`. Je hoeft daarvoor geen code te kennen. Elk item mag alleen letters bevatten die het kind al geleerd heeft, hoogstens vier aanslagen na elkaar met dezelfde vinger en hoogstens zeven letters na elkaar met dezelfde hand; de test `tests/inhoud.test.ts` controleert dat.
- **Code?** Houd het eenvoudig en leesbaar. Schrijf tests voor nieuwe logica in `src/logica/`, en voer `npm test` uit voor je een pull request maakt.
- **Een Franstalige versie** komt in `src/content/fr-BE/`, met dezelfde bestanden.

## Prenten

Fien en Jef komen uit twaalf losse prenten in `docs/beelden/figuren/` (gemaakt met ChatGPT, vrij te gebruiken in dit project). De prenten in `src/beelden/` worden daaruit gemaakt met `scripts/maak-figuren.py` (Python 3 met Pillow). Het logo en het icoon van Fien en Jef staan in `docs/beelden/logo/` (de beelden van het vroegere logo Tokkelaar staan er nog bij, als geschiedenis). De prenten "duim omhoog" en de beekprent (`beek.webp`) zijn door Nick aangeleverd en verkleind. Fien en Jef staan altijd stil: zie [docs/stijlgids.md](docs/stijlgids.md).

## Lettertypes

De cursus gebruikt [Andika](https://software.sil.org/andika/) (SIL International) voor alles wat kinderen lezen en typen, en [Baloo 2](https://github.com/EkType/Baloo2) (The Baloo 2 Project Authors) voor koppen en knoppen, en [Courier Prime](https://github.com/quoteunquoteapps/CourierPrime) (The Courier Prime Project Authors) voor korte etiketten in typemachineletters. Alle drie vallen onder de SIL Open Font License 1.1. De bestanden en de licentieteksten staan in `src/lettertypes/`.

## Licentie

© 2026 Nick Ryckbosch. **Alle rechten voorbehouden** (zie [LICENSE](LICENSE)). Je mag de code bekijken, maar niet kopieren, gebruiken, aanpassen of verspreiden zonder schriftelijke toestemming. Dat geldt voor de code, de lesinhoud, de teksten en de prenten. De lettertypes vallen onder hun eigen licentie (zie hieronder bij Lettertypes).

Versies van voor 27 november 2026 werden verspreid onder AGPL-3.0 en blijven onder die licentie vallen. Waarom de licentie veranderde: zie punt 19 in [docs/beslissingen.md](docs/beslissingen.md).

Er is geen code of data van andere projecten (zoals Keybr) hergebruikt.
