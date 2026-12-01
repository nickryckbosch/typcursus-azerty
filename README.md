# Typcursus AZERTY

Typcursus op **Belgisch AZERTY** voor kinderen vanaf het vierde leerjaar (9 a 10 jaar), gratis voor leerlingen. Kinderen leren blind typen met tien vingers, samen met Fien (die op de F woont) en Jef (die op de J woont).

- Werkt in de browser, ook op Chromebooks. Niets installeren, geen account.
- Geen tracking, geen cookies, geen reclame, geen CDN's. De lettertypes zitten in de cursus zelf. De voortgang blijft op het toestel zelf.
- Elke les heeft een klassikaal deel voor de leerkracht en een online deel voor het kind.

**Stand van zaken:** prototype, in de testfase. Start (les 0) en les 1 tot 5 (f j, d k, e i, s l, g h) staan in de app. Start wordt na de Chromebooktest van 30 november herwerkt. Verder zijn er:

- het tabblad **Oefenen**: per les alle geleerde letters door elkaar, en bij elke les de knop **Extra** met de oefeningen van die les;
- een **proef van de verhaalmodus** (de strip lezen en een machine wakker typen), achter een schakelaar op het leerkrachtscherm die standaard uit staat;
- vanaf les 2 een titelprent bij het begin van de les.

Accounts en een leerkrachtoverzicht voor de hele klas komen later.

## Voor leerkrachten

- Open de cursus op de Chromebook en begin bij **Start** (les 0). Start en les 1 doe je in dezelfde eerste sessie.
- Het klassikale deel van elke les (wat jij zegt en doet, wat de kinderen doen) staat in de app zelf. Druk op **Ctrl + Shift + L** om het leerkrachtscherm te openen. Daar vind je ook:
  - of het toestel op Belgisch AZERTY staat, en hoe je dat aanpast;
  - de voortgang per les, en per toets het aantal fouten, de toets die het kind het vaakst verkeerd typt (met spiegelfout of buurfout), de tijd en de lange pauzes. Het kind ziet die cijfers nooit;
  - de instelling voor de hulp op het schermtoetsenbord (standaard altijd zichtbaar);
  - een knop om alle lessen open te zetten (om te testen);
  - de schakelaar voor de proef van het verhaal;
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
  content/nl-BE/       ALLE tekst: les-0.json ... les-5.json, delen.json, teksten.json en verhaal.json
  lettertypes/         Andika en Nunito (met hun licenties)
  beelden/             de prenten van Fien en Jef en de beekprent
  logica/              de typ-logica, zonder scherm (met tests)
  weergave/            schermtoetsenbord, handen, Fien en Jef, voorlezen
  schermen/            startscherm, les, oefenen, verhaal, oefenbord, leerkracht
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

De prenten zijn gemaakt met ChatGPT. Sinds 30 november komen Fien en Jef uit twee houdingenbladen in `docs/beelden/houdingen/`. `scripts/knip-houdingen.py` knipt daar twaalf losse figuren uit (`docs/beelden/figuren/`), en `scripts/maak-figuren.py` maakt daarvan de prenten in `src/beelden/` (Python 3 met Pillow). De prenten van Fien en Jef samen (zwaaien, wijzen, trots) staan in `docs/beelden/samen/`. De strip, de omslagen van het verhaal en de machines staan in `src/beelden/strip/`, `src/beelden/verhaal/` en `src/beelden/machines/`. De meeste prenten zijn voorlopig: de definitieve tekeningen komen na de klastest. Het logo en het icoon van Fien en Jef staan in `docs/beelden/logo/` (de beelden van het vroegere logo Tokkelaar staan er nog bij, als geschiedenis). Fien en Jef staan altijd stil: zie [docs/stijlgids.md](docs/stijlgids.md).

## Lettertypes

De cursus gebruikt [Andika](https://software.sil.org/andika/) (SIL International) voor alles wat kinderen lezen en typen, en [Nunito](https://github.com/googlefonts/nunito) (The Nunito Project Authors) voor koppen en knoppen. Beide vallen onder de SIL Open Font License 1.1. De bestanden en de licentieteksten staan in `src/lettertypes/`.

## Licentie

© 2026 Nick Ryckbosch. **Alle rechten voorbehouden** (zie [LICENSE](LICENSE)). Je mag de code bekijken, maar niet kopieren, gebruiken, aanpassen of verspreiden zonder schriftelijke toestemming. Dat geldt voor de code, de lesinhoud, de teksten en de prenten. De lettertypes vallen onder hun eigen licentie (zie hieronder bij Lettertypes).

Versies van voor 27 november 2026 werden verspreid onder AGPL-3.0 en blijven onder die licentie vallen. Waarom de licentie veranderde: zie punt 19 in [docs/beslissingen.md](docs/beslissingen.md).

Er is geen code of data van andere projecten (zoals Keybr) hergebruikt.
