# Opdracht: het algoritme voor de klastest (adaptief oefenen, eerste stap)

Opgesteld op 9 december 2026 (8.30 uur) door de projectchat (Opus), met Nick. Dit is **projectdocument 110**, deel 1 (het bouwen); deel 2 (het naspelen) en deel 3 (het meetplan) staan alleen in het projectdocument. Gebouwd met Fable op de tak `claude/algoritme-klastest`; wat er gebouwd is, staat in `docs/beslissingen.md`, punt 80. Hoort bij **document 30** (adaptief oefenen) en vult hoofdstuk 6 en 7 daarvan aan; bij een tegenspraak geldt dit document. Nagekeken in de repository: main na pull request 80 (merge commit 96aebaa), alleen gelezen.

## Beslist door Nick (9 december 2026)

1. **Het algoritme komt voor de klastest, niet erna.** Nick (7.26 uur): "Is het niet goed om een algoritme te doen voor klastesten? Dan kunnen we nagaan wat werkt." Dat vervangt "nog niet uitwerken, bewaren tot na de klastest" (document 30, hoofdstuk 7, en de stand bovenaan document 30).
   - **Waarom:** de klastest wacht toch op de accounts (document 78), dus er is tijd, en de metingen komen dan vanzelf in de database. Bouwen we het algoritme pas erna, dan is er een tweede klastest nodig om te zien of het iets oplevert.
   - **Wel eenvoudig:** alleen het hart van document 30 (A1). Weggezakte letters (A3), de gerichte les na een rustpunt (A4) en de hulp per toets afbouwen (A2) wachten. Hoe meer er tegelijk verandert, hoe minder we kunnen zeggen wat werkte.
2. **Opnieuw telt mee voor de moeilijke letters, zoals Extra** (8.25 uur: "Dat mag."). Aanleiding, vraag van Nick (8.24 uur): "En wat als het kind 'opnieuw' blijft doen ipv extra oefenen omdat het extra stempels wil?" Dan zou het algoritme net bij dat kind veel missen.
   - Een eerste voorstel van Claude was het zo te laten (Extra is de plek om een oude les te oefenen). De reden die Claude gaf, klopte niet: er is geen nieuwe grens nodig. De regel van de twee lessen (beslissingen 53, punt 2) doet het werk al, als een poging meetelt vanaf de les waar het kind nu is.
3. **De schakelaar per kind komt in de opdracht voor de accounts,** op de aparte loginpagina voor de leerkracht (8.27 uur: "We nemen hem mee in de opdracht voor de accounts in de aparte loginpagina voor de leerkracht."). Niet in deze opdracht.

## Wat er al is (nagekeken in de code)

- **De regel voor "Mijn moeilijke letters"** (`src/logica/moeilijk.ts`; beslissingen 53): de laatste 40 keer, de eerste twee lessen van een letter tellen niet, alleen fouten, hoogstens twee letters, met een kaart en een logboek van de kaart.
- **Wat meetelt:** alles wat het kind typt en bewaard wordt: de gewone les, Extra, de oefenpagina, de rustpunten en het verhaal. Kijken gebeurt overal; aanpassen alleen buiten de les (document 30, hoofdstuk 2).
- **Extra en de oefenpagina** bewaren hun poging onder de laatste les die het kind afwerkte (beslissingen 54; `src/schermen/les.ts`, rond regel 477 en 259). **Opnieuw**, een rustpunt en het verhaal bewaren het nummer van hun eigen les.
- **"Mijn oefening van vandaag"** richt al een derde op de moeilijke letters als het kind er heeft (`maakPlan` in `src/logica/oefenen.ts`, `EXTRA.aandeelGericht` in `src/logica/extraoefenen.ts`). Zonder moeilijke letters: alle letters door elkaar.
- **Na een rustpunt** kan het kind een gerichte beurt doen op de letters van "Dit oefenen we nog even" (`naarOefenbeurt(..., gericht)` in `src/app.ts`).

## Deel 1. Bouwen (bouwchat, Fable)

### Wijziging 1. Elke poging telt mee vanaf de les waar het kind nu is

- **Nieuw:** een poging krijgt naast `les` een tweede nummer voor de moeilijke letters (naam vrij, bijvoorbeeld `meetLes`): **de hoogste van de eigen les en de laatste les die het kind afwerkte** (de laatste in `oefenLessen(app.voortgang, app.lessen)`).
- **`moeilijkeLetters`** leest dat nummer (en valt terug op `les` voor oude pogingen zonder het veld). Alles wat per les leest, blijft `les` lezen: het slot, de stempels, de tijd en de snelheid per les op het leerkrachtscherm, "Dagen extra geoefend".
- **Geldt voor elke poging:** een les opnieuw doen, het verhaal (blok "machine"), Extra en de oefenpagina. Bij Extra en de oefenpagina is `les` nu al de laatste afgewerkte les; daar verandert niets aan de uitkomst. Kijk na of het eenvoudiger is om Extra en de oefenpagina op dezelfde manier te laten werken (eigen les in `les`, het meetnummer apart); kies wat het leerkrachtscherm niet verandert, en meld het in de uitleg.
- **Waarom:** een kind dat een oude les opnieuw doet (bijvoorbeeld om stempels te halen), oefent de letters van die les. Telde dat niet mee, dan mist het algoritme net bij dat kind veel. Een kind dat de les van nu opnieuw doet, leert de nieuwe letters nog: die tellen dan nog niet mee, omdat de eigen les dan ook de les van nu is.

### Wijziging 2. "Mijn oefening van vandaag" zonder moeilijke letters: een derde op de nieuwste letters

- **Nu:** zonder moeilijke letters zijn het alle letters door elkaar.
- **Nieuw:** heeft het kind geen moeilijke letters, dan richt de beurt een derde op **de nieuwe letters van de laatste afgewerkte les die nieuwe letters heeft**. Alleen letters a tot z: geen spatie, Shift, komma of punt. Een kind van les 14, 15 of 16 krijgt dus de letters van les 13 (w en x).
- **Met moeilijke letters:** zoals nu, alleen de moeilijke letters. Er worden geen nieuwste letters bijgevuld als er maar een moeilijke letter is.
- **Na een rustpunt** (de gerichte beurt op "Dit oefenen we nog even"): zoals nu.
- **Op het scherm:** niets nieuws. Het slotscherm zegt niets over de nieuwste letters (de zin over de moeilijke letters blijft zoals hij is).
- **Waarom:** zo heeft elk kind een gerichte beurt, ook een kind zonder zwakke letters (document 30, hoofdstuk 5b, punt 4: geen leeg scherm en geen "je bent klaar"). De nieuwste letters zijn de letters die het meest oefening vragen; dat was al voorgesteld in document 75b en 77 ("eerst de moeilijke letters, anders de nieuwste").

### Wijziging 3. Elke beurt bewaart welke letters gericht waren

- **Nieuw:** een poging van blok "oefenen" bewaart welke letters gericht waren en waarom: de moeilijke letters, de nieuwste letters, de letters na een rustpunt, of niets (bijvoorbeeld een veld `gericht` met de letters en een veld met de bron).
- **Ontwerp het zo dat het later ook werkt als de schakelaar uit staat:** dan zijn er geen gerichte letters in de beurt, maar wordt toch bewaard welke letters het algoritme gekozen zou hebben. De schakelaar zelf komt met de accounts.
- **Waarom:** in de klastest willen we bij elk kind zien of het algoritme de juiste letters koos, ook bij de kinderen waar het niets aan het oefenen verandert (document 78: de metingen gaan naar de database).

### Tests (zinnen die Nick leest; document 89)

1. Een kind van les 8 doet les 3 opnieuw met fouten op de e: die fouten tellen mee voor de e.
2. Een kind van les 3 doet les 3 opnieuw: de fouten op de nieuwe letters van les 3 tellen nog niet mee.
3. Na les 3 opnieuw te doen, staan de stempels en de tijd van die beurt bij les 3, niet bij les 8.
4. Een kind dat een machine wekt in het verhaal: wat het typt, telt mee vanaf de les waar het nu is.
5. Een kind zonder moeilijke letters krijgt in "Mijn oefening van vandaag" een derde op de nieuwe letters van zijn laatste les.
6. Een kind van les 15 zonder moeilijke letters krijgt een derde op de w en de x.
7. Een kind met moeilijke letters krijgt een derde op die letters, zoals nu.
8. Elke beurt van de oefenpagina bewaart welke letters gericht waren, en waarom.
9. Een oude voortgang zonder de nieuwe velden werkt, en de oude pogingen tellen zoals voorheen.

### Aanpassingen na de review (beslist door Nick op 9 december 2026)

Een onafhankelijke review van de tak (pull request 81) vond twee punten. Nick zei ja tegen drie aanpassingen.

1. **De kaarten "druk op de toets die je ziet":** richt ze alleen als de gerichte letters bij gewoon door elkaar minder dan een derde van de kaarten zouden krijgen; anders gewoon door elkaar, zoals voor de wijziging. Waarom: met weinig kaartletters gaf richten minder dan zonder richten (les 2: d en k van 50% naar 34%; les 1: f en j van 66% naar 57%). De oefenregels zijn in orde.
2. **Een les die het kind nog nooit afwerkte:** die poging telt met haar eigen nummer. Alleen als de les al eens afgewerkt is (opnieuw doen), of bij Extra, de oefenpagina, een rustpunt en het verhaal, geldt de hoogste van de eigen les en de laatste afgewerkte les. Voorbeeld: in de stand "woord" was een kind ziek bij les 5, deed les 8 met de klas en haalt les 5 daarna voor het eerst in: de g en de h tellen nog niet.
3. **Vier extra tests,** met de zin als testnaam:
   - De beurt na een rustpunt bewaart als reden 'rustpunt'.
   - Het slotscherm zegt niets over de nieuwste letters, en de beurt voor 'ging al beter' en de bolletjes blijft leeg.
   - Een kind van les 1 of 2 krijgt zijn nieuwe letters minstens even vaak op de kaarten als zonder richten.
   - Een kind dat een gemiste les voor het eerst inhaalt, krijgt de nieuwe letters van die les nog niet geteld.

### Niet in deze opdracht

- De schakelaar per kind: in de opdracht voor de accounts.
- Extra bij een les richten op de moeilijke letters: Extra blijft "drie kwart uit de les".
- Weggezakte letters (A3), de gerichte les na een rustpunt volgens de metingen (A4), de hulp per toets afbouwen (A2), het tempo van Letterregen (A5).
- De aanduiding voor de leerkracht (welke letter, sinds wanneer): wacht op de accounts (document 77).

(Deel 2, het naspelen, en deel 3, het meetplan, staan in het projectdocument en horen niet bij deze bouw.)

## Achtergrond uit document 77 en 79

De regel van document 77 staat in `docs/beslissingen.md`, punt 53, en in de kop van `src/logica/moeilijk.ts`. Document 79 staat in `docs/beslissingen.md`, punt 54: "Extra" bij een oudere les bewaart de hoogste les waar extra oefenen open is (`oefenLessen(...)`, de laatste in de lijst; valt terug op `les.id` als die lijst leeg is). Een les opnieuw doen, een rustpunt en het verhaal bewaren tot nu het nummer van hun eigen les, omdat het slot, de sterren (nu stempels) en het leerkrachtscherm ze per les lezen. Oude pogingen houden hun oude nummer.
