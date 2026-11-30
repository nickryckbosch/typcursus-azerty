# Opdracht: de nieuwe Fien en Jef, Fien en Jef samen, en het eenvoudige logo (Opus)

Opgesteld door de projectchat op 30 november 2026, na beslissingen van Nick. **Met Opus**: het gaat om beelden vervangen en een klein logo in code, geen nieuwe regel voor alle lessen.

Kijk eerst na of je tak de hoofdversie bevat. Maak een nieuwe tak vanaf main. Verander niets anders dan de figuren, de prenten van Fien en Jef samen en het logo.

## Waarom

- **Figuren:** de twaalf figuren in de app hebben een oude stijl die bij niets meer past. Nick koos een nieuwe Fien en Jef in de klassieke Belgische klare lijn (projectdocument 37, T1, T4, T9 en T10). Hij wil ze al voor de klastest in de app: zo meet de klastest ook of de kinderen de figuren leuk vinden die ze echt gaan zien. Dit stelt M6 bij (projectdocument 27-merk): alleen de losse figuren komen nu, de rest van het tekenwerk blijft voor na de klastest.
- **Logo:** het huidige logo toont de oude figuren, en zou dus botsen met de nieuwe. Nick koos (30 november) het eenvoudige logo zonder figuren uit de mockup van de leerkrachtpagina: twee toetsen F en J, "Fien en Jef" en "fijn en juist". Hij vond dat logo al mooier (projectdocument 36). Merk en logo worden later nog herbekeken (projectdocument 27-merk); een logo in code kost nu geen tekenwerk.

Steunt op: eigen keuze (Nick).

## Wat

### 1. Bronprenten van de figuren

In `docs/beelden/houdingen/` staan twee bladen uit ChatGPT: `houdingen-fien.png` en `houdingen-jef.png`.

- PNG van 1536 x 1024 met een transparante achtergrond (alfakanaal, nagekeken).
- Elk blad toont vijf figuren van links naar rechts: **zwaai, blij, duim, nadenkend, aanmoedigend**. Ze raken elkaar niet.
- Fien draagt twee staartjes: in het vierde leerjaar (Tokkeldorp) is dat zo, vanaf het vijfde leerjaar krijgt ze een staart (T9).

Knip elk blad in vijf losse bronprenten en zet ze in `docs/beelden/figuren/<kind>-<houding>.webp`, in de plaats van de huidige. **"trots" is dezelfde prent als "duim"** (zoals nu).

- Knip niets weg op kleur: de achtergrond is al transparant, zo blijven de randen glad (een eis van Nick: geen gekartelde randen).
- Zet eerst alfa onder 16 op 0: er hangt een heel zwakke waas rond de figuren.
- Zoek de figuren als kolommen waar ergens alfa boven 40 is; elke aaneengesloten reeks kolommen is een figuur. Snijd bij tot de figuur, met een paar pixels marge.
- Een proef van de projectchat met deze werkwijze gaf per blad precies vijf figuren, van ongeveer 230 tot 320 pixels breed en 710 tot 760 pixels hoog.
- Bewaar de webp met alfakanaal (verliesloos of hoge kwaliteit), zodat de randen glad blijven.

Zet het knippen in een klein script (bijvoorbeeld `scripts/knip-houdingen.py`) met uitleg bovenaan, zodat het later opnieuw kan met nieuwe bladen.

### 2. Figuren voor de app

Voer daarna `scripts/maak-figuren.py` uit, zoals nu. Kijk na of de uitleg in dat script nog klopt: de bronprenten zijn niet meer 1024 x 1536 maar strak bijgesneden. Pas de uitleg aan waar nodig.

Let op:

- **Snede van het bovenlijf (SNEDE = 0,50):** de nieuwe figuren zijn slanker en hebben andere verhoudingen. Kijk na of de snede nog net onder het bovenlijf valt en niet door een hand of een gezicht gaat (bij "nadenkend" en "duim" komt de hand tot aan de kin). Pas SNEDE aan als het nodig is, en zeg waarom.
- **Fien tegenover Jef (VERHOUDING_FIEN):** in de bladen is Jef iets groter dan Fien. Behoud de verhouding van het script, tenzij ze er vreemd uitzien naast elkaar.
- **Even groot op het scherm:** dezelfde lichaamslengte per kind in alle houdingen, de voeten op dezelfde lijn (dat doet het script al).

### 3. Het eenvoudige logo

Vervang `src/beelden/logo-fien-en-jef.webp` op het startscherm (`src/schermen/start.ts`) door een logo in HTML en CSS:

- Links twee toetsen naast elkaar, **F** en **J**: wit, afgeronde hoeken, een dunne rand in de tekstkleur (`--tekst`, #1B2A4A) en onderaan een dikkere rand in de accentkleur (`--accent`, #1F5FBF), zodat ze lijken op een toets van een toetsenbord. De letter in Nunito, extra vet.
- Rechts twee regels: **Fien en Jef** in Nunito extra vet, en eronder **fijn en juist** in Andika, kleiner, in de accentkleur.
- Mockup ter referentie (inloggen leerkracht): toetsen van 48 x 48 pixels met 6 pixels tussenruimte, letter 24 pixels, "Fien en Jef" 28 pixels, "fijn en juist" 15 pixels. Schaal dat naar de plaats in de bovenbalk; het logo mag daar niet groter worden dan het huidige.
- De toetsen zijn versiering: `aria-hidden="true"`. De naam blijft leesbaar voor een schermlezer.
- Gebruik de kleuren uit de stijlgids (variabelen), geen nieuwe kleuren.
- Het icoon van het tabblad (`icoon-fien-en-jef.png`) toont nog de oude figuren boven de toetsen. Vervang het door een eenvoudig icoon met alleen de twee toetsen F en J, in dezelfde stijl als het logo (bijvoorbeeld een kleine SVG, of een PNG die je uit die SVG maakt). Het moet leesbaar blijven op 16 en 32 pixels.
- Laat de oude logobestanden staan in `docs/beelden/logo` (geschiedenis).

### 4. Fien en Jef samen op een prent

Waar Fien en Jef nu als twee losse figuren naast elkaar staan, komt een prent van de twee samen (projectdocument 37, T13). Nick: twee kinderen samen ogen mooier dan twee losse figuren naast elkaar, op het startscherm en bij opdrachten. Document 22 vroeg al om Fien en Jef samen voor het slotscherm.

In `docs/beelden/samen/` staan drie prenten, PNG 1024 x 1536 met transparante achtergrond (nagekeken), in dezelfde stijl als de houdingenbladen:

| Bestand | Wat | Waar |
|---|---|---|
| `samen-zwaaien.png` | Allebei zwaaien naar de kijker | Startscherm (`src/schermen/start.ts`, nu `fien("zwaai")` en `jef("zwaai")` naast elkaar) |
| `samen-wijzen.png` | Fien wijst schuin omhoog naar rechts, Jef kijkt mee | Intro van een les (`src/blokken/intro.ts`), waar Fien en Jef vertellen wat er komt |
| `samen-trots.png` | Allebei een duim omhoog | Slotscherm na een geslaagde les (`slotscherm()` in `src/blokken/oefenscherm.ts`, waar beide figuren staan) |

- **Klaarmaken:** zelfde werkwijze als de figuren (alfa onder 16 op 0, strak bijsnijden), in hetzelfde script of een uitbreiding van `scripts/maak-figuren.py`. Bewaar als PNG of webp met alfakanaal in `src/beelden/`, op een maat die scherp blijft als het scherm meeschaalt (zoals de figuren: ongeveer 720 pixels hoog).
- **Let op: Jef staat links en Fien rechts** in deze prenten. In de app staat Fien nu links. Waar elk kind een eigen tekstballon heeft, moet het staartje naar de juiste persoon wijzen. Een ballon voor de twee samen mag ook.
- **Waar het blijft zoals nu:** de kleine gezichtjes naast een oefening, de toetsenbordcheck (alleen Fien) en schermen met maar een kind. Een slotscherm dat aanmoedigt ("nog geen ster", "probeer nog eens") houdt voorlopig de losse figuren in de houding "aanmoedigend"; zeg het als een prent samen daar beter past.
- **Wijst Fien in de intro naar iets dat er niet is** (bijvoorbeeld omdat de tekst links staat), zeg het: dan maakt de projectchat een gespiegelde versie.

### 5. Nakijken op het scherm

Kijk deze schermen na, op 1366 x 768 (het ontwerpformaat) en op een groter venster:

- het startscherm (logo, startzin, Fien en Jef met de tekstballon);
- de intro van les 1 (Fien en Jef elk met een tekstballon);
- een oefenscherm met een gezichtje naast de oefening (bijvoorbeeld "Zoek de toets");
- een slotscherm (Fien en Jef groot in het midden) en de toetsenbordcheck;
- "Over de beek" en "Licht aan in het huis".

Wat er moet kloppen: niets verspringt (K20), de tekstballonnen vallen niet over een gezicht, de figuren worden nergens afgesneden, Fien en Jef ogen even groot, en het logo staat netjes in de bovenbalk.

### 6. Tests en pull request

- De bestaande tests slagen.
- Toon schermafbeeldingen van de schermen uit punt 5 aan Nick, voor en na, **voor** je een pull request maakt.
- Zet het waarom in `docs/beslissingen.md`, met verwijzing naar projectdocument 37 (T9, T10, T12 en T13).
- Werk `docs/stijlgids.md` bij waar het de figuren of het logo beschrijft.
