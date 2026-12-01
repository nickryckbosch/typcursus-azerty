# Opdracht: hoe de lessen opengaan, met een lescode en een schakelaar per kind (Fable)

> **Uitgevoerd op 1 december 2026** (docs/beslissingen.md, punt 32), na de nalezing C1 tot C7 in projectdocument 48 en een mock-up die Nick bekeek (projectdocument 51). Wat erbij kwam tegenover deze opdracht: de kaart "Verder waar je was" toont in de stand woord de verste les die open is (C3), en het slotscherm heeft een regel onder de knoppen in plaats van een knop naar de volgende les (C4). De woorden staan op het leerkrachtscherm. De fiches met de woorden maakt de projectchat nog.

Opgesteld door de projectchat op 29 november 2026, op beslissingen van Nick. Redenering en bronnen: projectdocument 34 ("Hoe gaan de lessen open?"). **Met Fable**: een nieuw scherm en een regel voor alle lessen.

Uitvoeren **na de test op een Chromebook van maandag 30 november, en voor de klastest**. Vraag Nick eerst wat die test opleverde en welke opdracht eerst komt (`2026-11-28-vormgeving-na-test.md`, `2026-11-28-placeholders-en-prentenlijst.md`): een chat tegelijk aan de code (projectdocument 07). Kijk eerst na of je tak de hoofdversie bevat. Maak een nieuwe tak vanaf main.

## Waarom

Nu gaat een les open zodra het kind 90% haalt in de vorige les. In de klas kan een kind zo op een dag tot les 5 doorgaan. Dan slaat het de klassikale start over, waar de nieuwe letters worden voorgedaan en de leerkracht naar de handen kijkt, en in de klastest worden de metingen onbruikbaar. De klas blijft samen (projectdocument 30). Nick wil wel sommige kinderen die al goed typen laten doorwerken, om fouten en opmerkingen te zoeken.

## Wat

1. **Twee standen per kind** (beslist door Nick):

   | Stand | Wanneer gaat de volgende les open? |
   |---|---|
   | **Woord** (standaard) | Als het kind de lescode van die les typt, ook zonder 90% in de vorige les |
   | **90%** | Zodra het kind 90% haalt in de eindoefening van de vorige les, zonder lescode (zoals de app nu werkt) |

   - Les 0 en les 1 zijn in beide standen open: ze horen bij dezelfde eerste sessie (projectdocument 08). De lescode geldt vanaf les 2.
   - De volgorde blijft: in de stand woord opent de code van les 4 les 4, niet les 5. Een code voor een les verder dan de volgende opent niets ("Die les komt later.").
   - De korte eindoefening na twee pogingen, de sterren en extra oefenen veranderen niet.
   - De testknop "Alle lessen openzetten" blijft, los van de stand.

2. **De lescode.** Een veld `lescode` per les in de lesdata. De code is typbaar met de letters die het kind al kent voor die les begint (dus de letters van de lessen ervoor). Voorstel, Nick kan ze aanpassen:

   | Les | Lescode | Waarom |
   |---|---|---|
   | 2 | fjjf | Alleen f en j zijn gekend; er bestaat nog geen woord |
   | 3 | kjdf | f, j, d, k gekend; nog geen woord |
   | 4 | dik | Het eerste echte woord met e en i |
   | 5 | slee | Uit les 4 (met de slee van de heuvel) |

   Les 6 en verder krijgen een code als ze gebouwd worden. Zet de codes ook in docs/testlijst.md, zodat een tester ze kent.

3. **Het scherm om de code te typen.**
   - Op het startscherm staat een dichte les zoals nu, met een slotje. In de stand woord staat bij de volgende les: "Typ het woord van je juf of meester." Een klik (of Enter op de kaart "Verder waar je was") opent een eenvoudig scherm met een groot typvak.
   - Typen werkt zoals elders in de app: geen klok, geen punten. Een verkeerde code geeft rustig "Dat is niet het woord. Kijk nog eens op het bord." Geen rood scherm, niets schudt (K16).
   - Het schermtoetsenbord en de hulp blijven zichtbaar: het kind mag kijken. Het is geen oefening en telt niet mee voor de metingen.
   - Alle teksten in `teksten.json`, zonder klemtoonaccenten. Thuis zonder leerkracht: zie hieronder.

4. **De schakelaar op het leerkrachtscherm** (Ctrl + Shift + L): "Hoe gaan de lessen open op dit toestel? Met het woord van de leerkracht / Bij 90% (het kind mag doorwerken)." Standaard: woord. Bewaard in de voortgang op het toestel (een nieuwe sleutel; verhoog de versie in `opslag.ts` alleen als het moet, en lees oude voortgang veilig in, zoals nu).

5. **Een rode markering voor de leerkracht.** In de stand woord kan een kind verder zonder 90%. Op het leerkrachtscherm staat dan bij die vorige les een duidelijke markering ("nog geen 90%"), zodat de leerkracht weet wie in de herhalingsweek extra oefening nodig heeft (projectdocument 28, H2). Het kind ziet die markering niet.

6. **De stand bij elke meting.** Elke poging die de app bewaart, krijgt de stand erbij (woord of 90%). Zo kunnen de cijfers van kinderen die doorwerkten apart bekeken worden. Ook in de tabel "Tijd per les".

7. **Tests.**
   - Stand woord: les 2 tot 5 gaan alleen open met de juiste code en in volgorde; zonder 90% kan het, met de markering.
   - Stand 90%: zoals nu; geen code nodig.
   - Les 0 en 1 zijn altijd open. "Alle lessen openzetten" werkt in beide standen.
   - Oude voortgang wordt goed ingelezen (standaard woord, niets gaat verloren).
   - Elke lescode bevat alleen letters van de lessen ervoor.
   - De stand staat bij elke bewaarde poging.

8. **Tonen.** Schermafbeeldingen op 1366 x 768: het startscherm met een dichte les in de stand woord, het scherm met de code (leeg, verkeerd, juist), en de schakelaar en de markering op het leerkrachtscherm. Geen pull request voor Nick ja zegt. Zet het waarom in `docs/beslissingen.md`, met een verwijzing naar projectdocument 34.

## Niet in deze opdracht

- **Thuis** (90% met hoogstens een nieuwe les per dag): nog niet beslist (projectdocument 34). Bouw de standen zo dat er later een derde bij kan.
- **Accounts:** met accounts (fase 5) zet de leerkracht de klas op een overzicht op een les, en valt de lescode weg.
- **De fiches:** de lescode komt ook op de fiche van elke les, in de handleiding. Dat doet de projectchat.
