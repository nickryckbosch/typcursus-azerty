# Technische beslissingen

Elke keuze met kort de argumenten voor en tegen. Alles blijft bijstuurbaar na de klastest. Didactische beslissingen staan in [08-ontwerp-leerlijn-en-les-1.md](08-ontwerp-leerlijn-en-les-1.md). De ontwerpregels voor elk scherm staan in [stijlgids.md](stijlgids.md).

**Waarop steunt een keuze?** Bij de keuzes over vormgeving en didactiek (K15 tot K19, punt 5, 6, 12 en 16 tot 19) staat een van deze labels:

- **onderzoek**: er is onderzoek, met de bron erbij;
- **andere cursussen**: andere typcursussen doen het ook zo;
- **eigen keuze**: onze eigen keuze, te toetsen in de klastest.

De volledige bronnenlijst staat in projectdocument 13 (onderzoeksagenda) en 14 (functies van de app) van het claude.ai-project "Typcursus azerty".

Beslist met Nick (27 november 2026):

- **Voorlezen staat standaard uit**, met een duidelijke knop om het aan te zetten.
- **Sterren (sinds 4 december 2026: stempels, punt 55):** 1 vanaf 90%, 2 vanaf 95%, 3 vanaf 98% of met hoogstens een fout (de fout-regel sinds 3 december 2026, alleen in de volledige eindoefening; zie punt 54).
- **Eigen login:** elk kind heeft een eigen Google-login van de school op de Chromebooks (zie document 01). De voortgang per browserprofiel is dus per kind; er komt geen "kies je naam"-scherm.

## 1. Vite + TypeScript, zonder framework

- **Voor:** de app heeft weinig schermen. Zonder framework (zoals React) is er minder om te leren voor wie later meewerkt, en minder dat veroudert. TypeScript vangt veel fouten op voor ze in de klas opduiken. Vite maakt er een kleine statische website van (ongeveer 25 kB gecomprimeerd).
- **Tegen:** bij veel meer schermen wordt het zonder framework meer werk.
- **Beslissing:** geen framework. Elk scherm en elk blok is een gewone functie die HTML maakt. Een kleine hulpfunctie `el()` in `src/weergave/dom.ts` houdt dat leesbaar.

## 2. Logica los van het scherm

- **Voor:** alles wat getest moet worden (cursor bij fout, nauwkeurigheid, sterren, statistieken, opslag, toetsenbordcheck, willekeurige reeksen) staat in `src/logica/` zonder iets van het scherm te weten. Daardoor zijn de tests eenvoudig en snel.
- **Tegen:** een extra laag om te begrijpen.
- **Beslissing:** zo doen.

## 3. Toetsdetectie: event.key en event.code

- `event.key` (het teken dat het toestel geeft) bepaalt of een aanslag juist is.
- `event.code` (de fysieke toets) bepaalt welke toets oplicht op het schermtoetsenbord, en in het spel "Licht aan" welke rij gedrukt werd. Zo werkt dat spel ook als het toestel verkeerd ingesteld staat.
- Aanslagen die niet meetellen: Shift, Ctrl, pijltjes, Backspace, dode toetsen (zoals ^), en een toets die blijft ingedrukt (anders telt een ingedrukte toets als een reeks fouten).

## 4. Toetsenbordcheck

- **Werkwijze:** eerst vraagt de app de indeling op aan Chrome (`navigator.keyboard.getLayoutMap`). Lukt dat niet, dan drukt het kind op de A en op de 6. Belgisch: de toets op de plaats van de Q geeft a, en de 6 zonder Shift geeft §. Frans geeft -, QWERTY geeft q.
- **Ook tijdens het typen:** geeft de fysieke toets KeyQ een q, dan staat het toestel zeker niet op AZERTY, en verschijnt de waarschuwing.
- **Bij elke les:** de app controleert de indeling stil opnieuw. Is het in orde gebracht, dan verdwijnt de waarschuwing.
- **Blokkeert niet**, zoals afgesproken in document 11.

## 5. Kleuren (K19)

- **Keuze:** palet C, door Nick gekozen na een vergelijking van drie paletten. Vol / licht: wijsvinger `#1F5FC8` / `#D6E4FA`, middelvinger `#F0A030` / `#FCE6C4`, ringvinger `#2E9D63` / `#D3EEDF`, pink `#C9A3F0` / `#F1E7FC`, duim `#8A94A6` / `#E3E7EE`.
- **Waarop steunt dit? Onderzoek (een nabootsing).** We bootsten na hoe kinderen met een rood-groenzwakte de kleuren zien, met de simulatiematrices van Machado, Oliveira en Fernandes (2009, IEEE Transactions on Visualization and Computer Graphics 15(6)) voor deuteranopie en protanopie, en maten het verschil tussen twee kleuren in CIELAB.
  - Vorig palet (Okabe en Ito, Color Universal Design, https://jfly.uni-koeln.de/color/): ringvinger, pink en duim vielen voor rood-groenzwakke kijkers bijna samen. Kleinste verschil, tussen pink en duim: ongeveer 7.
  - Eerste ontwerp van K19: wijsvinger en pink vielen voor roodzwakke kijkers bijna samen (ongeveer 13).
  - Palet C: kleinste verschil ongeveer 25 (deuteranopie) en 28 (protanopie).
- **Tegen:** het is een nabootsing, geen test met kinderen. Te controleren in de klastest.
- **Nooit kleur alleen:** de plaats van de vinger op de getekende hand en de zin in woorden onder het toetsenbord ("Typ de k met je rechtermiddelvinger") blijven. De volle pinkkleur is licht; daarom krijgt de vinger die moet typen op de hand ook een dikkere, donkere omtrek, zodat vol en licht niet alleen in kleur verschillen. De zware zwarte rand en de stip van het eerste prototype zijn weg.
- **In de code:** alle kleuren staan bovenaan `src/stijl.css` als variabelen. Een kleur aanpassen is een regel.
- De andere kleuren (achtergrond, kaarten, tekst, accent) staan in de [stijlgids](stijlgids.md), deel 2: **eigen keuze**.

## 6. Wanneer is de hulp zichtbaar? (K17, eerste stap)

- **Keuze:** in les 0 tot 5 is de hulp altijd zichtbaar: de toets en de vinger die moeten komen, lichten op voor het kind typt, en eronder staat de zin in woorden. Dat geldt voor "Zoek de toets", de oefenregels, de eindoefening en het spel "Over de beek".
- **Na een fout** blijft de cursor staan en lichten de juiste toets en vinger even sterker op (een dikkere ring). Er schudt niets.
- **Het vorige gedrag** (hulp pas na een fout of na 3 seconden wachten) is niet weggegooid: het is een instelling, standaard uit. Ze staat op het leerkrachtscherm ("Hulp op het schermtoetsenbord") en in de code als `instellingen.hulpPasNaFout`. Zo kan K17 de hulp later afbouwen (met een hulpknop) zonder dat er code terug moet komen. De afbouw per toets is nog niet gebouwd.
- **Waarop steunt dit? Onderzoek, met een eigen keuze erbovenop.** Bij volwassenen leert minder feedback soms beter; bij kinderen is daar geen steun voor:
  - Sullivan, Kantak en Burtner (2008), Motor learning in children: feedback effects on skill acquisition, Physical Therapy.
  - Goh, Kantak en Sullivan (2012), Research Quarterly for Exercise and Sport.
  - van der Veer e.a. (2022), systematic review in PLOS ONE: geen steun voor minder feedback bij kinderen.
  - Yechiam, Erev, Yehene en Gopher (2003), Human Factors: na een typcursus vallen mensen terug op kijken. Daarom bouwen we de hulp later wel af.
- **Tegen:** er is geen studie bij kinderen over schermtoetsenborden. Hoe lang de hulp zichtbaar blijft, is een eigen keuze, te toetsen in de klastest. Het risico is dat een kind naar het schermtoetsenbord blijft kijken in plaats van te voelen.

## 7. Nauwkeurigheid, snelheid en metingen per toets

De volledige uitleg staat in projectdocument 12 ("Metingen per toets") van het claude.ai-project. De code staat in `src/logica/metingen.ts` en `src/logica/foutsoort.ts`; alle drempels staan in `src/logica/instellingen.ts`.

**Definities**

- **Positie:** elk teken in de oefentekst. **Meteen juist:** op die positie meteen de juiste toets.
- **Fout:** minstens een verkeerde toets op die positie. Een positie telt hoogstens een fout, hoe vaak het kind ook verkeerd drukt. De app onthoudt wel elke verkeerde toets die getypt werd.
  - Voor: past bij de cursor die wacht; drie keer mis drukken op een letter is een moeilijkheid, geen drie.
  - Tegen: een kind dat wild drukt, lijkt beter dan het is. Daarom bewaren we ook welke toetsen het typte.
  - Steunt op: **andere cursussen** (Keybr telt zo) en **eigen keuze**.
- **Nauwkeurigheid van een oefening** = posities meteen juist / posities. Dit is het getal voor de 90%-regel en de sterren, ook bij de korte eindoefening.
  - Vroeger was het: juiste aanslagen / alle aanslagen. Voor een kind dat per fout een keer verkeerd drukt, verandert er bijna niets: in de eindoefening van les 1 (40 posities) mag het in beide gevallen 4 fouten maken. Een kind dat op een letter meerdere keren verkeerd drukt, wordt nu minder zwaar gestraft.
- **Snelheid** in woorden per minuut (5 tekens = 1 woord), gemeten per regel (de pauze tussen twee regels telt niet). Ze wordt bewaard en staat op het leerkrachtscherm, maar het kind ziet ze nooit, en ze beslist niets. Steunt op: **eigen keuze** (eerst juist, dan vlot).

**Tijd per toets**

- **Tijd van een aanslag** = van het indrukken van de vorige toets tot het indrukken van deze toets. Ze telt alleen mee bij een "propere" aanslag:
  1. deze positie was meteen juist;
  2. de vorige positie was ook meteen juist (na een fout vertraagt iedereen);
  3. het is niet de eerste positie van een regel;
  4. de vorige toets was niet dezelfde toets (zoals in "fff"): zo'n herhaling gaat bij beginners veel sneller en vertekent het beeld;
  5. de tijd ligt tussen 40 en 4000 ms.
- **Lange pauze:** een propere aanslag boven 4000 ms telt niet voor de tijd, maar wordt apart geteld. Het beslist niets; in de klastest kijken we of het iets zegt (zoeken, kijken naar de handen, of gewoon afleiding).
- **Mediaan, niet het gemiddelde:** per toets bewaren we de middelste tijd. Een paar lange pauzes trekken een gemiddelde te hoog. Over meerdere pogingen heen toont het leerkrachtscherm de mediaan van de medianen per poging.
- **Vergelijken met het kind zelf:** de tijd zegt iets over een toets tegenover de andere toetsen van hetzelfde kind, niet tegenover een norm.
- **Waarop steunt dit?**
  - Tijd alleen bij propere aanslagen, herhalingen weg, vergelijken met het kind zelf: **onderzoek** (Van den Bergh, Schmittmann, Hofman en Van der Maas, 2015, Tracing the development of typewriting skills in an adaptive e-learning environment, Perceptual and Motor Skills 121(3)).
  - De ondergrens van 40 ms: **andere cursussen** (Keybr gebruikt ze ook).
  - De precieze grenzen (40 en 4000 ms) en de mediaan: **eigen keuze**, te toetsen in de klastest. Een kind van 9 jaar zoekt in les 1 soms langer dan 4 seconden; daarom tellen we die pauzes apart.
- **Tegen:** er blijven minder tijdmetingen over, zeker in les 1 met veel "fff jjj".

**Soort fout**

- Uit de verkeerde toets leidt de app het soort fout af:
  - **spiegelfout:** dezelfde vinger op dezelfde plaats, maar met de andere hand (bijvoorbeeld j in plaats van f). Tip voor het kind: "andere hand";
  - **buurfout:** een toets die er fysiek direct naast, boven of onder ligt (bijvoorbeeld g in plaats van f). Tip: "terug naar je plek";
  - **andere fout:** de rest.
- De paren g-h, t-y en b-n zijn allebei; het leerkrachtscherm zegt dan "spiegelfout en buurfout".
- Alles wordt afgeleid uit de fysieke ligging van de toetsen (via `event.code`), niet uit een lijst met de hand. De rijen verspringen, dus een toets raakt twee toetsen in de rij erboven en twee in de rij eronder. De plaats van de spatiebalk (onder x tot ;) is een benadering.
- Steunt op: **onderzoek** (Grudin, 1983, Error patterns in novice and skilled transcription typing): buurfouten komen het meest voor, daarna spiegelfouten.
- Wat de app niet kan meten: met welke vinger een kind typt. Dat blijft observatie door de leerkracht.

**Wat we bewaren**

- Per poging van een oefening (oefenregels, eindoefening, zoek de toets, spel, extra oefenen) een samenvatting: les, blok, datum, posities, meteen juist, en per toets (ook de spatie) aantal, fouten, verkeerde toetsen, tijdmediaan, aantal tijdmetingen en lange pauzes. Geen losse aanslagen en geen getypte tekst: dat is genoeg, en beter voor de privacy.
- Een poging wordt bewaard als de oefening af is. Stopt een kind midden in een oefening, dan wordt die poging niet bewaard.
- Extra oefenen bewaart ook (blok "extra"), zonder invloed op sterren of slot. Een beurt van de oefenpagina bewaart een samenvatting voor de hele beurt (blok "oefenen", zie punt 26).
- **Begrenzing:** de laatste 300 pogingen blijven volledig bewaard. Oudere pogingen worden opgeteld per toets (aantal, fouten, verkeerde toetsen, lange pauzes) en daarna weggegooid; hun tijden vallen weg. Een poging is ongeveer 1 kB, dus 300 pogingen blijven ruim onder de grens van localStorage (ongeveer 5 MB), en ze zijn goed voor ongeveer 60 keer een hele les. Steunt op: **eigen keuze**.
- **Niets hiervan ziet het kind.** Het leerkrachtscherm toont per toets: aantal, fouten, de meest getypte verkeerde toets (met spiegelfout of buurfout), tijdmediaan en lange pauzes.

## 8. Voortgang en opslag

- **localStorage**, onder de sleutel `typcursus-azerty`, met een versienummer (nu 2). Elke lees- en schrijfactie zit in try/catch: lukt het niet, dan werkt de app gewoon verder, alleen zonder te bewaren.
- **Versie 2 (metingen per toets):** de oude tellingen per toets zijn vervangen door samenvattingen per poging (zie punt 7). Omdat de betekenis van de cijfers verandert (een fout telt nu een keer per positie, de tijd is een mediaan met andere regels), gaat het versienummer omhoog. Voortgang van versie 1 wordt bij het lezen omgezet (`zetOm` in `src/logica/opslag.ts`): lessen, sterren, instellingen en de toetsenbordstatus blijven zoals ze zijn; de oude tellingen per toets worden tellingen van "oudere pogingen" (het aantal fouten is daar een benadering); de oude gemiddelde tijden vallen weg, want ze zijn anders gemeten. Er gaat geen voortgang verloren.
- **Velden die later bijkwamen** (zoals `bezigBij`, `eindeBereikt`, de instelling voor de hulp, en sinds de oefenpagina `beurten`, `oefenkeuze` en per les `eersteDag`) krijgen een standaardwaarde als ze ontbreken; daarvoor moest het versienummer niet omhoog.
- **Kapotte of onbekende gegevens** worden vervangen door een lege voortgang, veld per veld (`zetOm` in `src/logica/opslag.ts`). Komt er ooit een versie 2, dan komt de omzetting daar.
- **Tegen:** de voortgang hoort bij het browserprofiel. Dat is geen probleem: elk kind heeft een eigen Google-login van de school, dus een eigen profiel.

## 9. Lessen openen

- Les 0 is altijd open. Les 0 is af na de houdingsoefening (er wordt niets gemeten).
- Een volgende les gaat open bij minstens 90% op de eindoefening (90% van de posities meteen juist, zie punt 7), ook als dat de korte versie was.
- Na twee mislukte pogingen op rij komt de korte versie met een aanmoediging. Na een geslaagde poging begint de teller opnieuw.
- Een les waarvan nog niet alle blokken of spelletjes gebouwd zijn, staat op "Komt binnenkort". Dat gebeurt automatisch: zodra het spel van les 2 bestaat, gaat les 2 open.

## 9b. Verdergaan na een onderbreking

- **Waarom:** in de klas moet een les soms vroeger stoppen.
- **Hoe:** de app onthoudt per les bij welke stap het kind is (`bezigBij`). Opent het kind de les later opnieuw, dan vraagt de app "Verder bij stap 4: Over de beek?" (Enter) of "Opnieuw beginnen". Op het startscherm staat "Bezig: stap 4 van 7".
- **Per stap, niet per toets:** stopt een kind midden in een stap, dan begint het die stap opnieuw. Dat is eenvoudiger en duidelijker voor kinderen, en een stap duurt maar een paar minuten.
- Bij de afsluiter is de les rond en wordt er niets meer onthouden.
- Oudere opgeslagen gegevens zonder dit veld werken gewoon verder.

## 10. Leerkrachtscherm

- **Verborgen** achter Ctrl + Shift + L, zodat kinderen er niet per ongeluk terechtkomen. In de waarschuwing over het toetsenbord staat wel een knop "Uitleg voor de leerkracht".
- **Wissen** vraagt om het woord "wissen" te typen. Een gewoon "Ben je zeker?" klikt een kind te makkelijk weg.
- **Lesfiches:** het klassikale deel van elke les komt uit dezelfde JSON als de app. Zo zijn de handleiding en de app altijd gelijk.

## 11. Voorlezen

- Web Speech API van de browser, met een Vlaamse stem (nl-BE) als het toestel die heeft, anders een andere Nederlandse stem. Er wordt niets doorgestuurd.
- **Tegen:** de kwaliteit van de stem hangt af van het toestel.

## 12. Fien en Jef (K16)

- **Bron:** het modelblad in klare lijn `docs/beelden/fien-en-jef-modelblad.png` (gemaakt met ChatGPT, vrij te gebruiken in dit project). Zie 12f voor de keuze van de stijl.
- **Uitknippen:** `scripts/knip-figuren.py` knipt per kind vijf houdingen uit (zwaai, blij, duim, nadenkend, aanmoedigend), maakt de achtergrond doorzichtig en bewaart ze in `src/beelden/`. "trots" is dezelfde prent als "duim".
- **Bestandsgrootte:** alle prenten van Fien en Jef samen ongeveer 155 kB. Belangrijk als een hele klas tegelijk laadt.
- **Ze staan stil.** Fien en Jef bewegen nooit. Ze veranderen alleen van houding bij de start en op het einde, niet bij elke toets of fout:
  - zwaaien (start): startscherm, intro van elke les, "verdergaan waar je was", einde van "Licht aan";
  - duim omhoog: naast de oefenregels (met een korte tip), einde van "Over de beek", afsluiter als het doel gehaald is;
  - aanmoedigend: korte eindoefening na twee mislukte pogingen, afsluiter als het doel niet gehaald is;
  - blij: toetsenbord klopt, houdingsoefening, "Licht aan" tijdens het spel;
  - nadenkend: toetsenbord staat niet goed.
- **Geen beweging in de app.** Er zijn geen animaties meer: geen schuddende letters of stenen, geen knipperende verdieping, geen springende figuurtjes. Een spel heeft een vaste prent bovenaan en toont de vooruitgang eronder. Bij een fout lichten alleen de juiste toets en vinger op.
- **Waarop steunt dit? Onderzoek.** Versiering die niets met de leerstof te maken heeft, leidt af en doet minder leren:
  - Rey (2012), A review of research and a meta-analysis of the seductive detail effect, Educational Research Review 7(3).
  - Sundararajan en Adesope (2020), Keep it coherent: a meta-analysis of the seductive details effect, Educational Psychology Review 32.
  - Wong en Adesope (2021), Meta-analysis of emotional designs in multimedia learning, Educational Psychology Review 33: meer motivatie bij stilstaand dan bij geanimeerd materiaal.
- **Tegen:** dat onderzoek gaat over leren uit tekst en uitleg, niet over typen. Kinderen kunnen de spelletjes minder leuk vinden zonder beweging: te toetsen in de klastest.
- **Beekprent:** "Over de beek" gebruikt de beekprent in klare lijn (Fien en Jef links vooraan, het huis aan de overkant, een brede beek zonder stenen), verkleind tot 1080 x 720 en bewaard als WebP (89 kB). De prent is niet bijgesneden: de figuren nemen de halve hoogte in, dus bijsnijden zou voeten of dak kosten. Ze is daardoor minder breed dan de vroegere strook van 1100 x 440. De app toont de prent gecentreerd met afgeronde hoeken en tekent de rij van 12 stenen zelf, eronder.
- **Spelbeschrijvingen:** de beschrijvingen in de lesinhoud (les 1 tot 5) zijn aangepast aan K16. De repository (`src/content/nl-BE`) is vanaf nu de bron voor de lesinhoud.
- **Een uitdrukking toevoegen:** zet een zone in het script, voer het uit (`python3 scripts/knip-figuren.py`) en voeg de naam toe aan `Uitdrukking` in `src/weergave/figuren.ts`.

## 12b. Indeling van het lesscherm: altijd alles zichtbaar

- **Probleem bij de eerste test:** op de Chromebook van de klas was er minder hoogte dan verwacht (schaalinstelling, bladwijzerbalk, zoom). Het bovenste deel paste niet meer, je moest scrollen om de knop Verder te vinden, en bij "Licht aan in het huis" viel de zolder weg.
- **Oplossing:**
  - Het toetsenbord en de handen krijgen een vast deel van de schermhoogte.
  - Alles in het middelste deel (tekst, Fien en Jef, het huis, de beek, de oefenregels) schaalt mee met de hoogte die overblijft. Daarvoor gebruiken we "container query units" (`cqh`) van CSS: 1cqh is 1% van de hoogte van het middelste deel. Elke maat heeft een onder- en een bovengrens.
  - Waar niets te typen valt (afsluiter, vraag om verder te gaan), worden het toetsenbord en de handen onzichtbaar. Ze houden wel hun plaats (zie 12c).
  - "Druk op Enter om verder te gaan" en de knop Verder staan rechts in de kaart, boven de Enter-toets (zie 12c).
- **Getest** op 1366 x 768, 1366 x 657, 1280 x 600, 1280 x 560 en 1024 x 600, opnieuw na de nieuwe vormgeving (K19): in geen enkele stap van les 0 en les 1 moet er nog gescrold worden. Dat is nagekeken door beide lessen automatisch te doorlopen in Chrome, ook de melding "je toetsenbord staat niet goed" en extra oefenen. Niet nagekeken op een echte Chromebook.
- **Tegen:** op een heel klein scherm worden de letters en figuren kleiner. De ondergrenzen zorgen dat ze leesbaar blijven.

## 12c. Rustige schermen: vaste zones, niets verspringt

**Steunt op:** eigen keuze, en vaststellingen van Nick bij het testen (27 november 2026). Sluit aan bij K16 in projectdocument 14.

**Wat Nick zag:**
- In les 0, "Duim op de spatiebalk", verscheen de kaart "spatie" pas als de lamp aanging, en de lamp sprong dan naar boven.
- In "Klaar voor de start" was het scherm te druk. De opdracht viel weg in het geheel: zelfs als volwassene had Nick niet door dat hij op de spatiebalk moest drukken.
- Op het eindscherm van "Licht aan in het huis" kwam een schuifbalk, en "Druk op Enter" en de knop Verder vielen half weg.

**Waarom dit belangrijk is:** een kind dat leert typen, moet zijn aandacht bij de opdracht en de toetsen houden. Een element dat verspringt, trekt de blik weg. En een opdracht die niet opvalt, kan het kind niet uitvoeren.

**De regel, voor elk oefenscherm, ook voor toekomstige oefeningen en spelletjes:**
1. **Vaste zones in de witte kaart.** De opdracht staat bovenaan, Fien en Jef links, de prent of het signaal in het midden, "Druk op Enter" rechts (boven de Enter-toets van het toetsenbord), en de voortgang langs de onderrand. Onder de kaart staan de handen, het toetsenbord en de hulpregel. De code staat in `src/blokken/oefenscherm.ts`: een nieuw blok of spel roept `oefenscherm()` op en zet zijn inhoud in `veld`.
2. **Wat later verschijnt, staat er van bij het begin.** Het neemt zijn ruimte al in. Tonen en verbergen gaat via zichtbaarheid (`startVerborgen()`, `toon()`), nooit door elementen toe te voegen of weg te halen. Dat geldt ook voor het toetsenbord: waar niets te typen valt, wordt het onzichtbaar, maar het houdt zijn plaats.
3. **Fien en Jef, de lamp en de prent veranderen nooit van plaats**, ook niet als de opdracht langer of korter wordt. Elk figuurtje heeft een vak met een vaste maat: een andere houding verschijnt op dezelfde plek.
4. **Verschijnen gaat met een korte, rustige overgang** van 180 ms. Vraagt het toestel om minder beweging (`prefers-reduced-motion`), dan gebeurt het meteen. Dit is de enige beweging naast de toets en de vinger die oplichten (stijlgids, deel 1).
5. **De opdracht is het duidelijkste element van de kaart:** groot en vet, altijd op dezelfde plek. De toets die het kind moet indrukken, staat getekend in de zin. In de teksten schrijf je dat als `[spatie]` of `[A]`, en vet als `**zolder**`.
6. **Een signaal op een vaste plek.** De lamp staat in het midden, dicht bij de opdracht. Het verschijnt en verdwijnt alleen, en concurreert niet met de opdracht.
7. **De oefenregels en "Over de beek" houden hun eigen indeling van K19** (tip links, kaart met regels; prent boven, stenen onder). Ook daar staat alles er van bij het begin: de volgende regels nemen altijd twee regels in, het einde van de beek verschijnt alleen, en de steen die aan de beurt is wordt groter zonder de andere stenen te verschuiven.

**Hoe we het controleren:** een testscript (Playwright) doorloopt les 0 en les 1 op zes schermformaten, van 1920 x 950 tot 1280 x 500. Per stap meet het of er gescrold moet worden en of de zones, Fien en Jef, de lamp, het huis, de prent van de beek, de stenen of het toetsenbord van plaats of grootte veranderen.

**Tegen:**
- Een vaste zone laat soms lege ruimte: bij de afsluiter blijft de plaats van het toetsenbord leeg. Dat is bewust: liever een rustige lege plek dan iets dat verspringt.
- "Druk op Enter" staat rechts in plaats van midden onderaan. Zo blijft er meer hoogte voor de prent, en staat de aanwijzing boven de toets waar het over gaat.

## 12d. Een aanslag gaat nooit verloren

**Steunt op:** eigen keuze, na een vaststelling van Nick: als hij snel typte op het moment dat een nieuwe letter verscheen, telde zijn toets niet.

**Wat we vonden** (in de code, en bevestigd met een test):
- "Over de beek" negeerde na elke beek 0,9 seconde alle toetsen.
- "Licht aan in het huis" negeerde na een juiste toets 0,5 seconde alle toetsen.
- "Zoek de toets" en de oefenregels wachtten op het einde 0,4 seconde voor het volgende blok kwam; wat het kind in die tijd typte, ging verloren.
- Een knop in de bovenbalk met de focus (bijvoorbeeld "Voorlezen", na een muisklik) slokte een spatie of Enter op.
- De regel tegen een ingedrukt gehouden toets was niet de oorzaak: die filtert alleen herhalingen van dezelfde ingedrukte toets.

**De regel:** de volgende letter, regel, beek of ronde is geldig vanaf het moment dat de vorige juist getypt is. Overgangen zijn alleen visueel en blokkeren geen invoer.

**Bewuste uitzonderingen:**
- In "Licht aan" telt na een **foute** toets 0,9 seconde niets, zodat rammen niet helpt (afspraak uit document 11).
- In "Duim op de spatiebalk" en "Klaar voor de start" telt de spatiebalk alleen als de lamp brandt: dat is de oefening zelf. Wie te vroeg drukt, krijgt "Wacht op de lamp." te zien (zie 12f, punt 2).
- In "Voel de bultjes" (les 0) telt een toets tijdens het aftellen tussen twee beurten niet: hier is het net de bedoeling dat de handen even van het toetsenbord gaan. Wie te vroeg drukt, krijgt "Eerst je handen in je schoot." te zien; het aftellen loopt verder (zie 12y, sinds 29 november 2026).

**Test:** `tests/snel-typen.test.ts` stuurt juiste toetsen telkens 30 ms na elkaar, in "zoek de toets", de oefenregels (ook over de grens tussen twee regels), "Over de beek" (ook meteen na een beek) en "Licht aan", en kijkt na dat elke aanslag telt.

**Twee keer dezelfde letter na elkaar:** in "zoek de toets" verschijnt de letter bij elke nieuwe kaart kort opnieuw (180 ms, alleen doorzichtigheid, geen beweging). Zo zie je ook bij twee keer dezelfde letter dat de vorige toets telde. Steunt op: eigen keuze, door Nick goedgekeurd.

## 12e. De grote letter, de lamp, de voortgang en het huis

- **De grote letter op haar kaart (zoek de toets).** De kaart heeft een vaste maat en elke letter staat op dezelfde basislijn, met ruimte boven voor stokletters, hoofdletters en accenten en onder voor staartletters (g, j, p, q, y). Bij de spatie staat een getekende spatiebalk in dezelfde kaart (zie 12f, punt 4). Nagekeken met een schermafbeelding van alle 26 kleine letters, de hoofdletters, de leestekens en de accentletters. Steunt op: vaststelling van Nick (de j stond te laag en raakte de rand).
- **De lamp van "Duim op de spatiebalk" (les 0).** Een getekende gloeilamp die van bij het begin (uit) in beeld staat en zichtbaar aangaat: uit donker `#3B4256`, aan lichtgeel `#FFEE99` met stralen errond, omtrek `#1F1F1F` zoals het huis. De stralen zorgen dat je het ook zonder kleur ziet. In de opdracht staat een klein beeldje van dezelfde lamp naast het woord "lamp". De opdracht is nu: "Leg je duimen op de spatiebalk. Gaat de lamp aan? Druk!" De kaart "spatie" die er vroeger bij verscheen, is weg. Waarom: de oude zin verwees naar een huis dat niet in beeld stond, en Nicks dochter van 11 vroeg "welk lampje?". Een doel, een voorwerp, een signaal. Steunt op: eigen keuze, te toetsen door een kind de oefening zonder uitleg te laten doen.
- **De voortgang van een oefening (K20).** Op elk oefenscherm op dezelfde plek: een dunne, grijze balk langs de onderrand van de witte kaart, met rechts klein de teller ("10 van 12"). Geen vingerkleur. Bij "Over de beek" tonen de stenen zelf hoe ver je bent; daar staan alleen drie bolletjes voor de beken. Waarom: de opdracht en de prent zijn waar het kind moet kijken; de voortgang bekijkt het maar af en toe en hoort dus aan de rand. Steunt op: eigen keuze (K20 in projectdocument 14).
- **Het huis van "Licht aan in het huis" (K21).** Een vectortekening in de code, volgens de referentie van Nick. Vier even hoge lagen van 66: het dak, de zolder, de woonkamer en de kelder (onder de grondlijn). Het dak is in de cursus de cijferrij, een vierde rij boven de zolder (projectdocumenten 08, 10 en 18): de zolder zit dus niet in het dak. In les 0 tot 5 blijft het dak leeg; de plaats voor een vierde rij ramen en het woord "dak" is al voorzien in de code. Negen gelijke ramen, omdat de rijen op het toetsenbord ook gelijk zijn. De woorden staan in een eigen kolom links, nooit over de tekening. De vakjes zijn groter dan in de referentie (150 x 40 in plaats van 100 x 28, letters van 24 in plaats van 17), omdat de woorden op een kleine Chromebook anders maar 11 tot 13 pixels groot waren; door Nick goedgekeurd. Er knippert niets (K16): het vakje van het woord dat aan de beurt is, wordt donker en blijft stil staan. Fien en Jef staan naast het huis, niet in een raam; de slotzin is daarom "Alle lichten branden! Goed gedaan!" (vroeger: "Fien en Jef zwaaien uit het raam"). Steunt op: eigen keuze. De raamkleuren (aan `#FFEE99`, uit `#3B4256`) steunen op onderzoek (methode): zie de stijlgids, deel 8.

## 12f. Tekenstijl: klare lijn

- **Keuze:** alle prenten en de voorwerpen die de app zelf tekent, staan in klare lijn (stripstijl): een dunne zwarte omtrek, vlakke en zachtere kleuren, levendige ogen. De indeling van de schermen, het toetsenbord, de handen, de vingerkleuren en de achtergrond zijn niet veranderd.
- **Wat is omgezet:** de twaalf prenten van Fien en Jef (nieuw modelblad), de beekprent, het huis van "Licht aan" en de lamp. In het huis en de lamp: omtrek van bruin `#4A2E1A` (3 dik) naar zwart `#1F1F1F` (1,8 dik) en zachtere vlakken (dak `#D8693B`, muur `#FBE8D3`, kelder `#BDB8AE`, grond `#D9C3A0`, struiken `#A9BF6B`). De opbouw van het huis (K21, vier lagen, negen ramen) is dezelfde.
- **Raamkleuren ongewijzigd:** licht aan `#FFEE99` en licht uit `#3B4256` blijven. De meting tegen de vingerkleuren (stijlgids deel 8) geldt dus nog.
- **Waarom:** Nick vond de eerste stijl te kleuterachtig voor kinderen van 10 tot 12 jaar. Hij koos uit drie uitgewerkte stijlen de klare lijn (27 november 2026, projectdocument 17, W7). Een stijl die ook bij Belgische strips aansluit, helpt bovendien om anders te zijn dan Typ10.
- **Waarop steunt dit? Eigen keuze.** Er is geen onderzoek dat zegt welke tekenstijl beter werkt bij deze leeftijd. Te toetsen: vragen aan de kinderen in de klastest.
- **Tegen:** de prenten van Fien en Jef zijn wat smaller en rustiger; ze vallen minder op naast de opdracht. De beekprent toont het huis kleiner dan vroeger.

## 12f. Kleine bijsturingen (K23, projectdocument 14)

Steunt op: eigen keuze van Nick, na het testen. De tekenstijl en de indeling blijven ongewijzigd.

1. **"Klaar voor de start" (les 0) gebruikt de lamp, geen klap meer.** Fien en Jef zeggen "Voeten plat, rug recht!". Daarna is de opdracht: "Leg je handen in de woonkamer. Gaat de lamp aan? Druk op de spatiebalk." Het kind drukt drie keer. Waarom: zo is er in heel les 0 een enkel signaal voor "druk nu". De oude zin zei bovendien dat Jef klapt, terwijl hij stilstaat.
2. **Te vroeg drukken bij beide lampoefeningen:** onder de lamp verschijnt "Wacht op de lamp.". Die plek is van bij het begin voorzien, zodat er niets verspringt. De zin verdwijnt als de lamp aangaat, en het telt niet als fout. Waarom: een toets zonder reactie voelt alsof hij kapot is. Test: `tests/snel-typen.test.ts`.
3. **"Licht aan in het huis": er is niets veranderd.** Na een juiste toets is de volgende verdieping meteen aan de beurt, en het raam dat aanging blijft branden. De enige wachttijd (900 ms) komt na een foute toets: zo telt alleen de eerste toets per ronde, en helpt rammen niet (zie 12d).
4. **"Zoek de toets": bij de spatie staat een getekende spatiebalk in de kaart** in plaats van het woord "spatie". De kaart houdt dezelfde maat. De opdracht in les 1 is nu "Druk op de toets die je ziet." in plaats van "de letter". Waarom: de spatie is geen letter.
5. **De afsluiter voegt zelf "Nog niet alle sterren? Probeer de eindoefening nog eens, wij wachten op je." toe** als het kind minder dan drie sterren heeft, voor elke les (tekst `eind.nietAlleSterren`). De zin staat niet meer in de lestekst van les 1. Waarom: vroeger stond hij er ook bij drie sterren.
6. **De intro van les 0 toont het huis van "Licht aan in het huis"**, met alle ramen uit, het dak leeg en de woorden zolder, woonkamer en kelder links, naast de tekst "Dit is ons huis: het toetsenbord...". Het is dezelfde tekening (`maakHuis` in `src/spellen/lichtaan.ts`), en het veld `"prent": "huis"` in de lesdata zet ze aan. Waarom: woord en beeld kloppen, en het kind kent het huis al voor het spel begint.

## 12g. Hulp bij "Licht aan in het huis": welke rij is de woonkamer?

**Steunt op:** vaststelling van Nick ("Druk op een toets van de woonkamer" is voor een kind vaag) en eigen keuze, door Nick goedgekeurd.

- **In de eerste drie rondes (woonkamer, zolder, kelder) licht de gevraagde rij op het schermtoetsenbord op.** Het woordvakje in het huis krijgt dezelfde blauwe rand. De opdracht zegt er ook bij waar de rij ligt: "Druk op een toets van de **woonkamer**: de middelste rij." Voor de zolder is dat "de bovenste rij", voor de kelder "de onderste rij".
- **Vanaf ronde 4 verschijnt die hulp alleen als het niet lukt:** na een foute toets, of als het kind 3 seconden wacht. Ze blijft staan tot de juiste toets er is.
- **De kleur van de hulp:** accentblauw, de kleur van de knoppen. Geen vingerkleur, en geen geel, want geel betekent "licht aan".
- **Waarom:** huis en toetsenbord staan op een andere plek, en niets verbond ze. Dezelfde rand op beide toont dat ze bij elkaar horen. De hulp wordt afgebouwd, zoals bij de hulp in de oefenregels (K17), zodat het kind daarna zelf leert welke rij welke verdieping is.
- **En de leerkracht?** In het klassikale deel van les 0 roept de leerkracht "Hand op de zolder!" en wijst de rij aan. De app herhaalt dat. Toch is de hulp in de app nodig: de cursus moet ook zonder leerkracht werken (doel in document 08), en tijdens het online deel zitten veel kinderen tegelijk aan hun Chromebook.
- **Test:** `tests/snel-typen.test.ts` gaat na dat de hulp er is in de rondes 1 tot 3, er niet is in ronde 4, en verschijnt na een fout en na 3 seconden wachten.

## 12h. Opdrachten die zeggen wat je doet en waar je naartoe werkt (K26)

**Steunt op:** eigen keuze, na de vaststelling bij drie testers op 27 november 2026 (Nick, zijn dochter van 11, en een volwassene zonder uitleg). Regels in docs/stijlgids.md, deel 9; uitwerking in projectdocument 21. Beslist door Nick ("werk uit wat nodig is").

- **Een doelzin bij elk spel** (nieuw veld `doel` in de lesdata, verplicht). In "Licht aan in het huis" staat hij in een tekstballon boven Fien en Jef (`oefenscherm`, optie `doel`), en wordt hij voorgelezen bij de start. Waarom: de opdracht ("Druk op een toets van de woonkamer") zei niet waarom je drukt; niemand wist dat je de lichten aandeed.
- **"Over de beek": de doelzin boven de opdracht, en de opdracht even groot als op de andere oefenschermen.** Waarom: een tester wist niet dat ze onderweg was naar huis, en de opdracht stond in kleine letters (tegen K20). Fien en Jef staan in de prent, dus hier staat de doelzin niet in een tekstballon. Het slot blijft "Droge voeten!" en zegt niet "We zijn thuis": de prent toont dat nog niet. De stenen in het water en Fien en Jef op het einde bij hun huis volgen met het spelsjabloon (K22).
- **"Terug naar huis" heet nu "terug naar je plek"**, in de lessen, de klassikale stappen, de doelen, de tips en de uitleg op het leerkrachtscherm. Waarom: in les 0 is het huis het hele toetsenbord. Een vinger die op de zolder is, is nog in het huis; "terug naar huis" sprak dat tegen. De regel zelf (na elke toets terug naar de thuistoets, document 08) blijft dezelfde. "Fien en Jef thuis" blijft: dat is de startzin, de wijsvingers op de F en de J.
- **Nieuwe teksten in les 0 en 1:** de intro's zeggen waar elke rij ligt en wat de les brengt; "Klaar voor de start" zegt "Leg je vingers in de woonkamer, de middelste rij."; de eindoefening zegt waarvoor ze dient ("Typ bijna alles juist, dan gaat les 2 open."). Oud en nieuw naast elkaar, met het waarom: projectdocument 21.
- **Doelzinnen voor de spelletjes van les 2 tot 5** staan al in de lesdata, met een opdracht ("Typ de letter die je ziet." of "Typ het woord dat je ziet."). Die spelletjes zijn nog niet gebouwd; ze volgen het sjabloon van K22, waarin de letter of het woord in het midden staat.
- **Test:** `tests/inhoud.test.ts`, "opdrachten en doelzinnen (K26)".

## 12i. De grote toets op het oefenbord: een vaste maat en een vaste basislijn

**Steunt op:** vaststelling van Nick (27 november 2026: de p raakte de onderrand van de kaart) en dezelfde regel als de grote letter in "Zoek de toets" (K20, punt 12c).

- De kaart op het oefenbord heeft nu dezelfde opbouw als de kaart in "Zoek de toets": een vaste breedte en hoogte, elke letter op dezelfde basislijn, met plaats onder voor staartletters (g, j, p, q, y) en boven voor hoofdletters en accenten.
- Het woord "spatie" staat kleiner in een kaart van dezelfde maat. Waarom: de kaart verspringt niet meer tussen twee toetsen.

## 12j. Rust en overzicht (K27)

**Steunt op:** eigen keuze, beslist door Nick op 27 november 2026, na vaststellingen bij het testen. Het principe (afleidende details doen minder leren) steunt op onderzoek: Rey (2012) en Sundararajan en Adesope (2020), met de kanttekening dat dat over leren uit tekst gaat, niet over typen. De acht regels staan in docs/stijlgids.md, deel 10.

**Wat de testers zagen:** de schermen waren druk. Wat bij elkaar hoort, stond ver uit elkaar, er waren twee manieren om verder te gaan (de zin "Druk op Enter" en de knop Verder), en een knop leek geen knop. Nick: "Ook altijd nadenken of onze beelden niet te druk, maar overzichtelijk zijn. Te veel prikkels zijn niet goed." Bij het slot van extra oefenen: "De mannetjes staan heel ver links, de knoppen rechts. Het midden is wit met daarboven tekst."

**Fase 1: wat is veranderd**

- **De knop Verder met de Enter-toets erin** (`scherm.toonEnter()`), in plaats van de zin "Druk op Enter om verder te gaan" met een knop eronder. Waarom: een manier om verder te gaan, en minder tekst. Enter blijft werken, en de Enter-toets op het schermtoetsenbord licht nog altijd op. Dit is een gedeeld onderdeel: het verandert ook op de toetsenbordcheck, het einde van "Licht aan in het huis" en de start van een korte eindoefening. Daar staat de knop voorlopig nog rechts (fase 2).
- **Opbouw "midden"** (`oefenscherm(ctx, { opbouw: "midden" })`): Fien en Jef, hun tekstballon en de prent als een groep in het midden, de knoppen er vlak onder. Gebruikt in de intro van elke les en op het einde van extra oefenen.
- **Intro van les 0:** Fien en Jef staan vlak naast hun tekstballon, het huis met de woorden staat er rechts naast en is kleiner dan de tekst. De knop Verder staat onder de groep. De tekst is dezelfde.
- **Einde van extra oefenen:** "Goed geoefend! ..." staat in een tekstballon naast Fien en Jef (het is wat ze zeggen, geen opdracht), de twee knoppen staan eronder naast elkaar. "Naar de lessen" is de hoofdknop (vol blauw), want dat is de knop die Enter kiest; dat was al zo, maar de blauwe knop was toen de andere. "Nog een keer extra oefenen" is een tweede knop.
- **Tweede knop:** lichte vulling, geen zichtbare rand (klasse `knop-tweede`). Waarom: een witte knop met een rand en een focusring erom leek op een invulvak. Dit verandert ook de knoppen "Extra oefenen" op het startscherm.
- **De knop Start bij de lamp** ("Duim op de spatiebalk" en "Klaar voor de start", zie 12k): de knop staat onder de lamp, met de Enter-toets erin, en niet meer rechts aan de rand. De zin "Lees de opdracht. Klaar? Druk op Enter om te starten." is weg: de opdracht staat er vlak boven en de knop zegt wat hij doet. De volgorde is vast: lamp, de plek voor "Wacht op de lamp." of "Druk eerst op Start.", knop. Elk heeft zijn plaats van bij het begin, dus er verspringt niets als de knop na de start verdwijnt. De lamp is daardoor wat kleiner.
- **De toets in een opdracht** is niet meer hoger dan de regel, en een opdracht van twee regels breekt in twee ongeveer even lange regels. Waarom: bij "Klaar voor de start" werd de toets [spatie] onderaan afgesneden.

**Bewust niet veranderd in fase 1:** "Over de beek" (houdt de zin "Druk op Enter" tot het spelsjabloon van K22), de lesteksten, de afsluiter van een les, "Licht aan in het huis", het startscherm en de vraag "Je was al bezig met deze les". Die volgen in fase 2, als Nick akkoord is met de twee schermen.

**Nagekeken** met schermafbeeldingen voor en na op 1366 x 768 en 1280 x 720: geen schuifbalk, niets afgesneden.

**Tegen:**
- De knop Verder staat op de praatschermen onder de groep en op de oefenschermen nog rechts. Dat wordt gelijkgetrokken in fase 2.
- Op het einde van extra oefenen blijft de kaart half leeg, en de plaats van het toetsenbord ook (12c).

## 12k. Eerst lezen, dan starten (K28)

**Steunt op:** vaststelling van Nick (27 november 2026): bij "Duim op de spatiebalk" ging de lamp al branden voor het kind de opdracht gelezen had. Eigen keuze voor de oplossing. Regel in docs/stijlgids.md, deel 9.

- **"Duim op de spatiebalk" en "Klaar voor de start" beginnen met een startstap.** De opdracht en de lamp (uit) staan in beeld, met de zin "Lees de opdracht. Klaar? Druk op Enter om te starten." en de knop Start (sinds K27 alleen de knop Start met de Enter-toets erin, onder de lamp: zie 12j). Pas na Start gaat de lamp na een korte tijd aan. Waarom: het kind moet de opdracht kunnen lezen of laten voorlezen voor er iets gebeurt.
- **Een spatie voor de start** toont onder de lamp "Druk eerst op Start." (op de vaste plek van "Wacht op de lamp."). Geen aanslag, geen fout. Waarom: een toets zonder reactie voelt als kapot (K23).
- **"Klaar voor de start": "Voeten plat, rug recht!" staat nu in de tekstballon van Fien en Jef**, en de opdracht staat meteen bovenaan. Vroeger stond eerst "Voeten plat, rug recht!" als opdracht en wisselde die na 2 seconden naar de echte opdracht: dat versprong (K20) en gaf minder leestijd.
- **`oefenscherm.toonEnter(actie, "start")`** toont de Enter-regel met "om te starten" en de knop Start; `verbergEnter()` verbergt ze weer. Geldt voor elke toekomstige oefening waarin iets vanzelf gebeurt, zoals Letterregen (K24).
- **Test:** `tests/snel-typen.test.ts`: zonder Start gaat de lamp nooit aan, ook niet na 10 seconden; een spatie voor de start geeft "Druk eerst op Start." en telt niet.

## 12l. Het spelsjabloon, met "Over de beek" erin (K22)

Gebouwd op 27 november 2026 (tak `claude/spelsjabloon`), na een mockup die Nick zag. Opdracht: `docs/opdrachten/2026-11-27-spelsjabloon.md`. Regels: `docs/stijlgids.md`, deel 11.

- **Keuze:** elk spel in een les krijgt dezelfde indeling: de opdracht bovenaan, wat het kind typt groot in het midden (zoals bij de oefenregels), de doelzin links in een tekstballon, en onderaan een strook: de prent van het spel, die ook de vooruitgang toont.
- **Waarom:**
  - De letter stond op de steen die aan de beurt was, klein, en schoof bij elke toets een plaats op. Nick en zijn dochter misten eerder een opdracht omdat er iets versprong (12c). Nu kijkt het kind in elk spel naar dezelfde plek, en dat is dezelfde plek als bij de oefenregels.
  - Een volwassene zonder uitleg vroeg bij dit spel: "Hoe ben ik aan het huis geraakt?" De prent toonde de reis niet. Nu ligt er bij elke goede toets een steen bij in de beek, en staan Fien en Jef op het einde bij hun huis: wat de tekst belooft, zie je gebeuren (12h).
  - Er stonden drie lagen onder elkaar (prent, rij stenen, bolletjes). Nu is er een: de strook. De teller en de bolletjes zijn weg, want de stenen tonen zelf hoe ver je bent (12j: wie iets toevoegt, haalt iets weg).
  - De spelletjes van les 2 tot 5 zijn nog niet gebouwd. Een sjabloon bouw je een keer; daarna is een spel een strook, een lijst en een slotzin.
- **Drie keuzes van Nick (27 november 2026):**
  1. *De app tekent de strook zelf*, in de klare lijn. **Vervangen op 1 december 2026 door punt 35:** de strook is nu een prent in drie lagen, 1270 op 230. Waarom: ze past altijd exact en er is geen nieuwe prent per spel nodig. De strook is in lagen gebouwd (achtergrond, stenen, figuren), zodat de achtergrond later een prent uit een beeldgenerator kan worden zonder het spel te herbouwen. Kanttekening: de verhouding (1270 op 150) is erg breed en laag voor een beeldgenerator.
  2. *De letters staan in het midden*, niet op de stenen. Het spel lijkt daardoor meer op de oefenregels; dat is de bewuste prijs.
  3. *Fien en Jef zwaaien op het einde.* Alleen van die houding bestaat een prent van kop tot voeten.
- **Kleine keuzes bij het bouwen:**
  - De opdracht is "Typ wat je ziet.", dezelfde woorden als bij de oefenregels. "Typ de letter op de steen" klopt niet meer.
  - De slotzin is "Droge voeten! We zijn thuis." en staat op de plaats van de opdracht; de knop Verder komt op de plaats van de regel. Zo staat alles in de middenkolom (12j) en verspringt er niets (12c).
  - De plaats van de volgende steen heeft een donkere rand, niet blauw: blauw is de kleur van de wijsvinger.
  - Bij een fout krijgt de letter een stippelrand; er schudt niets (12).
  - De plaatsen waar nog een steen komt, zijn te zien als een dun stippellijntje: het kind ziet van bij het begin de drie rijen uit de doelzin.
  - De beekprent (`src/beelden/beek.webp`) is uit de app gehaald; ze blijft bewaard in `docs/beelden/prenten/spel-beek.webp`.
  - De strook is hoogstens 38% van het podium hoog. Op een lager scherm krimpt de tekening; de vlakken lopen door buiten het kader, zodat de strook gevuld blijft.
- **Tegen:** het spel lijkt meer op de oefenregels, en de getekende strook is eenvoudiger dan de prenten uit de beeldgenerator.
- **Waarop steunt dit? Eigen keuze**, als toepassing van 12 (rust), 12c (vaste zones), 12h (opdrachten) en 12j (overzicht). Het onderzoek achter 12 gaat over leren uit tekst en uitleg, niet over typen.
- **Wat ons van mening zou doen veranderen:** zegt een kind van 9 of 10 jaar dat het spel saai is, of ziet het geen verschil met de oefenregels, dan krijgt het spel een korte beloning op het einde of een kleine verandering in de strook, nooit in de tekst.
- **Nog niet gedaan:** het huis op de strook is het huis van de prenten (met een puntgevel), niet het huis met vier lagen van "Licht aan in het huis" (12e). Dat zijn nu twee huizen in de app. Niet getest op een echte Chromebook.

## 12m. Bijsturingen na de test van 28 november

Nick testte op 28 november op een groot scherm, deels met een kind. Dit zijn de fouten en tekstpunten; de vormgeving volgt in een aparte beurt met Fable (projectdocument 22).

- **Toetsenbordcheck: "In orde! Je toetsenbord typt de juiste letters."** in plaats van "Je toetsenbord klopt!". De titel bovenaan heet "Je toetsenbord nakijken" in plaats van "Klopt je toetsenbord?". Ook de wachtzin zegt nu wat er gecontroleerd wordt: "We kijken even of je toetsenbord de juiste letters typt...". Waarom: een kind vroeg "Mijn toetsenbord klopt?". Op een Chromebook leest de app de indeling meestal zelf, zodat de uitkomst meteen verschijnt; dan moet de zin zelf uitleggen wat er gebeurd is.
- **Toetsenbordcheck: een ingehouden Enter telt niet.** Een herhaalde Enter (`event.repeat`) van het vorige scherm slaat de uitkomst niet meer over. Waarom: de uitkomst verschijnt meteen, en een kind dat Enter iets te lang indrukt, zag ze anders niet.
- **Lampopdrachten: "druk eerst op Start" staat in de opdracht.** "Leg je duimen op de spatiebalk en druk eerst op Start. Gaat de lamp aan? Druk [spatie]." en hetzelfde in "Klaar voor de start". Waarom: Nick vond het niet duidelijk dat de lamp pas na Start komt (K28). Drie korte zinnen, binnen de grens van de test.
- **De lamp wacht na Start een seconde langer:** 1,9 seconde in "Duim op de spatiebalk" (was 0,9), 2,2 seconden in "Klaar voor de start" (was 1,2). De tijd tussen twee lampen blijft. Waarom: Nick vond de wachttijd goed, behalve meteen na Start: dan moet je je handen nog klaarleggen.
- **"Over de beek", slotzin: "Het is je gelukt! We zijn thuis."** in plaats van "Droge voeten! We zijn thuis." Waarom: keuze van Nick; de zin zegt rechtstreeks dat het kind het gedaan heeft.
- **De intro van les 0 in alinea's.** Een witregel in een introtekst (`\n\n` in de lesdata) wordt een nieuwe alinea in de tekstballon, met een halve regel wit ertussen. Waarom: de tekst was een blok van vijf zinnen; in drie alinea's (wie we zijn, de rijen, wat je vandaag leert) leest hij rustiger.

## 12n. Nieuwe startzin (28 november 2026)

- **Keuze:** de startzin is "Voeten plat, rug recht, schouders los, vingers thuis!". Les 0 leert "Voeten plat, rug recht, schouders los."; vanaf les 1 komt "vingers thuis!" erbij. Beslist door Nick.
- **Waarom:** de oude zin ("Voeten plat, rug recht, Fien en Jef thuis!") sprak niet aan, en "Fien en Jef thuis" klonk raar bij het hardop zeggen: twee stukjes over je lichaam, en dan plots twee figuurtjes zonder werkwoord. De nieuwe zin heeft vier keer hetzelfde patroon (een lichaamsdeel en hoe het moet) en loopt van onder naar boven door het lichaam. De volledige redenering, met de varianten die we niet kozen, staat in projectdocument 08 (7.4).
- **Wat veranderde:** `startzin` en `houding.zeg` in teksten.json; in les 0 het doel, de klassikale stap, de beschrijving van "Klaar voor de start" en de tip; in les 1 de stap "De hele startzin" en de tip ("Vingers thuis" voor de startpositie); in les 2 de stap "Startzin en opwarmen"; de stijlgids (wat "thuis" betekent) en de testlijst.
- **Wat bleef:** "Dan zijn Fien en Jef thuis" (intro van les 1) en "Fien en Jef blijven thuis" (les 2 tot 4). Die zinnen leggen uit wat "thuis" is: de wijsvingers op de bultjes.
- **Nog niet aangepast:** de afdrukbare houdingskaart op het ontwerpcanvas, waar de startzin bovenaan staat (op de prent zelf staat geen tekst), en de bewegingspauze, die nog niet in de lesdata zit (13c in de takenlijst). docs/08 en docs/11 in deze map zijn oude kopies; de projectdocumenten zijn de actuele versie.
- **Waarop steunt dit? Eigen keuze**, na het hardop proberen door Nick. Nog te toetsen bij een kind van 9 of 10 jaar en in de klastest.


## 12o. Nieuwe Fien en Jef: het blad met zes houdingen (28 november 2026)

- **Keuze:** de figuren in de app komen nu uit `docs/beelden/fien-en-jef-zes-houdingen.png`: de eerste stripstijl van ChatGPT, slanker en ouder. Alleen de prenten in `src/beelden` zijn vervangen; de indeling van de schermen is niet veranderd.
- **Waarom nu:** Nick wil de nieuwe figuren al zien bij de test op een Chromebook (30 november). De rest van de opdracht `docs/opdrachten/2026-11-28-vormgeving-na-test.md` (rijen benoemen, rust en overzicht, schalen) blijft voor na die test. Punt 1 van die opdracht is hiermee gedaan.
- **Waarom deze figuren:** Nick vond deze stijl mooier en beter passen bij kinderen van 9 tot 12 jaar (projectdocument 22).
- **Hoe (`scripts/knip-figuren.py`):**
  - het script zoekt de twaalf figuren zelf op het blad, aan de lege kolommen ertussen;
  - de roomwitte achtergrond wordt doorzichtig, ook tussen paardenstaart en nek; het koele wit van schoenen, ogen en tanden blijft; het lichte randje rond de zwarte lijn gaat weg, zodat er geen wit randje staat op het gras van de strook;
  - elke houding krijgt dezelfde lichaamslengte en dezelfde voetlijn, en Fien en Jef houden hun verhouding van het blad (Jef is iets groter). Zo verspringt er niets als een houding wisselt (K20);
  - "zwaai" is de hele figuur; de vijf andere houdingen zijn afgesneden op de helft van de prent (ter hoogte van de zak van de trui), zoals de vorige figuren, omdat de zones naast de oefening daarvoor gemaakt zijn;
  - "trots" is nu een eigen houding en geen kopie van "duim" meer.
- **Wat opvalt:** de nieuwe figuren hebben een kleiner hoofd, dus de gezichten naast de oefening zijn kleiner dan vroeger. Groter tonen vraagt een andere indeling; dat hoort bij de opdracht voor na de Chromebook-test (Fien en Jef groot in het midden).
- **Waarop steunt dit? Eigen keuze** (oordeel van Nick), te toetsen in de klastest: spreekt de stijl kinderen aan?


## 12p. Rust en overzicht, fase 2, en schalen als dia (28 november 2026)

**Steunt op:** eigen keuze, na de test van Nick op 28 november (groot scherm, deels met een kind). Opdracht: `docs/opdrachten/2026-11-28-vormgeving-na-test.md`. Regels: `docs/stijlgids.md`, deel 10. Nick vroeg om alles nu al te bouwen, zodat hij het op 30 november in een keer op een Chromebook kan testen; er is dus geen mockup vooraf gemaakt.

**Wat Nick zag:** te veel witruimte, en wat bij elkaar hoort stond ver uit elkaar: Fien en Jef helemaal links, de knop helemaal rechts, het midden leeg.

**Per scherm: wat en waarom**

- **Slotschermen** (einde van een les, einde van extra oefenen, "Je was al bezig met deze les"): Fien en Jef groot in het midden, hun zin in een tekstballon erboven, de knoppen even breed eronder (`slotscherm()`). Waarom: de zin is wat Fien en Jef zeggen, dus hij hoort bij hen; even brede knoppen lezen als een rij keuzes. Een dunne lijn onder de figuren, omdat ze ter hoogte van hun trui afgesneden zijn (er is nog geen prent van hen samen).
- **Het toetsenbord is weg op een slotscherm**, en de kaart vult het scherm. Dit verandert 12c, waar de plaats van het toetsenbord leeg bleef. Waarom: de onderste helft van het scherm was leeg, en Fien en Jef konden niet groot staan. Een slotscherm is een nieuw scherm: er verspringt niets tijdens een oefening. Goedgekeurd door Nick op 28 november 2026.
- **Toetsenbordcheck:** dezelfde bouwsteen als een slotscherm (`slotscherm()`), met het toetsenbord erbij. Fien staat in het midden, wat ze zegt staat in een tekstballon erboven, de knop Verder eronder. Bij "In orde!" steekt ze groot de duim op. Moet het kind zelf een toets zoeken, dan staat die toets groot naast Fien. Niet in orde: de uitleg voor de leerkracht staat naast Fien.
- **Intro van les 1:** bovenaan twee losse zinnen, Fien en Jef groot in het midden met elk een eigen tekstballon ernaast (het staartje wijst naar wie spreekt), "Vandaag leer je de f en de j." boven de knop Verder. De lestekst staat daarvoor in stukken in de lesdata (`tekstBoven`, `fien`, `jef`, `tekstOnder`). Dit is een algemene introvorm: elke les mag ze gebruiken; zonder die velden valt de intro terug op een tekst in een tekstballon. Waarom: de tekst was een blok van zes zinnen; nu zie je wie wat zegt. De tekstballonnen staan naast de figuren en niet erboven: zo blijft er hoogte voor grote figuren, ook op een Chromebook.
- **Intro van les 0:** de woorden zolder, woonkamer en kelder staan in de lege randtoets links van elke rij op het schermtoetsenbord (Tab, de hoofdlettertoets, Shift), alleen in deze intro. De lesdata zet het aan (`"rijnamen": true` in het intro-blok); de code test nergens op het nummer van een les. Waarom: een kind vroeg "Wat is de bovenste rij?"; nu staat het woord naast de rij zelf. Er knippert niets (K16). Fien en Jef en het huis zijn iets groter; het geheel blijft een groep in het midden.
- **"Licht aan in het huis":** Fien en Jef staan met hun tekstballon vlak links naast het huis, en samen staan ze in het midden van de kaart. De knop Verder komt op het einde op de plaats van de opdracht; zo is er rechts geen lege zone meer nodig. De slotzin ("Alle lichten branden! Goed gedaan!") staat in de tekstballon van Fien en Jef. De tekening begint links iets vroeger (viewBox), zodat de blauwe hulprand rond het woordvakje nergens afgekapt wordt.
- **"Klaar voor de start":** Fien en Jef staan vlak naast de lamp. De lamp blijft in het midden, zoals bij "Duim op de spatiebalk".
- **"Over de beek":** de doelzin staat direct boven Fien en Jef in de strook, met het staartje naar hen, even groot als de andere tekstballonnen. De plaats van het staartje volgt uit de maat van de strook, ook als die krimpt. Op het einde staat de slotzin op dezelfde manier boven Fien en Jef bij hun huis; de knop Verder blijft op de plaats van de regel.
- **Startscherm:** de bovenbalk heeft drie blokken: links het merk (een huisje met de toetsen f en j, en de naam Tokkeldorp), in het midden de startzin, rechts de knoppen. Fien en Jef zijn groter en hun tekstballon staat er altijd vlak boven (het vak van de figuren is nooit hoger dan de figuren zelf).
- **Korte eindoefening (aanmoediging):** gebruikt nu ook de opbouw "midden", zoals de intro.

**Bouwstenen, geen uitzonderingen (vraag van Nick):** niets is gebouwd als losse uitzondering voor les 0 of les 1, zodat een volgende les vooral lesdata is. De bouwstenen en hoe je ze gebruikt, staan in `docs/stijlgids.md`, deel 10 ("Bouwstenen voor een nieuwe les"): de intro met een tekst of in stukken, de rijnamen, `slotscherm()` (einde van een les, einde van extra oefenen, de vraag om verder te gaan en de toetsenbordcheck), de opbouw "midden", de oefenkaart met een doelzin, en het spelsjabloon. `tests/inhoud.test.ts` controleert de velden van de intro.

**Schalen als een dia**

- **Keuze van Nick (28 november):** het ontwerp blijft 1366 x 768. Op een groter venster schaalt het hele scherm in dezelfde verhouding mee tot het venster gevuld is (schaal = de kleinste van breedte / 1366 en hoogte / 768); wat overblijft, heeft de achtergrondkleur.
- **Waarom:** thuis ziet een kind hetzelfde als op school, alleen groter; er verspringt niets (K20); we testen op een maat.
- **Nooit kleiner dan 1.** Op een Chromebook is het venster lager dan 768 (adresbalk, tabbladen). Daar blijft alles zoals het was: de indeling past zich aan de hoogte aan (12b). Ook een venster dat alleen breder of alleen hoger is dan het ontwerp, krijgt schaal 1.
- **Techniek:** de app krijgt de vaste ontwerpmaat en wordt met een CSS-transform vergroot en in het midden gezet (`src/weergave/schaal.ts`, `src/stijl.css` onderaan). Waarom een transform en geen `zoom`: de indeling wordt altijd op 1366 x 768 berekend, dus een regel breekt op een groot scherm op exact dezelfde plaats. Klikken, focus en het toetsenbord merken niets van een transform.
- **Gevolg voor de stijl:** `vh` en `vw` zijn vervangen door `var(--vh)` en `var(--vw)`; bij het schalen zijn dat vaste maten van het ontwerp. Het scherm voor de leerkracht scrolt dan binnen de dia.
- **Test:** `tests/schaal.test.ts` (de regel). Met Chrome nagekeken op 1366 x 768, 1366 x 650, 1280 x 600, 1920 x 1080 en 2560 x 1300: geen schuifbalk, niets afgekapt; op 1366 x 768 zijn de schermen pixel voor pixel gelijk aan voor het schalen; op een groot scherm werken een muisklik, Enter, de spatiebalk en het scrollen van het leerkrachtscherm.

**Tegen:**
- Op het einde van een spel is de plaats van de opdracht leeg (bij "Over de beek") of staat daar de knop Verder (bij "Licht aan"). De knop Verder staat dus niet op elk scherm op dezelfde plek.
- De slotzin van een spel staat kleiner (in een tekstballon) dan vroeger (als opdracht).
- Een slotscherm heeft geen toetsenbord: de overgang van de eindoefening naar het slot is een groter verschil dan vroeger.
- Op een heel groot scherm worden de prenten van Fien en Jef vergroot; ze zijn 300 tot 360 beeldpunten hoog en kunnen daar iets zachter ogen.
- Niet getest op een echte Chromebook.

**Wat ons van mening zou doen veranderen:** mist een kind op de Chromebook de knop Verder bovenaan bij "Licht aan", of zoekt het de slotzin van een spel, dan gaat de slotzin terug naar de plaats van de opdracht. Vindt Nick het slotscherm zonder toetsenbord te anders, dan komt de lege plaats terug (een regel in de stijl).

## 12q. Naam Tokkelaar, logo, icoon en slogan (28 november 2026)

Beslist door Nick; de volledige redenering staat in projectdocument 25 (N1 tot N5).

- **Naam:** de methode heet **Tokkelaar**. Tokkeldorp is het deel voor het vierde leerjaar. In de app: `app.titel` is "Tokkelaar", de ondertitel begint met "Tokkeldorp", en de titel van het tabblad is "Tokkelaar · typcursus op Belgisch AZERTY". Waarom: een naam en een logo voor alles (dorp, stad, diploma), en de naam zegt wat het kind wordt.
- **Logo in de bovenbalk van het startscherm:** de prent `src/beelden/logo-tokkelaar.webp` (640 px breed, doorzichtige achtergrond) vervangt het getekende huisje met de toetsen f en j en de naam in tekst. Het logo toont het woord tokkelaar met Fien en Jef in een huisje op de twee k-toetsen. De naam staat als alt-tekst in de `h1`, voor schermlezers. De functie `merkteken()` en haar stijlen zijn verwijderd.
- **Icoon:** `src/beelden/icoon-tokkelaar.png` (192 px) is het icoon van het tabblad, in plaats van het blauwe vakje met "FJ".
- **Bronbestanden:** de prenten op volle grootte staan in `docs/beelden/logo/` (uit ChatGPT, chat "Logovoorstellen Tokkeldorp"). Het zijn prenten, geen vectoren; voor drukwerk is een nagetekende versie nodig.
- **Slogan "Klaar? Tokkelen maar!":** sluit de startzin af. Op het startscherm staat hij op een tweede regel onder de startzin (tekst `slogan`). Op het eerste scherm van elke les (blok 0, niet bij extra oefenen) heet de knop "Tokkelen maar!" (tekst `knop.tokkelen`, soort `"les"` in `toonEnter`). Alle andere knoppen blijven Verder of Start. Waarom: de startzin somde vier dingen op zonder slot; de slogan is vraag en antwoord (de leerkracht zegt "Klaar?", de klas antwoordt) en rijmt op de naam. Alleen bij het begin van een les: anders verliest de zin zijn kracht, en een woord betekent altijd hetzelfde (K26).
- **Lesdata:** de klassikale start van les 1 en les 2 noemt de vraag en het antwoord. Les 0 leert de startzin nog zonder "vingers thuis" en zonder slogan; de knop op het eerste scherm heet daar wel al "Tokkelen maar!".
- **Bovenbalk op een smal scherm:** de knoppen staan nu altijd rechts (`grid-column: 3`), ook als de startzin wegvalt onder 1180 px. Vroeger schoven ze dan naar het midden.
- **Niet veranderd:** de schermindeling (K20). De grote Fien en Jef op het startscherm kwamen toen nog uit het blad met zes houdingen; sinds 12r komen ze uit de nieuwe reeks.
- **Tegen:** het logo is een rasterprent en wordt in de bovenbalk klein getoond; de figuren in het logo en de grote figuren eronder zijn niet uit dezelfde reeks prenten.
- **Waarop steunt dit? Eigen keuze** (het oordeel van Nick). Te toetsen in de klastest: antwoordt de klas vanzelf op "Klaar?", en denkt niemand bij het logo aan kinderopvang?


## 12r. Fien en Jef uit twaalf losse prenten (28 november 2026)

- **Keuze:** de figuren in de app komen nu uit twaalf losse prenten (`docs/beelden/figuren/`, per kind zes houdingen), door Nick aangeleverd als de nieuwe reeks. Ze vervangen de prenten die uit het blad met zes houdingen geknipt waren (12o). De houdingen en hun namen zijn dezelfde; de indeling van de schermen is niet veranderd.
- **Waarom:** het logo van Tokkelaar toont de slankere, oudere Fien en Jef (12q). Met deze reeks staan er op het startscherm geen twee soorten figuren meer. De losse prenten zijn ook veel groter (1024 x 1536 per figuur, tegenover ongeveer 150 x 330 op het blad), dus scherper.
- **Hoe (`scripts/maak-figuren.py`, vervangt `scripts/knip-figuren.py`):**
  - de bronprenten zijn al doorzichtig; het script snijdt ze alleen bij tot op de figuur;
  - elke houding krijgt dezelfde lichaamslengte en dezelfde voetlijn als de andere houdingen van hetzelfde kind, zodat er niets verspringt als een houding wisselt (K20);
  - Fien is iets kleiner dan Jef, in dezelfde verhouding als in de vorige reeks (350 op 360). De bronprenten zijn apart gemaakt en leggen die verhouding niet vast;
  - "zwaai" is de hele figuur; de vijf andere houdingen zijn op de helft afgesneden (ter hoogte van de zak van de trui), zoals voordien;
  - de prenten zijn dubbel zo groot als voordien (720 en 600 pixels hoog in plaats van 360 en 300). Waarom: sinds het scherm meeschaalt als een dia (12p) werden de kleine prenten op een groot venster of op het bord wazig. Samen wegen de twaalf prenten ongeveer 330 kB (voordien ongeveer 170 kB).
- **"Over de beek":** de strook rekende met de breedte van de oude zwaaiprenten. Die staat nu als twee constanten bovenaan (`FIEN_BREEDTE`, `JEF_BREEDTE` in `src/spellen/beek-strook.ts`); pas ze aan als de prenten veranderen.
- **Tegen:** de bronprenten zijn twaalf aparte tekeningen, dus kleine verschillen tussen houdingen (lijndikte, tint) zijn mogelijk. De pagina laadt ongeveer 160 kB meer.
- **Waarop steunt dit? Eigen keuze** (het oordeel van Nick), te toetsen in de klastest: spreekt de stijl kinderen aan?


## 12s. Merk Fien en Jef: naam, logo en icoon (28 november 2026)

Beslist door Nick; de volledige redenering staat in projectdocument 27 (M1 tot M5). Dit vervangt de naam Tokkelaar en het logo met het huisje uit 12q. De slogan en de knop "Tokkelen maar!" uit 12q blijven.

- **Waarom een andere naam:** "Tokkel" is een ingeschreven Benelux-merk voor educatieve software voor kinderen en cursussen (projectdocument 26). Tokkelaar bevat dat hele merk.
- **Naam:** de methode heet **Fien en Jef**, voluit met "en". In de app: `app.titel` is "Fien en Jef" en het tabblad toont "Fien en Jef · typcursus op Belgisch AZERTY". De delen blijven Tokkeldorp en Tokkelstad (keuze van Nick); de ondertitel onder het logo begint dus nog met "Tokkeldorp".
- **Logo in de bovenbalk (tot 30 november 2026, zie punt 20):** `src/beelden/logo-fien-en-jef.webp` (640 px breed, doorzichtig), de liggende versie: Fien en Jef leunen op twee schuine witte toetsen F en J, met ernaast de naam en in het blauw "fijn en juist". Geen huis meer. Waarom: een witte f op een blauw vlak leek op het icoon van Facebook, en twee kinderen onder een dak deden aan kinderopvang denken (projectdocumenten 25 en 27).
- **Icoon (tot 30 november 2026, zie punt 20):** `src/beelden/icoon-fien-en-jef.png` (192 px): de twee toetsen met de hoofden erboven.
- **Bronbestanden:** `docs/beelden/logo/` bevat het hoofdlogo (naam onder de groep), de liggende versie en het icoon op volle grootte. De beelden van Tokkelaar blijven er als geschiedenis; uit `src/beelden/` zijn ze verwijderd.
- **"fijn en juist"** staat alleen in het logo zelf, niet als losse tekst in de app. De regel onder de startzin blijft "Klaar? Tokkelen maar!".
- **Tegen:** de kinderen in het logo zijn ouder getekend (11 tot 12 jaar) dan de twaalf prenten in de app; het logo staat klein in de bovenbalk.
- **Waarop steunt dit? Eigen keuze** (het oordeel van Nick), na de merkcontrole. Geen advies van een jurist.

## 12t. Fouten na een test als drie soorten kinderen, en les 2 tot 5 voorlopig open (28 november 2026)

Fable speelde les 0 en 1 door op 1366 x 768 als een kind dat alles leest, een kind dat niets leest en op de toetsen ramt, en als nalezer met de code ernaast. Daarbij kwamen opmerkingen van Nicks zoon en vader. Alles hieronder is een fout of een kleine keuze; er is niets aan de vormgeving veranderd.

- **Een slotscherm slokt geen toets meer op.** Na de laatste letter van een oefening stond het slotscherm er meteen, met de focus op de hoofdknop. Een spatie of Enter die het kind nog typte, koos die knop: de sterren waren weg voor het kind ze zag, en een rammend kind mislukte twee keer in enkele seconden. Nu kiest een spatie nooit een knop op een slotscherm, telt een ingehouden Enter niet, en komt de focus pas na 0,7 seconde (`app.ts`, `slotscherm()`).
- **De eindoefening begint na Start (K28).** Ze beslist of de volgende les opengaat. Vroeger begon ze meteen na de vorige oefening, zodat een toets te veel al een fout was. Nu staat de opdracht eerst in een tekstballon met de knop Start.
- **Een spatie voor de eerste letter van een regel telt niet.** Kinderen typen uit gewoonte een spatie na het laatste groepje van een regel. Dat kostte in de eindoefening een ster (`typregels.ts`).
- **De korte eindoefening is niet strenger dan de gewone.** Ze telt 15 tekens: 90% liet daar maar een fout toe, de gewone versie vier. Wie de korte versie krijgt, heeft het net moeilijk. Nu mogen er altijd twee fouten, en gehaald is minstens een ster. De aanmoediging zegt niet meer "Het lukt bijna!" (dat stond er ook bij 42%) en begint niet meer met "Fien en Jef:" in hun eigen tekstballon.
- **"Zoek de toets": nooit twee keer na elkaar dezelfde toets.** Bij een herhaling verscheen de letter kort opnieuw, de getekende spatiebalk niet. Een kind van het zesde leerjaar en een volwassene merkten de herhaling niet op: het leek alsof de toets niet telde. We maken het signaal niet sterker (er zou meer bewegen), we nemen de herhaling weg (`zoekReeks`).
- **Les 0 geeft iedereen drie sterren.** Vraag van Nicks zoon: "Waarom krijg ik geen drie sterren op les 0?" Er wordt in les 0 niets gemeten, dus niemand wordt bevoordeeld; geen sterren naast de sterren van les 1 leest als "slecht gedaan". Voorstel van Nick. Makkelijk terug te draaien.
- **"Begin hier"** in plaats van "Verder waar je was" voor een kind dat nog nergens was.
- **Les 2 tot 5 staan voorlopig open.** Vraag van Nick voor de Chromebook-test van 30 november: kinderen die al kunnen typen, vliegen door les 0 en 1. Alles behalve het spel bestond al. De vier spellen (overgooien, dijk, slee, egel) gebruiken voorlopig de stapstenen van "Over de beek", met de letters of de woorden van hun les (`voorlopigSpel` in `spellen/beek.ts`). Ze heten dan ook "Over de beek" en krijgen de doelzin van de beek, want de prent is de beek (`titelVan`). De lesdata is niet veranderd: de titels, doelzinnen en beschrijvingen van de latere spellen blijven staan. Elk spel krijgt later zijn eigen strook (K22); haal het dan uit de lijst in `spellen/index.ts`.
- **Wat er nog niet in zit:** de bewegingspauze en het houdingspunt per les (13c).
- **Waarop steunt dit? Eigen vaststelling** (de test hierboven, nagespeeld voor en na de wijziging) **en eigen keuze** (twee fouten in de korte versie, drie sterren voor les 0), te toetsen in de klastest.
- **Wat ons van mening zou doen veranderen:** vinden kinderen vier keer dezelfde beek saai, dan krijgen de spellen eerst hun eigen strook. Typen kinderen bewust een spatie om een knop te kiezen en lukt dat niet, dan herbekijken we de regel voor de slotschermen.

## 12u. Les 0 is de oriëntatieles in het klein (28 november 2026)

> **Herwerkt op 1 december 2026 (punt 31).** Na de klastest van 30 november zijn "Welkom in het toetsenbordhuis", "Licht aan in het huis" en "Links, rechts, duim" uit Start gehaald. Wat hieronder over die drie stappen staat, is geschiedenis; de andere stappen gelden nog.

Opdracht van Nick. Les 0 herhaalde alleen het huis en de spatiebalk. De oriëntatieles zonder scherm (handleiding, fiche oriëntatieles) leert meer: goed zitten, het huis, vier toetsen bij naam, de bultjes voelen en droog tikken. Nu volgt les 0 in de app die les: dezelfde stappen, in dezelfde volgorde, met dezelfde woorden. Een klas die de oriëntatieles kreeg, herkent alles. Een kind thuis zonder leerkracht krijgt dezelfde les, want elke stap legt zichzelf uit.

De volgorde, de teksten en het gedrag komen uit de proefversie van Nick. Het uitzicht is dat van de app (stijlgids, deel 12).

**De acht stappen (samen ongeveer 7 minuten):**

1. **Welkom:** het huis en de namen van de rijen.
2. **Goed zitten:** staat nu vooraan, zoals in de oriëntatieles: eerst de houding, dan de toetsen. Zonder lamp: het kind gaat goed zitten en drukt op Verder. De app kan de houding niet zien, dus ze kijkt hier niets na.
3. **Je toetsenbord nakijken:** ongewijzigd.
4. **Licht aan in het huis:** 6 rondes in plaats van 9. Eerst woonkamer, zolder en kelder met de rijhulp, daarna de drie door elkaar zonder hulp. Op het einde branden alle negen ramen.
5. **Toetsenjacht** (nieuw): de spatiebalk, Enter, Backspace en Shift bij naam. Acht keer: eerst de vier met hulp op het schermtoetsenbord, daarna door elkaar, met hulp pas na een verkeerde toets.
6. **Voel de bultjes** (nieuw): ogen dicht, de twee bultjes zoeken met de wijsvingers en indrukken. Drie keer.
7. **Links, rechts, duim** (nieuw): droog tikken met de linkerwijsvinger, de rechterwijsvinger en de duim. Twaalf keer. Vervangt "Duim op de spatiebalk" en "Klaar voor de start".
8. **Goed gedaan:** het slotscherm.

**Keuzes, met voor en tegen:**

- **Elke stap is een beweging die de app kan nakijken, geen overhoring.** Voor: het kind doet wat het in de klas ook deed, en de app ziet of het lukt. Tegen: de app ziet alleen welke toets ingedrukt is, niet met welke vinger. Een kind kan de bultjes dus ook vinden door te kijken. Dat aanvaarden we: de opdracht zegt "Sluit je ogen", en de leerkracht ziet de rest.
- **Er wordt niets gemeten.** Een verkeerde toets is geen fout die telt: de app zegt kort wat er scheelt en wacht op de juiste toets. Les 1 gaat open zodra les 0 af is. Iedereen krijgt drie sterren (zie 12t); dat gebeurt nu in het slotscherm, omdat de oefening met de lamp weg is.
- **De app werkt hier met toetscodes** (de plaats van de toets), niet met het teken. De bultjes liggen op `KeyF` en `KeyJ`, de duim tikt op `Space`. Zo werkt de stap ook op een toetsenbord dat verkeerd ingesteld staat, en hoeft de app geen letter te noemen.
- **De letters f en j worden in les 0 niet genoemd.** Les 1 vertelt wie er op de bultjes woont. Daarom tonen stap 6 en 7 nooit de hulpzin met een letter ("Typ de f met je ..."). Stap 7 heeft sinds 29 november 2026 wel een hulpregel, zonder letters: "linkerwijsvinger, op het bultje", "rechterwijsvinger, op het bultje", "duim, op de spatiebalk" (zie 12y). Stap 6 heeft er geen. Op het schermtoetsenbord staan de letters wel op de toetsen, zoals op het echte toetsenbord.
- **Enter is in Toetsenjacht geen "Verder".** Enter is daar een van de vier toetsen. Pas op het einde komt de knop Verder. De laatste gevraagde toets is nooit Enter: anders zou een Enter die nog bij de oefening hoorde het slot overslaan. Een test bewaakt dat.
- **Linker en rechter Shift zijn allebei goed**, en de Enter van het cijferblok telt als Enter.
- **Het schermtoetsenbord toont in Toetsenjacht de namen van Shift, Enter en Backspace.** De Backspace-toets ligt in de cijferrij, die het schermtoetsenbord niet heeft. Alleen in deze stap staat die ene toets erbij, rechts boven Enter. Voor: het kind vindt de toets op het scherm op dezelfde plaats als op de Chromebook. Tegen: de kaart is in deze stap een rij lager dan in de andere stappen. Binnen de stap verspringt er niets.
- **De vier toetsen zijn getekend, niet getypt.** De pijl van Enter, Backspace en Shift is een tekening en geen letterteken: zo ziet ze er op elk toestel hetzelfde uit. Enter heeft de vorm van een omgekeerde L, zoals op een Belgische Chromebook.
- **Een toets die het kind indrukt, licht een halve seconde op in de volle kleur van de vinger, en dooft dan.** Alleen de juiste toets licht op: bij een verkeerde toets wijst het schermtoetsenbord de gevraagde toets aan, en dan valt alleen die op. In "Voel de bultjes" blijven de twee toetsen branden tot ze allebei gevonden zijn. Dit geldt voor stap 4 tot 7.
- **Les 1 tot 5 doen dat anders, en dat is niet veranderd:** daar krijgt een juiste toets 0,2 seconde de lichte vingerkleur (`flits`). Voor laten zoals het is: in les 1 typt het kind hele regels; kleurt elke toets een halve seconde fel, dan branden er bij een vlot kind meerdere toetsen tegelijk, naast de toets die het toetsenbord aanwijst. Tegen: twee regels in een app. **Beslissing van Nick (28 november 2026): we laten les 1 tot 5 zoals ze zijn.** We bekijken het opnieuw als de klastest toont dat kinderen het signaal in les 1 missen.
- **Een aanslag gaat nooit verloren** (12d). Een ingehouden toets telt een keer. ~~In "Voel de bultjes" staat tussen twee beurten 2,2 seconden "Gevonden! Handen in je schoot, en zoek ze opnieuw."; drukt het kind in die tijd al een toets in, dan begint de volgende beurt meteen en telt die toets mee.~~ Vervangen op 29 november 2026: tussen twee beurten telt de app af, en een toets tijdens het aftellen telt niet. Dat is een bewuste uitzondering op 12d (zie 12y).
- **In "Licht aan" blijft de hulp ook na 3 seconden wachten komen**, naast de hulp na een verkeerde toets. Zo was het (12g), en de opdracht zei "zoals nu". Een kind dat twijfelt en niets durft te drukken, krijgt zo toch hulp. Makkelijk weg te halen als Nick alleen hulp na een fout wil.
- **Twee keer na elkaar hetzelfde woord in "Links, rechts, duim"** (de volgorde heeft twee keer "Rechts" na elkaar). We laten de kaart niet knipperen (K16). De teller onderaan ("7 van 12") en de toets die oplicht tonen dat de tik geteld is. Dit is een punt voor de klastest (zie 12t: bij "Zoek de toets" merkten kinderen een herhaling niet op).
- **De lamp verdwijnt uit les 0.** De bouwsteen blijft in de code (`src/weergave/lamp.ts`, `zoek-toets` met alleen de spatiebalk), met zijn tests. Geen enkele les gebruikt hem nu nog.
- **Geen eigen klassikale start meer voor les 0.** De klassikale start van 10 minuten is vervangen door de oriëntatieles. De lesfiche op het leerkrachtscherm zegt dat en verwijst naar de handleiding.

**Hoe het gebouwd is:** vier nieuwe bloktypes in de lesdata (`houding`, `toetsenjacht`, `bultjes`, `tik`), elk met een eigen bestand in `src/blokken/`. Alle teksten staan in `les-0.json`. Het schermtoetsenbord kreeg `lichtOp`, `doof` en `toonNaamtoetsen`. De tests staan in `tests/les0.test.ts` en `tests/inhoud.test.ts`.

**Wat dit verandert voor les 1 (aangepast na het ja van Nick, 28 november 2026):** de kinderen kennen de bultjes al en hebben ze al drie keer blind gevonden. Les 1 laat ze dus niet meer ontdekken, maar herhaalt kort en brengt dan het nieuwe: wie woont er?

- **De intro in de app:** "Zoek de twee bultjes met je wijsvingers. Je kent ze al!" en "Weet je wie daar woont?" (was: "In de woonkamer heeft elk zijn eigen toets. Leg je wijsvingers op de F en de J." en "Voel je de bultjes? Dan zijn Fien en Jef thuis."). Zo sluit de intro aan op het slot van les 0: "In les 1 leer je wie er op de bultjes woont." De tekstballonnen van Fien en Jef en de zin over vandaag blijven.
- **De klassikale stap "Fien en Jef ontdekken" heet nu "Wie woont er op de bultjes?"** en duurt 2 minuten in plaats van 3: de bultjes zoeken zoals in de oriëntatieles, en dan de letters lezen. Een keer opnieuw in plaats van drie keer.
- **"Droog typen" begint met een zin die de brug maakt:** "In les 0 tikte je op Links, Rechts en Duim. Nu hebben die toetsen een naam: Fien, Jef en Spatie."
- De klassikale start van les 1 duurt zo 9 minuten in plaats van 10.
- **Het oplichten van een toets in les 1 tot 5 is niet veranderd** (0,2 seconde, lichte vingerkleur): beslissing van Nick, zie hierboven.

- **Waarop steunt dit?** De regel "een beweging die je kan nakijken, geen overhoring" komt uit de opdracht van Nick, die verwijst naar Snyder e.a. (2014). De rest is **eigen keuze**, in de lijn van de eerdere beslissingen (12c, 12d, K26, K27), en te toetsen in de klastest.
- **Wat ons van mening zou doen veranderen:** duurt les 0 in de klas veel langer dan 7 minuten, dan gaan er rondes af. Drukken kinderen in "Voel de bultjes" gewoon met open ogen, dan is de stap een herhaling van de klas en geen oefening: dan bekijken we of ze korter kan. Merken kinderen bij twee keer "Rechts" niet dat hun tik telde, dan passen we de volgorde aan.

## 12v. Tijd per les op het leerkrachtscherm (28 november 2026)

- **Keuze:** de app meet hoe lang een kind over elke les en over elke stap doet, en toont dat op het leerkrachtscherm in de tabel "Tijd per les (laatste keer)": per les de actieve tijd, de stille tijd en de geplande tijd, per stap de actieve tijd met de geplande tijd eronder, en de laatste beurt extra oefenen. Gevraagd door Nick, zodat hij er per Chromebook een foto van kan nemen.
- **Waarom:** de lessen zijn ontworpen voor ongeveer 15 minuten online, met oefenregels afgemeten op een rustig tempo van 25 tekens per minuut (les 1 tot 3) en 28 tekens per minuut (les 4 en 5); zie projectdocument 10. Dat is een schatting die nog nooit gemeten is. De meting toetst het ontwerp, niet het kind: duurt een stap veel langer dan gepland, dan is die stap te lang of te moeilijk. Nick vroeg ook of lessen met meer letters vanzelf langer duren; de lessen zijn net zo ontworpen dat ze ongeveer even lang duren, en de meting toont of dat klopt.
- **Actief en stil:** een tussenpoos van meer dan een minuut zonder toets of klik, en de tijd dat het tabblad verborgen is, tellen als "stil". De rest is "actief". Zo vertekent een kind dat even weg is de meting niet. De grens van een minuut is een eigen keuze (een kind dat traag leest, heeft geen minuut nodig voor een opdracht); bij te sturen als de klastest iets anders toont.
- **Wat telt:** de tijd loopt van de eerste stap die het kind echt doet (dus na de vraag "verdergaan of opnieuw") tot het slotscherm; het slotscherm zelf telt niet mee. Een doorloop wordt bewaard zodra het kind bij het slotscherm komt. Doet het daarna de eindoefening opnieuw, dan telt die tijd mee bij de eindoefening en vervangt de nieuwe stand de oude. Stopt een kind halverwege (knop "Lessen"), dan wordt die doorloop niet bewaard. Begon het kind met "verdergaan", dan staat er "vanaf stap ...".
- **Waar en voor wie:** alleen op het leerkrachtscherm (Ctrl + Shift + L). Het kind ziet het nooit, net zoals de snelheid. Alles blijft in de browser van dit toestel; er wordt niets doorgestuurd. Een kind per Chromebook, anders lopen de metingen door elkaar.
- **Technisch:** `src/logica/tijden.ts` (de meter met een klok die de tests zelf vooruitzetten, het bewaren, het inlezen). In de voortgang een nieuw veld `tijden`, hoogstens 60 metingen; oudere gegevens zonder dat veld krijgen een lege lijst, het versienummer blijft 2. Het lesscherm (`src/schermen/les.ts`) geeft elke toets, klik, stapwissel en wissel van zichtbaarheid door aan de meter. De tabel schuift zijwaarts op een smal scherm, maar past op een Chromebook (1366 x 768) in een keer.
- **Tests:** `tests/tijden.test.ts` (actief en stil, verborgen tabblad, het slotscherm, verdergaan, een nieuwe poging, bewaren, kapotte gegevens) en `tests/tijden-les.test.ts` (een doorloop van het lesscherm bewaart de tijd bij de afsluiter).
- **Waarop steunt dit? Eigen keuze** (vraag van Nick). Het is een meting, geen didactische keuze.
- **Wat ons van mening zou doen veranderen:** blijken de stille tijden in de klas vaak net boven of onder een minuut te liggen, dan passen we de grens aan.

## 12w. Een opdracht bovenaan, "terug naar je plek" bij het toetsenbord (29 november 2026)

Opdracht: `docs/opdrachten/2026-11-29-terug-naar-je-plek.md`. Mockup die Nick zag en goedkeurde: https://claude.ai/artifact/YE4EWJA59W4u5dmeifG93B . Te testen op een Chromebook op maandag 30 november.

- **Wat was er mis?** In "Zoek op de zolder" (les 3) stond bovenaan: "Druk op de letter die je ziet. Is het een letter van de zolder, ga dan meteen terug naar je plek." Nick vond dat te veel; de regel ging verloren. Twee soorten informatie op een plek (wat je doet, en hoe je vinger beweegt), een voorwaarde die het kind bij elke letter moet nagaan, en een zin die er ook staat bij letters waar niets terug moet. De hulpzin onder het toetsenbord zag Nick zelfs niet.
- **De opdracht bovenaan is een handeling, kort en overal dezelfde.** In "Zoek de toets" van les 2, 3, 4 en 5 staat alleen: "Druk op de letter die je ziet." Les 1 verandert niet (stopregel).
- **De hulpzin staat boven het toetsenbord, vlak onder de kaart** (voorstel B in de mockup, beslist door Nick), vet (Andika 700) en op een regel. Dat geldt voor elk scherm met de hulpzin, in alle lessen. De regel houdt altijd zijn hoogte, ook als hij leeg is: niets verspringt (K20). De witte kaart is daardoor op een Chromebook 8 px lager dan vroeger.
- **De regel staat in de hulpzin, alleen wanneer hij nodig is.** De app beslist, niet het kind:
  - middelvinger, ringvinger of pink op de zolder of in de kelder: "Typ de e met je linkermiddelvinger. Dan terug naar de d." (de toets van die vinger in de woonkamer);
  - wijsvinger weg van het bultje (g en h, later r, t, y, u, v, b, n): "Typ de g met je linkerwijsvinger. Dan terug naar het bultje.";
  - een toets waar de vinger woont (q, s, d, f, j, k, l, m) en de spatiebalk krijgen niets extra.
- **Vaste eerste kaarten** (beslist door Nick: na het oefenbord in de klas nog eens inoefenen, om het teruggaan te automatiseren). Het veld `begin` in de lesdata:
  - les 3: d e d e d e d, dan k i k i k i k;
  - les 5: f g f g f g f, dan j h j h j h j;
  - daarna 10 willekeurige kaarten zoals vroeger; samen 24 kaarten, ongeveer 2 minuten (les 3 had er 20, les 5 had er 12 en stond op 1 minuut).
  - Waarom eindigen op de toets in de woonkamer: de laatste beweging is dan de terugkeer. Waarom eerst apart en dan gemengd: projectdocument 29. Les 2 en 4 krijgen geen vaste reeks: daar verlaat geen vinger zijn plek.
- **Vervallen op 29 november 2026, zie 12x.** ~~Na een juiste letter waarbij de vinger zijn plek verliet, krijgt zijn toets in de woonkamer kort een rand~~ in de vingerkleur (`toetsenbord.toonPlek`, klasse `plek`). De toets blijft wit; na ongeveer een halve seconde is de rand uitgedoofd. Er beweegt niets.
  - Gevuld betekent "druk hier" (de volgende toets, blijft tot het kind drukt), een rand betekent "hier woont je vinger". Zo zijn er nooit twee gevulde toetsen tegelijk (K20).
  - Is de toets in de woonkamer zelf de volgende kaart (in de vaste reeks is dat altijd zo: na de e komt de d), dan is ze al gevuld met een ring. Er komt dan niets bij. De losse rand zie je dus alleen in het willekeurige deel en in de oefenregels.
  - Alleen als de hulp voor die letter in beeld stond toen het kind drukte. Staat de hulp uit (instelling "hulp pas na een fout"), of bouwt ze later per toets af (K17), dan verdwijnt ook de rand.
  - Het geldt overal waar de hulpzin staat: ook in de oefenregels, de eindoefening en "Over de beek".
- **Een aanslag gaat nooit verloren:** de rand is alleen beeld. De volgende toets telt meteen, ook terwijl de rand er nog staat.
- **Technisch:** `terugNaar` en `thuistoets` in `src/logica/indeling.ts` (de regel), `src/weergave/hulpzin.ts` (de zin), `zoekReeks(..., begin)` in `src/logica/reeksen.ts`, `toonPlek` in `src/weergave/toetsenbord.ts`, de klasse `.toets.plek` in `src/stijl.css`. Het lesscherm (`src/schermen/les.ts`) onthoudt voor welke toets de hulp in beeld staat en toont de rand bij elke juiste toets.
- **Tests:** `tests/terug-naar-je-plek.test.ts`.
- **Waarop steunt dit? Eigen keuze**, toepassing van K16 (rust), K20 (woord en beeld kloppen, niets verspringt) en K26 (opdrachten). Kanttekening: onderzoek naar motorisch leren raadt aan de aandacht op een doel buiten het lichaam te richten (projectdocument 13, B5); "terug naar de d" doet dat (een toets), "terug naar je plek" minder. Niet opgezocht voor typen bij kinderen.
- **Wat ons van mening zou doen veranderen:** drukken kinderen na een letter van de zolder vaker de toets van de woonkamer terwijl er een andere letter gevraagd was (te zien in de metingen per toets: de verkeerd gedrukte toets), dan laten we de rand weg.
- **Niet in deze opdracht:** de tekstballon van Fien en Jef bij de oefenregels blijft de plek voor tips ("Je middelvinger gaat naar de zolder en komt meteen terug."). Les 6 tot 16 volgen dezelfde regel als ze gebouwd worden; de code is er al klaar voor.

## 12x. Geen rand meer op de toets in de woonkamer (29 november 2026)

Beslist door Nick, kort na pull request 27: "Dit maakt het scherm veel te druk en er geven te veel toetsen licht." De rand uit 12w is weg.

- **Wat was er mis?** Na een juiste letter van de zolder kon het toetsenbord drie dingen tegelijk tonen: de nieuwe toets die moet komen (gevuld, met een ring), de toets die het kind net indrukte (kort licht, `flits`) en de toets in de woonkamer (de rand). Nick: "Dat is teveel en neemt weg van de eenvoud en duidelijkheid." Dat botst met K20: een signaal tegelijk.
- **Wat blijft uit 12w:** de korte opdracht bovenaan, de hulpzin boven het toetsenbord met "Dan terug naar de d." of "Dan terug naar het bultje.", en de vaste eerste kaarten in les 3 en 5 (d e d e d e d, k i k i k i k; f g f g f g f, j h j h j h j). Het teruggaan zelf wordt nu alleen in woorden gezegd, en ingeoefend met de vaste reeks.
- **Wat weg is:** `toetsenbord.toonPlek`, de klasse `.toets.plek` en de animatie `plek-dooft`, en het onthouden van de toets met hulp in `src/schermen/les.ts`. `terugNaar` en `thuistoets` blijven: de hulpzin gebruikt ze.
- **Tests:** in `tests/terug-naar-je-plek.test.ts` vervangt een test (geen `.toets.plek` in les 2, 3 en 5) de drie tests over de rand.
- **Ook weg in les 1 tot 5: het korte oplichten van een juist gedrukte toets** (`flits`, 0,2 seconde de lichte vingerkleur), in "Zoek de toets", de oefenregels, de eindoefening, extra oefenen en "Over de beek". Beslist door Nick op voorstel van Claude; dit vervangt de keuze van 28 november om het oplichten in les 1 tot 5 te houden (12u). Waarom:
  - Op het moment van het oplichten is de volgende toets al aangeduid: er stonden dus altijd twee toetsen tegelijk in het licht (K20).
  - Het kind ziet op het scherm al dat de toets juist was: de kaart verandert, de regel schuift verder, er komt een steen bij.
  - Elk lichtje op het toetsenbord trekt de ogen naar beneden, terwijl we willen dat kinderen naar de oefenregel kijken (projectdocument 13, B3).
  - Les 0 houdt zijn oplichten in de vingerkleur (`lichtOp`) en de toetsenbordcheck zijn `flits`: daar is het oplichten de oefening zelf, er is geen letter om te lezen.
  - Wat ons van mening zou doen veranderen: zeggen kinderen bij de test dat ze niet weten of hun toets telde.
- **Waarop steunt dit? Eigen keuze** (vaststelling van Nick), toepassing van K20 en K27.

## 12y. De thuisregel, en vier bijsturingen aan les 0 (29 november 2026)

Opmerkingen van Nick op les 0 (projectdocument 35, 29 november 2026). Hij keurde alle zinnen hieronder goed. De leerkracht van het vierde leerjaar gaat er op 30 november mee aan de slag.

### De thuisregel

- **Wat:** "Elk kind moet thuis, zonder leerkracht, alle opdrachten in de app begrijpen. Dan begrijpt het ze in de klas ook zonder hulp van de juf." De zes punten van de uitwerking staan in de stijlgids, deel 9: wat, waarmee, waar; alleen verwijzen naar wat op het scherm staat en benoemd is; een nieuw woord uitleggen de eerste keer; geen tekst lezen met de ogen dicht; een tijdelijke zin blijft lang genoeg staan; "vraag het aan je juf of meester" is nooit de enige hulp.
- **Waarom (voor):**
  - De cursus is er voor alle scholen, en kinderen oefenen ook thuis. Daar is geen leerkracht die een onduidelijke zin uitlegt.
  - Het is de strengste lezer. Wat een kind alleen thuis begrijpt, begrijpt het in de klas ook. De leerkracht moet dan niet bij 25 kinderen dezelfde zin uitleggen.
  - Les 0 beloofde het al (12u: "elke stap legt zichzelf uit"), maar niemand keek het na met die bril. De testers van 27 november liepen vast op opdrachten die voor de maker duidelijk waren (K26).
  - De regel is na te kijken: lees elke nieuwe of gewijzigde opdracht als "een kind van 9 dat alleen thuis zit".
- **Waarom niet (tegen):**
  - De opdrachten worden langer. "Tik met de vinger die je ziet." was een zin van zeven woorden; de nieuwe opdracht telt drie zinnen. Een kind dat traag leest, heeft daar meer werk aan. K26 houdt de grens op drie korte zinnen.
  - Meer tekst op het scherm botst met de rust van K27. Daarom staat wat bij een kaart hoort in de hulpregel, en niet in de opdracht.
  - Een regel die je alleen door lezen kan nakijken, hangt af van wie leest. Een volwassene weet nooit zeker wat een kind van 9 begrijpt.
- **Waar de regel over gaat:** het begrijpen van de opdrachten in de app. De klassikale start en het oefenbord met de leerkracht blijven: de regel zegt niet dat de leerkracht overbodig is.
- **Toegepast op:** de vier bijsturingen hieronder, in les 0. De andere lessen zijn nog niet nagelezen met deze regel.
- **Waarop steunt dit? Eigen keuze** (Nick), te toetsen in de klastest.
- **Wat ons van mening zou doen veranderen:** lezen kinderen de langere opdrachten niet meer (ze drukken meteen en lopen dan vast), dan moet de uitleg uit het beeld komen in plaats van uit meer woorden. Vragen kinderen in de klas bij een opdracht even vaak hulp als voordien, dan helpt de regel niet en bekijken we die opdracht opnieuw.

### De vier bijsturingen

1. **Toetsenjacht, de zin bij Enter:** "Met Enter ga je verder. In een tekst begint Enter een nieuwe regel." (was: "Enter begint een nieuwe regel.").
   - Waarom: het kind gebruikt Enter in de app al van het eerste scherm om verder te gaan. Een nieuwe regel heeft het in de app nog nooit gezien. De zin begint nu bij wat het kind kent, en zegt dan waar de andere betekenis geldt.
   - De zin past op drie regels in de tekstballon (nagekeken op 1366 x 768): er verspringt niets.
2. **Voel de bultjes, aftellen tussen twee beurten.** Na de twee bultjes staat er een seconde "Gevonden!". Dan op dezelfde plek "Handen in je schoot" met een groot cijfer eronder: 3, 2, 1, elk een seconde. Dan "Ogen dicht. Zoek de bultjes.", en die zin blijft staan tot het kind de twee bultjes gevonden heeft.
   - Wat was er mis: "Gevonden! Handen in je schoot, en zoek ze opnieuw." stond er 2,2 seconden, en een toets brak die pauze meteen af. Een kind dat de handen op het toetsenbord liet, zag de zin dus amper en zocht de bultjes nooit echt opnieuw. Het wist ook niet wanneer het opnieuw mocht beginnen.
   - Voor: het kind weet wat het doet (handen weg), hoe lang (het cijfer) en wanneer het opnieuw begint. "Ogen dicht. Zoek de bultjes." blijft staan: het kind bepaalt zelf wanneer het klaar is (thuisregel, punt 5).
   - Tegen: de stap duurt ongeveer 4 seconden langer (twee keer 4 seconden wachten in plaats van twee keer 2,2). Een kind dat vlot is, moet wachten.
   - **Een toets tijdens "Gevonden!" of het aftellen telt niet.** Er verschijnt "Eerst je handen in je schoot.", het aftellen loopt verder en begint niet opnieuw. **Dat is een bewuste uitzondering op 12d** ("een aanslag gaat nooit verloren"): hier is het net de bedoeling dat de handen even van het toetsenbord gaan. Telde de toets wel, dan was het aftellen zinloos. Het aftellen begint niet opnieuw, omdat een kind met een vinger op een toets anders nooit verder raakt.
   - Vaste plek en vaste maat: de zin en het cijfer staan van bij het begin in de pagina, onder de twee kaartjes. Het cijfer wisselt ter plaatse; er knippert of verspringt niets (12c, K20).
   - Bij het begin van het aftellen doven de twee kaartjes en de twee toetsen op het schermtoetsenbord: de handen zijn weg.
   - Na de derde keer komt meteen het slot, zonder aftellen.
   - Staat voorlezen aan, dan zegt de app ook "Handen in je schoot", de cijfers en "Ogen dicht. Zoek de bultjes." (thuisregel, punt 4). Die zinnen komen achter elkaar en breken elkaar niet af (`ctx.zeg(tekst, true)`).
   - Alle teksten staan in `les-0.json`: `gevonden`, `handenWeg`, `aftellen`, `opnieuw`, `teVroeg`.
3. **Het slot van Voel de bultjes:** "Je wijsvingers liggen op de bultjes. Leg je andere vingers ernaast, en je duimen op de spatiebalk. Zo liggen je vingers thuis." (was: "Daar is thuis. Leg je andere vingers ernaast, en je duimen op de spatiebalk.").
   - Waarom: "Daar is thuis" verwees naar iets wat niet benoemd was, en gebruikte het woord thuis voor het uitgelegd was. Nu zegt de zin eerst hoe de vingers liggen, en geeft dat dan zijn naam (thuisregel, punt 2 en 3). Les 1 en de startzin ("vingers thuis") bouwen daarop.
   - De getekende handen tonen bij het slot alle vingers in kleur, ook de duimen (voordien alleen de twee wijsvingers): het beeld toont wat de zin zegt (K20). Op het schermtoetsenbord licht niets extra op: de twee bultjes blijven blauw.
   - De zin is lang. De tekstballon is daarom in deze stap breder, zodat hij op drie regels past en Fien en Jef niet verschuiven.
4. **Links, rechts, duim.**
   - De opdracht: "Laat je vingers thuis liggen. Tik met de vinger op de kaart. In de getekende handen naast het toetsenbord heeft die vinger kleur." (was: "Tik met de vinger die je ziet. Daarna ligt hij weer op zijn plek."). "De vinger die je ziet" zei niet waar je hem ziet. De opdracht gebruikt nu het woord thuis, dat het slot van de vorige stap net uitlegde.
   - Een hulpregel tussen de kaart en het toetsenbord, zonder letters: "linkerwijsvinger, op het bultje", "rechterwijsvinger, op het bultje", "duim, op de spatiebalk". Het is dezelfde regel als de hulpzin van 12w ("Typ de k met je ..."), op dezelfde vaste plek en met de stip in de kleur van de vinger (`ctx.toonHulpzin`). Zo zegt de app bij elke kaart waarmee en waar (thuisregel, punt 1), en verspringt er niets als de kaart wisselt. De letters f en j blijven weg (12u).
   - De grote woorden op de kaart (Links, Rechts, Duim) blijven: les 1 verwijst ernaar.
   - De foutmelding: "Andere vinger. Kijk naar de getekende handen." (was: "Kijk naar de hand."). Een kind kijkt bij "de hand" naar zijn eigen hand.

- **Tests:** `tests/les0.test.ts` (het aftellen 3, 2, 1 en dan "Ogen dicht. Zoek de bultjes."; een toets tijdens het aftellen telt niet en start niets opnieuw; na drie beurten het slot met alle vingers; de hulpregel past bij de kaart) en `tests/inhoud.test.ts` (de goedgekeurde zinnen staan woord voor woord in `les-0.json`).
- **Waarop steunen de bijsturingen? Eigen keuze** (opmerkingen van Nick, projectdocument 35), toepassing van de thuisregel, K20 en K26. Te toetsen in de klastest.
- **Wat ons van mening zou doen veranderen:** vinden kinderen het aftellen te traag (ze drukken er telkens doorheen en zien alleen "Eerst je handen in je schoot."), dan korten we het in tot 2, 1 of maken we de cijfers korter. Kijken kinderen bij Links, rechts, duim niet naar de hulpregel, of maakt hij het scherm te druk, dan gaat hij weer weg. Leggen kinderen bij het slot hun vingers niet goed, dan heeft de zin een prent nodig.

## 13. Privacy en veiligheid

- Geen externe bronnen: geen CDN, geen analytics, geen Google Fonts.
- **Lettertypes zitten in de repository** (`src/lettertypes/`): Andika (alles wat kinderen lezen en typen) en Nunito (koppen en knoppen), als woff2, alleen de Latijnse tekens (vier bestanden, samen ongeveer 72 kB). Ze komen uit de npm-pakketten van Fontsource (versie 5.3.0) en zijn gekopieerd, zodat er geen extra afhankelijkheid is. Beide vallen onder de SIL Open Font License 1.1; de licentieteksten staan in dezelfde map. **Sinds 4 december 2026 is Baloo 2 het lettertype van koppen en knoppen, niet meer Nunito (punt 55).**
- **Waarop steunt de keuze voor Andika? Eigen keuze.** Andika is door SIL ontworpen voor beginnende lezers; er is geen effectstudie die we kennen.
- Een Content-Security-Policy in `index.html` verbiedt dat de pagina iets van een andere website laadt. De eigen lettertypes vallen onder `default-src 'self'`.

## 14. Publiceren

- GitHub Actions voert bij elke push de tests uit en bouwt de website. Alleen bij een push naar `main` wordt ze op GitHub Pages gezet.
- `base: "./"` in `vite.config.ts`: de website werkt in elke map, dus ook op `https://<gebruiker>.github.io/typcursus-azerty/`.

## 15. Keybr

- Er is geen code of data van Keybr (of een ander project) hergebruikt. Alles is zelf geschreven, dus er is geen vermelding nodig.
- Wel hebben we gekeken hoe Keybr telt: een fout een keer per positie, en tijden onder 40 ms niet meetellen (zie punt 7). Dat zijn ideeen, geen code. Projectdocument 12 liet ook toe om de toetsenbordindeling en de telwijze van Keybr over te nemen met bronvermelding; dat was niet nodig.

## 16. Vormgeving (K19)

- **Keuze:** een rustige vormgeving volgens de mockups van Nick: havermoutkleurige achtergrond, witte kaarten met afgeronde hoeken, donkerblauwe tekst, een blauw accent voor knoppen. Alle regels staan in de [stijlgids](stijlgids.md); elk nieuw scherm volgt ze.
- **Schermtoetsenbord:** drie letterrijen en de spatiebalk, geen cijferrij. Kleine letters op de toetsen, zoals het kind ze leest en typt. De toetsenbordcheck van les 0 vraagt nog altijd de 6; die staat groot in het blok zelf.
- **Randtoetsen** zijn vaag en zonder opschrift. De Enter-toets licht wel op, met opschrift, als het kind op Enter moet drukken (bestaande beslissing, behouden).
- **Balkjes bovenaan:** een balkje per blok van de les. De les-JSON bepaalt het aantal (nu 7, in les 0 zijn het er 6), niet de mockup (die er 8 toont).
- **Tips:** de korte tip naast de oefenregels staat in de les-JSON (veld `tip` bij een oefenblok of eindoefening). De begroeting op het startscherm ook (veld `begroeting` van de les).
- **Waarop steunt dit? Eigen keuze**, te toetsen in de klastest. Kleurstrepen per vinger en getekende handen: **andere cursussen** doen dat ook.

## 17. Startscherm (K18)

- **Keuze:** bovenaan de titel en de startzin; links Fien en Jef met een tekstballon; een grote kaart "Verder waar je was" met de les die aan de beurt is (de eerste les die nog niet gelukt is); daaronder "Alle lessen" met een compacte rij per les.
- **Tabbladen per deel:** de delen van het toetsenbordhuis staan in `src/content/nl-BE/delen.json` (nu alleen "1 · Woonkamer"). Een deel toevoegen is daar een stukje tekst (nummer, titel, lesnummers), geen code. Een test controleert dat elke les in precies een deel zit.
- **Geen tabblad zolang er maar een deel is (28 november 2026).** Het tabblad "1 · Woonkamer" klopte niet: les 3 gaat al naar de zolder (de e en de i komen vroeg, om snel echte woorden te typen; projectdocument 08). Opgemerkt door Nicks zoon. Een woord betekent altijd hetzelfde (K26), dus "woonkamer" mag alleen de rij met de bultjes zijn. Met een deel valt er ook niets te kiezen. Het deel heet in de data voorlopig "Eerste letters"; de namen en de grenzen van de delen leggen we vast als de hele leerlijn er is (takenlijst, taak 20). Ze volgen dan de leerlijn, niet de rijen.
- **Tabbladen Lessen · Oefenen · Verhaal (30 november 2026):** zie punt 26. In de lesrij heet de knop "Extra oefenen" voortaan kort "Extra".
- **Sterren** staan klein in de lesrij. **Voorlezen** en het **oefenbord** zijn kleine knoppen bovenaan; het oefenbord is nodig voor de klassikale start.
- **Waarop steunt dit? Eigen keuze**, te toetsen in de klastest.
- **Altijd volledig in beeld.** Op Nicks laptop (Windows, met taakbalk) werden de benen van Fien en Jef afgesneden. Het startscherm is nu precies zo hoog als het venster. Fien en Jef hebben links een vaste zone die meeschaalt met de hoogte: de tekstballon bovenaan, de figuurtjes eronder, nooit afgesneden. Alleen de lijst "Alle lessen" mag scrollen als ze langer wordt. Nagekeken van 1366 x 768 tot 1280 x 440.

## 18. Extra oefenen (K15)

- **Keuze:** bij elke les (behalve les 0) kan het kind extra oefenen. Een beurt is 4 nieuw samengestelde oefenregels van 15 tot 25 tekens, en daarna een korte afsluiter van Fien en Jef.
- **Wanneer gaat het open?** Zodra het kind de les een keer tot het einde gedaan heeft (tot bij de afsluiter), ook als het de 90% niet haalde. De volgende les gaat nog altijd pas open bij 90% op de eindoefening. In de voortgang is dat een nieuw veld per les, `eindeBereikt`; een les die al gelukt was, telt meteen mee.
- **Afwisseling (28 november 2026):** een beurt begint met tien kaarten "Druk op de toets die je ziet" (de toetsen van de les, vooral de nieuwe) en gaat dan naar de 4 regels. Waarom: wie drie beurten na elkaar deed, typte twaalf regels zonder iets anders; Nicks zoon vond een les "weinig", dus extra oefenen moet het kwartier vullen. Voorstel van Nick om de kaart van "Zoek de toets" te hergebruiken. De kaarten blijven kort: losse toetsen wegtikken is nog geen vlot typen. Past bij de Amerikaanse richtlijn "15 tot 20 minuten met veel afwisseling" voor het derde en vierde leerjaar (NBEA; een richtlijn, geen onderzoek). Eigen keuze, te toetsen in de klastest. On hold: kiezen voor 5, 10 of 15 minuten met een rustige balk, het spel tussen de regels, de kaarten richten op de zwakke toetsen van het kind.
- **Telt niet mee:** de score van extra oefenen verandert niets aan sterren, pogingen of het slot van de volgende les. De metingen per toets worden wel bewaard (als poging met blok "extra", zie punt 7), voor het leerkrachtscherm.
- **Waar vind je het?** Op het startscherm: de knop "Extra oefenen bij les X" in de kaart "Verder waar je was", en "Extra" in de rij van de les (tot 30 november 2026 heette die knop "Extra oefenen"). Ook op het einde van een les. Sinds 30 november is er ook de oefenpagina (punt 26); ze gebruikt dezelfde generator.
- **De generator** (`src/logica/extraoefenen.ts`), zelf geschreven, zonder code van Keybr of een ander project:
  - items uit de lijsten van de les: groepjes (les 1 en 2), woorden (les 3 tot 5), zinnen (vanaf les 4; ongeveer de helft van de regels begint dan met een zin);
  - ongeveer drie kwart uit de huidige les, de rest uit vroegere lessen (in les 1 alles uit les 1);
  - nooit twee keer hetzelfde item na elkaar, ook niet over twee regels heen;
  - elke regel moet door de regelcontrole; zo niet, dan wordt ze opnieuw samengesteld. Na 50 pogingen komt een vaste oefenregel van de les, zodat het scherm nooit vastloopt;
  - het toeval wordt meegegeven aan de functie, zodat de tests altijd hetzelfde doen.
- **De regelcontrole** (`src/logica/regelcheck.ts`) is het controlescript in de repository: alleen geleerde toetsen, hoogstens vier aanslagen na elkaar met dezelfde vinger, hoogstens zeven letters na elkaar met dezelfde hand. De spatie onderbreekt een reeks (de duim typt ze). De test op de lesinhoud en de generator gebruiken dezelfde functie; alle bestaande groepjes, woorden, zinnen en oefenregels van les 1 tot 5 voldoen eraan.
- **Hetzelfde scherm:** extra oefenen gebruikt het gewone typscherm in een "extra"-stand. Zo ziet het er hetzelfde uit en is er geen dubbele code.
- **Waarop steunt dit? Andere cursussen en eigen keuze.** Typing.com en Keybr bieden ook extra oefening. De grenzen (4 regels, 15 tot 25 tekens, drie kwart uit de huidige les, vier keer dezelfde vinger, zeven letters dezelfde hand) zijn een eigen keuze, te toetsen in de klastest.
- **Tegen:** samengestelde regels zijn minder mooi dan met de hand geschreven regels (bijvoorbeeld een groepje uit een vroegere les tussen woorden).


## 19. Licentie: alle rechten voorbehouden (27 november 2026)

- **Keuze:** de code, de lesinhoud, de teksten en de prenten vallen vanaf nu onder "alle rechten voorbehouden" in plaats van AGPL-3.0. De repository blijft publiek. Anderen mogen de code bekijken, maar niet gebruiken, kopieren, aanpassen of verspreiden zonder schriftelijke toestemming van Nick.
- **Waarom:** Nick wil de mogelijkheid openhouden om van de cursus (een deel van) zijn job te maken, bijvoorbeeld met een betalend leerkrachtoverzicht of een opdrachtgever die de ontwikkeling betaalt. Zolang het verdienmodel niet vastligt, houdt hij alle rechten bij zichzelf. De cursus blijft gratis voor leerlingen.
- **Waarom niet langer AGPL:** AGPL was gekozen zodat we onderdelen van Keybr mochten hergebruiken (projectdocument 01). Dat is niet gebeurd (punt 15), dus die verplichting geldt niet.
- **Waarom publiek en niet privé:** GitHub Pages is op het gratis plan alleen beschikbaar voor publieke repositories (GitHub Docs, "GitHub Pages limits"). Een publieke repository houdt de testlink voor de klastest gratis werkend. Een privé-repository blijft mogelijk als Nick ook niet wil dat anderen de code zien; dan moet de app via GitHub Pro, Netlify of Cloudflare Pages online.
- **Wat niet terug te draaien is:** versies van voor 27 november 2026 werden onder AGPL-3.0 verspreid. Wie die al kopieerde, mag die versie onder AGPL blijven gebruiken. De repository was toen een paar dagen oud.
- **Bijdragen:** voorlopig aanvaarden we geen pull requests van anderen. Zo blijft Nick de enige eigenaar en kan hij later vrij een licentie kiezen (opnieuw open source, een dubbele licentie of betalend). Wie later meewerkt, tekent eerst een akkoord dat Nick die vrijheid geeft.
- **Uitzondering:** de lettertypes Andika en Nunito houden hun eigen licentie (SIL Open Font License 1.1).
- **Nog na te gaan (buiten de code):** of de werkgever rechten heeft op software die deels tijdens het werk gemaakt is, en hoe sterk AI-prenten beschermd zijn. Zie projectdocument 01.
- **Waarop steunt dit? Eigen keuze.**


## 20. De nieuwe Fien en Jef, Fien en Jef samen, en het eenvoudige logo (30 november 2026)

Opdracht: `docs/opdrachten/2026-11-30-nieuwe-figuren-en-logo.md`. De redenering staat in projectdocument 37 (T1, T4, T9, T10, T12, T13).

- **Nieuwe figuren:** Nick koos een nieuwe Fien en Jef in de klassieke Belgische klare lijn en wil ze al voor de klastest in de app, zodat de klastest ook meet of de kinderen de figuren leuk vinden die ze echt gaan zien. Dit stelt M6 bij (projectdocument 27-merk): alleen de figuren komen nu; de prenten, spelprenten en verhaalprenten blijven voor na de klastest. Fien draagt in het vierde leerjaar twee staartjes (T9).
- **Hoe:** `scripts/knip-houdingen.py` knipt de twee houdingenbladen (transparante achtergrond) in losse bronprenten; er wordt niets weggeknipt op kleur, zodat de randen glad blijven. Een zwakke waas (alfa onder 16) gaat eerst op nul. Daarna maakt `scripts/maak-figuren.py` de prenten zoals voorheen. De snede van het bovenlijf (SNEDE = 0,50) en de verhouding van Fien tegenover Jef zijn nagekeken en bleven gelijk: de snede valt onder de handen bij duim, nadenkend en aanmoedigend.
- **Fien en Jef samen:** waar ze als groep in het midden staan, staan ze nu samen op een prent: het startscherm (zwaaien), de intro (wijzen) en het slotscherm (zwaaien bij "wil je verdergaan?", het bovenlijf met een duim bij een geslaagde les). Waarom (Nick): twee kinderen samen ogen mooier dan twee losse figuren naast elkaar. In `oefenscherm()` beslist `samenPrent()` waar dat gebeurt; in de vaste zone naast een oefening en bij aanmoedigen blijven de losse figuren. Op de prenten stond toen Jef links en Fien rechts; sinds punt 23 is dat omgekeerd.
- **Logo:** het logo met de oude figuren is vervangen door het eenvoudige logo uit de mockup van de leerkrachtpagina: twee toetsen F en J met "Fien en Jef" en "fijn en juist", in HTML en CSS met de kleuren van de stijlgids (`logo()` in `src/schermen/start.ts`). Waarom (Nick): het oude logo toonde de oude figuren; het eenvoudige logo vond hij mooier, en het kost geen tekenwerk zolang het merk nog herbekeken wordt. De toetsen zijn versiering (`aria-hidden`); de naam is gewone tekst in de kop.
- **Icoon:** `src/beelden/icoon-fien-en-jef.svg`, de twee toetsen, zonder figuren. De oude bestanden blijven als geschiedenis in `docs/beelden/logo`.
- **Nagekeken:** de tests slagen; schermafbeeldingen van het startscherm (ook op 1920 x 1080), de intro van les 0 en les 1, "Je was al bezig" en een nagebootst slotscherm na een geslaagde les, voor en na. Niet getest op een echte Chromebook.
- **Waarop steunt dit? Eigen keuze (Nick).**


## 21. De titelprent op de intro en een strook van de strip in les 0 (30 november 2026)

Opdracht: `docs/opdrachten/2026-11-30-titelprent-en-strook-les0.md`. De redenering staat in projectdocument 39 (V1, V2, V8, V11). Gebouwd door de projectchat (Fable), met het akkoord van Nick, omdat de test met de klas dezelfde dag om 11.50 uur begon.

- **De titelprent (V2, beslist door Nick: vanaf les 2):** de intro van een les zonder huis en zonder eigen ballonnen krijgt links een vast vak van 405 x 270 (3 op 2), met eronder de titel van de les en de nieuwe toetsen, en rechts de tekstballon met de knop "Tokkelen maar!" er vlak onder. Fien en Jef staan in het vak, niet meer los ernaast (K27: er komt iets bij, er gaat iets weg).
- **In de les, niet achter een knop:** een prent achter een knop ziet bijna niemand. In de intro kost ze geen tijd: daar wordt nog niet getypt.
- **Zonder prent:** het vak toont lucht en gras met de prent "samen wijzen" erin, zonder tekst. De lesdata krijgt twee velden die leeg mogen zijn: `titelprent` (een bestand in `src/beelden/titelprenten/`) en `openingszin` (de zin van het verhaal, projectdocument 31, R7). Het vak, de titelstrook en de regel voor de zin hebben altijd dezelfde plek en maat: komt de prent of de zin later, dan verspringt er niets (12c). `tests/titelprent.test.ts` kijkt dat na.
- **Het etiket "Les 2":** staat als gewone tekst voor de titel, niet als knopvormig etiket: zo past ook de langste titel ("De ringvingers worden wakker") op een regel.
- **Les 0 en les 1** houden hun eigen intro (het huis, de twee ballonnen): de stopregel.
- **De strook in les 0 (V11, idee van Nick):** les 0 begint met een strook van drie vierkante prenten die Fien, Jef, hun huis en de stad in de verte voorstelt, voor de bestaande intro. Waarom: een kind dat thuis alleen werkt, weet zo wie Fien en Jef zijn (thuisregel), en de klas test meteen of een strip werkt, voor er meer prenten getekend worden. De bestaande schermen van les 0 zijn niet veranderd. Dit wijkt bewust af van de stopregel voor les 0 en van M6 (tekenwerk na de klastest): het gaat om een scherm en drie prenten.
- **Het nieuwe blok `strip`:** twee of drie prenten naast elkaar op albumpapier, zonder toetsenbord, met de knop Verder eronder (`src/blokken/strip.ts`). De prenten hebben zelf geen tekst: het vertelkader en de ballonnen zijn gewone tekst van de app (projectdocument 37, T7), dus leesbaar, aanpasbaar en voor te lezen. Hoogstens twee ballonnen per prent en 60 tekens per tekst (`tests/inhoud.test.ts`). Er beweegt niets.
- **"Tokkelen maar!"** staat op de eerste intro van de les, ook als er een strook voor komt.
- **De drie prenten:** gemaakt in het ChatGPT-project "Fien en Jef - tekenwerk" (chat "Decorblad ontwerpen"), met het modelblad, het familieblad en het decorblad van het dorp als referentie, en nagekeken op de stijl (T11). In de app staan verkleinde kopieën van 720 x 720 (`src/beelden/strip/`), overgenomen via het scherm; de originelen van 1254 x 1254 staan in die chat en bij de downloads van Nick. Bij het definitieve tekenwerk vervangen we ze door de originelen.
- **Nagekeken:** de tests slagen; schermafbeeldingen op 1366 x 768 en op een lager venster van de strook, de intro van les 0, 1, 2, 4 en 5. Niet getest op een echte Chromebook.
- **Waarop steunt dit? Eigen keuze (Nick)**, met voor de plaats van het verhaal (rond de les, niet tijdens het typen) het onderzoek naar afleidende details in deel 1 van de stijlgids.

## 22. Een werkende proef van de verhaalmodus, achter een schakelaar (30 november 2026)

Opdracht: `docs/opdrachten/2026-11-30-proef-verhaalmodus.md`. De redenering staat in projectdocument 39 (V6 tot V9) en 40. Gebouwd door de projectchat (Fable), met het akkoord van Nick.

- **Een proef in de app, niet ernaast.** Voor: het typen, het toetsenbord, de handen en de strook bestaan al, dus er is weinig dubbel werk, en Nick ziet het zoals een kind het ziet. Tegen: er komt code in de app die de klas nog niet mag zien. Daarom de schakelaar.
- **De schakelaar staat standaard uit** (`instellingen.verhaalProef`, leerkrachtscherm). Uit: op het startscherm staat niets van het verhaal en er is geen andere weg naartoe. `tests/verhaal-scherm.test.ts` kijkt dat na. De schakelaar geldt per toestel, zoals alle voortgang.
- **De volgorde van de tabbladen: Lessen, Verhaal, later Spelletjes** (beslist door Nick). In de proef staan er twee: een knop zonder scherm erachter tonen we niet.
- **De machines horen bij het verhaal, niet bij de spelletjes** (beslist door Nick). Dit stelt R9 in projectdocument 31 bij. Een machine staat in haar hoofdstuk, in het wek-vak van de laatste strook.
- **Het verhaal telt niet mee voor de lessen.** Een hoofdstuk gebruikt het lesscherm (dezelfde bovenbalk, hetzelfde toetsenbord), maar verandert niets aan "bezig bij", de sterren of de tijd per les. Alleen de metingen per toets tellen mee (blok "machine"), zoals bij extra oefenen.
- **Een hoofdstuk gaat open als zijn les een keer tot het einde gedaan is** (dezelfde regel als "Extra oefenen"). Een hoofdstuk zonder prenten staat er als "komt later". "Alle lessen openzetten" zet ook de hoofdstukken open.
- **Hoofdstuk 1 is de strook van les 0:** het hoofdstuk verwijst naar de les (`uitLes`), de prenten en teksten staan maar op een plaats.
- **Hoe moeilijk: een, twee of drie tandwielen** (idee van Nick), met de naam erbij (makkelijk, gewoon, moeilijk). Het tandwiel is het merkteken van de stad (projectdocument 31, R2). Op het verhaaloverzicht tonen drie tandwielen hoe moeilijk het kind de machine al wekte, zoals de sterren bij een les.
- **Het kind kiest zelf, en er start niets vanzelf (K28).** De focus komt pas na 0,7 seconde op een kaart of knop, zodat een Enter van het vorige scherm niets kiest.
- **Geen klok; juist typen telt (K14).** Een juist woord geeft een noot en brengt wat kleur terug in de prent. Een fout kost een tandje van de veer; een letter kost hoogstens een tandje, hoe vaak het kind er ook naast typt (zelfde regel als de nauwkeurigheid: een fout per positie). Een spatie voor de eerste letter van een woord is geen fout.
- **De getallen** (8 woorden; 6, 4 en 3 tandjes; woorden van 2 tot 4, 3 tot 5 en 4 tot 7 letters) staan op een plaats (`NIVEAUS` in `src/logica/verhaal.ts`). Ze zijn een eerste voorstel om uit te proberen, geen beslissing.
- **De woorden** komen uit de woordenlijsten van de lessen tot en met de les van het hoofdstuk, alleen met geleerde letters. Nooit twee keer hetzelfde woord na elkaar.
- **Moeilijk is zonder schermtoetsenbord** en zonder hulpzin: het kind typt uit het hoofd.
- **Veer afgelopen:** de machine slaapt verder en het kind mag meteen opnieuw. Wat het al had (een machine die wakker is, een hoger niveau) gaat nooit verloren.
- **Een prent per machine, in kleur.** Grijs maakt de app (CSS). Zo passen grijs en kleur altijd precies op elkaar en is er maar een prent te tekenen.
- **Er beweegt niets (K16):** na een woord verandert alleen de stand. Geen geluid in de proef.
- **Nagekeken:** de tests slagen (225); de hele weg gelopen in de gebouwde app (schakelaar uit en aan, overzicht, strook, wek-vak, de drie niveaus, winnen, verliezen, Esc) op 1366 x 768 en op een lager venster, zonder fouten in de console. Niet getest op een echte Chromebook en niet met kinderen.
- **Waarop steunt dit? Eigen keuze (Nick en de projectchat)**, binnen de afspraken die er al waren: het verhaal rond de les en niet erin (projectdocument 39, V1, met het onderzoek naar afleidende details), juist voor snel (K14), eerst lezen dan starten (K28), niets dat beweegt (K16). Voor de drie niveaus, de veer en de getallen is er geen onderzoek gezocht: dat is ontwerp.
- **Wat ons van mening zou doen veranderen:** kinderen die het verhaal kiezen in plaats van de les (dan moet het na de les komen, niet ernaast); kinderen die de veer als straf ervaren of afhaken na "veer afgelopen"; of een niveau dat te makkelijk of te moeilijk blijkt (dan passen we de getallen aan).

## 23. Fien links, Jef rechts (30 november 2026)

Beslist door Nick, nadat kinderen het meteen opmerkten. De redenering staat in projectdocument 37 (bijgewerkt).

- **De regel:** staan Fien en Jef samen op een prent, dan staat Fien links en Jef rechts. Dat vervangt "Jef links, Fien rechts" (projectdocument 37). De armen blijven aan de buitenkant, zodat niets door het andere kind gaat.
- **Waarom:** Fien hoort bij de F en die tik je met de linkerhand; Jef hoort bij de J en die tik je met de rechterhand. Zo lees je ook "Fien en Jef". De kinderen zagen het verschil meteen: een prent die tegen het toetsenbord ingaat, verwart net waar de cursus het verband wil leggen. De oude regel was een eigen keuze zonder didactische reden.
- **De drie prenten "samen"** (zwaaien, wijzen, trots, ook het bovenlijf) zijn gespiegeld, in `src/beelden/` en de bronnen in `docs/beelden/samen/`. Spiegelen kan hier zonder nieuw tekenwerk: er staat geen tekst op, de armen blijven aan de buitenkant, en wat verandert (het schildje op Fiens trui, de hand met de duim) valt nauwelijks op. Fien wijst nu naar links, weg van Jef.
- **De intro van les 1:** de ballon van Fien staat nu links en die van Jef rechts, zodat het staartje naar de juiste persoon wijst.
- **De strook van les 0 is opnieuw getekend** in ChatGPT (project "Fien en Jef - tekenwerk", chat "Decorblad ontwerpen"), met dezelfde opdrachten en Fien links. Spiegelen kon daar niet: dan spiegelt het dorp mee en ligt de stad aan de verkeerde kant. In prent 3 ligt de stad rechts, dus wijst Fien hoog boven Jef uit (een eerste versie, waarin haar vinger zijn haar raakte, is afgekeurd). In prent 1 zegt Fien nu eerst "Hoi! Ik ben Fien." (links) en Jef "En ik ben Jef." (rechts); de ballon in prent 3 staat links, bij Fien. De omslag van hoofdstuk 1 is een nieuwe uitsnede van prent 3.
- **In de instructies van het ChatGPT-project** staat de regel nu ook, zodat elke nieuwe prent hem volgt.
- **Nog na te kijken (takenlijst):** overal waar Fien wijst, of haar vinger door het spiegelen nog naar het juiste wijst. In prent 3 is van achteren maar een staartje goed te zien; Nick vond het voorlopig goed.
- **Nagekeken:** de tests slagen (225) en de build ook; schermafbeeldingen op 1366 x 768 van het startscherm, de strook van les 0 en de intro van les 1. Niet getest op een echte Chromebook.
- **Waarop steunt dit? Eigen keuze (Nick)**, op basis van wat de kinderen opmerkten.

## 24. Fien en Jef samen: opnieuw getekend, ze kijken naar de kijker (30 november 2026)

- **Waarom:** na het spiegelen (punt 23) keken Fien en Jef weg van de kijker, naar buiten het scherm (opgemerkt door Nick). In de oorspronkelijke prenten waren ze een beetje naar elkaar toe gedraaid; gespiegeld staan ze van elkaar weg gedraaid. Een figuur die het kind aankijkt, spreekt het kind aan; een figuur die wegkijkt, trekt de blik weg van het scherm.
- **Wat:** de drie prenten "samen" zijn opnieuw getekend in ChatGPT (project "Fien en Jef - tekenwerk", chat "Prent Wens Zwaai Pose"), met de twee houdingenbladen als stijlprent. Regels in de opdracht: Fien links, Jef rechts; het lichaam recht naar voren of een beetje naar elkaar toe, nooit van elkaar weg; gezicht en ogen recht naar de kijker; alleen de arm aan de buitenkant. In "wijzen" wijst Fien schuin omhoog naar buiten en kijkt ze naar de kijker; Jef wijst niet.
- **Hoe:** de bronnen in `docs/beelden/samen/` (1024 x 1536, transparant, nagekeken) vervangen de gespiegelde; `scripts/maak-figuren.py` maakte de prenten voor de app opnieuw (ook het bovenlijf van "trots"). Dit vervangt het spiegelen uit punt 23; de rest van punt 23 blijft.
- **Les:** een prent spiegelen keert ook de blikrichting en de draaiing van het lichaam om. Bij figuren die naar elkaar toe staan, kijken ze na het spiegelen van elkaar weg. Spiegelen kan alleen bij figuren die recht naar voren staan en kijken.
- **Nagekeken:** de tests slagen; schermafbeeldingen van het startscherm en de intro van les 1. Niet getest op een echte Chromebook.
- **Waarop steunt dit? Eigen keuze (Nick).**

## 25. De kleine l met een staartje (30 november 2026)

- **Waarom:** de juf van het vierde leerjaar vond dat de l op de I lijkt bij het kiezen van de toetsen, en vergiste zich zelf. In Andika is de kleine l een rechte streep: die lijkt op een grote I (zoals op toetsen met hoofdletters) en op een streepje. Een kind ziet een streep en zoekt een streep. Een fout op het scherm: meteen opgelost (Nick: "Je mag de l meteen oplossen"). Redenering: projectdocument 41.
- **Wat:**
  - **Lettertype:** de twee Andika-bestanden in `src/lettertypes/` zijn opnieuw gemaakt uit de volledige Andika 6.200 van SIL (github.com/silnrsi/font-andika, map references/v6200), met dezelfde Latijnse tekens als de Fontsource-bestanden, en met de variant cv39 ("curved tail" voor de l) erin. `:root` zet `font-feature-settings: "cv39" 1` aan; dat erft overal door (oefenregels, kaarten, schermtoetsenbord, ballonnen). Nunito kent de variant niet en blijft gelijk. Elk bestand is ongeveer 3 kB groter (22,7 en 22,9 kB). Licentie ongewijzigd: SIL Open Font License 1.1; de lettertypenaam blijft, zoals bij de Fontsource-bestanden (alleen deelverzameling en woff2, geen eigen ontwerp).
  - **Hulpzin na i in plaats van l, en omgekeerd:** "Dat was de i. De l woont in de woonkamer, naast de k." en "Dat was de l. De i woont op de zolder, boven de k." (`hulpzinNaFout` in `src/weergave/hulpzin.ts`; `toonFout` krijgt de getypte toets mee). Alle andere fouten houden de gewone hulpzin. Een hoofdletter (Shift per ongeluk) telt mee.
  - **Les 4, klassikale stap "De luie vinger":** de leerkracht schrijft een kleine l met een staartje op het bord: "De kleine l heeft een staartje. Zo zie je dat het geen grote I is. Staat er op jouw toetsenbord een grote L? Dat is dezelfde toets." Ook in docs/11-lessen-data.md. De duur van de stap blijft 3 minuten.
- **Nog te doen buiten de app:** de handleiding (pdf) en later de wandplaat gebruiken dezelfde l met staartje.
- **Waarop steunt dit? Andere software en eigen keuze.** De makers van GCompris (educatieve software voor kinderen) kozen om dezelfde reden voor de Andika-variant met een staartje (mailinglijst GCompris, januari 2015). Te toetsen in de klastest.
- **Wat ons van mening zou doen veranderen:** als kinderen de l met staartje niet herkennen als de letter die ze in de klas leren schrijven.
- **Nagekeken:** de tests slagen (229, waarvan 4 nieuw in `tests/hulpzin-na-fout.test.ts`) en de build ook; schermafbeeldingen op 1366 x 768 van een kaart met l en van de hulpzin na i in plaats van l. Niet getest op een echte Chromebook.

## 26. De oefenpagina: het tabblad Oefenen (30 november 2026)

Opdracht: `docs/opdrachten/2026-11-30-oefenpagina.md`. De redenering staat in projectdocument 41, hoofdstuk 3 (O1 tot O4). Nick keurde de mock-up goed ("Je mag de oefenpagina zo bouwen. Ziet er goed uit."). Gebouwd door Claude Code (Fable).

**Waarom:** extra oefenen kon alleen per les. De juf van het vierde leerjaar wil een vaste pagina om extra te oefenen: voor de dagstarter, de werkbrief of de hoek, en voor thuis. Het kind kiest zelf wat en hoe lang.

**Het startscherm**

- **Tabbladen Lessen · Oefenen · Verhaal.** Oefenen hoort bij de kern, dus staat het naast Lessen, voor Verhaal. Het tabblad staat er zodra extra oefenen bij minstens een les open is (K15). Daarvoor is er niets te oefenen, en een knop zonder scherm tonen we niet. Verhaal blijft achter de schakelaar van de proef (punt 22).
- **"Extra" in de lessenlijst** (idee van Nick): korter, dus rustiger in de rij. De knop doet hetzelfde als vroeger. De grote knop "Extra oefenen bij les X" bovenaan en de knop op het einde van een les houden hun volle naam: daar is plaats, en daar staat de knop alleen.

**De oefenpagina** (`src/schermen/oefenen.ts`, `src/logica/oefenen.ts`)

- **Vier keuzes.** "Mijn oefening van vandaag" (Fien en Jef kiezen, standaard gekozen), een les, alle letters door elkaar, en mijn moeilijke letters. Waarom een standaardkeuze: een kind dat niet wil kiezen, drukt gewoon op Start.
- **"Mijn oefening van vandaag" is voorlopig "alle letters door elkaar"**, met kaarten, woorden en (vanaf les 4) zinnen door elkaar. Het adaptieve algoritme (projectdocument 30) komt in fase 4. Heeft het kind moeilijke letters, dan is een derde van de items daarop gericht en noemt de zin op de kaart die letters. Zo klopt de zin met wat het kind krijgt.
- **Een les:** zoals "Extra" bij die les: drie kwart van de items uit die les, de rest uit vroegere lessen.
- **Alle letters door elkaar:** alle items van alle open lessen; geen les krijgt voorrang. Elk item heeft even veel kans (de lijsten zijn ongeveer even lang). Zodra een van de lessen echte woorden heeft, vallen de groepjes ("fj jf") weg: een groepje tussen woorden leest lastig (zie "Tegen" in punt 18).
- **Mijn moeilijke letters:** een derde van de items bevat zo'n letter, twee derde is gemengd (projectdocument 30, regel 2). Ook van de kaarten is een derde gericht. Waarom niet alles: alleen de moeilijke letters oefenen is zwaar en eentonig.
- **Wat is een moeilijke letter?** **Herzien op 3 december 2026: zie punt 53.** Wat hier volgt, is de regel van 30 november tot 3 december. Hoogstens twee, volgens de regel voor probleemtoetsen van projectdocument 12 (hoofdstuk 5), berekend over de laatste 5 oefeningen waarin de letter voorkomt: (1) de letter moest daarin minstens 20 keer getypt worden; (2) ze is geen nieuwe letter van de laatste open les (nieuwe letters zijn vanzelf trager en krijgen al de meeste oefening); (3) het foutpercentage is minstens dubbel zo hoog als het eigen gemiddelde over alle geleerde letters, met minstens 3 fouten, of de tijdmediaan is minstens anderhalve keer de eigen mediaan, met minstens 10 tijdmetingen. De letter met het grootste foutpercentage komt eerst. Is haar meest getypte verkeerde toets haar spiegelbeeld (zoals s en l), dan is die de tweede letter: een spiegelfout oefen je met de twee letters samen. Anders is de tweede letter de volgende moeilijke letter. De drempels staan in `OEFENEN` (`src/logica/instellingen.ts`); het zijn de startwaarden van document 12, bij te sturen na de klastest.
  - **Waarom zo:** de bouwsessie kon document 12 niet lezen en koos eerst een eigen regel (minstens 20 keer en een op de tien fout). De projectchat legde ze naast document 12 en verving ze door de regel van daar (30 november 2026). Het eigen gemiddelde is belangrijk: een kind dat overal veel fouten maakt, krijgt zo niet al zijn letters als "moeilijk", alleen de letters die er duidelijk uitspringen. Steunt op: eigen keuze (document 12).
  - **Tegen:** de telling loopt over alle metingen. Een letter die lang geleden moeilijk was, blijft dus een tijd "moeilijk". Dat lost het adaptieve algoritme later op.
- **Geen moeilijke letter of te weinig metingen:** de kaart staat er niet. Op haar plaats staat een leeg vak, zodat de twee andere kaarten hun breedte houden.
- **Wat typ je:** losse toetsen, woorden of zinnen. Wat niet kan, is grijs en niet te kiezen: zinnen zolang de gekozen lessen geen zinnen hebben (les 1 tot 3). Zolang de gekozen lessen geen woorden hebben (les 1 en 2), heet de knop "Groepjes" (K5); de knop is altijd even breed. Bij "Mijn oefening van vandaag" staat op die plaats "Van alles een beetje".
- **Hoe lang:** 5, 10 of 15 minuten, standaard 10 (voorstel uit projectdocument 41).
- **De ballon van Fien en Jef** volgt de keuze, altijd positief ("De s en de l willen nog even met je spelen.").
- **De pagina onthoudt de laatste keuze** op het toestel (`oefenkeuze` in de voortgang). Kan een onthouden keuze niet meer, dan wordt ze de dichtste keuze die wel kan.
- **Er start niets vanzelf (K28):** het kind drukt zelf op "Start · 10 min". De focus komt pas na 0,7 seconde op die knop.

**Een beurt** (het gewone lesscherm, `src/schermen/les.ts`, in een stand "oefenen")

- **Een lus van korte stukken:** 5 kaarten "Druk op de toets die je ziet", dan 2 oefenregels, dan weer kaarten (idee van Nick, 28 november: rijen afwisselen met kaarten). Bij "losse toetsen" alleen kaarten. Bij zinnen is een regel een zin; ze mag dan korter zijn dan 15 tekens.
- **Een generator, niet twee:** `maakOefenRegels` in `src/logica/extraoefenen.ts` kreeg erbij: de lessen waaruit de items komen, de soort regels en de letters waarop de beurt gericht is. "Extra" bij een les gebruikt dezelfde functie. Elke regel gaat door de regelcontrole. De kaarten komen van `zoekReeks`.
- **Eerst lezen, dan starten (K28):** de eerste kaart is leeg tot het kind op Start drukt (Enter of de knop). De tijd loopt pas daarna. Een toets voor de start geeft in de hulpregel "Druk eerst op Start." Het kind drukt dus twee keer op Start: een keer op de oefenpagina (de keuze is gemaakt) en een keer bij de eerste kaart (de opdracht is gelezen, de vingers liggen klaar). Waarom: K28 vraagt een start bij alles met een tijd, en na de eerste klik staat het kind nog niet met zijn vingers thuis.
- **De tijdbalk** staat in de bovenbalk, onder de titel: hij loopt vol in het groen, met eronder "Nog ongeveer 6 minuten" (afgerond naar boven; in de laatste minuut "Nog even"). Geen seconden, geen klok, geen geluid: de balk zegt hoe lang het kind nog oefent, niet hoe snel.
- **Er loopt geen klok.** De tijd groeit alleen bij een toets of een klik (`ActieveTijd` in `src/logica/tijden.ts`). Voor: er tikt niets, en de balk kan nooit terugspringen na een pauze. Tegen: denkt een kind 40 seconden na, dan groeit de balk bij de volgende toets in een keer een stukje.
- **Alleen actieve tijd telt,** zoals bij de Tijdmeter: een tussenpoos van meer dan een minuut en de tijd dat het tabblad verborgen is, tellen niet.
- **De tijd is om:** het kind maakt zijn kaart of regel af, daarna komt het slotscherm. Nooit midden in een regel stoppen: een afgebroken regel voelt als falen.
- **Stoppen kan altijd,** met "Stoppen" linksboven of Esc, zonder vraag. Er gaat niets verloren: de metingen en de tijd tot het laatste stuk dat af was, zijn bewaard. Een gestopte beurt telt niet als "af".
- **Het telt niet mee voor de sterren.** De metingen per toets worden wel bewaard: een samenvatting voor de hele beurt (blok "oefenen"), die na elk stuk bijgewerkt wordt. Waarom een per beurt: een kwartier oefenen is tientallen stukken, en die zouden de metingen van de lessen uit de lijst van 300 duwen (punt 7).

**Het slotscherm** (`src/blokken/oefenslot.ts`)

- "Goed geoefend!", hoe lang het kind oefende, en de knoppen "Nog 5 minuten" (dezelfde keuze, 5 minuten) en "Terug naar oefenen".
- **Een moeilijke letter ging beter:** alleen dan komt er een zin ("De s en de l gingen al beter dan vorige keer."). Beter is: een kleiner aandeel fouten dan in de vorige beurt waarin die letter minstens 5 keer kwam. Er staat nooit iets over wat slechter ging.
- **Drie bolletjes "Deze week extra geoefend"** (projectdocument 36, L5): een bolletje per dag zonder nieuwe les waarop het kind minstens een beurt tot het einde deed, hoogstens drie. De week loopt van maandag tot zondag. Een beurt op de oefenpagina en "Extra" bij een les tellen allebei. Het slotscherm van "Extra" bij een les zelf is niet veranderd.
- **Een lesdag** is de dag waarop het kind een les voor het eerst opent (`eersteDag` per les). Een les opnieuw doen is geen nieuwe les. Voor lessen die al gedaan waren voor dit veld bestond, is de lesdag onbekend; die dagen liggen in het verleden, dus dat verandert geen bolletje.
- Geen knop Spelletjes: dat tabblad bestaat nog niet.

**Wat de app bewaart** (`src/logica/beurten.ts`)

- Per beurt (oefenpagina en "Extra"): de dag, de keuze (bron, soort, lessen, de letters waarop de beurt gericht was), de geplande en de actieve tijd, of de beurt af was, en voor de moeilijke letters het aantal en de fouten. Geen getypte tekst. Hoogstens 300 beurten; daarna vallen de oudste weg.
- **Het versienummer blijft 2.** Er komen alleen velden bij (`beurten`, `oefenkeuze`, `eersteDag`); oude gegevens worden niet anders gelezen. Ontbreekt een veld of is het kapot, dan krijgt het zijn standaardwaarde, en de rest van de voortgang blijft. Tests in `tests/opslag.test.ts`.

**Leerkrachtscherm:** een kleine tabel "Extra oefenen deze week": voor de oefenpagina en voor "Extra" bij een les het aantal beurten tot het einde, het aantal gestopte beurten en de actieve tijd, met eronder het aantal bolletjes. De echte leerkrachtpagina komt later (projectdocument 36).

**Wat niet** (zoals de opdracht vraagt): geen adaptief algoritme, geen "opdracht van de juf", geen nieuwe woordenbank, geen knop Spelletjes.

**Voor de takenlijst**

- **Woorden komen vaak terug.** Les 3 tot 5 hebben samen 73 woorden en 15 zinnen. Aan een rustig tempo typt een kind in 15 minuten ruim 100 woorden: elk woord komt dan een paar keer terug. Met alleen les 3 open (20 woorden) is dat veel vaker. Een woordenbank (voorstel in projectdocument 41) lost dat op.
- De knoppen met de lesnummers passen nu op een rij (5 lessen). Met de hele leerlijn worden het meer rijen: dan is een andere vorm nodig.
- De regel voor moeilijke letters naast projectdocument 12 leggen (zie hierboven).

**Waarop steunt dit? Andere cursussen en eigen keuze.** Typ10 en Typing.com hebben ook een pagina om vrij te oefenen. Afwisselen van kaarten en regels, een derde gericht, de tijden en de bolletjes zijn eigen keuzes (Nick en de projectchat), te toetsen in de klastest. Geen tijdsdruk past bij K14 (eerst juist, dan vlot).

**Wat ons van mening zou doen veranderen:** kinderen die naar de balk kijken in plaats van naar hun regel (dan wordt hij nog rustiger of gaat hij weg); kinderen die twee keer Start te veel vinden; kinderen die altijd de kortste tijd kiezen of altijd stoppen; of bolletjes die als druk aanvoelen.

**Nagekeken:** de tests slagen (311, waarvan 82 nieuw: `tests/oefenen.test.ts`, `tests/beurten.test.ts`, `tests/oefenpagina.test.ts`, en erbij in `tests/opslag.test.ts` en `tests/tijden.test.ts`), de typecontrole en de build ook. De hele weg gelopen in de gebouwde app op 1366 x 768 en op 1280 x 600: het startscherm met de tabbladen, de oefenpagina met en zonder "Mijn moeilijke letters", een beurt tot het slotscherm, "Nog 5 minuten", Esc, het leerkrachtscherm. Bij het kiezen verschuift geen enkele kaart of knop (gemeten in de browser). Geen fouten in de console. **Niet getest op een echte Chromebook en niet met kinderen.** Op vraag van Nick zijn er dit keer geen schermafbeeldingen voor de pull request gemaakt.
- **De letters boven de gekozen les** (idee van Nick, 30 november 2026, na het samenvoegen): kiest het kind op de oefenpagina een les, dan staan de nieuwe letters van die les als kleine toetsen boven het lesnummer, naast wat de ballon zegt. Zo ziet het kind welke letters het oefent zonder te lezen. Gecentreerd boven het nummer; bij de eerste les links uitgelijnd, omdat er links geen plaats is. De rij met letters staat er altijd (onzichtbaar bij de andere lessen), zodat er niets verspringt. Steunt op: eigen keuze (Nick).

## 27. Les 0: vingers thuis en de toets in de vingerkleur (30 november 2026)

> **Bijgewerkt op 1 december 2026 (punt 31):** het slot van de bultjes is nu een eigen stap, "Vingers thuis". "Links, rechts, duim" is geschrapt.

Gevraagd door Nick (projectdocument 42), gebouwd door de projectchat (Opus).

- **Voel de bultjes, slot:** Fien en Jef staan samen in het midden, met hun zin in een tekstballon erboven en de knop Verder eronder (slotscherm, zoals de toetsenbordcheck; het toetsenbord blijft in beeld). Op het schermtoetsenbord branden de acht thuistoetsen (q s d f, j k l m) en de spatiebalk in de volle kleur van hun vinger, tot de volgende stap. **Waarom:** de kinderen zien dan echt hoe hun vingers liggen, en niet alleen in een zin. De hele hand in een keer, zoals op de wandplaat en in de oriëntatieles. Alleen de toetsen die ertoe doen krijgen kleur (K27).
- **Links, rechts, duim:** het schermtoetsenbord wijst de toets van de kaart aan (lichte vingerkleur met een ring in de volle kleur), in de kleur van de vinger die in de getekende handen kleur heeft. Na een fout licht die toets even sterker op. **Waarom:** vinger en toets in dezelfde kleur leggen de link tussen de twee. Het is dezelfde aanduiding als "de volgende toets" in les 1 tot 5, en er is telkens maar een toets aangeduid (beslissing van 29 november).
- **Steunt op:** eigen keuze (Nick), na het bekijken van les 0. Tests in tests/les0.test.ts.

## 28. Les 0 heet "Start" (30 november 2026)

Beslist door Nick: "Kunnen we les 0 ook een andere naam geven? Start misschien? Dat klinkt aangenamer. De andere namen mogen blijven."

- **Wat:** overal waar het kind of de leerkracht een lesnaam ziet (de lessenlijst, de kop boven een stap, "Na ...", de tabellen op het leerkrachtscherm), staat voor les 0 "Start" in plaats van "Les 0". De titel van de les blijft. Intern (lesdata, opslag, tests) blijft het nummer 0, zodat bewaarde voortgang niet verloren gaat.
- **Hoe:** een functie `lesNaam(id)` in src/content/index.ts; de teksten "les.kop", "les.titel", "les.na" en "leerkracht.tijdStappen" krijgen de naam in plaats van het nummer. Test: tests/lesnaam.test.ts.
- **Waarom:** "Les 0" klinkt als een les die niet telt of als een nul; "Start" zegt wat het is: de eerste kennismaking voor de echte lessen beginnen.
- **Steunt op:** eigen keuze (Nick).


## 29. De speurhond: waarom hij tot leven komt, en vellen papier in plaats van een veer (30 november 2026)

> **Bijgewerkt op 1 december 2026 (punt 34):** de typemachine reist mee in een draagkoffer, niet in een bolderkar (R22), en hoofdstuk 3 heeft nu drie vakken in zijn tweede strook en een slotstrook na het wekken. Het slot zegt alleen nog "Hij doet het weer!".

Beslist door Nick (projectdocument 47, R17 en de afspraak over placeholders), gebouwd door de projectchat (Opus). Aanleiding: in de test van 30 november was niet duidelijk waarom en hoe de speurhond tot leven komt (projectdocument 42, punt 4).

- **Hoofdstuk 3 heeft nu twee stroken.** Strook 1: de boomgaard (zoals voordien) en een nieuw vak: dichtbij, op de rug van de speurhond staat een opwindsleutel stil. Jef: "Zijn veer is leeg." Fien: "Kunnen we hem opwinden?" Strook 2: een nieuw vak (Jef bracht de typemachine mee in de bolderkar, Fien typt een letter, er komt een noot uit en de sleutel draait een tandje; "Elke juiste letter wordt een noot." en "En elke noot windt zijn veer op!") en het wek-vak. De vraag in het wek-vak is "Wind jij zijn veer op met je vingers?". **Waarom:** het kind doet in het wek-vak wat Fien net voordeed; verhaal en spel tonen hetzelfde.
- **Een vak zonder prent toont in het verhaal wat er moet komen** (klein, grijs, schuin onderaan het vak), met de ballonnen en het vertelkader er al bij. Het veld `schets` van een strip-blok zet dat aan; alleen de hoofdstukken van het verhaal krijgen het. In een les blijft een leeg vak leeg. **Waarom:** Nick kan het verhaal lezen en beoordelen voor de prenten er zijn; tekst is goedkoop om aan te passen, een prent niet. De klas ziet het niet: het verhaal staat achter de schakelaar van de proef.
- **De kansen van het kind zijn vellen papier in de typemachine**, niet meer de tandjes van een veer. Een fout kost een vel, hoogstens een per letter; is het papier op, dan slaapt de machine verder ("Je papier is op."). De getallen blijven 6, 4 en 3 (makkelijk, gewoon, moeilijk). In de code: `vellen` in plaats van `tandjes`, `kostVel` in plaats van `kostTandje`, `papier()` in plaats van `veer()`, de klassen `.papier` en `.vel`. **Waarom:** de veer is nu van de machine (het kind windt ze op). Twee veren met een andere betekenis haalt een kind van 9 door elkaar. Elk kind weet dat er papier in een typemachine zit.
- **Nog niet in de proef:** op het wekscherm is de veer van de machine zelf niet te zien; het kind ziet de noten en de kleur die terugkomt. Een opwindsleutel die meedraait, kan bij de echte machines (na de klastest).
- **Steunt op:** eigen keuze (Nick), na de waarneming in de test. Tests in tests/verhaal.test.ts en tests/verhaal-scherm.test.ts.

## 30. Een bovenlijf van Fien en Jef staat op een lijn; een tekstballon zo breed als zijn tekst (1 december 2026)

Gevraagd door Nick, na het bekijken van Start op de testlink; gebouwd door de projectchat (Opus), na mock-ups (voor en na) van alle schermen met een bovenlijf.

- **Een bovenlijf op een lijn.** Waar Fien en Jef alleen met hun bovenlijf staan (Goed zitten, het nakijken van het toetsenbord, Licht aan in het huis, Zoek de toets, Voel de bultjes, Tik op de kaart, de oefenregels, de start van de eindoefening), staan ze nu op een dunne grijze lijn, net iets breder dan de figuren. De snede valt precies op de lijn, zoals al op het slot van een les (`.oefenkaart-toren`). In de code: de klasse `op-lijn` (oefenscherm, zetFiguren; typregels). Staan Fien en Jef samen onder een tekstballon, dan staan ze dichter bij elkaar, zodat de lijn alleen onder hen loopt. **Waarom:** Nick zag dat een bovenlijf dat los in de lucht stopt, lijkt alsof de prent is afgeknipt ("alsof hun lichaam gewoon in twee is geknipt"). Met een lijn eronder staan ze achter een rand.
- **Besproken en niet gekozen:** onderaan zacht laten uitlopen (Nick: "niet zo mooi"); de figuren op de onderrand van het witte kader zetten (mooi bij Goed zitten, maar op andere schermen kwamen ze over de knoppen of de voortgangsbalk, of los van hun tekstballon); overal de hele figuur.
- **Een tekstballon boven Fien en Jef is zo breed als zijn tekst** en staat in het midden boven hen. Bij twee regels meet `weergave/passend.ts` de langste regel en zet de breedte daarop (CSS kan dat niet: een blok dat afbreekt, blijft even breed als zijn plaats). Opnieuw gemeten bij een nieuwe tekst en als het venster verandert. **Waarom:** Nick: "er is te veel witruimte rechts".
- **Goed zitten:** de drie kaartjes staan op dezelfde hoogte als de tekstballon en zijn even hoog; de knop Verder schuift mee (`lijnUit` in `weergave/passend.ts`). **Waarom:** vraag van Nick; wat naast elkaar staat, lijnt uit (K27, rust).
- Er beweegt niets: de maten worden gezet voor het kind iets doet (K16).
- **Steunt op:** eigen keuze (Nick). Test in tests/les0.test.ts.

## 31. Start herdacht na de klastest van 30 november (1 december 2026)

Beslist door Nick (projectdocument 44 "Les 0 herdacht", 45 "Les 1 na de nieuwe Start" en 51 "Verslag Fable 1 december"), gebouwd door Fable na een klikbare mock-up die Nick bekeek en goedkeurde ("Nu mag je alles zo uitwerken en klaarzetten.").

**Aanleiding.** In de klastest van 30 november (vier kinderen, projectdocument 43) liepen drie stappen van Start vast:

- "Welkom in het toetsenbordhuis": geen kind begreep wat het huis was.
- "Licht aan in het huis": ze wisten niet hoe ze het licht moesten laten aangaan. De opdracht vroeg "Druk op een toets van de zolder" voor het kind wist wat de zolder is.
- "Links, rechts, duim": zeer verwarrend.

Wie al kon typen, raakte erdoor; wie het niet kon, niet. De oorzaak was telkens dezelfde: de app vroeg iets voor ze het getoond had.

**De regel die hieruit volgt: eerst tonen, dan doen.** Elke stap van Start toont eerst wat het kind moet doen (het schermtoetsenbord wijst de toets of de rij aan), en vraagt het daarna pas zonder hulp. Elke stap bouwt voort op de vorige.

**De negen stappen (samen ongeveer 6 minuten):**

| Nr | Stap | Wat het kind doet | Stand |
|---|---|---|---|
| 1 | Dit zijn Fien en Jef | leest de strook van de strip | ongewijzigd |
| 2 | Goed zitten | leest de drie kaartjes en gaat goed zitten | ongewijzigd; later een prent per kaartje |
| 3 | Je toetsenbord nakijken | drukt de A en de 6 (als de browser de indeling niet kent) | ongewijzigd |
| 4 | Jouw toetsenbord | drukt de spatiebalk en ziet ze op het scherm oplichten | nieuw |
| 5 | Toetsenjacht | zoekt Enter, Backspace en Shift; daarna de vier door elkaar | de spatiebalk is al gekend |
| 6 | Het toetsenbordhuis | ziet de drie rijen letters een voor een oplichten met hun naam, en drukt telkens een letter | nieuw |
| 7 | De bultjes | eerst met open ogen, dan drie keer met de ogen dicht | de beurt met open ogen is nieuw |
| 8 | Vingers thuis | legt alle vingers en drukt met de duim de spatiebalk | eigen stap (was het slot van de bultjes) |
| 9 | Goed gedaan | sluit af | nieuwe tekst |

**Wat eruit ging, en waarom.**

- **Het introscherm "Welkom in het toetsenbordhuis" en het spel "Licht aan in het huis".** Ze zijn opgegaan in stap 6. De code van het spel is weg (`spellen/lichtaan.ts`, `lichtAanRondes`, de teksten `lichtaan.*`). De tekening met negen ramen (K21) staat nu in `weergave/huis.ts`; een intro met `prent: "huis"` kan ze nog tonen, maar geen les doet dat nog.
- **"Links, rechts, duim"** (Nick, 30 november: "Je mag schrappen."). In de klas doet de leerkracht het droog tikken voor; op het scherm was het verwarrend. Het blok `tik` is weg uit de code. Les 1 neemt het over, met echte letters (zie onderaan).

**Stap 4, Jouw toetsenbord (nieuw).** Fien en Jef: "Kijk naar je eigen toetsenbord. Op het scherm zie je het ook." Opdracht: "Druk op de spatiebalk: de lange toets onderaan." Het schermtoetsenbord wijst de spatiebalk aan. Na de druk blijft ze branden en zeggen Fien en Jef: "Zie je? Wat je drukt, licht hier op." Daarna licht elke toets die het kind drukt even op. **Waarom:** in de test keken kinderen niet naar het schermtoetsenbord, of wisten ze niet dat het hun eigen toetsenbord voorstelt. Alles wat volgt (de toetsenjacht, het huis, de bultjes) steunt daarop. De spatiebalk is de makkelijkste toets om te vinden.

**Stap 5, Toetsenjacht.** De spatiebalk kent het kind al: de eerste ronde vraagt alleen Enter, Backspace en Shift. In de herhaling komt de spatiebalk terug, met haar naam en haar zin (veld `bekend` in de lesdata). Het slot blijft "Knap! Je kent al vier toetsen bij naam."

**Stap 6, Het toetsenbordhuis (nieuw, idee van Nick).**

- Het toetsenbord zelf is het beeld. Het staat groot onderaan, met de cijferrij erbij als een rij lege, vage toetsen (het dak; Nick: "Cijferrij is goed."). Rechts ernaast, op de plaats van de getekende rechterhand, staat de gevel van het huis: elke verdieping staat op de hoogte van haar rij. De getekende handen zijn in deze stap weg. **Waarom:** de link tussen rij en verdieping is dan te zien, niet te onthouden. Dat ontbrak in "Licht aan": het huis stond naast een klein toetsenbord.
- Eerst zeggen Fien en Jef "Het toetsenbord is zoals een huis. Kijk maar." Dan per rij, van boven naar beneden: de rij licht op, de verdieping krijgt dezelfde rand en haar naam, en Fien en Jef zeggen "Dit is de zolder: de bovenste rij letters." Het kind drukt een letter van die rij en een raam gaat aan. Daarna dezelfde drie rijen door elkaar (kelder, zolder, woonkamer), zonder hulp vooraf: "Weet je het nog? Kijk naar het huis." Na een fout of na 3 seconden wachten licht de rij op.
- Twee ramen per verdieping (Nick: "Twee ramen is goed."): elke rij komt twee keer voor, dus op het einde branden alle ramen. Het slot: "Je kent ons huis! In de woonkamer wonen je vingers." Dat is de brug naar de bultjes.
- Een toets van een andere rij: "Nog niet. Kijk naar de rij die oplicht." in de hulpregel tussen de kaart en het toetsenbord, want daar kijkt het kind op dat moment. Daarna telt 0,9 seconde niets, zodat rammen niet helpt (zoals in "Licht aan", punt 12d). Een juiste toets gaat nooit verloren.
- De gevel is een vectortekening in de code (`weergave/gevel.ts`), in de eenheid van het toetsenbord. Later kan er een prent van het huis achter komen; de ramen en de namen blijven van de app.

**Stap 7, De bultjes.** Eerst een beurt met open ogen: "In de woonkamer zitten twee toetsen met een klein bultje. Leg je wijsvingers erop en druk ze allebei in." Het schermtoetsenbord wijst de twee toetsen aan tot ze gevonden zijn. Daarna drie keer met de ogen dicht, met het aftellen van punt 12y. **Waarom:** in de test zochten kinderen met de ogen dicht naar iets wat ze nog nooit gezien hadden. Na de laatste "Gevonden!" gaat de app na een seconde vanzelf naar "Vingers thuis" (Nick, 1 december: "Ja, vanzelf"). **Waarom:** de wijsvingers liggen dan nog op de bultjes; een knop Verder zou ze er weer afhalen.

**Stap 8, Vingers thuis.** Het scherm van punt 27, nu als eigen stap met een handeling: "Je wijsvingers liggen op de bultjes. Leg je andere vingers op de gekleurde toetsen, en je duimen op de spatiebalk. Druk dan met je duim op de **spatiebalk**." ("met je duim" is een toevoeging van Nick op 1 december.) Alleen de spatiebalk telt; een andere toets doet niets en geeft geen fout, want de vingers liggen op de toetsen. Na de druk: "Zo liggen je vingers thuis. Nu ken je de hele startzin: voeten plat, rug recht, schouders los, vingers thuis!" **Waarom:** het kind doet iets met de houding die het net aannam, en de startzin van "Goed zitten" is nu af (projectdocument 44, K5).

**Goed zitten (K5).** De drie kaartjes blijven. Elk kaartje heeft in de lesdata de naam van een prent (`voeten-plat`, `rug-recht`, `schouders-los`, in `src/beelden/houding/`). Zolang die bestanden er niet zijn, toont het kaartje geen prent en ook geen leeg vak: in een les staat nooit een leeg vak. De prenten staan in `docs/prentenlijst.md`.

**Les 1 neemt het droog tikken over (projectdocument 45).**

- De eerste drie kaarten van "Zoek Fien, zoek Jef" liggen vast: f, j, spatie. Zo komt elke vinger een keer aan de beurt voor de kaarten door elkaar komen.
- De opdracht zegt nu: "Druk op de toets die je ziet. De vinger in de getekende handen en de toets op het scherm hebben dezelfde kleur."
- In de klassikale start verwijzen drie zinnen naar "Start" in plaats van naar "Links, Rechts en Duim".

**Nieuw in de code.** De blokken `eigen-toetsenbord`, `toetsenbordhuis` en `thuis`; `ctx.naastToetsenbord()` (iets rechts naast het schermtoetsenbord zetten; het lesscherm haalt het bij de volgende stap vanzelf weg); `toetsenbord.toonHuis()`; het veld `eerst` van de bultjes; het veld `bekend` van de toetsenjacht; het veld `prent` van een kaartje van Goed zitten.

**Bewust niet gedaan.**

- De oefening met de lamp (`zoek-toets` met alleen de spatiebalk) en het slot van de bultjes met een eigen slotzin blijven als bouwsteen bestaan, met hun tests. Geen les gebruikt ze nu.
- Start heeft geen scherm "Tokkelen maar!" meer: dat was de knop van het introscherm. De strook van de strip is het eerste scherm.
- De tabel "Tijd per les" op het leerkrachtscherm toont per les de laatste meting. Een meting van Start van voor 1 december staat er, tot Start op dat toestel opnieuw gedaan is, onder de nieuwe stapnamen; het totaal klopt, de tijden per stap horen bij de oude stappen (wie met de muis over een tijd gaat, ziet de oude titel). We zetten oude metingen niet om: het zijn testgegevens, en het leerkrachtscherm wordt nog herwerkt (projectdocument 36).

**Steunt op:** waarneming in de klastest van 30 november (vier kinderen, een klas; geen onderzoek) en eigen keuzes van Nick. De regel "eerst tonen, dan doen" sluit aan bij voordoen en geleid inoefenen uit de directe instructie; we hebben dat niet zelf nagemeten.

**Wat ons van mening zou doen veranderen:** kinderen die in de volgende klastest in stap 6 niet zien dat de verdieping bij de rij hoort, of die in stap 8 de spatiebalk drukken voor hun vingers liggen. Dan kijken we of de gevel groter moet, of dat stap 8 een knop nodig heeft. Duurt Start in de klas langer dan 8 minuten, dan gaat er een ronde uit stap 6 of 7.

**Tests:** tests/les0.test.ts (elke stap, en twee tests op het echte lesscherm), tests/inhoud.test.ts (de teksten woord voor woord), tests/snel-typen.test.ts (geen aanslag gaat verloren in het toetsenbordhuis), tests/terug-naar-je-plek.test.ts (de eerste drie kaarten van les 1).

## 32. Hoe de lessen opengaan: met het woord van de leerkracht, of bij 90% (1 december 2026)

Beslist door Nick (projectdocument 34 "Hoe gaan de lessen open?", de opdracht `docs/opdrachten/2026-11-29-lessen-openen.md`, en de nalezing C1 tot C7 in projectdocument 48), gebouwd door Fable na een klikbare mock-up (projectdocument 51).

**Waarom.** Tot nu ging een les open zodra het kind 90% haalde in de vorige. In de klas kan een kind zo op een dag tot les 5 doorgaan. Dan slaat het de klassikale start over, waar de leerkracht de nieuwe letters voordoet en naar de handen kijkt, en in de klastest worden de metingen onbruikbaar. De klas blijft samen (projectdocument 30). Nick wil wel enkele kinderen die al goed typen laten doorwerken, om fouten en opmerkingen te zoeken.

**Twee standen per toestel.**

| Stand | Wanneer gaat een les open? |
|---|---|
| **Woord** (de standaard) | Als het kind het woord van die les typt (de lescode), ook zonder 90% in de vorige les |
| **90%** | Zodra het kind 90% haalt in de eindoefening van de vorige les, zonder woord (zoals voordien) |

- **Start en les 1 gaan in beide standen vanzelf open:** ze horen bij dezelfde eerste sessie (projectdocument 08). Het woord geldt vanaf les 2.
- **De volgorde blijft.** Het kind kan alleen het woord typen van de eerste les die nog dicht is. Het woord van een latere les opent niets: "Die les komt later."
- **Een les die open ging, blijft open,** ook als de stand later verandert. Dat geldt ook voor lessen waar het kind al in bezig was voor deze regel bestond: oude voortgang verliest niets.
- De korte eindoefening na twee pogingen, de sterren, extra oefenen en de testknop "Alle lessen openzetten" veranderen niet.
- De standen staan in een type (`LessenOpenen`), zodat er later een derde bij kan (thuis: nog niet beslist, projectdocument 34).

**De woorden** (veld `lescode` in de lesdata). Een woord bevat alleen letters die het kind al kent voor de les begint.

| Les | Woord | Waarom dit woord |
|---|---|---|
| 2 | fjjf | alleen f en j zijn gekend; er bestaat nog geen woord |
| 3 | kjdf | f, j, d en k gekend; nog geen woord |
| 4 | kei | een echt woord met e en i erbij. Tot 1 december 2026 (15.05 uur) was dit "dik"; zie hieronder |
| 5 | slee | uit les 4 |
| 6 | egel | uit les 5 |
| 7 | melk | uit les 6 |
| 8 | maan | uit les 7 |
| 9 | trein | uit les 8 |

**"kei" in plaats van "dik" (projectdocument 53).** Een woord dat de leerkracht voor de hele klas zegt of op het bord schrijft, mag niet over iemand kunnen gaan. "dik" en "dikke" blijven woorden om te typen ("de eik is dik"), maar nooit over een persoon, en niet als het woord van een les. De regel voor elk woord om een les te openen: alleen letters die de klas kent voor de les begint, geen twijfelgeval uit de woordenbank (projectdocument 46) en geen woord over het lichaam. `tests/les6-9.test.ts` waakt daarover.

Nick kan ze aanpassen; een test waakt erover dat elk woord typbaar blijft. De woorden staan ook op het leerkrachtscherm (Nick, 1 december: "Ze mogen op het leerkrachtscherm staan. We gaan dit leerkrachtscherm nadien toch nog aanpakken.") en komen op de fiche van elke les (dat doet de projectchat).

**Het scherm om het woord te typen** (`src/schermen/lescode.ts`).

- Op het startscherm heeft de les die op haar woord wacht de knop "Typ het woord", op de kaart "Verder waar je was" en in de lijst. De andere dichte lessen houden hun slotje.
- Fien en Jef zeggen "Voor les 2 heb je een woord nodig. Je juf of meester zegt het of schrijft het op het bord." Het kind typt het woord in een groot vak en drukt op Enter.
- Een verkeerd woord: "Dat is niet het woord. Kijk nog eens op het bord." Niets wordt rood, niets schudt (K16). Het woord blijft staan zodat het kind het kan vergelijken met het bord; de volgende letter begint een nieuw woord.
- Het juiste woord: "Juist! Les 2 is open." en de knop "Start de les". De knop en de melding hebben hun plaats van bij het begin (K20).
- Het schermtoetsenbord blijft in beeld en toont de toets die het kind drukt, maar wijst niets aan: het woord komt van de leerkracht. Het is geen oefening: er wordt niets gemeten.

**De kaart "Verder waar je was" in de stand woord (C3).** Aan de beurt is de verste les die open is, zolang het kind ze nog niet tot het einde deed; daarna de les die op haar woord wacht. **Waarom:** de oude regel (de eerste les zonder 90%) stuurde een kind dat met het woord naar les 3 ging, terug naar les 2, terwijl de klas al bij les 3 is. Een eerdere les zonder 90% blijft open in de lijst, met een open stip en de knop "Opnieuw".

**Het slotscherm in de stand woord (C4).** Na 90% staat er geen knop naar de volgende les, wel een rustige regel onder de knoppen: "Voor les 3 krijg je een woord van je juf of meester." **Waarom onder de knoppen en niet in de tekstballon:** de tekstballon werd anders vijf zinnen lang (K26: hoogstens drie). Was de volgende les al open, dan staat de knop er gewoon.

**Voor de leerkracht (Ctrl + Shift + L).**

- De schakelaar "Hoe gaan de lessen open op dit toestel?" met twee knoppen, en eronder de woorden van de lessen.
- **"nog geen 90%"** (rode rand) bij een les waar het kind met het woord verder ging zonder 90%. Zo weet de leerkracht wie in de herhalingsweek extra oefening nodig heeft (projectdocument 28, H2). Het kind ziet dit nooit.
- **De stand bij elke meting.** Elke bewaarde poging en elke bewaarde tijd krijgt de stand erbij (veld `openen`). In "Tijd per les" staat onder de naam van de les "met het woord" of "bij 90%". Zo zijn de cijfers van kinderen die mochten doorwerken apart te lezen. Metingen van voor 1 december hebben het veld niet.

**Wat niet verandert.**

- De oefenpagina en de knop "Extra" volgen de les, niet het woord (`isExtraOpen`): een les die met het woord open ging maar nog niet gedaan is, staat er niet (C5).
- Het verhaal volgt ook de les (`isExtraOpen(naLes)` in `logica/verhaal.ts`), niet het woord (C6).
- Het versienummer van de opslag blijft 2: de nieuwe velden (`instellingen.lessenOpenen`, `geopend` per les, `openen` per meting) worden veilig ingelezen.

**Gevolg om te weten.** Op een toestel met oude voortgang staat de stand na deze wijziging op "woord". Een les die al open stond maar waar het kind nog niet in begonnen was, wacht dan op haar woord. Wie alleen wil testen, zet de stand op 90% of gebruikt "Alle lessen openzetten".

**Steunt op:** eigen keuze (Nick), op basis van hoe de klas werkt (projectdocument 30 en 34). Geen onderzoek naar lescodes; het is een praktische regel om de klas samen te houden.

**Wat ons van mening zou doen veranderen:** kinderen die het woord aan elkaar doorgeven en zo toch vooruit lopen (dan helpt een woord per klas of per dag, of accounts); leerkrachten die het woord vergeten te geven; kinderen die na les 1 zonder 90% bij "Typ het woord" blijven hangen in plaats van les 1 opnieuw te doen. Met accounts (fase 5) zet de leerkracht de klas op een les en valt het woord weg.

**Tests:** tests/lessen-openen.test.ts (de twee standen, de kaart, de woorden, oude voortgang, de stand bij elke meting, het startscherm, het scherm met het woord, het slotscherm en het leerkrachtscherm).

## 33. Het toverspoor op het wekscherm (1 december 2026)

Idee van Nick (projectdocument 47, R18), gebouwd door Fable na een klikbare mock-up met drie snelheden (projectdocument 51). Nick: "Toverspoor is goed."

**Wat.** Op het wekscherm vliegt na elk juist woord een kort lichtspoor van de noot die er net bij kwam naar de opwindsleutel van de machine. Komt het spoor aan, dan draait de sleutel een tandje (45 graden) en licht hij even op. Zo ziet het kind wat de strip vertelt: elke noot windt de veer op.

**Dit is de enige beweging op een typscherm, en alleen hier.** K16 (er beweegt niets tijdens het typen) blijft de regel voor elke les en voor de oefenpagina. Het wekscherm hoort bij het verhaal, staat achter de schakelaar van de proef, en mag iets van een spel hebben. Zes regels houden het rustig:

1. **Nooit wachten.** Het volgende woord staat er meteen; typen kan terwijl het spoor vliegt. Er gaat nooit een toets verloren (K20). Alleen na het laatste woord komt eerst het spoor en dan het slot: daar valt niets meer te typen.
2. **Kort:** een halve seconde (`SPOOR.duurMs` in `weergave/spoor.ts`), en het dooft uit. **Nooit twee sporen tegelijk:** komt er een woord bij terwijl een spoor nog vliegt, dan is dat spoor meteen aangekomen (de sleutel draait) en vertrekt het nieuwe.
3. **Een korte weg, weg van het woord:** van de notenbalk naar de machine, in een zachte boog onder het woord door. Het woord en het schermtoetsenbord blijven stil.
4. **Geen geflikker, geen felle gloed:** warm messing, zes kleine lichtpuntjes waarvan de staart zwakker is.
5. **Minder beweging:** staat dat aan op het toestel (`prefers-reduced-motion`), dan vliegt er niets. De sleutel springt alleen een tandje verder.
6. **Alleen na een juist woord.** Een fout of een losse letter geeft geen spoor.

**De opwindsleutel tekent de app zelf** (twee ringen op een as, in messing met een donkere omtrek), zodat hij kan draaien. Waar hij op de prent staat, staat per machine in `verhaal.json` (veld `sleutel`: het midden en de breedte, in procent van de prent). Een machine zonder dat veld heeft geen sleutel en geen spoor; het slot komt dan meteen na het laatste woord, zoals voordien. Nu heeft alleen de speurhond een prent en dus een sleutel. **Voor de tekenaar:** elke machineprent heeft een vaste, vrije plek voor de sleutel (docs/prentenlijst.md).

**Het slot na het wekken** (Nick, 1 december): Fien en Jef zeggen alleen "Hij doet het weer!". Wat het lied is, blijft een mysterie (Nick: "In een game verzamel je soms ook dingen, zonder dat je weet waarvoor het dient of waar het van komt."). Onder de machine staat het lied tot nu: de drie noten uit de wind, de stukjes die het kind al had, en ernaast de vier nieuwe noten in messing, de kleur van het spoor.

**Steunt op:** eigen keuze (Nick), na een mock-up. Dat een korte beloning na een juist antwoord motiveert zonder af te leiden, is een aanname; we hebben het niet gemeten.

**Wat ons van mening zou doen veranderen:** kinderen die naar het spoor kijken in plaats van naar het woord, die wachten tot het aangekomen is voor ze verder typen, of meer fouten maken op de eerste letter na een woord. Dan wordt het spoor korter, of vliegt het alleen na het laatste woord. Die meting kan pas in de klastest van de proef.

**Tests:** tests/verhaal-scherm.test.ts (alleen na een juist woord, nooit twee sporen, geen toets verloren, minder beweging, opruimen, een machine zonder sleutel; en het spoor zelf).

## 34. Het script van zeven hoofdstukken in de proef (1 december 2026)

Het script is van Fable (projectdocument 50), op de keuzes van Nick in projectdocument 47 en 49 (R18 tot R21) en zijn beslissing over de draagkoffer (R22: "We gaan voor de draagkoffer."). Het staat achter de schakelaar van de proef: de klas ziet het niet. **Waarom nu al in de app:** Nick kan het verhaal lezen en beoordelen op de plaats waar kinderen het zullen lezen, voor er 31 prenten getekend worden. Tekst is goedkoop om aan te passen, een prent niet (zelfde redenering als punt 29).

**Wat er staat.**

- **Zeven hoofdstukken** in `verhaal.json`: De torens in de verte, Onder het laken, Iets op de weg, Verder langs de zandweg, Voor de wegwijzer, Het kaartje, De brug. Vier machines, een per stukje van het lied: de speurhond (3), de lantaarn (4), de verkenner (5) en de ridder (7).
- **Lege vakken met hun beschrijving.** Alleen hoofdstuk 1 en de eerste prent van hoofdstuk 3 hebben een prent. Elk ander vak toont wat er moet komen (klein, grijs, schuin), met het vertelkader en de ballonnen er al bij. Dat geldt nu ook voor een wek-vak zonder machineprent. In een les blijft een leeg vak leeg (projectdocument 07).
- **Wanneer een hoofdstuk opengaat.** Hoofdstuk 2 hoort na les 6 en hoofdstuk 3 na les 7. Die lessen bestaan nog niet; in de proef gaan ze open na les 5 (projectdocument 40, P4). Het veld `naLesLater` onthoudt de echte les, en een test herinnert eraan zodra les 6 of 7 bestaat. Hoofdstuk 4 tot 7 (na les 9, 13, 14 en 16) zijn alleen te lezen met "Alle lessen openzetten". **Bijgewerkt in punt 36:** les 6 tot 9 bestaan nu; hoofdstuk 2 gaat open na les 6, hoofdstuk 3 na les 7 en hoofdstuk 4 na les 9, en `naLesLater` is weg.

**Drie dingen die de app nu op een prent kan zetten.**

- **De slotstrook (`naWekken`).** Na het wekken komt nog een strook: wat de machine doet nu ze wakker is (de speurhond loopt weg, de lantaarn geeft een strookje papier). In de volgorde van het hoofdstuk: de stroken, het spel, de slotstrook. Is de machine al wakker, dan gaat "Verder" in het wek-vak meteen naar de slotstrook.
- **Een opschrift (`opschrift`).** Tekst die in het verhaal op een voorwerp staat: het kaartje aan de koffer ("Gevonden aan de beek, na het hoge water."), het afgescheurde blad ("Het hart van de stad is"), het strookje van de lantaarn ("zoek het getik"), het kaartje van Fien en Jef. De app zet ze op een stukje papier in de letter van een typemachine; de prent blijft zonder tekst (projectdocument 37, T7). Het opschrift wordt mee voorgelezen.
- **De drie noten in de wind (`noten`).** In de strook van Start, in de lucht boven de torens (R19): "De wind brengt drie noten mee. Dan is het stil." Het zijn de eerste drie noten van het lied van de stad; daarom begon het lied op het verhaaloverzicht al met drie noten. **Dit is de enige wijziging van dit punt die de klas ziet**: de strook van Start is een les, geen proef. Nick: "Het spreekt tot de fantasie omdat de stad in het begin enkele noten met de wind laat meereizen, alsof het een lied speelt dat niet afgewerkt is."

**Wie de machine niet wakker krijgt, leest toch verder.** Het verhaal is voor elk kind, ook voor wie nog traag typt. Twee wegen, allebei klein gehouden: onder de drie niveaus staat "Niet nu: lees verder", en na "Je papier is op" heet de derde knop "Lees verder". De machine blijft dan grijs op het overzicht en het kind krijgt het stukje van het lied niet; wekken kan later nog. **Deze twee knoppen heeft Nick nog niet gezien** (in het script stond "hoe precies: te kiezen bij de mock-up"); ze staan alleen in de proef.

**De keuzes in het verhaal zelf** (waarom de hond de koffer vindt, de neus van de speurhond, het strookje "zoek het getik", de roeiboot op het einde) staan met hun waarom in projectdocument 50, S1 tot S10 en R22. Enkele zijn nog niet door Nick bevestigd (vraag 1 tot 5 in dat document): de toon, de neus die naar de zolder wijst, de knipogen naar de lessen ("Vingers thuis."), de roeiboot, en of er prenten geschrapt worden.

**Niet gedaan.**

- De echte hond: in hoofdstuk 2 en 3 hoort hij er al bij, maar in les 5 staat nog de egel, tot de tekenronde (beslist op 1 december). Wie de proef leest, ziet de hond dus zonder dat hij voorgesteld is. **Vervangen in punt 36:** de hond komt nu al in les 5.
- De openingszinnen per les, de verhaalkaartjes en de voorleesversies: later, met Opus (projectdocument 47).
- Geluid: het lied klinkt nog niet.

**Steunt op:** eigen keuzes (Nick) en een voorstel van Fable. Dat een verhaal rond de lessen kinderen doet terugkomen, is de aanname van de hele verhaalmodus (projectdocument 31 en 39); de proef moet dat nog tonen.

**Wat ons van mening zou doen veranderen** (uit projectdocument 50): kan een kind van 9 een hoofdstuk niet in een zin navertellen, dan is het te vol en schrappen we prenten. Vraagt geen kind naar het vervolg, dan zijn de vragen op het einde van de hoofdstukken te zwak. Slaan veel kinderen het wekken over met "Niet nu", dan gaat die knop weg of komt hij pas na een poging.

**Tests:** tests/verhaal.test.ts (de zeven hoofdstukken, de vier machines, de volgorde stroken, spel, slotstrook, korte teksten, de beslissingen R19 tot R22) en tests/verhaal-scherm.test.ts (de slotstrook, verder lezen zonder te wekken, het opschrift, de noten in de wind).

## 35. De spelstrook van "Over de beek" is een prent in drie lagen (1 december 2026)

Opdracht en redenering: projectdocument 52. Nick zag eerst een klikbare mock-up (de echte app, met een balk om te wisselen tussen de oude strook, de strook met prenten, drie hoogtes en twee decors) en koos daarna.

**Wat.**

- **Drie lagen prenten** in plaats van een strook die de app tekent (vervangt punt 12l, keuze 1): het decor (de oever, de beek, het huis), de stapstenen (vier vormen, als knipsels), en Fien en Jef (de zwaaiprenten die al in de app staan). De app tekent zelf niets meer, behalve de lichte kringen en de schaduw onder de voeten.
- **De strook is 1270 op 230** (was 1270 op 150), en hoogstens 56% van het podium (was 38%). De zone van de opdracht is iets lager (20% van het podium in plaats van 24%); de tekst en de letters blijven even groot. De tekstballon met de doelzin komt links naast de opdracht omhoog.
- **De stenen vormen een pad** van de linkeroever naar de oever onder het paadje van het huis: 36 stenen, een per juiste toets, om en om iets dichter en iets verder, zoals voetstappen. Niet langer drie rijen van twaalf. De vier vormen wisselen af; verder weg zijn ze tot 10% kleiner.
- **De plek van de volgende steen** heeft de vorm van de steen, wit met de donkere rand `#1b2a4a`. **De plekken die later komen** zijn een kleine, lichte kring op het water.
- **Fien en Jef** staan bij de start groot links vooraan op de oever, en op het einde kleiner op het paadje bij het huis. De slotzin schuift naar links, want ze staan dan dicht bij de rechterrand.
- **De doelzin van les 1** eindigt nu op "Leg het hele pad, dan zijn we thuis!" (was "Leg drie rijen stenen, dan zijn we thuis!").
- De spellen van les 2 tot 5 gebruiken voorlopig dezelfde strook (punt 12t): het pad heeft altijd een steen per teken, wat het aantal ook is.

**Waarom.**

- **Een hand.** Het verhaal en de strip zijn prenten in de klare lijn. Een strook die de app tekent, staat daar haaks op (Nick, 1 december 2026). Hij vond de getekende strook eerder al goedkoop ogen (28 november 2026). Met een decor uit dezelfde bron vormen de spellen en het verhaal een geheel.
- **Hoger, omdat de prent het vraagt.** Het decor is 16 op 9. Op 150 hoog toont de band alleen water en gras: het huis, het doel van het spel, is weg. Op 230 staat het huis er met deur, ramen en luiken. Hoger kan niet op 1366 x 768: vanaf ongeveer 240 schuift de strook over de letters.
- **De plekken tonen.** Het kind ziet hoe ver het nog is en waar het pad naartoe gaat, zonder teller. De kringen zijn rustiger dan de stippelranden van vroeger.
- **Lagen, geen ene prent.** Zo blijft het decor stil en komt er alleen een steen bij (K16, K20). En een ander decor of andere stukken zijn een ander bestand en andere plaatsen, geen nieuw spel.

**Decor 1 of decor 2.** Er zijn twee decors gemaakt. Decor 1 (16 op 9, `beek-decor`) toont in de band het huis tot aan de dakrand: het dak en de kruinen van de knotwilgen vallen weg. Decor 2 (3 op 1, `beek-decor-breed`) heeft het hele landschap in een lage band: het huis met dak, de beek recht door het midden, lucht erboven. In de mock-up was decor 2 rustiger en stond het doel volledig in beeld, maar het huis is er klein en ver, het pad werd weer een brede strook van drie rijen, en het water is maar een lage strook. Nick koos decor 1: "Ik kies precies toch het decor met het halve huis, we kunnen dit later nog altijd veranderen indien nodig." Decor 2 staat als bronprent in `docs/beelden/spelstroken/`, niet in de app en niet in de code.

**Tegen.**

- Het huis heeft geen dak in de strook.
- De stenen zijn iets kleiner dan vroeger (ongeveer 35 punten breed tegen 39) en liggen onderaan rechts in de strook.
- De strook neemt meer dan de helft van het podium in: boven de strook is er geen lege ruimte meer.
- Op een lager scherm krimpt de prent, en de kaart krimpt mee: het spel staat dan in een smaller kader dan de oefenregels ervoor en erna (1066 breed in plaats van 1270 in een venster van 1366 x 650). Bij de overgang van een oefening naar het spel verandert de breedte van de kaart dus een keer. Binnen het spel verspringt er niets.
- In het smallere kader is de tekstballon smaller en komt hij dichter bij de letters. Bij de lange regels van les 4 en 5 raakt het lichte vak rond de letters de rand van de ballon; de letters zelf blijven vrij. (Dat was op het volle scherm ook al zo, voor dit punt.)
- De app laadt een prent van ongeveer 145 kB meer.

**Lager scherm: het kader krimpt mee (Nick, 1 december 2026, 16.56 uur).** In een lager venster (een Chromebook met adresbalk en tabbladen) krimpt de prent in haar geheel. Eerst bleef de kaart breed, met wit links en rechts van de prent; dat stoorde Nick. Nu is de kaart altijd even breed als de prent, en zie je naast de kaart de achtergrond van de pagina. De slotzin hangt aan de rechterrand van de kaart, zodat hij in elk kader past. Nagekeken op 1366 x 768, 650 en 600: niets schuift over de letters of het schermtoetsenbord. Niet getest op een echte Chromebook. Alleen het spel verandert; de oefenregels houden hun brede kaart.

**De veilige zone: de regel voor de volgende decors** (stijlgids, deel 7). Krimpen is een noodoplossing voor een decor dat niet verder bijgesneden kan worden: bij de beek staat het huis tegen de bovenrand van de band en liggen de stenen onderaan. Een nieuw decor vragen we in 3 op 1 (2172 x 724), met alles wat belangrijk is in een band van 300 hoog in het midden en landschap dat mag wegvallen erboven en eronder. Dan vult de strook in elk venster de hele breedte en valt er alleen lucht of gras weg, nooit het doel. Dat bijsnijden is nog niet gebouwd: het komt er met het eerste decor dat een veilige zone heeft. Een nieuwe versie van het beekdecor met het huis lager volgt later.

**Steunt op:** eigen keuze van Nick, na een mock-up. Dat er tijdens het typen niets beweegt en dat versiering die niet bij de taak hoort afleidt: onderzoek, zie stijlgids deel 1 (Rey 2012; Sundararajan en Adesope 2020), met dezelfde kanttekening: dat onderzoek gaat over leren uit tekst, niet over typen.

**Wat ons van mening zou doen veranderen:** kijken kinderen in de klastest naar de prent in plaats van naar de letters, of typen ze trager of met meer fouten dan in de oefenregels ervoor, dan wordt de strook weer lager of soberder. Missen kinderen het huis ("waar is ons huis?"), dan nemen we decor 2 of vragen we een nieuw decor met het huis lager. Zien kinderen de stenen niet liggen of weten ze niet hoe ver ze zijn, dan worden de stenen groter of komt er een ander pad. Vinden ze vier keer dezelfde beek saai (les 2 tot 5), dan krijgen die spellen eerst hun eigen strook (punt 12t).

**Tests:** tests/beek-strook.test.ts (de drie lagen, een steen per juiste toets, de volgende plek, het einde, het pad voor elk aantal stenen, de doelzin, de slotzin aan de rechterrand). De breedte van de kaart in een lager venster staat in de stijl en is nagekeken met schermafbeeldingen, niet met een test en tests/snel-typen.test.ts (geen toets verloren, de volgende plek over de grens van een regel, de spellen van les 2 tot 5).

## 36. Les 6 tot 9, de hond in les 5, en "kei" voor les 4 (1 december 2026)

Opdracht en redenering: projectdocument 53 (de tabel per les is beslist door Nick op 1 december 2026, 18.26 uur: "Je voorstellen zijn goed en de hond mag er in."). Gebouwd door Fable. Dit is de eerste van twee stappen; les 10 tot 13 volgen.

**Wat.**

| Les | Nieuw | Plek | Spel | Woord om te openen |
|---|---|---|---|---|
| 6 | q, m | de zolder van het huis | Wat ligt er onder het laken? | egel |
| 7 | a, n | de boomgaard | Appels plukken | melk |
| 8 | r, t | het dorpsplein met de markt | Markt op het dorpsplein | maan |
| 9 | o, u | de zandweg | Lichtjes langs de zandweg | trein |

- **Dezelfde opbouw en dezelfde bouwstenen als les 2 tot 5:** de klassikale start (met het oefenbord), de intro met de titelprent, zoek de toets, oefenregels, een spel, oefenregels, de eindoefening met de korte versie, het slot. Er is geen enkele uitzondering per les gebouwd.
- **Zoek de toets** begint in les 7, 8 en 9 met een vaste reeks die de vinger laat terugkeren (q a q ..., j n j ...; f r f r f r f t f t f t f; l o l ..., j u j ...). Les 6 heeft er geen: de q en de m zijn de plek van de pinken, er verlaat geen vinger zijn plek (zoals in les 2 en 4, punt 12w). In les 8 is het een reeks van dertien: een vinger typt de twee letters, en twee keer na elkaar dezelfde kaart mag niet (12t).
- **De woorden** komen uit de woordenbank (projectdocument 46), van de les en de vorige lessen. De bank, de verboden woorden en de twijfelgevallen staan in `tests/woordenbank.ts`; een test laat geen ander woord toe.
- **Beslist door Nick bij het nakijken** (1 december 2026, 20.14 tot 20.25 uur):
  - De weinig gekende woorden van les 6 (kiem, mijl, mild, smid) blijven, ook in het spel en de oefenregels: "De woorden van les 6 mogen er wel in."
  - "is" staat nu in de woordenbank, bij les 4. Het stond er niet in, terwijl het in bijna elke zin staat.
  - "lijf" is geen twijfelgeval meer en staat in de bank bij les 4. Het mag, met dezelfde regel als "dik": nooit in een zin over het lichaam van een persoon. Het blijft daarom op de lijst `LICHAAM` in de tests, die geen zin met zo'n woord toelaat.
- **Zinnen vanaf les 7**, klein, zonder hoofdletter en zonder punt. Les 6 heeft er geen (zo beslist in de tabel), al hebben les 4 en 5 er wel.
- **De q** zit in geen enkel woord. Ze wordt geoefend in "Zoek de toets", in de oefenregels (groepjes zoals "qsq") en in de eindoefening. Les 6 heeft daarom weer een lijst `groepjes`: zo komt de q ook in "Extra" terug.
- **Een eigen spel per les**, op het spelsjabloon, met een strook in drie lagen. Het typen is voor elk spel dezelfde code (`src/spellen/typspel.ts`, ook voor "Over de beek"); een spel is een strook, de woorden en een slotzin.
- **De hond met de koperen stofbril komt al in les 5**, in plaats van de egel: de klassikale start, de naam van het spel ("De hond vindt de weg"), de doelzin en de slotzin. De intro van les 5 noemde de egel niet en is niet veranderd. "egel" blijft een woord om te typen. De strook van les 5 blijft voorlopig de beek (12t). Vanaf les 6 staat de hond in elke strook, voorlopig als eenvoudige vorm.
- **Les 4 gaat open met "kei"** in plaats van "dik" (punt 32).
- **Het verhaal:** hoofdstuk 2 gaat open na les 6, hoofdstuk 3 na les 7, hoofdstuk 4 na les 9 (hoofdstuk 5 na les 13 stond al goed). `naLesLater` is weg uit `verhaal.json`. De openingszinnen blijven leeg.
- **De tussenstop** na les 6 en na les 9: er is een plek, en ze toont niets. In de lesdata staat `"tussenstop": true`; het startscherm vraagt aan `src/logica/tussenstop.ts` of er een rij moet komen, en krijgt nee.
- **Een tweede tabblad op het startscherm:** "2 · Meer letters" met les 6 tot 9. Tien rijen passen niet op een Chromebook zonder scrollen (12b).

**Het laken van les 6: er gaat iets weg.** Op de zolder staat een draagkoffer onder een oud laken; de hond zit ervoor. Bij elke juiste toets ligt het laken een even groot stapje verder: schuin naar rechts en naar beneden, afgesneden bij de vloer. Eerst komen het handvat en de linkerhoek van de koffer tevoorschijn, op het einde ligt het laken als een hoopje op de vloer en staat de koffer er helemaal. Er zijn geen plekken en geen teller: het laken zelf toont hoe ver het kind is.

- **Geen beweging (K16).** Het laken verspringt, zonder overgang, zoals een steen die erbij komt. Er schuift niets.
- **De koffer blijft dicht.** De tabel zegt "tot de typemachine in haar draagkoffer staat". Het spel is het moment voor de strip (hoofdstuk 2), waar Jef de koffer openklikt en zegt: "Een typemachine!" Toont het spel de typemachine al, dan is die prent haar verrassing kwijt. Daarom eindigt het spel op de dichte koffer, met "Het laken is weg. Een oude koffer! Wat zou erin zitten?". **Beslist door Nick** (1 december 2026, 20.25 uur: "Doe je voorstel van de koffer"). De koffer open tonen is een andere vorm en een andere slotzin, geen ander spel.

**De stroken hebben een veilige zone** (stijlgids, deel 7 en 11). Alle plaatsen staan in de punten van een decor van 3 op 1 (2172 x 724), de maat waarin we de decors vragen. In een lager venster wordt de strook lager en valt er boven en onder decor weg; de kaart blijft even breed. Het krimpende kader van punt 35 geldt alleen nog voor de beek. Zolang de prenten er niet zijn, is het decor een egaal vlak en zijn de stukken eenvoudige vormen, zonder beschrijving in het vlak.

**Kleine keuzes bij het bouwen.**

- **Twee woorden per regel, vijf regels, woorden van hoogstens vijf letters.** Drie woorden op een regel raken de tekstballon met de doelzin (dat stond al als nadeel in punt 35).
- **Fien en Jef staan op het einde rechts**, voorbij de koffer, de mand, de kraam of de lichtjes. In het midden zou de slotzin over de knop Verder vallen.
- **De slotzin staat in de lesdata** (`slot` in het spel-blok), zodat alle tekst van een les op een plaats staat.
- **De titels van les 7, 8 en 9 zijn kort** ("Twee vingers op stap", "Twee buren op de zolder", "Rechts naar de zolder"): een lange titel wordt onder de titelprent afgekapt.
- **Het slot van les 6 en les 9 belooft geen volgende les:** daar komt eerst een tussenstop.

**Waarom nu, en niet na de klastest** (projectdocument 53; Nick: "Voor mij mag het bouwen zo al beginnen.").

- Een les is gegevens in de app. Een reeks erbij of eraf is weinig werk.
- Wat de klastest over alle lessen kan zeggen, zit in de bouwstenen, en die veranderen hier niet.
- De klastest heeft nog geen datum en geen toestemming, en een vlotte klas haalt het einde van les 5 snel.
- De volgorde van de letters ligt vast (projectdocument 08), en de woordenbank per les is klaar (46).

**Waarom de hond nu al in les 5.** Nick koos ervoor. Zo ontmoet een kind in les 6 geen hond die nooit is voorgesteld. De prent van de strook van les 5 wordt toch nieuw gemaakt (projectdocument 52): de hond komt daar meteen als knipsel, zodat er geen egel getekend wordt die later weer weg moet. Dit vervangt de afspraak van 1 december dat de egel pas bij de tekenronde de hond wordt (punt 34).

**Tegen.**

- Blijkt in de klastest dat twee letters per les te snel gaat, dan verschuiven lessen, en daarmee de tussenstops, de machines van het verhaal en de fiches. Ook dan is een extra herhaling de eerste oplossing.
- De q wordt alleen in groepjes zonder betekenis geoefend.
- Les 6 heeft geen zinnen, na twee lessen met zinnen. In "Extra" bij les 6 komen de zinnen uit les 4 en 5.
- "De zolder" betekent in het spel van les 6 de echte zolder van het huis, en in de andere lessen een rij van het toetsenbord. De teksten zeggen "de zolder van ons huis", en les 6 noemt de rij niet. Toch kan een kind het door elkaar halen.
- De vormen in de stroken zijn placeholders: een kind dat ze nu ziet, ziet cirkels en een rechthoek, geen appels en geen kraam.
- Vijf regels van twee korte woorden is ongeveer evenveel typen als in de beek, maar met meer regels: de regel wisselt vaker.

**Steunt op:** eigen keuze (Nick), op een voorstel van de projectchat; de vorm van het laken is een voorstel van Fable, te bekijken in de klikbare versie. Dat er tijdens het typen niets beweegt en dat versiering die niet bij de taak hoort afleidt: onderzoek, zie stijlgids deel 1 (Rey 2012; Sundararajan en Adesope 2020), met dezelfde kanttekening: dat onderzoek gaat over leren uit tekst, niet over typen. Geen onderzoek naar de volgorde q m, a n, r t, o u: die komt uit de leerlijn (projectdocument 08).

**Wat ons van mening zou doen veranderen.**

- Kijken kinderen naar het laken in plaats van naar de letters, of wachten ze na elke toets om het te zien verspringen: dan verspringt het laken per woord in plaats van per toets, of worden de stapjes kleiner.
- Begrijpen kinderen niet dat hun toets het laken wegtrekt, of zien ze de stapjes niet: dan worden de stapjes groter, of komt er toch iets bij (bijvoorbeeld een plooi per toets).
- Vragen kinderen "waar is de typemachine?" of vinden ze de dichte koffer een teleurstelling: dan gaat de koffer open op het einde.
- Halen veel kinderen geen 90% in les 6 tot 9, of duurt een les veel langer dan de vorige: dan gaat het te snel en komt er een herhaling bij.
- Verwarren kinderen de zolder van het huis met de zolder van het toetsenbord: dan krijgt de plek van les 6 een andere naam in de teksten.
- Vinden leerkrachten "geen zinnen in les 6" een stap terug: dan krijgt les 6 er drie of vier ("jef is slim" kan al).

**Niet in deze stap.** De tussenstops zelf, les 10 tot 16, de fiches van les 6 tot 9, de prenten (decors, knipsels, de hond, de titelprenten), en de openingszinnen van het verhaal.

**Tests:** tests/les6-9.test.ts (de lesdata, de woorden uit de woordenbank, de zinnen, geen verboden woorden of twijfelgevallen, het woord per les, de hond in les 5, de drie lagen en de veilige zone van elke strook, het laken stap voor stap, de vier spellen tot het einde zonder een toets te verliezen, de tussenstop die niets toont, extra oefenen en de oefenpagina), tests/verhaal.test.ts (na welke les een hoofdstuk opengaat), tests/lessen-openen.test.ts (de woorden). Het lagere venster is nagekeken met schermafbeeldingen op 1366 x 768 en 1366 x 650, niet met een test. Niet getest op een echte Chromebook.

## 37. De gespiegelde lettervolgorde: les 7 n b, les 8 a p, les 9 r u (2 december 2026)

Opdracht en redenering: projectdocument 56 (beslist door Nick op 2 december 2026, 8.38 uur: "Ik ga akkoord"). Gebouwd door Fable. Dit is de eerste van twee stappen; les 10 tot 13 volgen met t y, o z, v c en w x. Dit punt vervangt in punt 36 de letters, de woorden, de zinnen, de vaste reeksen, de titels en de woorden om te openen van les 7 tot 9. Al het andere uit punt 36 blijft.

**Wat.**

| Les | Was | Wordt | Beweging | Woord om te openen |
|---|---|---|---|---|
| 7 | a, n | n, b | beide wijsvingers schuin naar de kelder | melk (blijft) |
| 8 | r, t | a, p | beide pinken naar de zolder | blij (was maan) |
| 9 | o, u | r, u | beide wijsvingers naar de zolder | lamp (was trein) |

- **Waarom:** in les 1 tot 6 doen beide handen telkens dezelfde beweging met dezelfde vinger. In de oude les 7 tot 9 was dat weg: twee verschillende bewegingen (a en n), of twee toetsen voor een vinger (r en t). Nick: "Mij lijkt het voor een kind gemakkelijker om te spiegelen dan ineens twee verschillende bewegingen te leren." De argumenten voor en tegen, wat bekeken en niet gekozen is, en wat ons van mening zou doen veranderen, staan alleen in projectdocument 56.
- **De spiegel van de n is de b, niet de v:** op Belgisch AZERTY ligt de komma onder de j.
- **Wat blijft:** de plekken, de spellen, de stroken, de slotzinnen, de opbouw van elke les, na welke les een hoofdstuk van het verhaal opengaat, en de tussenstop na les 9. Aan de code van de app is niets veranderd: alleen de lesdata (`les-7.json`, `les-8.json`, `les-9.json`).
- **De woorden** komen uit projectdocument 56: 28 voor les 7, 63 voor les 8, 75 voor les 9 (`tests/woordenbank.ts`). Dat is minder dan voordien (60, 89 en 102).

**Kleine keuzes bij het bouwen.**

- **De uitleg is een beweging met beide handen.** Les 7 zegt "schuin naar het midden" en noemt de kelder de eerste keer met haar plaats ("de kelder, de rij onder de bultjes"). Les 8 en 9 zeggen "naar de zolder", zonder "schuin": de a, de p, de r en de u liggen bijna recht boven de plek van hun vinger.
- **De b ligt verder dan de n** (anderhalve toets tegenover een halve). De klassikale start en de tip voor de leerkracht zeggen dat, want de bewegingen zijn elkaars spiegel in richting, niet in afstand.
- **Zoek de toets** begint in elke les met twee reeksen van zeven, een per hand: j n j n j n j en f b f b f b f; q a q ... en m p m ...; f r f ... en j u j .... De rechterhand eerst in les 7: de n ligt het dichtst.
- **De andere kaarten van "Zoek de toets"** zijn de letters van dezelfde vingers: in les 7 de g en de h, in les 9 de n en de b. Zo oefent het kind het verschil tussen de toetsen van een wijsvinger.
- **De hulpzin** ("Typ de b met je linkerwijsvinger. Dan terug naar het bultje.") zegt niet of een vinger schuin of recht gaat. Voor de b, de n en de p hoefde er dus niets te veranderen; de p gaat terug naar de m.
- **De tip voor de leerkracht noemt de spiegelfout** (een b waar een n staat) en het woord "andere hand", zoals het leerkrachtscherm.
- **De titels:** "Samen naar de kelder", "De pinken naar de zolder", "De wijsvingers naar de zolder".
- **Geen zin waarin "is" op een woord met een p volgt** ("de lamp is aan", "de kip is ..."): de test op verboden woorden kijkt ook over de spaties heen, en hield die twee zinnen tegen.
- **De ridder staat in geen enkele zin van les 9.** "ridder" en "brug" zijn woorden van les 9, maar samen in een zin verklappen ze hoofdstuk 7.

**Tegen** (bovenop projectdocument 56).

- De zinnen van les 7 tot 9 zijn armer: geen "het", "niet", "met", "op" of "ook", en geen werkwoord in de derde persoon ("de kat eet", "de uil vliegt"), want de t komt pas in les 10. Bijna elke zin is "... is ...", of heeft een werkwoord in het meervoud ("fien en jef spelen").
- Les 7 heeft maar 28 eigen woorden. Het spel en de oefenregels halen daar al 21 van aan; in "Extra" komen dezelfde woorden vaker terug.

**Steunt op:** eigen keuze (Nick en Claude) en andere cursussen; zie projectdocument 56. Geen onderzoek dat lettervolgordes bij kinderen vergelijkt.

**Tests:** tests/les6-9.test.ts (de letters per les, een letter per hand met dezelfde vinger, de vaste reeksen, de woorden uit de nieuwe woordenbank, de zinnen, de woorden om te openen), tests/lessen-openen.test.ts (de woorden), tests/verhaal.test.ts (de speurhond en de lantaarn vragen alleen woorden met geleerde letters; ongewijzigd), tests/inhoud.test.ts (628 items in plaats van 711).

## 38. Les 10 tot 13 met de gespiegelde volgorde, en de vaste placeholderstrook (2 december 2026)

Opdracht en redenering: projectdocument 56 (de lettervolgorde, beslist door Nick op 2 december 2026) en projectdocument 53 (de opbouw, de plekken en de spellen). Gebouwd door Fable. Dit is de tweede stap na punt 37.

**Wat.**

| Les | Nieuw | Beweging | Plek | Spel | Woord om te openen |
|---|---|---|---|---|---|
| 10 | t, y | beide wijsvingers schuin naar de zolder | de molen | Een zak meel op de kar | huis |
| 11 | o, z | beide ringvingers naar de zolder | de vijver | Een eend of een kikker op een blad | typen |
| 12 | v, c | alleen links: wijsvinger en middelvinger naar de kelder | de boerderij met de wei | Een schaap in de wei | zon |
| 13 | w, x | alleen links: pink en ringvinger naar de kelder | de wegwijzer | De wegwijzer draait terug | schaap |

- **Dezelfde opbouw en dezelfde bouwstenen als les 2 tot 9.** Er is geen uitzondering per les gebouwd.
- **Na les 13 kent het kind alle zesentwintig letters**, en zijn alle 581 woorden van de woordenbank typbaar (`tests/woordenbank.ts`, uit projectdocument 56).
- **Les 12 en 13 zijn niet gespiegeld:** de spiegels van v, c, w en x zijn leestekens. De teksten zeggen "alleen je linkerhand" en noemen de kelder opnieuw met haar plaats.
- **Zoek de toets** begint in elke les met twee reeksen van zeven: f t f ... en j y j ...; l o l ... en s z s ...; f v f ... en d c d ...; q w q ... en s x s ....
- **Een derde tabblad op het startscherm:** "3 · Alle letters" met les 10 tot 13. Acht rijen in het tweede tabblad passen niet op een Chromebook zonder scrollen (12b).
- **De tussenstop na les 13:** een plek die niets toont, zoals na les 6 en 9. Het slot van les 13 belooft geen volgende les.
- **Het verhaal:** hoofdstuk 5 stond al op "na les 13" en gaat nu dus echt open (alleen met de proef aan). Aan `verhaal.json` is niets veranderd.

**De vaste placeholderstrook** (projectdocument 07, bijsturing van 1 december 2026, avond: "eerst de oefening, het spel pas met de prent").

- De vier spellen tonen dezelfde strook (`src/spellen/plek-strook.ts`): een egaal vlak, een rij plekken in twee rijen om en om, en Fien, Jef en de hond. Elke juiste toets vult een plek; de volgende plek is wit met een donkere rand.
- Er zijn geen eigen voorlopige vormen per spel (geen kar, geen bladeren, geen schapen) en geen plaatsen op een voorlopig decor. Dat werk gaat toch weg zodra de prent er is, en de plaatsen worden dan opnieuw gemeten.
- De naam, de doelzin en de slotzin verschillen wel per les en staan in de lesdata. Het veld `beschrijving` zegt per spel wat de strook met de prent moet tonen.
- De strook heeft dezelfde band en dezelfde veilige zone als de stroken van les 6 tot 9 (stijlgids, deel 7 en 11), en het typen is dezelfde code (`typspel.ts`).
- **De prenten zijn intussen getekend** (`docs/beelden/prenten-2-december/`, pull request 51). Ze komen in de app met projectdocument 57; dan krijgt elk spel zijn eigen strookmodule en verdwijnt de placeholder voor die les.
- **De wegwijzer van les 13** werkt anders dan de andere spellen: er komt niets bij, er draait iets. Dat is een nieuw mechanisme en hoort volgens projectdocument 07 bij Fable, met een klikbare versie. Tot dan zegt de doelzin "draait hem een stukje terug" terwijl de strook plekken toont.

**Kleine keuzes bij het bouwen.**

- **Geen woorden buiten de bank.** De voorbeeldzinnen van projectdocument 56 voor les 11 en 12 ("de speurhond zoekt het spoor", "de vogel vliegt in de lucht") hebben een woord dat niet in de bank staat (zoekt, spoor, vliegt). Die zijn niet aan Nick voorgelegd, dus staan er zinnen met alleen bankwoorden: "de zomer is mooi" en "de vis is in de vijver". `BUITEN_DE_BANK` blijft leeg.
- **Geen zin met de speurhond, de machine, de ridder of de wegwijzer.** Het zijn woorden uit de bank en ze staan in de woordenlijst van hun les, maar een zin zou het verhaal kunnen verklappen of tegenspreken.
- **Geen zin waarin "is" op een woord met een p volgt** ("het schip is ...", "de wesp is ..."), om dezelfde reden als in punt 37.
- **"22 letters" in cijfers** in les 11: het telwoord heeft een trema, en de lesteksten hebben geen accenten.
- **De y ligt verder dan de t**, en ze ligt in het midden: de tip voor de leerkracht zegt dat kinderen ze soms met de linkerhand typen.
- **De andere kaarten van "Zoek de toets"** zijn de buren die een kind verwart: in les 10 de r en de u, in les 11 de p en de a, in les 12 de b en de g, in les 13 de c en de v.

**Tegen.**

- Vier lessen na elkaar tonen dezelfde strook. Dat oogt minder af dan les 6 tot 9, en de doelzin past niet bij wat het kind ziet.
- De titel van het spel van les 11 is lang ("Een eend of een kikker op een blad").
- Het spel van les 13 eindigt met "De wegwijzer wijst weer naar de stad", en hoofdstuk 5 van het verhaal opent daarna met "De wegwijzer wijst de verkeerde kant op. Wie heeft hem gedraaid?". Dat spreekt elkaar tegen; het is een vraag voor de chat van het verhaal.
- De x zit in vier korte woorden (taxi, extra, luxe, mixen). De ringvinger oefent ze vooral in groepjes.

**Steunt op:** eigen keuze (Nick), op voorstellen van de projectchat (projectdocumenten 07, 53 en 56). Geen onderzoek naar deze volgorde.

**Wat ons van mening zou doen veranderen.**

- Vinden kinderen de vier gelijke stroken saai, of begrijpen ze de doelzin niet bij de plekken: dan krijgen de stroken voorrang op de andere prenten van projectdocument 57.
- Halen veel kinderen geen 90% in les 12 en 13: dan zijn twee nieuwe toetsen met een hand te veel, en komt er een herhaling bij of wordt de les gesplitst.

**Niet in deze stap.** De stroken met prent (projectdocument 57), de tussenstops zelf, les 14 tot 16, de fiches en de openingszinnen van het verhaal.

**Tests:** tests/les10-13.test.ts (de letters en de beweging per les, de vaste reeksen, de woorden uit de woordenbank, de zinnen, de woorden om te openen, de placeholderstrook, de vier spellen tot het einde zonder een toets te verliezen, het derde tabblad, extra oefenen en de oefenpagina), tests/verhaal.test.ts (hoofdstuk 5 na les 13), tests/lessen-openen.test.ts (de woorden), tests/inhoud.test.ts (1159 items).

## 39. De prenten van 2 december in de app: figuren, titelprenten, houding en machines (2 december 2026)

Opdracht: projectdocument 57, pull request A. De prenten staan sinds pull request 51 in `docs/beelden/prenten-2-december/` (README daar; de stijl in projectdocumenten 54 en 55). Gebouwd door Opus.

**Wat.**

- **Fien, Jef en samen.** De nieuwe bronprenten (zwaai, blij, duim, nadenkend, aanmoedigend; samen wijzen, zwaaien, trots) staan nu in `docs/beelden/figuren/` en `docs/beelden/samen/`, en `scripts/maak-figuren.py` maakt er de prenten van de app van, zoals voordien: dezelfde lichaamslengte per kind, de voeten op dezelfde lijn, het bovenlijf op de helft afgesneden. Zo verspringt er niets als een houding wisselt (K20).
- **fien-trots en jef-trots** hebben geen nieuwe prent en blijven de prent van 30 november. **samen-trots-lijf** is wel nieuw: het script snijdt het uit samen-trots, dus het volgt de nieuwe prent.
- **De breedte van de zwaaiprenten** in de stroken (`FIEN_BREEDTE`, `JEF_BREEDTE` in `strook-basis.ts` en `beek-strook.ts`) is 297/720 en 277/720.
- **Op samen-wijzen wijst nu Jef**, niet Fien. Fien staat nog altijd links.
- **Titelprenten T2 tot T5** (`src/beelden/titelprenten/`, 810 x 540 voor een vak van 405 x 270), met het veld `titelprent` in `les-2.json` tot `les-5.json`.
- **Houdingsprenten H1 tot H3** (`src/beelden/houding/`) op de kaartjes van Goed zitten. De stijl (`.zit-prent`) maakt ze even hoog. Ze hebben een leeg `alt`: de titel van het kaartje staat eronder.
- **Machineprenten M2 tot M4** (`src/beelden/machines/`) en de plek van de sleutel in `verhaal.json`, gemeten op de prent: lantaarn 55% en 46%, verkenner 62% en 63%, ridder 60% en 34%. De maat van de sleutel: 18 voor de lantaarn en de verkenner, 14 voor de ridder (zijn sleutelgat is kleiner). Nagekeken op het wekscherm.

**Tests:** tests/titelprent.test.ts (les 2 tot 5 tonen hun prent; les 6 toont het lege vak), tests/les0.test.ts (de drie kaartjes hebben een prent), tests/verhaal-scherm.test.ts (de lantaarn heeft een prent en een sleutel; het slot komt na het toverspoor).

**Steunt op:** projectdocument 57 en de beslissingen over de prenten (projectdocumenten 52, 54 en 55).

## 40. De spelstroken met prent: les 1, 3 en 5 tot 12 (2 december 2026)

Opdracht: projectdocument 57, pull request B. De prenten staan in `docs/beelden/prenten-2-december/` (pull request 51; stijl en meetpunten in projectdocumenten 54 en 55). Gebouwd door Opus.

**Wat.**

| Les | Spel | Wat erbij komt | Plekken |
|---|---|---|---|
| 1 | Over de beek | een stapsteen per toets, dwars over het water | een per teken (zoals voordien) |
| 3 | Keien voor de dijk | keien op de rand van de dijk | 10 |
| 5 | De hond vindt de weg | tegels op het pad naar het huis | 12 |
| 6 | Wat ligt er onder het laken? | het laken schuift per toets naar rechts | een stapje per teken (zoals voordien) |
| 7 | Appels plukken | appels op de mand, als een hoop | 15 |
| 8 | Markt op het dorpsplein | fruit en groenten op de kraam, acht per plank | 24 |
| 9 | Lichtjes langs de zandweg | de lampjes van het decor gaan aan | 10 |
| 10 | Een zak meel op de kar | zakken meel op de kar | 12 |
| 11 | Een eend of een kikker op een blad | een dier op elk blad | 7 |
| 12 | Een schaap in de wei | schapen in de wei | 12 |

- **Het decor is de prent**, de stukken zijn knipsels, en de hond is een prent in drie houdingen (staand; snuffelend in les 5 en 6; zittend op het einde van les 5). De app tekent in de strook niets meer zelf, behalve de plek die aan de beurt is (een witte ovaal met een donkere rand) en het licht van de lampjes in les 9.
- **De plaatsen zijn gemeten op de echte prent** (de rasters in `docs/beelden/prenten-2-december/raster/`), niet overgenomen van de placeholders. Ze staan bovenaan elke strookmodule.
- **Een strook met prent is een decor, knipsels en een lijst plekken** (`src/spellen/prentstrook.ts`). Het typen blijft `typspel.ts`.
- **De prenten voor de app** maakt `scripts/maak-spelstroken.py`: decors in `src/beelden/spel/<plek>/decor.webp`, knipsels strak bijgesneden en hoogstens 240 breed, de hond op een vaste schaal. `scripts/maak-beekstrook.py` en de beek van 1 december (`src/beelden/beek/`) zijn weg.
- **De beek heeft nu de veilige zone** van de andere stroken: het decor is 3 op 1, de kaart blijft op een lager scherm even breed, en het krimpende kader van punt 35 is niet meer nodig.
- **De doelzin van les 3 en 5** past bij de strook: "Met je goede letters leg je keien op de dijk. Bij tien keien is het huis veilig." en "Met je goede letters leg je tegels op het pad naar ons huis. Bij twaalf tegels is hij veilig bij ons." (eerst: een kei per woord, en pootafdrukken).

**Een stuk om de paar tekens, niet meer een per teken (les 3, 5, 7 tot 12).** Dit is de grootste verandering, en Nick kan ze terugdraaien.

- **Waarom:** de prenten hebben een vast aantal plekken: tien paaltjes met een lampje, zeven bladeren, een kar, een wei. Een spel telt ongeveer 45 tot 60 tekens. Een stuk per teken zou betekenen: knipsels van een paar pixels breed (een appel van 8 pixels op het scherm), of stukken die niet in de prent passen.
- **Hoe:** bij `aantal` tekens en `plekken` plekken komt er een stuk bij telkens als het kind een even groot deel juist typte (`stukkenVoor` in `strook-basis.ts`). Op het einde liggen ze er allemaal. Er komt er nooit meer dan een bij per toets, en er gaat er nooit een weg.
- **Wat per toets blijft:** de letter in de regel wordt juist, en de tekst en de strook verspringen samen naar de volgende letter. De strook toont hoe ver het kind is, niet elke toets.
- **De beek (les 1) en het laken (les 6) blijven per teken:** een stapsteen past per teken in het water, en het laken schuift per teken een stapje.
- **Wat ons van mening zou doen veranderen:** zien kinderen in de klastest niet dat hun letters de strook vullen, of wachten ze op een stuk: dan meer, kleinere plekken, of een stuk per woord.

**Keuzes per spel.**

- **Les 7, de mand:** de mand staat in het decor, en ze is een lage mand zonder losse voorrand (projectdocument 55). De appels liggen er bovenop, als een hoop van vijf, vier, drie, twee en een. De voorkant als aparte laag uitsnijden zou betekenen: het decor bewerken.
- **Les 9, de lampjes:** het knipsel "lampje" is een hele lantaarnpaal en past niet op de paaltjes van het decor. De app tekent daarom het licht zelf: een gele gloed op het glas van het lampje in het decor.
- **Les 6, het laken:** het laken schuift naar rechts, over de vloer, tot waar het hoopje komt. Schuin naar beneden (zoals met de vormen van 1 december) zakte het knipsel in de vloer.
- **Les 11, het blad vooraan** ligt op 517, net onder de veilige zone: het dier staat er met zijn onderkant op. Op een laag scherm valt de onderkant van dat dier soms weg.
- **Les 12, het poortje** staat links, waar Fien en Jef bij de start staan. Ze staan ervoor.

**Niet gedaan, en waarom.**

- **Les 2 (Overgooien):** de bal gaat over en weer tussen Fien en Jef. Dat is geen stuk dat erbij komt, maar een ander soort spel. Les 2 blijft voorlopig de beek.
- **Les 4 (de slee):** Jef zit op de slee, en de slee schuift mee. Dan staat Jef niet naast Fien, en dat vraagt een andere laag figuren dan in elke andere strook. Les 4 blijft voorlopig de beek.
- **Les 13 (de wegwijzer):** het draaien is een nieuw mechanisme (projectdocument 07: Fable), en eerst moet de tegenspraak met hoofdstuk 5 rechtgezet worden. Les 13 houdt de vaste placeholderstrook.

**Tests:** tests/spelstroken.test.ts (les 3 en 5: de strook, de plekken, de hond, het spel tot het einde), tests/les6-9.test.ts en tests/les10-13.test.ts (het decor en de hond zijn prenten, de plekken in de veilige zone, een stuk om de aantal/plekken tekens), tests/beek-strook.test.ts (het nieuwe pad, de veilige zone). Nagekeken met schermafbeeldingen op 1366 x 768 en 1366 x 620.

**Steunt op:** projectdocument 57 en de keuzes over de spelstroken (projectdocumenten 52 en 55); het stuk om de paar tekens is een eigen keuze van Opus, te bekijken door Nick.

## 41. De twee spellen die anders werken: Overgooien (les 2) en de slee (les 4) (2 december 2026)

Opdracht van Nick (2 december 2026), na punt 40: de twee spellen die niet met het bestaande mechanisme werken. Het ontwerp staat in projectdocument 19 (K22 in projectdocument 14) en projectdocument 10; de prenten in `docs/beelden/prenten-2-december/`. Gebouwd door Fable, na een klikbare versie. Hiermee toont geen enkel spel nog de strook van de beek van een ander spel: `voorlopigSpel`, `isVoorlopig` en de teksten `spel.voorlopig.*` zijn weg.

**Overgooien (les 2, `src/spellen/overgooien.ts`).**

- **De bal ligt bij wie aan de beurt is.** Fien staat links en Jef rechts, ver uit elkaar. Bij een letter van de linkerhand (d of f) ligt de bal bij Fien, bij een letter van de rechterhand (k of j) bij Jef. Na een juiste toets ligt de bal aan de andere kant, zonder vlucht (K16). De wissel van kant is de inhoud van het spel: ze zegt welke hand (spiegelfouten, K14).
- **Drie regels van tien letters, om en om links en rechts**, zonder spaties: dertig worpen. De eerste regel is altijd "dkdkdkdkdk" (alleen de nieuwe letters), daarna alle vier, nooit drie keer dezelfde letter na elkaar aan een kant.
- **De teller:** drie rijen van tien kleine ballen op het gras tussen Fien en Jef, een per worp. De teller heeft geen plek met een donkere rand: wie aan de beurt is, toont de bal al. Een signaal tegelijk (K20).
- **Het einde:** Fien staat bij Jef, rechts, met de bal, en de slotzin is "Dertig keer gevangen!" (projectdocument 19: de bal kan niet vallen). Bleven ze elk aan hun kant, dan hing de slotzin in het midden, over de knop Verder.
- **De doelzin** zegt nu waar de bal ligt: "De bal ligt bij wie aan de beurt is: links of rechts."
- **Jef staat voor het huis** van het decor. Verder naar links haalt de slotzin de rechterrand niet meer (de regel van 80% in `sjabloon.ts`).

**Met de slee naar beneden (les 4, `src/spellen/slee.ts`).**

- **De stap is een woord, geen letter.** Het kind typt tien woorden, een per regel: het woord staat alleen in het midden (projectdocument 19), en de opdracht "Typ het woord dat je ziet." klopt. De slee blijft staan tijdens het woord en staat bij het volgende vlaggetje zodra het woord af is, met zijn spatie ("een woord, een duim"). Er schuift niets (K16): de slee verspringt.
- **Jef zit op de slee** (het knipsel `jef-op-slee`) en staat dus niet naast Fien: de laag van de figuren kan Jef nu weglaten (`zonderJef` in `strook-basis.ts`). Fien wacht beneden.
- **Tien vlaggetjes langs de baan**, eerst grijs (dezelfde knipsels, grijs gemaakt met de stijl), in kleur zodra de slee er is. Het vlaggetje waar de slee naartoe gaat, heeft een witte ovaal met een donkere rand aan zijn voet.
- **De baan** is het spoor in de sneeuw van het decor, gemeten op de prent. Bovenaan de helling zijn de slee en de vlaggetjes kleiner dan beneden: daar is de helling verder weg, en zo past de slee bovenaan in de veilige zone en beneden bij de maat van Fien.
- **De ijsjes** van projectdocument 10 ("Fien wacht met twee ijsjes") zijn er niet: er is geen knipsel van. De slotzin is "Jef is beneden. Goed gestuurd!".

**Tegen.**

- Een regel van tien letters zonder spatie is dichter dan de regels met een spatie om de drie tekens van voordien. Het is wel de zuiverste vorm van links, rechts, links, rechts.
- In het spel van de slee wisselt de regel na elk woord. In de andere spellen staan er twee woorden per regel.
- De grijze vlaggetjes zijn klein op de sneeuw, vooral bovenaan de helling.
- Vier van de vijf spellen van les 1 tot 5 werken nu elk anders (stenen per letter, de bal, keien om de paar letters, de slee per woord). Dat is meer afwisseling, en ook meer om te begrijpen.

**Steunt op:** eigen keuze (Nick), met het ontwerp van projectdocument 19. De afwisseling van handen tegen spiegelfouten: Grudin (1983), via projectdocument 10 (K14). Te toetsen in de klastest: begrijpt een kind zonder uitleg dat de bal zegt welke hand typt?

**Wat ons van mening zou doen veranderen.**

- Kijken kinderen naar de bal in plaats van naar de letter, of raken ze de draad kwijt in een regel van tien letters: dan krijgt de regel een spatie om de twee letters (een worp heen en een terug).
- Vergeten kinderen de spatie na een woord en begrijpen ze niet waarom de slee blijft staan: dan gaat de slee al verder bij de laatste letter.

**Tests:** tests/overgooien-en-slee.test.ts (de regels van Overgooien, de bal aan de juiste kant bij elke toets, de teller, de slee per woord, de baan en de veilige zone, beide spellen tot het einde zonder een toets te verliezen), tests/spelstroken.test.ts (elk spel van les 1 tot 12 heeft zijn eigen strook). Nagekeken met schermafbeeldingen op 1366 x 768 en 1366 x 620.

## 42. De oefenpagina op een laag venster, en met dertien lessen (2 december 2026)

Fout gemeld door Nick (2 december 2026, met een schermafbeelding): op de oefenpagina staken de kaarten "Een les" en "Alle letters door elkaar" onder de balk met "Wat typ je?" uit, en "Losse toetsen" en "5 min" stonden op twee regels. Zijn venster was ongeveer 1180 x 490 punten (een schermgrootte van 150%).

- **De oorzaak:** de rij kaarten mocht lager worden dan wat erin staat (`.kies-raster` kon krimpen), en de knoppen in de balk mochten hun tekst afbreken. Op 1366 x 768 gebeurde het niet.
- **Een tweede fout, gevonden bij het nakijken:** met dertien lessen stonden de lesnummers op drie rijen, elk met een lege rij erboven voor de letters van de gekozen les. Dan paste de pagina ook op 1366 x 768 niet meer.
- **Wat veranderde** (alleen `src/stijl.css`):
  - de rij kaarten is nooit lager dan haar inhoud;
  - de knoppen in de balk houden hun tekst op een regel, en zijn op een smal venster wat smaller;
  - de letters van de gekozen les staan op een vaste plek, rechts boven in de kaart "Een les", in plaats van boven elk lesnummer;
  - "Een les" en "Alle letters door elkaar" zijn iets breder dan "Mijn moeilijke letters";
  - op een venster lager dan 600 punten vallen het opschrift "Fien en Jef kiezen voor jou" en de zinnen in de kaarten weg; lager dan 540 punten ook "Of kies zelf", en de letters en lesnummers worden wat kleiner.
- **Nagekeken** met schermafbeeldingen, met vijf en met dertien lessen open, op 1366 x 768, 1366 x 620, 1180 x 560, 1177 x 490 en 1024 x 600: de balk staat overal volledig in beeld en geen kaart steekt uit. Niet met een test: het is indeling.
- **Niet nagekeken:** de kaart "Mijn moeilijke letters" met letters erin, op de laagste vensters.

## 43. Les 13: de wegwijzer herstellen (2 december 2026)

Beslist door Nick (2 december 2026, 10.40 uur). Gebouwd door Opus.

**Wat.** Het spel van les 13 is geen draaispel meer, maar "De wegwijzer herstellen". Het decor (`les-13-wegwijzer`) toont een kale paal op het kruispunt. Met de goede letters komt er om de paar tekens een bord bij aan de paal: zeven borden, van onder naar boven, om en om naar links en naar rechts, en een klein bord van voren (`src/spellen/wegwijzer-strook.ts`). Het laatste bord is de grote pijl bovenaan, en die wijst naar links: naar het dorp. Hetzelfde mechanisme als in les 3 en 5 tot 12 (punt 40).

- **Doelzin:** "De borden van de wegwijzer zijn weg. Hang de borden terug aan de wegwijzer: met je goede letters komt er telkens een bord bij."
- **Slotzin** (Fien): "De wegwijzer staat er weer. Maar hij wijst naar ons huis!"
- **Waarom zo:** het spel eindigde eerst met "De wegwijzer wijst weer naar de stad", terwijl hoofdstuk 5 daarna opent met "De wegwijzer wijst de verkeerde kant op. Wie heeft hem gedraaid?". Nu staat de wegwijzer er na het spel weer, maar wijst hij naar het dorp: daar sluit hoofdstuk 5 meteen op aan, en de verkenner zet hem daarna goed, zoals in het script (projectdocument 50). De stad staat in het decor rechts aan de horizon; de grote pijl wijst er dus net van weg.
- **Een draaispel is niet nodig:** het herstellen werkt met het bestaande mechanisme, en het draaien hoort bij de verkenner in het verhaal.
- **De klassikale start** ("Wat gaan we doen?") is aangepast: "Vandaag sta je bij de wegwijzer. Zijn borden zijn weg. Elke goede letter helpt je een bord terug aan de paal te hangen."
- **De vaste placeholderstrook** (punt 38) gebruikt nu geen enkele les meer. Ze blijft in de code voor een nieuwe les die nog op haar prent wacht (projectdocument 07).
- **Het knipsel `paal`** is niet gebruikt: de paal staat al in het decor.

**Ook beslist door Nick (10.40 uur):** de voorbeeldzinnen van les 11 en 12 die punt 38 verving ("de zomer is mooi", "de vis is in de vijver") zijn goed, en de naam van het derde tabblad, "3 · Alle letters", ook.

**Tests:** tests/les10-13.test.ts (zeven borden, elk aan de paal en in de veilige zone, van onder naar boven, het laatste de grootste en naar links; de doelzin en de slotzin; het spel tot het einde). Nagekeken met schermafbeeldingen op 1366 x 768 en 1366 x 620.

## 44. Drie kleine aanpassingen aan les 4, 9 en 11 (2 december 2026)

Beslist door Nick (2 december 2026, 10.40 tot 11.02 uur, bij het overlopen van de lijst na les 13). Gebouwd door Opus.

- **Les 4, de vlaggetjes:** een vlaggetje waar de slee nog niet geweest is, is niet meer grijs maar bleek: zijn eigen kleur, flauw en wat lichter (`.slee-vlag.is-bleek` in `src/stijl.css`). Is de slee er, dan is het fel. Grijs was op een dof scherm bijna niet te zien op de sneeuw, en zo ziet het kind al welke kleur er komt. De vlaggetjes bovenaan de helling zijn groter dan eerst (92 in plaats van 78 hoog; beneden 106), zodat ze zichtbaar blijven. De witte ovaal blijft het enige teken van waar de slee naartoe gaat.
- **Les 9, de lichtjes:** een lampje dat aangaat heeft een warmere, sterkere gloed: het glas is oranje met een dieper gele kern, en de krans is groter (drie keer de maat van het glas, eerst 2,2) en heeft twee lagen. Er beweegt niets.
- **Les 11, de vijver:** op 1366 x 620 viel het voorste blad half weg, met zijn dier. Het blad ligt laag in het decor (tot y 542), en op dat venster toont de strook maar 313 van de hoogte. Daarom ligt de band van deze strook 30 lager in het decor (`zakken` in `strookBasis` en `prentStrook`), en staan Fien, Jef en de hond 12 lager in het gras (y 512): alleen de band laten zakken zou hun hoofd afsnijden. Bovenaan valt alleen lucht en boomkruin weg. Op 1366 x 768 en op 1366 x 620 staan nu alle zeven bladeren en de figuren volledig in beeld. Het voorste blad leeg laten was dus niet nodig. De andere stroken liggen nog in het midden.

**Nagekeken** met schermafbeeldingen voor en na, op 1366 x 768 en 1366 x 620 (begin, midden en einde van elk spel). **Niet nagekeken:** vensters lager dan 620 punten voor les 11, en een echt dof scherm voor les 4.

## 45. Extra woorden en zinnen voor les 7 tot 9: woordenbank versie 3 (2 december 2026)

Beslist door Nick (2 december 2026, 12.05 tot 12.25 uur; projectdocument 59). Gebouwd door Opus.

**Waarom.** Zonder t en o (pas in les 10 en 11, door de gespiegelde volgorde van punt 37) waren de zinnen van les 7 tot 9 arm: bijna allemaal "de ... is ...". Les 7 had maar 28 eigen woorden.

**Wat.**
- **De woordenbank** (`tests/woordenbank.ts`) is versie 3 van projectdocument 46: 788 woorden (was 581). Les 7 heeft er nu 81, les 8 140, les 9 144. Zeven woorden die al vroeger getypt kunnen worden, staan bij les 3 tot 5 (keek; klik, lelie, liedjes, liefde; geef, leg), en "kerst" bij les 10. Bij het voorleggen vroeg Nick er ook "speel" bij (les 8, 13.46 uur); de woordenlijsten worden later nog verder uitgebreid.
- **De lijsten in de tests:**
  - `LICHAAM` heeft er tien lichaamsdelen bij;
  - nieuw is `NIET_OVER_PERSOON` (dik, dikke, lijf, dun, slank, blind): die woorden staan in geen enkele zin en zijn nooit het woord om een les te openen, zodat geen test moet raden of een zin over een persoon gaat. De enige uitzondering is "de eik is dik" (les 4), het voorbeeld dat Nick op 1 december goedkeurde;
  - kerk en kerst zijn geen twijfelgeval meer;
  - god, bidden, bende, gemeen, lieg, klap, lui, huilen, blaas en kaal staan bij `NOOIT_ALS_WOORD`;
  - "pasen" wacht op de lessen met hoofdletters (`WACHT_OP_HOOFDLETTER`).
- **De woordenlijsten van les 7 tot 10** zijn gelijk aan hun deel van de bank, zoals voordien.
- **Twaalf zinnen per les erbij**, met de ik-vorm, de gebiedende wijs en het meervoud, die geen t nodig hebben. De bestaande zinnen blijven.
- **Zeven zinnen van projectdocument 59 waren langer dan 25 tekens.** Een zin moet op een regel van extra oefenen passen (`EXTRA.maxLengte`), anders valt ze daar weg. Ze zijn ingekort, en Nick keurde de korte versies goed (13.46 uur): "kijk een egel bij de den", "fien en jef spelen samen", "plak een blad in de map", "apen hangen aan de balk", "ik ren naar de brug", "ik dans in de regen", "de reus en de uil dansen".
- **In de oefenregels en de eindoefening** maken de zinnen met "is" voor een deel plaats voor de nieuwe zinnen: in elke les vervangt een nieuwe zin er een in "Oefenregels 2", en twee in de eindoefening. "fien is blij", "de banaan is geel" en "de uil is bruin" blijven in de eindoefening (punt 37). Een woordenrij in "Oefenregels 2" brengt nieuwe woorden (les 7: binnen midden geen; les 8: papegaai laken plein; les 9: brief bril kar pluim). Oefenregels 1, de korte versie van de eindoefening en de woorden van het spel blijven gelijk.

**Nagekeken.** Elke regel, zin en elk woord met `controleerRegel`. De handen blijven in evenwicht over de les (oefenregels, spel en eindoefening): 49 tot 51% links, ruim binnen 35 tot 65% (K10). De nieuwe letters van de les: les 7 35% van de tekens (was 32%), les 8 43% (was 42%), les 9 35% (gelijk). Het aantal tekens blijft ongeveer gelijk (225 tot 241 per les).

**Tests:** tests/les6-9.test.ts (de nieuwe lijst, en de bank zelf: geen dubbel woord, geen verboden woord, 788 woorden), tests/les10-13.test.ts en tests/inhoud.test.ts (de nieuwe tellingen).

## 46. De kop van het slotscherm hangt af van het resultaat (2 december 2026)

Beslist door Nick op 2 december 2026 (projectdocumenten 62 en 63). Is het doel van de eindoefening niet gehaald, dan staat in de kop "{les} · Nog eens proberen" (`eind.titelNietGehaald` in teksten.json), zoals de ballon en de knop "Opnieuw". Bij een gehaald doel blijft de kop "{les} · Goed gedaan". Een les zonder meting, extra oefenen en de oefenpagina veranderen niet. De kop wordt een keer gezet bij het tonen van het slotscherm (`kopTitel` in src/schermen/les.ts). Het resultaat staat dan al vast, dus de kop verspringt niet; na "Opnieuw" wordt hij opnieuw gezet. Test: tests/kop-slotscherm.test.ts.

## 47. De rustpunten: rustpunt 1 tot 3 (2 december 2026)

Beslist door Nick op 2 december 2026 (projectdocumenten 62, 65, 67 en 68). Gebouwd door Fable. Dit is pull request 1 van projectdocument 68; rustpunt 4 (na les 16, met de reispas) komt in pull request 3.

**Wat een rustpunt is.** Na les 6, 9 en 13 komt een rustpunt: geen les en geen toets, maar een meting van wat de vingers al kennen. Het woord "toets" staat nergens: in deze cursus is een toets een knop op het toetsenbord. In de code en de lesdata heette het "tussenstop"; dat is overal "rustpunt" geworden (`src/logica/rustpunt.ts`, het veld `rustpunt` in de lesdata).

**De regels (Nick):**

| Nr | Regel | Waarom |
|---|---|---|
| RP1 | Een rustpunt blokkeert niet. De volgende les gaat open zoals anders (met het woord of bij 90%). | De klas blijft samen. Het rustpunt is een vangnet en een meting, geen examen. |
| RP2 | De naam is "Rustpunt", voor het kind en voor de leerkracht. | Iedereen begrijpt het meteen. |
| RP3 | Drie delen, samen hooguit tien minuten: letters, luisteren en typen, overtypen. | De letters vangen weggezakte letters op; het dictee meet de weg van klank naar vinger; het overtypen de weg van oog naar toets. |
| | De lettercheck vraagt elke geleerde letter een keer (niet twee keer), in een vaste volgorde. | Beslist op de mock-up van projectdocument 65. Een vaste volgorde: elke klas krijgt hetzelfde. |
| | De hulpzin komt toch: na twee missers op dezelfde letter, na drie missers bij het overtypen. | De thuisregel: "zonder hulp" mag een kind nooit laten vastlopen. De leerkracht ziet het aan de extra pogingen. |
| | Drie zinnen overtypen. | Nick, 2 december (15.08 uur). |
| | Geen sterren, geen cijfer, geen percent, geen "geslaagd". Het slot toont alleen letters: wat de vingers kennen, en hoogstens drie letters om nog even te oefenen. | Een rustpunt mag niet als een examen voelen. |
| RP4 | Het dictee in twee standen, met een schakelaar op het leerkrachtscherm. "De app spreekt" is de standaard. | Zo werkt het thuis; in de klas zijn dan oortjes nodig. Daarom kan ook de juf of meester dicteren. |
| | De app spreekt: na elk item "Juist!" of "Zo schrijf je het: ...", zonder rood. | Beslist op de mock-up van projectdocument 65. |
| | De juf of meester dicteert: na Enter is het vak leeg en verschijnt er niets over juist of fout. Pas na het laatste item komt een overzicht. | Nick: "Op het einde zodat niemand voorloopt." |

**Keuzes bij het bouwen (eigen keuze, Nick ziet ze in de klikbare versie):**

- **Een rustpunt loopt in het lesscherm** (`lesScherm`, optie `rustpunt`), zoals een hoofdstuk van het verhaal en een beurt van de oefenpagina: vijf stappen als blokken (`rustpunt-start`, `lettercheck`, `dictee`, `overtypen`, `rustpunt-slot`), met de balkjes in de bovenbalk. Er is geen schermtoetsenbord; de hulpzin heeft een vaste plek in de kaart (`src/blokken/rustpuntkaart.ts`).
- **De inhoud staat in `src/content/nl-BE/rustpunten.json`**: de volgorde van de letters, de dictee-items en de drie zinnen komen uit projectdocument 67 (hoofdstuk 6). De zinnetjes bij de woorden van het dictee ("Ik drink uit een fles.") zijn erbij geschreven: de stem of de juf zegt ze, het kind typt ze niet.
- **Open** zodra de les ervoor tot het einde gedaan is, ook zonder 90%. **Aan de beurt** (in de kaart "Verder waar je was", en het tabblad van die les staat open) zolang het kind nog niet aan de volgende les begon. Daarna staat het rustpunt alleen nog als rij in de lijst, tussen de twee lessen. Zo vindt het kind het rustpunt meteen, en blokkeert het toch niets.
- **Opnieuw doen mag.** De leerkracht ziet de laatste keer, en hoe vaak het rustpunt gedaan is.
- **Een lege Enter in het dictee doet niets**, behalve de zin "Typ eerst wat je hoort.": zo slaat een dubbele Enter geen item over. Het kind kan altijd iets typen, dus het loopt niet vast.
- **Een toestel zonder stem**: het dictee werkt dan zoals in de stand "de juf of meester dicteert".
- **"Dit oefenen we nog even"**: een misser in de lettercheck weegt 2 (en 1 erbij als de hulpzin nodig was), een losse letter die fout was in het dictee weegt 2, een fout bij het overtypen weegt 1 (hoogstens 2 per letter). De drie zwaarste letters staan er. "Dit kennen je vingers" toont alleen letters zonder een enkele misser. De knop "Oefen de q en de m" start een korte beurt van de oefenpagina, gericht op die letters.
- **De reactietijd per letter** wordt stil gemeten en bewaard (RP3), en nergens getoond.
- **De metingen per toets** van de lettercheck en het overtypen tellen mee (blok "rustpunt"), dus ook voor "Mijn moeilijke letters". Voor de lessen telt er niets: geen sterren, geen pogingen, geen tijd per stap.
- **Bewaard per toestel**: `rustpunten` in de voortgang en de instelling `dictee`. Het versienummer blijft 2; oude gegevens krijgen de standaard.
- **Het leerkrachtscherm**: per rustpunt drie vakken (letters, luisteren en typen, overtypen) met een voorstel in een zin; de schakelaar; en de lijst om voor te lezen per rustpunt, in de volgorde van de app.

**Nog niet gebouwd:** rustpunt 4 en de reispas (pull request 3); een klasoverzicht (wacht op de login, projectdocument 36); de lijst om voor te lezen op de fiche in de handleiding (projectdocument 28, voor de projectchat); een machine van het verhaal na een rustpunt.

**Nagekeken** in een browser, in een echte doorloop van rustpunt 1, 2 en 3, in de twee standen van het dictee, op 1366 x 768, 1366 x 620 en 1366 x 560. **Niet nagekeken:** de stem zelf (uitspraak van losse letters en tempo) op een Chromebook, en een klas met de juf die dicteert.

**Tests:** tests/rustpunt.test.ts (de inhoud, de regels, een echte doorloop van elk deel, het startscherm en het leerkrachtscherm).

## 48. Shift, de komma en de punt, met les 14 en 15 (2 december 2026)

Beslist door Nick op 2 december 2026 (projectdocumenten 67, 68 en 69). Gebouwd door Fable. Dit is pull request 2 van projectdocument 68; les 16, rustpunt 4 en de reispas komen in pull request 3.

**De volgorde (Nick: "Ja").** Les 14 is Shift en hoofdletters, les 15 is de komma en de punt (omgewisseld tegenover het eerste plan). De punt vraagt op een Belgisch toetsenbord Shift, dus wie de punt leert, leert Shift; en zo zijn de zinnen van les 15 meteen juist, met een hoofdletter en een punt. Les 14 werkt met namen en borden, zonder punt. Hoofdstuk 6 van het verhaal ("Het kaartje") opent daarom na les 15 (`verhaal.json`).

**De regels voor Shift (S1 tot S11 van projectdocument 67):**

| Nr | Regel | In de code |
|---|---|---|
| S1 | De andere hand houdt Shift vast: een teken van de rechterhand vraagt de linker-Shift, een teken van de linkerhand de rechter-Shift. | `shiftVoor` in `src/logica/indeling.ts` |
| S3 | Twee toetsen lichten op (de Shift met haar naam, in de kleur van de pink, en de letter), de handen tonen twee vingers, en de hulpzin heeft twee genummerde stappen. | `toonHulp` in `src/schermen/les.ts`, `shiftStappen` in `src/weergave/hulpzin.ts` |
| S4 | Houdt het kind de juiste Shift vast, dan kleurt die toets vol en krijgt stap 1 een vinkje. Meer verandert er niet. | `werkShiftBij` |
| S5 | De letters op het schermtoetsenbord blijven klein. | |
| S6 | Streng in "Zoek de hoofdletter": alleen de Shift van de andere hand telt. Mild bij het typen (oefenregels, spel, eindoefening): de hoofdletter telt, de hulpzin zegt "Juist. Probeer Shift de volgende keer met je rechterpink.", en het telt niet als fout. | `strengeShift` in de lesdata, `andereShift` en `naJuist` |
| S7 | Elke misser met Shift krijgt zijn eigen zin: Shift vergeten, Shift te lang vast, de puntkomma, het vraagteken. | `shiftMisser` |
| S8 | De komma- en de punttoets tonen twee tekens, zoals op de echte toets; het teken dat nog niet geleerd is, staat er vaag bij. | `label` in `src/weergave/toetsenbord.ts` |
| S9 | Na een komma en na een punt komt een spatie, ervoor niet. | een test op de zinnen van les 15 |
| S10 | Drie tellingen voor de leerkracht: een hoofdletter met de Shift van dezelfde hand, Shift vergeten, de puntkomma in plaats van de punt. | `voortgang.shift` en de metingen per toets; het leerkrachtscherm |
| S11 | De waarschuwing "De hoofdletters staan aan" blijft gelden. | |

**De app ziet zelf of ze de twee Shift-toetsen apart krijgt** (`src/logica/shift.ts`). Nick had geen Chromebook bij de hand, en vroeg of het achteraf nog aan te passen is. Het antwoord zit in de bouw: geeft een toestel niet door welke Shift het is, dan is de kant "onbekend" en telt elke Shift, ook in "Zoek de hoofdletter"; alleen de hulpzin zegt dan welke pink. Er moet niets ingesteld worden. Op het leerkrachtscherm staat een testregel die toont wat het toestel doorgeeft. De app ziet welke Shift, nooit welke vinger: daarvoor kijkt de leerkracht.

**Lesdata met hoofdletters en leestekens.**
- "Shift" staat als toets in `nieuweToetsen` (les 14) en `geleerdeToetsen`. Een hoofdletter mag zodra "Shift" en haar kleine letter geleerd zijn; de punt staat zelf in de lijst (`isGeleerd`).
- De regelcheck telt een teken met Shift als twee aanslagen: eerst de pink van de andere hand, dan de toets.
- De metingen per toets tellen per teken: "J" is iets anders dan "j", "." iets anders dan ";".
- Een oefening met een regel van meer dan 28 tekens krijgt kleinere letters, voor alle regels van die oefening: zo past "Een appel, een peer en een banaan." (34 tekens) op een regel en verspringt er niets.
- Extra oefenen: na een zin met een punt komen er geen losse woorden meer op dezelfde regel.

**De twee spellen** (`src/spellen/tekststrook.ts`) typen vaste regels in volgorde. Met elke regel die af is, zet de app die regel als tekst op de strook: een naam op een bord (les 14), een zin op het kaartje (les 15). De strook is de vaste placeholderstrook tot de prent er is (`docs/prentenlijst.md`, P14 en P15).

**Woorden en namen** (`tests/woordenbank.ts`, versie 4, 806 woorden): de achttien woorden van projectdocument 67 staan bij hun les (zoals typt, kijkt, klaar, koffer, quiz). "kaartje" staat niet in de bank van les 10: het hoort bij het verhaal van les 15 en wordt niet eerder verklapt. Nieuw zijn de lijsten `NAMEN` (met "Pasen") en `VOORNAMEN` (27 namen, projectdocument 69). De regels voor voornamen: geen voornaam opent een les, behalve Fien (les 15, met hoofdletter; bij "fien" zegt de app "Met een hoofdletter."); en de andere voornamen dan Fien en Jef staan alleen in een rij namen, nooit in een zin. In les 14 staan twee zulke rijen: "Loes Witse Flor Amir" en "Emma Noor Finn Lars".

**Eigen keuzes bij het bouwen** (Nick ziet ze in de klikbare versie): het vierde tabblad heet "Zinnen"; de titels zijn "Hoofdletters met Shift" en "De komma en de punt"; de oefenregels van les 14 hebben vijf regels in plaats van vier (de rij voornamen erbij); in de hulpzin heet de toets zoals ze op het schermtoetsenbord staat ("Tik de j").

**Nagekeken** in een browser, in een echte doorloop van les 14 en 15 met toetsen die een linker- en een rechter-Shift nabootsen, op 1366 x 768 en 1366 x 620. **Niet nagekeken:** een echte Chromebook (komen de twee Shift-toetsen er apart binnen?), en een kind van 9 of 10.

**Tests:** tests/shift-les14-15.test.ts.

## 49. Les 16, rustpunt 4 en de reispas (2 december 2026)

Beslist door Nick op 2 december 2026 (projectdocumenten 67 en 68). Gebouwd door Fable. Dit is pull request 3 van projectdocument 68, de laatste. Nick gaf zijn ja vooraf, ook om samen te voegen (2 december, 20.38 uur): er was voor deze pull request geen klikbare versie vooraf.

**Les 16 is de herhalingsles** ("Alles door elkaar", woord om te openen: "Tokkelstad"). Ze leert niets nieuws: `nieuweToetsen` is leeg, en het startscherm zegt "Herhaling: letters, hoofdletters, de komma en de punt". Alle regels zijn echte zinnen, met een hoofdletter en een punt; samen bevatten ze alle zesentwintig letters. "Zoek de toets" is hier mild, zoals het typen: streng is alleen "Zoek de hoofdletter" van les 14 (punt 48, S6). Hoofdstuk 7 van het verhaal ("De brug") opent na les 16, niet na rustpunt 4: een rustpunt blokkeert niet.

**Een zin is aangepast tegenover projectdocument 67.** Daar stond "De quiz was extra leuk." Over de spatie heen staat in "was extra" een deel dat nooit mag (`NOOIT_ALS_DEEL` in `tests/woordenbank.ts`; de test kijkt ook over de spaties heen, zoals bij les 6 tot 13). De zin is nu "De quiz was leuk, extra leuk.": dezelfde woorden, alle letters, en een komma erbij.

**Het spel "Naar de brug"** (`brugStrook` in `src/spellen/tekststrook.ts`): vijf zinnen, vijf paaltjes langs de zandweg. Met elke zin loopt de hond een paaltje verder; Fien en Jef blijven bij hun tekstballon tot het einde, dan staan ze met de hond voor de brug. De strook is de vaste placeholderstrook (`docs/prentenlijst.md`, P16). Een zin van 25 tekens of meer past niet in het midden naast de tekstballon: de regel staat dan rechts van de ballon (`spel-zin-regel`). Op het einde staat de knop Verder weer in het midden, zoals in elk spel.

**Rustpunt 4 is de eindtoets, maar heet niet zo.** Zelfde schermen en regels als rustpunt 1 tot 3 (punt 47). Wat anders is:

| Wat | Hoe | Waarom |
|---|---|---|
| De lettercheck heeft 32 kaarten | 26 letters, 4 hoofdletters (A, F, J, M), de komma en de punt, in de vaste volgorde van projectdocument 67. Onder de komma en de punt staat hun naam. | Zo klein zijn ze anders niet te lezen op een kaart (zoals in les 15). |
| Het dictee heeft geen losse letters | Vijf woorden (twee namen: Fien, Tokkelstad) en drie zinnen. Het kind typt zelf de hoofdletter en de punt; zonder is het niet juist. | Dat is wat les 14 en 15 leerden. |
| Een vaste herinnering | Bij een zin: "Een zin begint met een hoofdletter en eindigt met een punt." Bij een naam: "Een naam begint met een hoofdletter." De stem zegt "Typ de naam Fien." | Het dictee meet typen, geen spelling (projectdocument 65). De herinnering bij een naam is een eigen keuze, in dezelfde lijn. |
| De leerkracht ziet het doel | Naast de nauwkeurigheid en het tempo van het overtypen staat: "Het doel van de cursus: minstens 90% juist, ongeveer 10 woorden per minuut." | Zonder "geslaagd" of "niet geslaagd": de leerkracht vergelijkt zelf. |
| Na het slot komt de reispas | Het slot zegt "Het laatste rustpunt is klaar! Je krijgt een reispas voor Tokkelstad.", met een knop "Naar je reispas". Er is hier geen knop om te oefenen: dat kan daarna, op de oefenpagina. | De reispas is het slot van de cursus (geen feest, R16). |

**De reispas** (`src/logica/reispas.ts`, `src/blokken/reispas.ts`, `src/weergave/reispas.ts`; mock-up van projectdocument 67, scherm 5):

- **Elk kind dat rustpunt 4 afwerkt, krijgt ze.** Een rustpunt blokkeert niet (RP1), en in het vijfde leerjaar gaat iedereen naar Tokkelstad. Op de reispas staat daarom geen cijfer, geen tempo en geen ster.
- **Het kind typt zelf zijn naam, met een hoofdletter**: het eerste echte gebruik van Shift. Met een kleine letter zegt de app rustig "Je naam begint met een hoofdletter."; er wordt niets rood.
- **De naam staat in een echt invoerveld**, niet in een eigen typvak zoals het dictee: zo werken ook een trema en een accent (Zoë, André). Hoogstens 24 tekens.
- **Vier stempels met het tandwiel, een per rustpunt.** Wie een rustpunt oversloeg, krijgt de stempel toch: geen straf.
- **De naam blijft op het toestel**, bij de rest van de voortgang (`voortgang.reispas`). De datum is die van de eerste keer; "Naam verbeteren" houdt ze.
- **Opnieuw bekijken:** op het startscherm, met "Bekijk je reispas" (als alle lessen klaar zijn) en met de knop "Reispas" in de rij van rustpunt 4.
- **Afdrukken doet de juf of meester**, op het leerkrachtscherm: een blad per reispas, liggend A5, met alleen de reispas erop (`drukReispasAf`, en de stijl bij "afdrukken" in `src/stijl.css`).

**Overtypen: elke zin op een regel.** De langste zin van de stap bepaalt de lettergrootte van de hele stap (`--tekens` in `src/blokken/overtypen.ts`). Rustpunt 4 heeft een zin van 39 tekens ("Ze zien de torens, de klok en de poort."). Dit herstelt ook rustpunt 2: daar stond "fien en jef rennen naar de brug" (31 tekens) sinds pull request 62 over twee regels.

**In een zin heet een teken bij zijn naam**: "de hoofdletter A", "de komma", "de punt" (het voorstel voor de leerkracht, de extra pogingen, de fouten bij het overtypen).

**Rechtgezet in les 14 en 15:** in "Nodig" stond bij beide lessen de bordzin van les 13 ("wij zwaaien naar de zwaan"). Dat is nu wat de leerkracht in die les op het bord schrijft: "Fien, Jef, Tokkelstad." en "Ja, ja, ja."

**Nagekeken** in een browser, in een echte doorloop van les 16, rustpunt 4 en de reispas, op 1366 x 768 en 1366 x 620, en het afgedrukte blad als pdf (een blad, liggend A5). **Niet nagekeken:** een echte Chromebook met een printer, een naam met een trema op een Chromebook, de stem bij de zinnen, en een kind.

**Tests:** tests/les16-reispas.test.ts.

## 50. Het slotscherm: kiezen met de muis, en minder knoppen (3 december 2026)

Beslist door Nick op 2 december 2026 (projectdocumenten 63, 70, 71 en 72; bundel 1, pull request 1). Gebouwd door Opus.

**Kiezen is klikken (document 70).** Op een slotscherm reageren de knoppen alleen op een muisklik of een tik op het scherm; Enter en spatie kiezen niets, en geen knop krijgt nog vanzelf de focus (de focus na 700 ms is weg). Een regel voor elk scherm dat `slotscherm()` gebruikt (`alleenMuis` in `src/blokken/oefenscherm.ts`): het einde van een les, van extra oefenen en van een rustpunt, de vraag "Wil je verdergaan?" en het einde van de machine in het verhaal. Dezelfde regel geldt voor het slot van de oefenpagina en voor de knoppen op de reispas. Hoe: een klik die van het toetsenbord komt, heeft `detail` 0; die telt niet. Een muisklik en een tik op een aanraakscherm hebben `detail` 1.

- **Waarom:** na het laatste woord drukken kinderen nog een toets in, uit gewoonte. Dan sprongen ze meteen naar "Extra oefenen" of naar de eindoefening, zonder hun sterren te zien. Thuis is er niemand die het rechtzet. Typen is typen, kiezen is klikken; Enter wordt later zelf leerstof (de ridder, document 50).
- **Blijft zoals het was:** de knop Start van een oefening, en de knoppen met de Enter-toets erin getekend ("Verder" na een spel, in Start en in een rustpunt). Die vragen uitdrukkelijk om Enter en sluiten geen les af. Het slot van rustpunt 4 had zo'n knop ("Naar je reispas"): die heeft nu geen Enter-toets meer, want het is een slotscherm.

**De kop (document 63)** stond al goed sinds beslissing 46: niet gehaald geeft "{les} · Nog eens proberen". Niets veranderd, wel opnieuw getest.

**De knoppen (document 71, N2).** "Naar de lessen" verdwijnt van elk slotscherm: "Lessen" in de kopbalk doet hetzelfde, op elk scherm. Hoogstens drie knoppen; de eerste is de hoofdknop en zegt wat Fien en Jef zeggen.

| Situatie | Knoppen |
|---|---|
| Doel gehaald, minder dan drie sterren | Nog eens, voor meer sterren · Extra oefenen · Naar les X |
| Doel gehaald, drie sterren | Extra oefenen · Naar les X |
| Doel niet gehaald | Probeer de eindoefening opnieuw · Extra oefenen |
| Stand "woord" | zoals hierboven, zonder "Naar les X"; de noot blijft |
| Start (geen meting) | Naar les 1 |
| Slotscherm van extra oefenen | Nog een keer extra oefenen |
| Slotscherm van een rustpunt | Oefen de ... · Naar les X (stand "woord": de noot in plaats van "Naar les X") |

- **Waarom:** de ballon zei "Probeer de eindoefening nog eens", terwijl de grote knop naar "Extra oefenen" wees (idee van Nick). Bij drie sterren blijft "Extra oefenen" vooraan (keuze van 28 november: wie sneller klaar is, oefent extra). Twee knoppen die hetzelfde doen, laten een kind denken dat ze iets anders doen.
- **Het slot van de oefenpagina** had geen "Naar de lessen" ("Nog 5 minuten" en "Terug naar oefenen"): de knoppen blijven, alleen kies je ze nu met de muis.
- **De reispas** houdt "Naar de lessen": daar komt geen volgende les meer, en het is geen slotscherm van een les.

**Tegen:** de kopknop "Lessen" is kleiner dan een knop onder Fien en Jef. Te bekijken bij de klastest (document 71, N2).

**Nagekeken** in een browser op 1366 x 768: les 1 gehaald met twee en met drie sterren, niet gehaald, en het slot van extra oefenen, telkens ook met een Enter erna. **Niet nagekeken:** een tik op het aanraakscherm van een echte Chromebook.

**Tests:** tests/slotscherm-muis.test.ts; tests/klik.ts klikt in de tests zoals een muis.

## 51. Start en de spelletjes na het nalopen van de lessen (3 december 2026)

Beslist door Nick op 2 december 2026 (projectdocumenten 71 en 72; bundel 1, pull request 2). Gebouwd door Opus.

**N1, Voel de bultjes (Start).** Tijdens "Gevonden!" en het aftellen is de opdracht bovenaan weg; haar plaats blijft even groot, er verspringt niets. Na het aftellen komt ze terug, voor de volgende beurt. Een toets tijdens het aftellen geeft geen zin meer: "Eerst je handen in je schoot." stond onder "Handen in je schoot." en zei hetzelfde twee keer (open punt uit document 35). Het veld `teVroeg` is weg uit de lesdata. **Waarom:** een scherm zegt een ding tegelijk. Een opdracht om de bultjes in te drukken spreekt het aftellen tegen.

**N3, geen witte vorm voor de volgende plek.** In geen enkel spel krijgt de plek die aan de beurt is nog een witte vorm met een donkere rand; elke plek die nog komt, is dezelfde kleine, lichte kring. Dat geldt ook voor de stroken van les 14 tot 16 (het bord, de schrijflijn op het kaartje en het paaltje die aan de beurt waren, zien er nu uit als de andere). `PLEK_NU` en `metVolgende` zijn weg. **Waarom:** een witte vlek in een prent met zachte kleuren trekt de blik weg van de letters (K27). Waar het kind staat, zie je aan de stukken die er al liggen.

**N4, een stuk komt pas na het woord.** In de woordspelletjes van les 3, 5 en 7 tot 13 telt de strook woorden: een stuk komt pas na de spatie na een woord (elke regel eindigt met een spatie). Na w van de 10 woorden liggen er floor(w x plekken / 10) stukken, op het einde allemaal: de dijk en de lichtjes een per woord, de markt soms twee of drie tegelijk, de vijver en de wegwijzer niet na elk woord (`perWoord` in `src/spellen/typspel.ts`). **Blijft zoals het was:** les 1 (een steen per toets), les 2 (een worp per letter), les 4 (de slee telde al per woord) en les 6 (het laken schuift per toets; Nick: "is goed"). **Waarom:** een beloning hoort bij iets wat af is; een kei midden in "fee" beloont een half woord. Vanaf les 3 is het woord de eenheid, met zijn spatie. **Herziet** de keuze "om de paar tekens een stuk erbij" van 2 december (beslissing 40).

**N5, de opdracht.** Les 3 en 5: "Typ de woorden die je ziet." (er staan twee woorden op een regel). Les 4 (de slee) houdt "Typ het woord dat je ziet.": daar staat echt een woord per regel. De spelletjes van les 6 tot 13 zeiden al "Typ wat je ziet.". **Waarom:** de opdracht moet kloppen met wat het kind ziet (K26).

**N6, figuren vooraan op de grond.** Fien, Jef en de hond staan met hun voeten vlak boven de onderrand van de strook (`VOORAAN` = 548 in `src/spellen/strook-basis.ts`, was 500), bij de start en op het einde; de schaduw onder de voeten blijft zichtbaar. In de tuin (les 5) liggen de tegels plat op het gras als een pad, op dezelfde hoogte (was 514). Nagekeken op elke strook met grond tot onderaan en dezelfde regel toegepast: de beek (les 1), de dijk (3), de tuin (5), de appels (7), de markt (8), de molen (10), de vijver (11, was 512), de boerderij (12) en de wegwijzer (13). **Niet veranderd:** de lichtjes (les 9: de voorste rij lantaarns staat onderaan op de weg), de zolder (les 6, de vloer) en de stroken van les 14 tot 16 (een egaal vlak tot de prenten er zijn). **Waarom:** met een lege strook gras onder de voeten leken ze te zweven, en de tegels stonden rechtop in de lucht. Dit ligt onder de veilige zone (512): dat mag, want de strook toont altijd de hele band, de app schaalt als geheel (beslissing 12p).

**Nagekeken** in een browser op 1366 x 768: Start bij "Gevonden!" en het aftellen, les 1 en les 3 net na een woord en midden in een woord, les 5 bij de start en op het einde, en alle stroken van les 1 tot 13 bij de start en op het einde. **Niet nagekeken:** een echte Chromebook en een kind.

**Tests:** tests/stuk-na-woord.test.ts; tests/les0.test.ts (de opdracht tijdens het aftellen). De tests die de witte plek of een stap per toets nakeken, kijken nu de lichte kringen en de woorden na.

## 52. Het leerkrachtscherm in drie tabbladen (3 december 2026)

Beslist door Nick op 3 december 2026 (projectdocumenten 73 en 74, met een mock-up). Het scherm voor de leerkracht (Ctrl + Shift + L) is niet langer een lange pagina, maar drie tabbladen: **Dit toestel**, **Lessen** en **Instellingen**. Elk tabblad past op 1366 x 768 zonder dat de pagina schuift. De tabbladen Vandaag en Klas uit de mock-up en de accounts horen hier niet bij: die komen later (document 73).

**Waarom:** op de lange pagina moest een leerkracht zoeken en schuiven, en de cijfers die ze het vaakst nodig heeft (hoe lang, hoe snel, hoe juist) stonden verspreid. Zolang er geen accounts zijn, is een foto per Chromebook de manier om de cijfers van een klas te verzamelen: daarvoor moet alles van een kind op een scherm staan, groot genoeg, met een naam en een datum.

**Niets verdwijnt.** Elk onderdeel van het oude scherm staat op een tabblad:

| Onderdeel van het oude scherm | Waar het nu staat |
| --- | --- |
| De uitleg (Ctrl + Shift + L, alles blijft op dit toestel) | Naast de tabbladen, altijd zichtbaar |
| Voortgang per les (gelukt, pogingen, beste nauwkeurigheid, sterren, snelheid) | Dit toestel: de kern in de tabel, de volledige tabel achter "Meer cijfers" |
| Tijd per les, per stap, met de geplande tijd | Dit toestel: de tijd in de tabel, de stappen achter "Meer cijfers" |
| Extra oefenen deze week | Dit toestel, "Meer cijfers" |
| Metingen per toets | Dit toestel, "Meer cijfers" |
| Shift en hoofdletters: de tellingen van dit kind | Dit toestel, "Meer cijfers" |
| De lesfiches | Lessen: de knop Fiche in de rij van de les |
| De rustpunten (de drie vakken en het voorstel) | Lessen: de rij van het rustpunt, "Bekijk resultaten" |
| Wie zegt het dictee, en de lijsten om voor te lezen | Lessen: bij elk rustpunt, onder de resultaten |
| De reispas | Lessen: bij rustpunt 4 |
| De woorden van de lessen | Lessen: in de rij van de les; de hele lijst ook op Instellingen |
| "nog geen 90%" | Lessen: in de rij van de les (en in "Meer cijfers") |
| Hoe gaan de lessen open (woord of 90%) | Instellingen, bovenaan |
| Alle lessen openzetten, de proef van het verhaal, de hulp op het schermtoetsenbord | Instellingen |
| De stand van het toetsenbord (AZERTY) en de test van de twee Shift-toetsen | Instellingen, rechts |
| Voortgang wissen | Instellingen, apart onder "Opgelet"; de bevestiging (het woord typen) is dezelfde |

**Dit toestel.** Een rij per les, Start en les 1 tot 16 in twee kolommen. **Tijd:** de actieve tijd van de laatste keer dat het kind de les deed, in minuten en seconden (14:32). **Tempo:** tekens per minuut in de laatste eindoefening. De app bewaart woorden per minuut, met een woord van vijf tekens; het scherm toont dat getal maal vijf (`tekensPerMinuut`). **Waarom tekens:** een kind van acht typt geen woorden van vijf letters; "62 tekens per minuut" zegt een leerkracht meer dan "12,4 woorden". **Juist:** de beste eindoefening. **Pogingen:** hoe vaak het kind de eindoefening deed. Een les die niet gedaan is, blijft leeg. Een regel onder de tabel legt de eenheden uit.

**De naam van het kind** is het enige nieuwe wat de app bewaart (`kindNaam` in de voortgang, hoogstens 30 tekens, alleen op het toestel). Heeft het kind al een reispas en is er nog geen naam getypt, dan staat de naam van de reispas er. De datum is die van vandaag. Aan wat de app meet, verandert niets.

**Lessen.** Vier groepen, telkens tot aan een rustpunt (Start tot les 6, les 7 tot 9, les 10 tot 13, les 14 tot 16); de groepen volgen uit de rustpunten in de inhoud (`lesGroepen`), niet uit een vaste lijst. Het tabblad opent op de groep van de eerste les die het kind nog niet af heeft. De stand van een les: Klaar, Nu bezig (de eerste les die niet af is), Open (open, maar niet aan de beurt: alleen met "Alle lessen openzetten") of Dicht. Een rustpunt: Gedaan of Nog niet.

**Instellingen.** De schakelaar heet nu "Hoe opent de volgende les?", met "Met een woord" (de standaard) en "Vanzelf bij 90% juist". Alleen de woorden zijn anders; de werking is die van beslissing 32.

**Eigen keuzes bij het bouwen:**

- Het gekozen tabblad, de groep en wat openstaat, zitten in het scherm zelf; een schakelaar tekent het scherm opnieuw zonder het te sluiten (vroeger opende het scherm opnieuw, bovenaan).
- De drie tabbladen staan altijd in de pagina; wat niet gekozen is, is verborgen. Zo is elk onderdeel met een test terug te vinden.
- De tabbladen zijn knoppen die ook met Tab en Enter werken (document 74). Dat botst niet met document 70: geen knop krijgt de focus als het scherm opent, en een kind komt hier alleen met Ctrl + Shift + L.
- De knop Fiche toont de fiche meteen open.

**Nagekeken** in een browser op 1366 x 768, met een toestel waarop een script Start, les 1 tot 7 en rustpunt 1 echt speelde (les 7 zonder 90%): de drie tabbladen, "Meer cijfers", een open fiche en een open rustpunt. Het script typt sneller dan een kind; voor de schermafbeeldingen liep de klok acht keer sneller, zodat de tijden en het tempo op die van een kind lijken. **Niet nagekeken:** een echte Chromebook, een foto met een gsm, en een leerkracht die het scherm voor het eerst ziet.

**Tests:** tests/leerkracht-tabbladen.test.ts; tests/lessen-openen.test.ts en tests/rustpunt.test.ts (aangepast aan de nieuwe plaats en de nieuwe woorden).

## 53. De nieuwe regel voor "Mijn moeilijke letters" (3 december 2026)

Beslist door Nick op 3 december 2026 (projectdocumenten 74 tot 77). Alleen de regel verandert die beslist welke letters "moeilijk" zijn. De kaart "Mijn moeilijke letters", "Mijn oefening van vandaag" en het leerkrachtscherm blijven zoals ze zijn; ze krijgen alleen andere letters. **Herziet** de regel van punt 26 ("Wat is een moeilijke letter?").

**De regel** (`src/logica/moeilijk.ts`):

1. **Het venster: de laatste 40 keer.** Per letter loopt de app door de bewaarde pogingen terug, van nieuw naar oud, tot de letter 40 keer gevraagd is. Niet meer "de laatste 5 oefeningen".
2. **De eerste twee lessen van een letter tellen niet mee.** Een poging telt voor een letter alleen als ze bij een les hoort die minstens twee lessen na de les komt waarin de letter nieuw was (de letters van les 4 tellen vanaf de pogingen van les 6). Dat vervangt "geen nieuwe letter van de laatste les".
3. **Genoeg gezien:** een letter kan pas moeilijk zijn als ze in haar venster minstens 30 keer gevraagd is.
4. **Alleen fouten.** De tijd beslist niet meer mee. De tijd per toets blijft bewaard en blijft op het leerkrachtscherm staan.
5. **Op de kaart komen:** minstens 7 fouten in het venster, en een foutpercentage van minstens 2 keer het eigen gemiddelde (alle fouten in de vensters van de geleerde letters, gedeeld door alle keren gevraagd).
6. **Op de kaart blijven:** een letter die op de kaart staat, blijft erop zolang ze minstens 30 keer gevraagd is, minstens 5 fouten telt en minstens 1,3 keer het eigen gemiddelde haalt.
7. **Hoogstens twee letters.** Eerst de letters die blijven, dan de nieuwe, telkens de zwakste eerst. Is er maar een letter en typt het kind bij die letter het vaakst haar spiegelletter, dan komt de spiegelletter erbij.

**Waarom:** de regel van punt 26 vond een zwakke letter vaak niet (in vijf korte oefeningen komt ze geen 20 keer voor) en wees bij een gewoon kind vooral de letters van de vorige les aan (document 74). In de simulatie van de projectchat vindt de nieuwe regel een zwakke f of j in ongeveer 80% van de lessen, bij veel en bij weinig oefenen, en krijgt een gewoon kind zelden een letter (documenten 75 en 76). **7 fouten en niet 6:** met 6 kreeg een gewoon kind dat weinig oefent te vaak een letter; een onterechte aanwijzing kost het vertrouwen van de leerkracht (document 76, test 1).

**Tegen:** een letter die bijna nooit gevraagd wordt (de q) en een letter die traag maar juist gaat, ziet de regel niet (document 75, V2 en V3). De lettercheck van elk rustpunt vraagt wel elke letter.

**Steunt op:** eigen keuze, getoetst met nagespeelde kinderen (documenten 74 tot 76). Vergelijken met het kind zelf: Van den Bergh e.a. (2015), via projectdocument 12.

**Wat ons van mening zou doen veranderen:** echte metingen die tonen dat de aannames van de simulatie niet kloppen, of een juf die bij de kinderen andere letters ziet misgaan dan de kaart toont.

**De getallen** staan in `OEFENEN` (`src/logica/instellingen.ts`), elk met een regel uitleg: `venster` 40, `genoegGezien` 30, `foutenErop` 7, `factorErop` 2, `foutenBlijven` 5, `factorBlijven` 1,3, `leerfaseLessen` 2, `maxMoeilijk` 2, `maxLogboek` 100. Het zijn startwaarden: ze worden bijgestuurd met echte metingen. `laatsteOefeningen`, `minAantal`, `minFouten`, `foutFactor`, `tijdFactor` en `minTijdMetingen` zijn weg.

**Wat erbij bewaard wordt** (in de voortgang, alleen op het toestel):

- **De kaart van nu** (`moeilijkeKaart`): per letter sinds welke dag ze op de kaart staat. Nodig voor punt 6, en later voor de aanduiding voor de leerkracht.
- **Een logboek van de kaart** (`moeilijkLogboek`): telkens als er andere letters op de kaart staan, een regel met de datum, het uur en de letters; hoogstens de laatste 100. Ook als de kaart leeg wordt. Nodig om na een test te zien wat de regel deed (document 78).
- De kaart wordt op een plek bijgewerkt (`werkKaartBij`), op twee momenten: bij het openen van de oefenpagina en bij de start van "Mijn oefening van vandaag" (aangevuld door punt 81: ook op het slotscherm van een les, "Extra", een rustpunt en het verhaal). Wie de letters alleen nodig heeft, leest de kaart (`kaartLetters`). Twee keer na elkaar bijwerken geeft hetzelfde. Een beurt na een rustpunt (de letters van "Dit oefenen we nog even") verandert de kaart niet.
- Een bestaande voortgang zonder kaart blijft werken: de kaart begint leeg.

**Een beurt op de oefenpagina hoort bij de laatste les die het kind deed.** Vroeger bewaarde een beurt het nummer van de gekozen les (bij "Een les": les 2, ook voor een kind dat al in les 8 zit). Met punt 2 zouden de letters van die beurt dan niet meetellen. Een beurt bewaart nu de hoogste les waar extra oefenen open is (`src/schermen/les.ts`). Pogingen van voor deze wijziging houden hun oude nummer.

**Eigen keuzes bij het bouwen:**

- **Het oudste stuk van het venster telt naar verhouding.** Een poging is een samenvatting: de volgorde van de aanslagen is niet bewaard. Staat de letter in de oudste poging van het venster vaker dan er nog plaats is, dan telt die poging voor dat deel mee (80 keer gevraagd met 14 fouten telt als 40 keer met 7 fouten). Zo is het venster altijd precies 40, ook na een lange beurt op de oefenpagina. Het aantal fouten kan daardoor een komma hebben.
- **De spiegelletter blijft niet uit zichzelf.** Ze staat op de kaart zolang de andere letter er alleen staat. De mildere regel om te blijven (punt 6) geldt niet voor haar; wordt ze zelf zwak genoeg, dan komt ze er als gewone letter op.
- **Op de kaart staat de zwakste letter vooraan**, ook als de andere er al langer staat. "Eerst de letters die blijven" beslist wie een plaats krijgt, niet wie vooraan staat.
- **Het logboek** krijgt alleen een regel als er andere letters op de kaart staan, niet als twee letters van plaats wisselen.
- De regel staat in een eigen bestand (`src/logica/moeilijk.ts`), niet meer in `oefenen.ts`.

**Gevolgen om te kennen:**

- De komma en de punt (les 15) kunnen nooit een moeilijke letter worden: er is geen les 17. De w en de x (les 13) tellen vanaf les 15.
- "Extra" bij een oudere les en een les opnieuw doen bewaren het nummer van die les. Wat een kind van les 8 typt in "Extra" bij les 3, telt dus niet voor de e en de i (de letters van les 3), wel voor de letters van les 1. Dat is niet veranderd: document 77 vraagt alleen de oefenpagina. **Herzien op 3 december 2026 (punt 54):** "Extra" bewaart nu de laatste les die het kind deed; een les opnieuw doen niet.
- Hoofdletters tellen niet mee voor hun kleine letter (zoals voordien).

**Niet in deze wijziging** (document 77): de knop "Metingen downloaden" (vervalt, de metingen komen later uit de database, document 78), de aanduiding voor de leerkracht, "eerst de moeilijke letters, anders de nieuwste" in "Mijn oefening van vandaag", "Extra" bij een les richten, en de sterren.

**Nagekeken:** met tests, niet op een scherm (er verandert niets aan het scherm van het kind). **Niet nagekeken:** echte kinderen. De nagespeelde kinderen in de tests zijn eenvoudiger dan die van de projectchat (4% fouten, 12% en 8% bij een nieuwe letter in haar eerste twee lessen, 40 kinderen met vast toeval). Hun cijfers tonen dat de regel doet wat ze moet doen, niet hoe vaak iets in een klas gebeurt:

- Een kind dat f en j een keer op vijf verwisselt: f en j staan samen op de kaart in 93% (alleen de lessen) en 98% (met de oefenpagina) van de lessen vanaf les 7, en na les 13 bij 36 en 40 van de 40 kinderen; de kaart wisselt gemiddeld 1,2 keer in 13 lessen.
- Een gewoon kind: in 1,1% en 0,3% van de lessen staat er toch een letter; nooit een letter van de laatste twee lessen.
- Een s die tot les 9 zwak is en daarna goed gaat: bij de 31 kinderen waar ze op de kaart stond, staat ze er nog na een eerste goede oefening, en bij geen enkel na les 13.
- Een zwakke q: wordt nooit 30 keer gevraagd na haar eerste twee lessen, en komt nooit op de kaart.
- Een trage k zonder fouten: nooit op de kaart.

**Tests:** tests/moeilijke-letters.test.ts (de regel met uitgetelde metingen, de kaart en het logboek, de zes tests van document 77); tests/oefenpagina.test.ts (de twee momenten waarop de kaart bijgewerkt wordt, en de les van een beurt); tests/oefenen.test.ts (de oude tests op de regel zijn weg).

## 54. "Extra" telt mee, en drie sterren met hoogstens een fout (3 december 2026)

Beslist door Nick op 3 december 2026 (projectdocumenten 76 en 79): "Voorstel is goed van komma en punt. Voorstel van extra is ook goed. Voorstel van de sterren ook." Twee kleine wijzigingen, en een beslissing zonder bouwwerk.

### 1. "Extra" bij een oudere les telt mee voor de moeilijke letters

- **Wat:** een poging met blok "extra" bewaart in de metingen, net als een beurt op de oefenpagina (punt 53), de hoogste les waar extra oefenen open is (`oefenLessen`), niet de les waarbij het kind op "Extra" klikte. Is er nog geen enkele les open, dan blijft het de eigen les (`src/schermen/les.ts`, `bewaarPoging`).
- **Alleen "Extra".** Een les opnieuw doen (de gewone blokken en de eindoefening), een rustpunt en het verhaal (blok "machine") houden het nummer van hun eigen les.
- **Waarom:** "Extra" bij een oudere les is net de plek waar een kind een oude letter bijoefent. Met het nummer van die oude les telde dat niet mee (een letter telt pas vanaf twee lessen na haar eigen les), dus kon een letter die het kind bijoefent nooit van de kaart verdwijnen. Nu is er een regel in plaats van twee.
- **Steunt op:** eigen keuze (projectchat, 3 december), volgt uit de regel van punt 53.
- **Nagekeken:** niets anders leest het lesnummer van een poging in de metingen; alleen de regel voor de moeilijke letters (`src/logica/moeilijk.ts`). "Extra oefenen deze week" en "Dagen extra geoefend" op het leerkrachtscherm lezen de beurten (`lessen: [3]`) en de tijd per les leest de tijden; die bewaren nog altijd de les waarbij het kind op "Extra" klikte. Het leerkrachtscherm verandert dus niet.
- Oude pogingen houden hun oude nummer.

### 2. Drie sterren met hoogstens een fout

- **Wat:** drie sterren bij 98% **of hoogstens een fout** (een positie die niet meteen juist was). Een en twee sterren blijven 90% en 95%. `sterren(nauwk, fouten)` in `src/logica/typen.ts`; de eindoefening telt de fouten zoals de nauwkeurigheid ze telt (`foutenVan`: posities min meteen juist) en geeft ze mee aan `registreerEindoefening`.
- **Alleen de volledige eindoefening.** De korte versie (na twee mislukte pogingen, waar altijd twee fouten mogen) blijft bij de percentages: een fout op een korte tekst is veel minder werk, en drie sterren daar zou de korte versie te aantrekkelijk maken. *Eigen keuze van de projectchat; Nick kan dit omdraaien.*
- **Wat verandert:** alleen in les 1 (40 tekens) en les 2 (38 tekens), waar 98% alleen foutloos te halen was. In les 3 tot 15 is 98% al "hoogstens een fout". In les 16 (103 tekens) mogen voor drie sterren nog altijd twee fouten zijn.
- **Waarom:** in de lessen waar een kind begint, waren drie sterren strenger dan in elke latere les. Een kind dat 1 teken op 25 fout typt, haalde daar bijna nooit drie sterren (document 76, test 3). Nu is drie sterren overal hetzelfde: bijna foutloos.
- **Steunt op:** de berekening en de simulatie van document 76; de waarneming van de zoon van Nick (28 november: drie fouten in les 1 is een ster).
- Al bewaarde sterren veranderen niet: een kind dat les 1 eerder met een fout deed, houdt twee sterren tot het de eindoefening opnieuw doet.

### Geen bouwwerk: de komma en de punt

Bij "Gevolgen om te kennen" van punt 53: de komma en de punt (les 15) kunnen nooit een moeilijke letter worden, omdat er geen les 17 is. **Beslist: zo laten.** Waarom: de lettercheck van rustpunt 4 vraagt ze toch, en ze komen weinig voor in het venster van 40 keer.

**Nagekeken** in een browser op 1366 x 768: de eindoefening van les 1 met een fout geeft op main twee sterren (97,5%) en op deze tak drie. **Niet nagekeken:** een echte Chromebook.

**Niet in deze wijziging** (document 79): de aanduiding voor de leerkracht, "eerst de moeilijke letters" in "Mijn oefening van vandaag", "Extra" richten op zwakke letters, en op het slotscherm zeggen hoeveel fouten er nog mogen voor de volgende ster.

**Tests:** tests/extra-en-drie-sterren.test.ts (de regel voor de sterren, les 1, 2 en 16, de korte versie, het slotscherm van les 1 met een fout; "Extra" bij les 3 na les 8 staat op les 8 en telt mee voor de e, een les opnieuw doen houdt haar eigen nummer).

## 55. Stijl B (Stripalbum), stempels in plaats van sterren en het nieuwe startscherm (4 december 2026)

Beslist door Nick op 4 december 2026 (projectdocumenten 82 tot 85, met een mock-up): de app krijgt stijl B, "Stripalbum"; de sterren worden stempels; het startscherm "Lessen" krijgt de opbouw van het blad "B · Lessen". Gebouwd in een pull request met een commit per deel, zodat een deel bijgestuurd of teruggedraaid kan worden. De volledige regels staan in `docs/stijlgids.md`, deel 17.

**Wat niet verandert:** de oefenregel (uitdrukkelijke keuze van Nick, document 84), de vingerkleuren, de toetsen en hun strepen, Andika voor alles wat het kind leest of typt, de rust (er beweegt niets, niets verspringt, alles past op 1366 x 768), de opbouw van de oefenschermen, alle lesteksten, de regel voor het aantal (1 vanaf 90%, 2 vanaf 95%, 3 vanaf 98% of hoogstens een fout), de prenten en de opbouw van het leerkrachtscherm.

### Deel 1. De basis van stijl B

- **Wat:** een kaart in een warme papierkleur (`#FFFDF7`), een inktlijn van 2,5 px in de tekstkleur rond kaarten, tekstballonnen, knoppen, kaders en prenten, hoeken van 12 px, een terracotta hoofdknop (`#B94A2F`) met een effen slagschaduw, gele vertelkaders (`#FFE08A`), een stippellijn in lijsten, Baloo 2 voor koppen en knoppen (in de repository, met de licentie; Nunito is weg), handen met een omtrek in de inktkleur, en balkjes in de bovenbalk in inkt en geel.
- **Waarom:** de prenten zijn klare lijn; met inktlijnen en vertelkaders worden de prenten en de app een geheel. Die eenheid doet een eenvoudige stijl verzorgd ogen (document 81). Nick: het "past bij het stripreeksgevoel".
- **Steunt op:** eigen keuze (Nick, uit drie voorstellen), documenten 83 en 84.
- **De achtergrond blijft havermout (`#F6F1E9`), niet het albumpapier van de mock-up (`#FBF4E2`).** Beslist door Nick op 4 december 2026, na een voorbeeld van het nieuwe startscherm met de twee kleuren naast elkaar: het albumpapier was "misschien iets te fel". **Waarom:** de minder gele achtergrond is rustiger, het geel van "Hier ben je" en van het gekozen tabblad valt er meer op, en de kaarten steken er beter tegen af; op 30 november zag Nick op een Chromebook dat een gele tint de kleuren te donker maakt op een dof scherm. Het stripgevoel komt van de inktlijnen, de vertelkaders en de prenten, niet van de tint. **Tegen:** de achtergrond sluit iets minder aan bij het vergeelde papier van de prenten. Nick: misschien wordt dat papier bij de tekenronde ook een tint minder geel. **Steunt op:** eigen keuze (Nick, op advies van Claude), beoordeeld op een gewoon scherm, niet op een Chromebook. De kleur is een regel in `src/stijl.css`.
- **Regels:** geen zachte schaduwen en geen kleurverlopen; de slagschaduw alleen op knoppen en op de kaart die de blikvanger is (de letterkaart van "Zoek de toets", de grote kaart van het startscherm, een slotscherm); de toetsen krijgen geen inktlijn.

**Eigen keuzes bij het bouwen** (Nick kan ze omdraaien):

- **Op een scherm met het toetsenbord erop is de hoofdknop donker** (de inktkleur), ook het knopje in een zin. Terracotta ligt dicht bij het oranje van de middelvinger (document 85). De donkere knop heeft geen slagschaduw: die heeft dezelfde kleur en viel weg.
- **Wat gekozen is, is geel met een inktlijn** (een tabblad, een keuze op de oefenpagina, de stand van een schakelaar op het leerkrachtscherm, "nieuw" bij een hoofdstuk), niet blauw of terracotta. Terracotta blijft voor de knop die iets doet.
- **Het blauw (`--accent`) blijft op twee plaatsen:** de focusring rond een knop (zo lijkt de ring niet op een tweede inktlijn; bij een knop met slagschaduw staat hij 7 px af) en de Enter-toets die wacht op het schermtoetsenbord (de toetsen veranderen niet).
- **De strip en het verhaal:** de kaders rond de prenten en de tekstballonnen hebben dezelfde inktlijn als de app (vroeger bijna zwart, 2 px), het vertelkader hetzelfde geel, en de strook dezelfde kleur als de pagina (vroeger een eigen albumpapier, `#F5EEDD`): een kleur voor beide.
- **De lijnen van de reispas** hebben de inktkleur; de reispas zelf en haar stempels met het tandwiel zijn niet veranderd.
- **Invulvakken** (het woord van de juf of meester, het dictee, de naam op de reispas): wit, met de inktlijn en een dikkere lijn onderaan in inkt (vroeger blauw).
- **Het leerkrachtscherm** kreeg alleen de kaartkleur, de inktlijn, de kopletter, de stippellijn in de lijsten en geel voor wat gekozen is.
- **Een beschadigde regel in `src/stijl.css` is weg:** een tweede `.knop-in-tekst` met een stuk van een andere selector ervoor (sinds de aanpassing van les 1). Hij deed niets zichtbaars, maar hield de oude blauwe kleur vast.

**Nagekeken en te melden** (document 85 vroeg dit):

- **Contrast:** met een script is op 40 schermen van elke zichtbare tekst het contrast gemeten. Alles haalt 4,5 op 1 (grote tekst 3 op 1), behalve wat niet veranderd is: de getypte letters en de tweede wachtende regel in een oefenregel (`--vaag` op de lichtblauwe band en op de kaart: 2,8 en 2,9 op 1; keuze van Nick) en de witte letter op een ingedrukte toets in Start (2,1 op 1). Voor wat nog dicht is en voor kleine bijschriften is er een nieuwe kleur, `--dicht` (`#66728A`), die op het papier wel 4,5 op 1 haalt.
- **De l en de I in Baloo 2** lijken op elkaar ("Il" in een kop is niet te onderscheiden). Baloo 2 staat alleen in koppen, knoppen en labels; een letter die het kind moet lezen of typen (toetsen, letterchips, oefenregels, opdrachten, tekstballonnen) staat in Andika, met de l met het staartje.
- **De focusring:** standaard 3 px in de tekstkleur, zoals voordien; rond een knop blauw (zie boven).
- **Afdrukken:** de reispas drukt af zoals voordien (wit blad, liggend A5); alleen de kopletter is Baloo 2. De handleiding staat niet in de repository en verandert niet mee.
- **Het verhaal:** een kleur voor de strook en de pagina.

### Deel 2. Stempels in plaats van sterren

- **Wat:** overal waar een ster stond, staat een stempel: een ronde stempel in blauwe inkt (`#2F5DA8`) met het huisje van Tokkeldorp, vast scheef gezet (-9, 6 en -4 graden); leeg is een gestippelde cirkel. Geen beweging. De teksten zeggen "stempels" ("2 van de 3 stempels", "Nog eens, voor meer stempels", "Nog geen stempel."). Op het leerkrachtscherm heet de kolom "Stempels".
- **Waarom:** het diploma is de reispas voor de stad (R6); stempels maken van elke les een stap op die weg, en ze onderscheiden de methode van Typetuin en andere, die sterren gebruiken (document 82).
- **Steunt op:** eigen keuze (Nick, uit vijf voorstellen), document 82.
- **De namen in de code en de bewaarde gegevens blijven** (`sterren()`, `lv.sterren`, de sleutels `les.sterren` en `knop.meerSterren`): hernoemen brengt de bewaarde voortgang in gevaar en levert het kind niets op.
- **Twee soorten stempels:** het huisje voor een les, het tandwiel voor een rustpunt in de reispas (die blijven zoals ze zijn, net als de tandwielen van de niveaus bij een machine). Ze staan nooit samen op een scherm van het kind: op het startscherm staan alleen huisjes, in de reispas alleen tandwielen. Op het leerkrachtscherm staat de kolom "Stempels" (een getal) op het tabblad Dit toestel en de reispas met haar tandwielen op het tabblad Lessen.
- **Eigen keuze:** de zin van het leerkrachtscherm over de reispas zei "zonder cijfer, zonder tempo en zonder sterren". "Zonder stempels" zou daar niet kloppen (de reispas heeft er vier); er staat nu "zonder cijfer en zonder tempo".

### Deel 3. Het startscherm "Lessen"

- **Wat:** links een grote kaart (500 px, inktlijn, slagschaduw) met de titelprent van de les van nu, linksboven een geel etiket ("Les 4"), de titel, de nieuwe letters en de hoofdknop "Verder met les 4". Rechts de kop "De weg naar de stad" met het totaal ("11 stempels"), een tabblad per deel en een kaart met een rij per les: het nummer, de titel, en rechts haar stempels, "Hier ben je" op een gele rij, of een slotje. De tabbladen Lessen, Oefenen en Verhaal staan in de bovenbalk, die over de hele breedte loopt.
- **Waarom:** de les van nu krijgt de prent en de knop, zodat een kind in een oogopslag weet wat het moet doen; de lijst toont de weg en de stempels.
- **Steunt op:** eigen keuze (Nick: "De lessen van B zijn ook tof"), document 83.
- **Alles wat het startscherm kon, blijft:** een tabblad per deel van het toetsenbordhuis, de rustpunten als rij op hun plaats, "Opnieuw" en "Extra" bij een les, het woord van de juf of meester ("Typ het woord" op de grote kaart), de reispas na rustpunt 4 (op de grote kaart en in de rij van het rustpunt), "Extra oefenen bij les X" op de grote kaart, en de focus op de hoofdknop (Enter start de les). Het tabblad Spelletjes en de regel "eerst oefenen, dan spelen" bestaan nog niet in de app; er is dus niets van weggehaald.

**Eigen keuzes bij het bouwen** (Nick kan ze omdraaien):

- **Per deel, niet een lijst die schuift.** Een deel heeft hoogstens zes rijen (lessen en rustpunten samen): dat past altijd zonder schuiven. Een lijst met alle 21 rijen zou binnen haar kaart moeten schuiven, tegen de regel van de rust in.
- **De begroeting van Fien en Jef staat niet meer op het startscherm** ("Hoi! Vandaag worden je ringvingers wakker: de s en de l."). Document 85: Fien en Jef staan niet meer apart, ze staan in de prent. De nieuwe letters staan nog op de grote kaart ("Nieuwe letters voor je ringvingers"). De teksten staan nog in de lesbestanden.
- **De letters van een les staan niet meer in haar rij.** Ze staan op de grote kaart, bij de les van nu, en per les op het leerkrachtscherm. Zo blijft een rij rustig: nummer, titel, stempels, knoppen.
- **De les van nu heeft in de lijst geen eigen knop meer:** "Hier ben je" zegt waar het kind is, de knop staat op de grote kaart.
- **De knop zegt "Verder met les 4"**, en "Begin met Start" voor een kind dat nog nergens was.
- **Een les die open is zonder 90%** (stand "woord") toont drie lege stempels en de knop "Opnieuw" (vroeger een open stip).
- **Een rustpunt dat gedaan is,** heeft een vinkje, geen stempel: een rustpunt geeft geen punten, en de stempel met het tandwiel hoort in de reispas.
- **Het totaal telt de drie stempels van Start mee:** het is de som van wat in de lijst staat.
- **De tabbladen in de bovenbalk gelden ook voor de oefenpagina,** die dezelfde bovenbalk heeft. Daar is een rij vrijgekomen.
- **Heeft de les van nu geen titelprent** (Start, les 1, les 6 en hoger), of is er een rustpunt aan de beurt, dan staan Fien en Jef in lucht en gras, zoals op de intro zonder prent. Zijn alle lessen klaar, dan staan ze er trots.

**Terugdraaien:** deel 3 kan apart teruggedraaid worden (nagekeken: daarna slagen alle tests). Deel 2 apart terugdraaien botst met deel 3, omdat de lijst de stempels tekent; dan moet deel 3 mee, of er is een kleine aanpassing nodig. Deel 1 is de basis van de twee andere.

**Niet in deze wijziging** (document 85): de introductiepagina met Inloggen (komt met de accounts), het slotscherm als stripvak, een pagina "Mijn reispas", het leerkrachtscherm hertekenen in stijl B, en de saturatie op een dof Chromebookscherm.

**Nagekeken** in een browser op 1366 x 768: alle schermen van document 85 voor en na, en daarnaast Start, het oefenbord, de strip, een machine, de rustpunten, de reispas en het woord van de juf of meester; het startscherm ook op 1366 x 640, 1100 x 620 en 1920 x 1080. **Niet nagekeken:** een echte Chromebook, en kinderen.

**Tests:** tests/stempels.test.ts (de tekening, de vaste hoeken, het slotscherm, geen tekst zegt nog "ster"); tests/startscherm.test.ts (de grote kaart, de lijst, de bovenbalk); de bestaande tests op het aantal sterren slagen ongewijzigd; de tests op de tekst "sterren", op de klasse van een ster en op het oude startscherm zijn aangepast. Daarnaast is een test van punt 54 stabiel gemaakt ("Extra" bij een oudere les): ze hing af van het toeval van de kaarten en faalde ongeveer een keer op zeven.

## 56. Een rustiger bovenbalk en minder vet (4 december 2026)

Gevraagd door Nick op 4 december 2026 (projectdocument 86): "Ik ben misschien wel tevreden maar het geheel oogt te druk, we gaan wat aan de vetgedrukte tekst moeten doen, de bovenste banner eenvoudiger maken met minder drukte (bijvoorbeeld de houdingzin weg, en van tokkeldorp... weg)." Een bijsturing van stijl B (punt 55), geen terugdraaiing. Een pull request met een commit per deel; elk deel kan apart teruggedraaid worden (nagekeken: daarna slagen alle tests). De regels staan in `docs/stijlgids.md`, deel 18.

**Wat niet verandert:** stijl B zelf (de kleuren, de inktlijnen rond kaarten, de slagschaduw, het vertelkader, de terracotta hoofdknop, de stempels, de opbouw van het startscherm), de oefenregel, de vingerkleuren, de toetsen, de handen, het logo, en de startzin in de lessen.

### Deel 1. Een eenvoudiger bovenbalk

- **Wat:** de regel onder het logo ("Tokkeldorp · leer tokkelen met tien vingers") en de ballon met de startzin en de slogan zijn weg uit de bovenbalk van het startscherm en de oefenpagina. Links staat alleen het logo; rechts staan samen de tabbladen, Oefenbord en helemaal rechts voorlezen (bijgestuurd door Nick op 4 december, voor de pull request: eerst stonden de tabbladen naast het logo). Voorlezen is op elk scherm een vierkante knop met alleen een luidsprekertje (aan: met geluidsgolven en geel; uit: met een kruisje); de zin staat in aria-label en title. De balk is iets lager (hoogstens 64 px, was 72); de schermen eronder schuiven mee op en passen nog op 1366 x 768.
- **Waarom:** de bovenbalk zei vier dingen tegelijk; een kind heeft er alleen de tabbladen en de twee knoppen nodig. De startzin hoort bij het begin van een les en in de klas. "Tokkeldorp" staat al in de prenten en in het verhaal.
- **Steunt op:** eigen keuze (Nick).
- **De teksten:** `app.ondertitel` is weg uit `teksten.json` (niets anders gebruikte ze). `startzin` en `slogan` blijven staan: de code gebruikt ze nu nergens meer, maar "Klaar? Tokkelen maar!" komt terug op de introductiepagina (document 83), en de startzin kan elders terugkomen. De startzin in Start, in het houdingsblok en in "Vingers thuis" staat in de lesbestanden en is niet veranderd.

### Deel 2. Minder vet

- **Wat:** Baloo 2 ook in 500 (in de repository, Latijnse tekens, dezelfde licentie). De basis van de app staat op 500 in plaats van 700. Een vaste trap: extra vet (800) een keer per scherm (de titel van de les van nu en de hoofdknop), halfvet (600) voor koppen, tabbladen en knoppen, gewoon voor al de rest. De titels in de lijst van de lessen zijn Andika 400, behalve de les van nu (700).
- **Waarom:** als alles vet is, valt niets meer op. Met een vaste trap ziet een kind in een oogopslag wat het eerst moet lezen.
- **Steunt op:** eigen keuze (Nick); de trap is een voorstel van Claude.
- **Gedaan:** 56 regels in `src/stijl.css` zijn lichter gezet (met de basis en de koppen h1 en h2); twee kregen er een vet bij (de titel van de les van nu en de les van nu in de lijst); 31 regels in 700 of 800 bleven, elk om een reden (zie hieronder).

**Wat vet bleef, en waarom** (document 86 vroeg te melden waar vet iets betekende):

- **De hulpzin boven het toetsenbord** ("Typ de k met je rechtermiddelvinger") blijft Andika 700. Document 86 zet hulpzinnen op gewoon, maar deze zin werd op vraag van Nick vetter gemaakt omdat hij hem niet zag (punt 12w). *Eigen keuze; Nick kan hem op gewoon zetten.*
- **De opdracht bovenaan een oefenscherm** ("Druk op de letter die je ziet.") en "Vandaag leer je ..." blijven Andika 700: dat is wat het kind eerst moet lezen, en Andika in 700 is niet het extra vet van de trap.
- **Korte meldingen** ("Wacht op de lamp.", de melding bij het woord van de juf of meester, de hulp in een rustpunt) blijven Andika 700.
- **Wat het kind typt of als toets ziet** (de toetsen, de letterkaart, de letterchips, het woord, het dictee, de naam op de reispas) blijft zoals het was.
- **Het logo, het woord "REISPAS" en het grote cijfer van het aftellen in Start** blijven 800: het logo verandert niet, de reispas is een blad om af te drukken, en het cijfer is op dat scherm het enige waar het kind naar kijkt.
- **Het knopje in een zin** ("Druk dan op Verder") is 600, niet 800 zoals de knop zelf: het staat in een zin.
- **De cijfers op het leerkrachtscherm** (tijd, tempo, juist) zijn 500 in plaats van 700; ze blijven 24 px groot, voor de foto per Chromebook.

**Nagekeken:**

- Met een script is van elke zichtbare tekst op ruim veertig schermen het lettertype en de dikte gemeten, voor en na. In Andika viel het vet alleen weg bij de titels in de lijst, zoals bedoeld; nergens anders.
- **Contrast:** dunnere letters ogen lichter. Gemeten op dezelfde schermen: alles haalt nog 4,5 op 1, met dezelfde twee uitzonderingen als voordien (de getypte letters en de tweede wachtende regel in een oefenregel, keuze van Nick).
- **Kleine tekst onder 14 px in 500** (de teller "1 van 4", de kop van een tabel op het leerkrachtscherm): op een gewoon scherm goed leesbaar; op een Chromebook nog niet bekeken.

### Deel 3. Rustiger knoppen in de lijst van de lessen

- **Wat:** de kleine knoppen in "De weg naar de stad" (Opnieuw, Extra, Start, Reispas, Typ het woord) zijn tekstknoppen zonder inktlijn en zonder vulling, in de inktkleur, gewoon (500). Bij hover en focus een lichte achtergrond (`#F3EBD8`); de focusring is 3 px in de tekstkleur. De grote kaart en haar knoppen houden hun inktlijn en slagschaduw.
- **Waarom:** de inktlijn is de taal van de strip; op twaalf kleine knopjes wordt ze ruis.
- **Steunt op:** voorstel van Claude; Nick beslist na de schermafbeeldingen.
- **Eigen keuze:** het klikvlak is 40 px hoog (was 34): document 86 vraagt minstens 40. De rij blijft 58 px.
- **Tegen:** zonder lijn lijkt een knop meer op tekst. Te bekijken met een kind; zo nodig komt er een dunne onderstreping bij.

### Bijsturing. De grote kaart op een lager venster

- **Wat:** op een venster lager dan 768 px (een laptop met de schaal van Windows op 125 of 150 %) blijft de grote kaart van het startscherm heel in beeld. Alleen de prent krimpt (niet onder 110 px); de titel, de uitleg en de knoppen houden hun plaats. De prent wordt bijgesneden rond 30 % van boven, zodat er eerder van de voeten wegvalt dan van de hoofden. De twee knoppen staan weer naast elkaar: wat minder lucht ertussen (10 px, was 14), de hoofdknop iets smaller (20 px aan de zijkant, was 24), en de kaart 22 px aan de zijkant (was 26).
- **Waarom:** op Nicks laptop van 15 inch (schaal 125 %) liep de kaart onder het scherm uit en stonden de knoppen onder elkaar. Dat oogde niet mooi.
- **Steunt op:** gevraagd door Nick (4 december 2026, voor de pull request).
- **Nagekeken op:** 1366 x 768 (zoals voordien), 1536 x 700, 1280 x 580, 1250 x 555 en 1280 x 500.

**Niet nagekeken:** een echte Chromebook, en kinderen.

**Tests:** tests/startscherm.test.ts (de bovenbalk heeft links het logo en rechts samen de tabbladen en de knoppen, geen ondertitel of startzin; voorlezen is een luidsprekertje met de zin in aria-label en title; de knoppen in de lijst zijn tekstknoppen, die van de grote kaart niet). De andere tests slagen ongewijzigd.

## 57. Vette nummers in de lijst van de lessen (4 december 2026)

- **Wat:** "Start", "Les 1", "Les 2" en "Rustpunt 1" vooraan in de lijst "De weg naar de stad" staan in vet (Baloo 2, 700). Ze stonden in gewoon (500) sinds punt 56. De kleur blijft de zachte kleur; de titels ernaast blijven gewoon (Andika 400), behalve de les van nu.
- **Waarom:** Nick: "nu staan ze precies dunner dan de titels van de les". In de zachte kleur en in 500 leken ze dunner dan de titels, en het nummer is waaraan een kind de rij herkent.
- **Steunt op:** gevraagd door Nick (4 december 2026, na het samenvoegen van pull request 71).
- **Tests:** geen nieuwe; het is een regel in `src/stijl.css`. Alle tests slagen ongewijzigd.

## 58. De rij kiest wat de grote kaart toont (4 december 2026)

Beslist door Nick op 4 december 2026, punt voor punt (projectdocument 87, keuzes K1 tot K7). Het idee is van Nick; de bouwchat gaf zes aandachtspunten mee.

### Deel 1. De rij is een knop, de kaart toont de gekozen les

- **Wat:** elke rij in "De weg naar de stad" is een knop over de hele rij, ook een rustpunt en een les op slot. Een klik kiest de rij; de grote kaart toont dan die les of dat rustpunt. Een klik start nooit iets. Alle knoppen zijn weg uit de lijst: Opnieuw, Extra, "Start de les", "Typ het woord", en Start, Opnieuw en Reispas bij een rustpunt. De knoppen staan op de kaart (de tabel in de stijlgids, deel 19).
- **Waarom:** rust (tot twaalf knopjes minder), een plek om iets te doen (altijd de kaart), en geen les per ongeluk herstarten (Opnieuw kost een klik meer, en dat is gewild).
- **K1, de weg terug:** het geel wijst altijd de les van nu aan; de gekozen rij krijgt een kader; op de kaart van een andere les staat "Terug naar les 4"; bij het openen toont de kaart altijd de les van nu. De keuze wordt nergens bewaard.
- **K2:** op de kaart van een oudere les is "Extra oefenen" de hoofdknop, "Opnieuw" de tweede. Extra oefenen is wat de methode drie keer per week vraagt.
- **K3:** "Extra oefenen bij les 3" blijft op de kaart van de les van nu.
- **K5:** een les op slot is aanklikbaar, zonder startknop, met "Na les 4" en het slotje.
- **K7:** geen stempels op de kaart.
- **Eigen keuze bij het bouwen (punt 13 van de tests):** zijn alle lessen klaar, dan is er geen les van nu. Na een klik op een rij heet de knop dan gewoon "Terug"; ze brengt je terug naar "Alle lessen zijn klaar!". Er is dan geen gele rij.
- **De teksten:** nieuw `start.terugNaar` ("Terug naar {les}"), `start.terug`, `rustpunt.naamKlein` ("rustpunt {nummer}"). Weg, omdat niets ze nog gebruikt: `knop.extraKort`, `knop.extraKortTitel`, `rustpunt.rijStart`.
- **De regel "wat gekozen is, is geel"** krijgt een uitzondering in de lijst: geel is "hier ben je", het kader is "dit bekijk je" (stijlgids, deel 17 en 19).

### Deel 2. De nieuwe toetsen als toetsjes, de stempels rechts

- **Wat:** een rij is nu het nummer, de titel, de nieuwe toetsen als kleine toetsjes (26 px, de zachte vingerkleur met de streep van de vinger) en helemaal rechts de stempels, "Hier ben je", het vinkje of het slotje. Start: de spatiebalk; les 14: Shift; les 15: de komma en de punt; les 16 en de rustpunten: niets (K4). Bij een les op slot zijn de toetsjes vager (K6).
- **Waarom:** de juf zegt "we oefenen de s en de l": een kind vindt de les aan de toetsjes, zonder de titel te lezen. Dit draait een zin uit de stijlgids om (deel 17: de letters stonden niet meer in de rij); de knoppen zijn weg, dus er is plaats.
- **Eigen keuze bij het bouwen:** op een venster tot 1200 px breed staat de rij dichter (minder ruimte, stempels van 26 px, kleinere toetsjes, de titel op 16 px). Zonder dat waren op 1093 x 614 (een laptop van 1366 x 768 op 125 %) negen titels afgekapt; op main waren ze daar al afgekapt, tot 86 px breed. Nu is geen titel afgekapt op 1366 x 768, 1250 x 555 en 1093 x 614.
- **Nagekeken:** de toetsjes van de gele rij zijn niet vaag, ook niet als de les van nu op het woord wacht (technisch op slot).

### Deel 3. Toetsenbord en schermlezer

- **Wat:** elke rij is een `<button>` met `aria-pressed` en een label dat alles in een keer zegt; de toetsjes en de stempels zijn `aria-hidden`. De titel van de kaart heeft `aria-live="polite"` en blijft hetzelfde element. De focus staat bij het openen op de hoofdknop, blijft na een klik op de rij, en gaat na "Terug naar les 4" naar de hoofdknop.
- **Waarom:** een rij die alleen met de muis werkt, sluit kinderen uit die met het toetsenbord of een schermlezer werken. Het is een typcursus: het toetsenbord moet overal werken.
- **Eigen keuze bij het bouwen:** de focusring staat binnen de rij, met afgeronde hoeken en de lichte achtergrond van hover. Een rechte ring binnen de rij leek te veel op het kader van de gekozen rij.

### Met de hand nagekeken

- **Niets verspringt:** de kaart houdt haar plaats en breedte, de lijst beweegt niet. De kaart is ongeveer 50 px hoger met "Terug naar les 4" (op 1366 x 768: 518 px voor de les van nu, 570 px voor een oudere les met twee knoppen). Te bekijken of dat stoort; anders een vaste plaats voor de knoppen.
- **Op 1366 x 768, 1250 x 555 en 1093 x 614:** de kaart met twee knoppen en "Terug naar les 4" staat heel in beeld; geen titel is afgekapt.
- **Met alleen het toetsenbord:** van de hoofdknop met Tab naar de tweede knop, het tabblad per deel en de rijen; Enter en de spatiebalk kiezen een rij; met Shift+Tab terug naar "Terug naar les 4"; Enter brengt de focus naar "Verder met les 4".
- **Aanraken:** een rij is minstens 42 px hoog (op 1250 x 555).

**Te bekijken (niet in deze opdracht):** of een kind ziet dat het op een rij kan klikken (zonder hover op een aanraakscherm), en een zin in de handleiding: "Staat er een andere les op de kaart? Klik op de gele rij."

**Niet nagekeken:** een echte Chromebook, en kinderen.

**Tests:** tests/startscherm.test.ts (vijftien nieuwe tests: de kaart bij het openen, geen knoppen in de lijst, de kaart per soort rij, de rustpunten, Terug, de tabbladen, alles klaar, de toetsjes, de labels, de focus en aria-live). Aangepast omdat ze op een knop in een rij klikten: tests/les16-reispas.test.ts, tests/lessen-openen.test.ts, tests/oefenpagina.test.ts, tests/rustpunt.test.ts.

## 59. Licht papier: de prenten met vergeeld papier afgewerkt met een script (5 december 2026)

Beslist door Nick op 5 december 2026, na een contactblad voor en na van de 15 prenten (projectdocument 94; ook 90, punt 13 en 14, en 81, W5 en W6). Een pull request met twee commits: eerst het script, dan de afgewerkte beelden.

- **Wat:** een nieuw script, `scripts/afwerk-prenten.py` (Python 3 met Pillow en NumPy), maakt het vergeelde papier van 15 prenten bijna wit en hun kleuren zuiverder. Er wordt niets opnieuw getekend: lijnen, verhoudingen en formaat blijven exact gelijk; alleen de kleur verandert. De bestanden in `src/beelden/` zijn vervangen door de afgewerkte versie, met dezelfde naam en dezelfde maat, dus de code en de lessen hoeven niet aangepast. Het gaat om de titelprenten van les 2 tot 5, de strip van Start (`les0-1-huis`, `les0-2-wei`, `les0-3-torens`), de boomgaard van hoofdstuk 3 (`h3-1-boomgaard`), de drie omslagen van het verhaal en de vier machines.
- **Hoe:** in de kleurruimte Lab. Het papier is het gemiddelde van de lichtste 3 % van de pixels. De kleurzweem van het papier gaat weg, het sterkst in de lichte delen en nauwelijks in de inktlijn en de schaduw; de helderheid wordt geschaald tot het papier bijna wit is (L 97); de kleur gaat x 1,30; wat dicht bij de kleur van het papier ligt, verliest zijn restkleur (geen roze zweem). Het script draai je een keer per prent: een tweede keer maakt de kleur nog eens voller.
- **Waarom:**
  - **Nick koos voor licht papier** (projectdocument 81, W6; al in 90, punt 14): naast elkaar op het startscherm spreekt de lichte prent meer en past ze bij het frisse papier en de vingerkleuren van de app; de vergeelde prent oogt grauw.
  - **Een script, geen nieuwe tekening** (W5): een bewerking in ChatGPT tekent de hele prent opnieuw, met dikkere zwarte lijnen en soms een ander formaat. Het script verandert alleen de kleur.
  - **Het is de proef die document 90 vroeg** ("eerst een proefprent"): Nick ziet de nieuwe kleur in de echte app voor er een hele tekenronde in gaat.
  - **Hetzelfde script dient later voor de tekenronde:** dan gaat het over de nieuwe originelen.
- **Les 4 maar half** ("De ringvingers worden wakker"): de warme ochtendlucht met de zon is bewust. Met de volle afwerking werd ze wit en kreeg de trui van Fien een roze zweem. Daarom krijgt ze de helft van de verandering. Les 4 is ook een maatstafprent (projectdocument 83, V2). Niet bijsturen zonder Nick.
- **Les 3** (de zolder) verandert nauwelijks, en dat is goed: het lichtste deel is het daglicht door het raam; de zolder mag warm blijven.
- **De machines:** het oranje vlak wordt bijna wit (RGB rond 243, 242, 240), zonder roze zweem.
- **Tegenover variant C (document 90, punt 13 en 14): geen tegenspraak.** Op 4 december koos Nick voor minder geel (variant C: de gele tinten 30 % minder verzadigd) en voor de tekenronde een kleur tussen C en de molen, zonder vergeeld papier. Op 5 december vroeg hij "fellere kleuren". Nagemeten (gemiddelde verzadiging in HSV, van 0 tot 1; "geel" = tinten van 20 tot 70 graden, zoals bij variant C):

| Prent | Voor (alles / geel) | Na (alles / geel) |
|---|---|---|
| titelprenten/les-2-buren | 0,34 / 0,38 | 0,29 / 0,30 |
| titelprenten/les-4-ringvingers (half) | 0,53 / 0,54 | 0,44 / 0,44 |
| titelprenten/les-5-op-bezoek | 0,50 / 0,52 | 0,40 / 0,40 |
| strip/les0-1-huis | 0,38 / 0,42 | 0,22 / 0,23 |
| strip/h3-1-boomgaard | 0,56 / 0,60 | 0,46 / 0,48 |
| verhaal/omslag-1-torens | 0,33 / 0,39 | 0,30 / 0,28 |

Ter vergelijking: de molen 0,34; les 4 in variant C 0,41. **De prenten worden minder verzadigd, niet meer, en het meest in het geel:** het wegnemen van de gele zweem weegt zwaarder dan de x 1,30. Het script doet dus wat variant C wou, en brengt de prenten naar "tussen C en de molen", met een blauwe lucht waar het dag is. Dat ze toch feller ogen, komt doordat het grauwe weg is: de kleuren zijn zuiverder, niet sterker. **Variant C hoeft er niet meer bovenop** voor deze 15 prenten. Voor de knipsels en de spelstroken blijft de vraag van document 90 open.
- **Steunt op:** eigen keuze (Nick, 5 december 2026), na een contactblad voor en na; script en proef van Claude.
- **Wat niet verandert:** geen code van de app (geen `.ts`, geen `.css`, geen lesdata). De knipsels met een doorzichtige achtergrond (Fien en Jef in `src/beelden/*.png`, `houding/`, de knipsels in `spel/`) en de 13 decors van de spelstroken (`spel/*/decor.webp`) zijn niet aangeraakt: in een knipsel is het lichtste deel een gezicht of een citroen, in het decor van de zandweg het zand. Die krijgen later een eigen behandeling (nog te beslissen). `docs/prentenlijst.md` is niet veranderd.
- **De regel:** prenten staan op licht papier, niet vergeeld; papier en kleurtoon komen uit het script, niet uit de opdracht aan het tekenprogramma (stijlgids, deel 7).

**Nagekeken:** het script gaf voor elke prent dezelfde papierwaarden als de proef op main (commit df41941). De bestanden werden samen ongeveer 18 % groter (1,29 MB naar 1,51 MB; per bestand 2 tot 36 %), niets werd dubbel zo groot. De verzadiging in de tabel hierboven is bij het bouwen opnieuw gemeten op de afgewerkte bestanden: op 0,01 na dezelfde waarden. In de app laden de 15 beelden (geen gebroken beeld). Contactblad en schermafbeeldingen voor en na, op 1366 x 768: `docs/beelden/schermafbeeldingen/2026-12-05-licht-papier/`.

**Te bekijken (niet in deze opdracht):**

- **Het wek-vak in een strook** (hoofdstuk 3, de speurhond): de prent stond op bijna wit, maar het vak links en rechts van de vierkante prent had nog de oude oranje papierkleur (`.wek-vak`, `#fad5a2`), met oranje banden naast de lichte machine. **Opgelost in dezelfde tak, op vraag van Nick (5 december):** `.wek-vak` krijgt `#f4f2f1` en `.wek-vak.is-slaapt` `#f2f2f2`, gemeten op de randen van de vier afgewerkte machineprenten; de stijlgids (het wek-vak) zegt het ook.
- **De machine op de kaart van het verhaal** (het rondje bij het gekozen hoofdstuk): het bijna witte vlak is een tikje koeler dan de kaart (`#FFFDF7`), maar de inktlijn van het rondje scheidt ze; er is geen rand te zien.
- **Fien en Jef naast de prenten:** de knipsels zijn nog warm getint (de trui van Fien beige, de broek van Jef kaki); na elkaar bekeken (startscherm bij les 1 en bij les 2) ogen ze iets geler dan de lichte prenten. Op de nagekeken schermen staan ze niet samen met een lichte prent. De behandeling van de knipsels is een volgende stap (Nick beslist).

**Tests:** geen nieuwe. Aan de code veranderde alleen de achtergrondkleur van het wek-vak in `src/stijl.css`. Alle tests slagen ongewijzigd.

## 60. De regels van 5 en 8 december: beweging, de trap in de lijnen, de ring, het geel, de hoofdknop en de typemachineletters (8 december 2026)

Beslist door Nick op 5 december 2026 (projectdocument 93, keuze 10, 16 tot 27 en 33) en op 8 december 2026 (keuze 34 tot 40), in de chat, na de mock-up "B + rust" (projectdocument 91) en de bladen van 8 december (projectdocument 97). De opdracht staat in projectdocument 98. Dit punt legt de regels vast; de stijlgids (deel 1, 3, 4, 13, 14, 16, 17, 18 en 19) is ermee bijgewerkt voor er gebouwd werd. Wat er per scherm veranderde, staat in punt 61 tot 64.

**Voor en na** van elk scherm, op 1366 x 768 en op een laptop met de schaal op 125 % (1093 x 614): `docs/beelden/schermafbeeldingen/2026-12-08-keuzes-december/` (de lijst staat in `LEESMIJ.md` in die map).

**1. Beweging hangt af van wat het kind doet** (5 december; keuze 10, 21, 22, 26 en 27). Vervangt "er beweegt niets" (K16, punt 12c en stijlgids deel 1).

- **Tijdens het oefenen** (het kind typt: oefenregels, "Zoek de toets", extra oefenen, het dictee): er beweegt niets, behalve de toets en de vinger die oplichten.
- **In een les, buiten het typen** (intro, uitleg, slotscherm): weinig beweging mag. Een beweging tegelijk, kort (een paar seconden), ze stopt vanzelf, het kind kan ze opnieuw starten, en nooit terwijl het kind nog leest (K28). Nick: "niet teveel".
- **In een spel tijdens een les** (de stroken): de prent of de strook mag bewegen; de letters die het kind typt en het toetsenbord staan stil.
- **Op het tabblad Spelletjes** (later): alles mag bewegen.
- **De instelling "minder beweging" van het toestel geldt altijd** (`prefers-reduced-motion`): dan beweegt er niets, ook niet in spelletjes. Geen knop in de app.
- **Waarom:** de oude regel kwam uit onderzoek over leren uit tekst en uitleg (het "seductive details"-effect; stijlgids, deel 1), en hij blijft gelden waar het kind typt. Maar een kind dat thuis zonder leerkracht werkt, heeft soms meer aan een getoonde beweging dan aan een ballon van veertig woorden (projectdocument 92), en een beloning die even beweegt, stoort het typen niet als ze voorbij is voor het kind verder gaat. Label: eigen keuze (Nick); voor beweging buiten het typen is geen onderzoek gezocht.
- **Wat er vandaag beweegt:** de overgang van 180 ms, het toverspoor en de opwindsleutel op het wekscherm, en sinds deze opdracht het stempelen op het slotscherm (punt 63). De stroken staan nog stil; een bewegende hand voor het typen (projectdocument 92) is niet gebouwd.

**2. Een trap in de lijnen, drie treden** (5 december, keuze 16; 8 december, keuze 38).

1. De dikke inktlijn (2,5 px) met slagschaduw staat hoogstens twee keer per scherm, op wat telt: de kaart die de blikvanger is, de hoofdknop, een prent van de strip.
2. Een gewone knop en een tweede knop hebben een dunne inktlijn: 1,5 px in de volle inktkleur, een witte vulling, geen schaduw.
3. Een grote kaart waar niets op te klikken valt, heeft een lichte lijn (1 px, de inktkleur op 18 %, `--lijn-licht`) en geen slagschaduw.

- **Onthouden (keuze 38):** Nick, na de twee voorstellen naast elkaar: "Onthoud keuze twee, maar we beginnen met 1 Als het niet goed oogt kom ik er later op terug." Keuze 1 is de dunne inktlijn; keuze twee is de lichte lijn van de mock-up van 4 december (1 px, de inktkleur op 30 %). De lijn van de gewone knop staat op een plaats (`--lijn-knop` in `src/stijl.css`); wisselen is een regel.
- **Waarom:** kader in kader in kader (projectdocument 90, punt 2 en 5); als alles een dikke lijn heeft, valt niets op. De knop kreeg niet de lichte lijn omdat wit op havermout nauwelijks verschilt en een kind op een dof scherm dan geen knop meer ziet (projectdocument 97).
- **Niet gewijzigd:** de kaart van een oefenscherm in een les of een rustpunt (inktlijn van 2,5 px zonder schaduw; goedgekeurd in projectdocument 84), de tekstballon en het vertelkader.

**3. Gekozen is een ring; geel betekent alleen nog "hier ben je"** (5 december, keuze 17, 23, 24 en 25).

- Wat het kind kiest, krijgt een ring van 3 px in de inktkleur, binnen het vak, zonder dat het vak van maat verandert. Geen geel vlak.
- Geel is altijd klein en betekent "hier ben je": het tabblad in de bovenbalk waar je bent, het etiket "Hier ben je", "nieuw".
- "Hier ben je" in de lijst is een klein geel etiket rechts in een gewone rij; Nick koos versie 1 van de twee bladen "Hier ben je · twee versies".
- Het leerkrachtscherm volgt dezelfde regel; geen eigen, zakelijker stijl.
- Vervangt "Wat gekozen is, is geel met een inktlijn" (punt 55) en de uitzondering voor de lijst (punt 58).
- **Waarom:** Nick, 4 december: op de oefenpagina geeft geel voor wat gekozen is veel geel en oogt het minder rustig (projectdocument 88). Een kleur betekent nu een ding.

**4. De hoofdknop is overal terracotta** (5 december, keuze 19), ook op een scherm met het toetsenbord en op de intro ("Tokkelen maar!"). Vervalt: "Op een scherm met het toetsenbord erop is de hoofdknop donker" (punt 55; dat was een eigen keuze van Claude). Waarom: de knop draagt "Verder" en het Enter-tekentje en verschijnt pas als het kind klaar is met typen.

**5. Typemachineletters voor korte etiketten** (5 december, keuze 18; 8 december, keuze 39): Courier Prime 700 in hoofdletters, alleen op een prent, bij de stempels, in het verhaal en op de oefenpagina. Het nummer zonder nul: "LES 4". Niet in de lijst, nooit voor wat een kind moet lezen om verder te kunnen. Het lettertype zelf: punt 61.

**6. De toetsjes in de lijst met lucht naast de stempels** (5 december, keuze 33). Nick: "Dat moet ook zeker zo gedaan worden, het oogt netter en luchtiger." De titel mag niet afgekapt worden; wordt het krap, dan krimpt de lucht eerst.

**Niet in deze opdracht** (blijft zoals het is): de achtergrond blijft havermout (keuze 37); de stem in het dictee als voorlezen uitstaat (keuze 40, om over na te denken); de oefenregel (keuze 4).

- **Steunt op:** eigen keuze (Nick, 5 en 8 december 2026); de uitwerking is een voorstel van Claude (projectdocumenten 91, 97 en 98).

## 61. Courier Prime: typemachineletters voor korte etiketten (8 december 2026)

Beslist door Nick op 5 december 2026 (projectdocument 93, keuze 18) en op 8 december 2026 (keuze 39: het nummer zonder nul). De regel staat in punt 60, deel 5, en in de stijlgids (deel 3 en deel 17).

- **Wat:** een derde lettertype in de repository: Courier Prime 700 (`src/lettertypes/courier-prime-latin-700-normal.woff2`), alleen de Latijnse tekens, woff2, met de licentietekst ernaast (`LICENTIE-CourierPrime-OFL.txt`, SIL Open Font License 1.1), zoals Andika en Baloo 2. Geen CDN, geen Google Fonts. Het bestand komt uit het pakket `@fontsource/courier-prime` (versie 5.3.1) en is 19 348 bytes groot (ongeveer 19 kB; Andika 700 is 22,9 kB, Baloo 2 600 is 19,5 kB).
- **In de code:** de variabele `--etiket` en de klasse `.etiket` in `src/stijl.css`: hoofdletters, een lichte letterspatiering (0,08 em), kaartkleur, een inktlijn van 1,5 px, hoeken 3 px, 14 px groot (nooit kleiner dan 13 px). De hoofdletters zet de stijl (`text-transform`); in de pagina staat "Les 4", zodat een schermlezer een woord leest.
- **Alleen het vette gewicht (700):** een etiket is altijd vet; een tweede bestand voor 400 is niet nodig.
- **Waarom een derde lettertype:** het etiket komt uit de wereld van het verhaal (de reispas, de typemachine op zolder) en mag eruitzien als getypt. Het vervangt het gele etiket op de prent: geel betekent alleen nog "hier ben je" (punt 60, deel 3). De stijlgids (deel 13) gebruikte al een typemachineletter voor een opschrift in de strip, toen nog de Courier van het toestel; die verschilt per toestel.
- **Nagekeken, de l, de I en de 1:** in Courier Prime zijn ze uit elkaar te houden. De kleine l heeft een haakje links bovenaan en een brede voet, de grote I heeft boven en onder een dwarsstreep, de 1 heeft een vlag en een voet. In een etiket staan alleen hoofdletters en cijfers, dus alleen de I en de 1 komen samen voor. De grote O en de nul lijken wel op elkaar (de nul is smaller); dat speelt alleen in "LES 10", waar het cijfer na "LES" komt. Een letter die het kind moet lezen of typen, staat nooit in dit lettertype.
- **Steunt op:** eigen keuze (Nick, 5 en 8 december 2026).

## 62. De schermen na 5 en 8 december: het startscherm, de oefenpagina, het leerkrachtscherm, de hoofdknop en het tabblad Verhaal (8 december 2026)

Beslist door Nick op 5 en 8 december 2026 (projectdocument 93, keuze 16, 17, 19, 20, 23, 24, 25, 31, 33, 36, 38 en 39; projectdocument 98, deel 3). De regels staan in punt 60; hier staat wat er per scherm veranderde. Aan de opbouw van de schermen is niets veranderd, behalve op het tabblad Verhaal. Niets in `src/logica/`, niets aan wat bewaard wordt.

### 3a. Het startscherm

- **De lijstkaart "De weg naar de stad"** heeft de lichte lijn, zonder schaduw (`.kaart-licht`). De grote kaart links en haar hoofdknop zijn de enige twee dikke lijnen met slagschaduw.
- **De gekozen rij** heeft een ring van 3 px binnen de rij, met hoeken van 8 px. De lijst heeft een binnenmarge van 6 px, zodat de ring niet tegen de lijn van de lijstkaart ligt (projectdocument 90, punt 5: kader over kader).
- **De les van nu** is niet meer geel: rechts in de rij staat het kleine gele etiket "Hier ben je", en haar titel blijft vet (Andika 700).
- **De tabbladen per deel:** het gekozen deel heeft de ring; de andere delen hebben geen lijn (zo staat er naast de lijst maar een ring; projectdocument 97, oordeel, punt 3).
- **De toetsjes** staan links in een kolom van 92 px, dan 14 px, dan een kolom van 124 px met de stempels rechts: ongeveer 70 px lucht tussen het laatste toetsje en de eerste stempel (keuze 33).
- **De titel wordt niet afgekapt.** De langste titel is "Fien en Jef wonen op de thuisrij": vet (als ze de les van nu is) 275 px breed op 18 px en 244 px op 16 px. Daarom:
  - de dichte rij geldt nu tot een venster van 1280 px (was 1200): met de bredere kolommen past die titel pas vanaf 1262 px in de ruime rij;
  - in de dichte rij is de kolom van de toetsjes 60 px op 1093 px en groeit ze met het venster mee tot 92 px op 1200 px: de lucht krimpt eerst, de titel niet;
  - op 1093 px (een laptop op 125 %) blijft er ongeveer 25 px lucht tussen de toetsjes en de stempels, en houdt de krapste rij 4 px over. Meer lucht kan daar alleen als de grote kaart smaller wordt; dat is niet gedaan (dan passen haar twee knoppen niet meer naast elkaar).
  - ook in de dichte rij: 24 px tussen de kaart en de lijst (was 38), en de vier delen staan nu op een regel (ze braken op 1093 px over twee regels, ook voor deze opdracht).
- **"Terug naar les 4"** is een echte tweede knop met een pijl naar links (wit, de dunne inktlijn), onder de knoppen van de kaart. Wijkt af van projectdocument 87 (K1: een tekstknop); Nick vond dat ze te weinig op een knop leek (projectdocument 90, punt 6). De stijl van de tekstknop (`.knop-rij`) is weg: ze werd nergens anders gebruikt.
- **De knop Terug staat op een vaste plaats:** de regel onder de titel is op elke kaart 38 px hoog (ook zonder toetsjes en bij een rustpunt), en bij een les op slot staat "Na les 4" met het slotje op de plaats van de knoppen. Nagemeten in Chrome voor alle 21 rijen (les en rustpunt), op 1366 x 768 en op 1093 x 614: de titel, de knoppen en de knop Terug staan telkens op dezelfde hoogte, en de lijst verschuift niet.
- **Het etiket op de prent** ("LES 4", "RUSTPUNT 1") staat in typemachineletters, zonder nul voor het nummer (keuze 39).
- **"Oefenbord" en het luidsprekertje** in de bovenbalk zijn gewone knoppen: de dunne inktlijn (1,5 px, was 2 px). De bovenbalk oogt daardoor iets lichter, niet drukker.
- **De focusring** van een rij en van een deel is blauw (2 px) en ligt buiten het vak; de ring van "gekozen" is donker en ligt erbinnen. Ze zijn uit elkaar te houden, ook op dezelfde rij.
- **Tests:** `tests/startscherm-rij.test.ts` (nieuw; leest ook `src/stijl.css`, via `tests/stijl.ts`): precies een rij is gekozen en heeft de ring; de les van nu heeft het etiket en geen gele achtergrond; een etiket toont het nummer zonder nul; de knop Terug; en een rekenmodel van de rij dat nagaat dat geen titel afgekapt is op 1093, 1100, 1200, 1280, 1281 en 1366 px. Het model is nagekeken in Chrome: voor elke breedte en met elke les een keer als les van nu was geen titel afgekapt. `vite.config.ts` kreeg `css: true` voor de tests, anders leest een test een leeg stijlbestand.

### 3b. De oefenpagina

- **"Mijn oefening van vandaag"** is een gewone kaart in de kaartkleur, met de dikke lijn en de slagschaduw (ze is de blikvanger), en bovenaan het etiket "FIEN EN JEF KIEZEN VOOR JOU" in typemachineletters. Geen geel vlak meer (keuze 24).
- **De drie kaarten "Of kies zelf", de keuzes "Wat typ je?" en "Hoe lang?" en de balk onderaan** hebben een lichte lijn. Wat gekozen is, heeft de ring van 3 px. Geen geel. Start blijft de hoofdknop (terracotta).
- **Is "Mijn oefening van vandaag" gekozen, dan staat de ring binnen haar dikke lijn** (samen een lijn van 5,5 px); kiest het kind een andere kaart, dan houdt ze haar gewone dikke lijn. Zo is op elk moment te zien welke kaart gekozen is. *Eigen keuze van Claude bij het bouwen: het document zei niet hoe de blikvanger toont dat ze gekozen is.*
- **De keuzes "Wat typ je?" en "Hoe lang?" met een lichte lijn:** de lijn staat op een plaats (`--lijn-keuze` bij `.keuze-knop`). Nick krijgt beide te zien (de lichte lijn en de dunne inktlijn) en kiest; tot dan geldt de lichte lijn, zoals in het document. Voorkeur van Claude, na de twee naast elkaar: de dunne inktlijn. De lichte lijn haalt tegenover het wit van de knop maar 1,4 op 1 (de dunne inktlijn 12,6 op 1), wat op een dof Chromebookscherm weinig is om een knop te herkennen; het is ook de lijn die een gewone knop overal elders heeft (keuze 38), en de ring van 3 px blijft er duidelijk dikker dan. De grote keuzekaarten houden in beide gevallen de lichte lijn: hun titel zegt wat ze zijn.
- **Niets verspringt:** kiezen verandert alleen een ring of een woord, zoals voordien een kleur.
- **Tests:** `tests/oefenpagina.test.ts` (een nieuwe test: de ring, geen geel, het etiket, de lichte lijn).

### 3c. Het leerkrachtscherm

Dezelfde regel als de rest van de app, geen eigen, zakelijker stijl (keuze 25).

- **De tabbladen** (Dit toestel, Lessen, Instellingen) zijn gewone knoppen: wit met de dunne inktlijn. Het gekozen tabblad heeft de ring van 3 px. Geen geel.
- **De gekozen groep lessen en de gekozen stand in Instellingen** hebben de ring. Ze zijn geen hoofdknop meer (terracotta is voor de knop die iets doet), en dus even groot als de knoppen ernaast: de gekozen knop had als hoofdknop grotere letters.
- **De kaarten** (het paneel van een tabblad, het vak "Toetsenbord") hebben een lichte lijn. Het vak "Opgelet" houdt zijn rode rand: het kind ziet dit scherm niet.
- **De gewone knoppen** ("Fiche", "Bekijk resultaten", "Alle lessen openzetten") hebben de dunne inktlijn.
- **Anders dan in het document, te bevestigen door Nick:** projectdocument 98 noemt het vakje "Nu bezig" (`.lk-stand.is-nu`) "de gekozen stand" en geeft het een ring. Dat vakje is geen keuze en geen knop: het zegt bij welke les het kind is. Volgens keuze 17 en 23 is dat net wat klein geel betekent ("hier ben je"). Het vakje blijft dus klein geel, en de ring ging naar wat de leerkracht echt kiest: het tabblad, de groep en de stand in Instellingen. Wil Nick toch een ring rond "Nu bezig", dan is dat een regel in `src/stijl.css`.
- **De groene achtergrond van "Klaar"** blijft (ze betekent "klaar", niet "gekozen"). Naast het gele "Nu bezig" en het grijze "Dicht" oogt de kolom rustig; in die kolom staat geen ring.
- **Tests:** `tests/leerkracht-tabbladen.test.ts` (twee nieuwe tests).

### 3d. De hoofdknop bij het toetsenbord en op de intro

- **De hoofdknop is overal terracotta met witte tekst**, met de dikke inktlijn en de slagschaduw: ook "Verder" en "Start" op een scherm met het toetsenbord, "Tokkelen maar!" op de intro, en het knopje in een zin ("Druk dan op Verder"). De regel die de knop daar donker maakte (de inktkleur, zonder schaduw; punt 55) is weg (keuze 19).
- **Nagekeken naast de toets van de middelvinger** (de intro van les 2: de d en de k lichten op in oranje, met "Tokkelen maar!" ernaast): de knop en de toets zijn niet te verwarren. De knop is baksteenrood met witte letters, een donkere lijn en een schaduw; de toets is licht met een oranje ring. Nagemeten zoals de vingerkleuren (stijlgids, deel 2; het verschil in CIELAB, met de nabootsing van Machado e.a. voor een rood-groenzwakte): terracotta `#B94A2F` tegenover het volle oranje `#F0A030` geeft 44 (deuteranopie 35, protanopie 46), tegenover het lichte oranje van de toets 65 (49 en 53). Ter vergelijking: het kleinste verschil tussen twee vingerkleuren is 25. Wit op terracotta haalt 5,1 op 1.
- **Wanneer staan ze samen in beeld?** Alleen op een intro (de toetsen van de les lichten op naast "Tokkelen maar!") en in Start. Tijdens het typen staat de knop er niet; als "Verder" verschijnt, licht alleen de Enter-toets op (blauw).
- **Tests:** `tests/keuzes-december.test.ts` (nieuw): geen regel maakt de hoofdknop nog donker; de drie treden in de lijnen staan elk op een plaats; geel is nergens meer de kleur van wat gekozen is.

### 3e. Het tabblad Verhaal: variant 4, de kaart links en de omslagen rechts

Gekozen door Nick op 8 december 2026, na vier bladen (projectdocument 97, deel 4): variant 4 is de combinatie van variant 1 (de omslagen) en variant 2 (zoals het startscherm). Nick over variant 2: "Het oogt wel minder aangenaam of 'leuk' dan A. Is een combi mogelijk of niet?" Over variant 4: "Ik kies ook variant 4. Dat oogt meer als een stripreeks." (keuze 36; keuze 31: zonder schuiven).

- **Geen buitenste kaart meer** (projectdocument 90, punt 2: kader in kader in kader). Twee kolommen op de achtergrond, zoals het startscherm.
- **Links de grote kaart** (hoogstens 500 px, de dikke lijn en de slagschaduw): de omslag van het gekozen hoofdstuk met het etiket "HOOFDSTUK 3" in typemachineletters, de titel, de zin, de hoofdknop "Lees de strip", en onder een stippellijn de regel van de machine (haar prent in een rondje, haar naam, haar drie tandwielen).
- **Rechts:** de kop "De weg naar de stad" met "2 van de 7 hoofdstukken gelezen" (een nieuwe tekst, `verhaal.gelezenVan`); de zeven hoofdstukken als omslagen in een rooster van vier naast elkaar (vier en drie); daaronder, na een stippellijn en zonder kader, "Het lied van de stad" met de notenbalk.
- **Een omslag:** de prent, het nummer en de titel, en de staat ("gelezen" met een vinkje, het etiket "nieuw", of een slotje met "na les 9"). Een lichte lijn; de gekozen omslag een ring van 3 px en een vette titel. Een hoofdstuk op slot toont een grijs vak met een slotje en de titel in de gedempte kleur.
- **De omslag kiest wat de kaart toont**, zoals de rij op het startscherm (punt 58). Een klik start niets; alleen "Lees de strip" opent de strip.
- **Bij openen** staat de kaart op het eerste hoofdstuk dat nieuw is, anders op het laatste dat open is. Dat is de regel die de app al had (`hoofdstukAanDeBeurt` in `src/logica/verhaal.ts`, niet gewijzigd); het voorstel in projectdocument 98 ("het nieuwste hoofdstuk dat open is") geeft hetzelfde zolang een kind de hoofdstukken in volgorde leest.
- **Een klik op een hoofdstuk op slot** doet wat hij deed: de kaart toont het hoofdstuk, met het slotje, "Dit hoofdstuk gaat open na les 9." en zonder knop.
- **Het merkje "nieuw"** is klein geel zonder lijn, zoals "Hier ben je" (het had een inktlijn van 2 px).

**Anders dan het blad "Verhaal 4", omdat de opbouw van de app voorgaat:**

- **De bovenbalk** blijft die van de app: links de knop "Lessen", in het midden "Het verhaal", rechts het luidsprekertje. Op het blad staat de bovenbalk van het startscherm met de drie tabbladen.
- **Het lied** houdt de notenbalk van de app (negentien plaatsen op vijf lijnen), zonder kader; op het blad staan losse noten. De zin "Drie noten ken je al. Elke machine die je wekt, geeft een stukje erbij." blijft eronder staan, behalve op een laag venster.
- **De zin bij de machine** ("Lees eerst de strip. Dan wek jij de machine met je vingers.") staat niet meer op de kaart: het blad toont alleen de naam en de tandwielen. Hij blijft in de pagina voor wie een schermlezer gebruikt. Het tandwiel op de kleine omslag is ook weg; de machine staat een keer, op de grote kaart.

**Nagekeken in Chrome, op 1366 x 768 en op 1093 x 614 (een laptop op 125 %):**

- **Zonder schuiven**, in drie toestanden (een nieuw kind, les 9 gedaan, alles open) en met elk van de zeven hoofdstukken gekozen. Op 1093 x 614 blijven het vier kolommen; de omslagen zijn 71 px hoog in plaats van 88, de prent van de kaart 200 px in plaats van 250, en de zin onder het lied valt weg. De kaart eindigt op 526 van de 614 px.
- **Niets verspringt bij het kiezen:** de titel, de zin, de rij van de knop, de regel van de machine, het rooster en het lied staan bij elk hoofdstuk op exact dezelfde plaats (nagemeten per hoofdstuk). De titel staat altijd op een regel, de zin is altijd twee regels hoog.
- **Hoofdstuk 4 tot 7 hebben nog geen omslag** (`verhaal.json`): op slot tonen ze het grijze vak met het slotje; eens open is het vak leeg en rustig grijs, klein en groot, tot de prent er is. Een kind vooraan in de cursus ziet dus vier tot zes grijze vakken.
- **De machine van een hoofdstuk zonder machine** (1, 2 en 6) laat haar regel leeg: de stippellijn en de hoogte blijven, de kaart verspringt niet.
- **De gekozen prent staat twee keer in beeld** (klein en groot): zo bedoeld.

- **Tests:** `tests/verhaal-scherm.test.ts` (vijf nieuwe tests): precies een omslag is gekozen en de kaart toont dat hoofdstuk; het etiket zonder nul; de vaste rijen van de kaart; de stijl (de lichte lijn, de ring, geen kader rond het lied, het scherm schuift niet).

## 63. De kleine bijsturingen van 5 en 8 december: het dictee, de band, het slotscherm, het stempelen en "minder beweging" (8 december 2026)

Beslist door Nick op 5 december 2026 (projectdocument 93, keuze 21, 22, 28, 29 en 30) en op 8 december 2026 (keuze 34 en 35); projectdocument 98, deel 4. Een commit per punt.

### 1. Het vak van het dictee: een rand rondom in een kleur en een dikte

- **Wat:** het typvak van het dictee (`.dictee-vak`) heeft rondom dezelfde rand: de dunne inktlijn van een gewone knop (1,5 px, `--lijn-knop`). Weg: de dikkere onderrand van 5 px, en de grijsbeige onderrand voor de start (`.is-wachtend`) en na Enter (`.is-af`).
- **Het streepje** waar de volgende letter komt, toont dat het kind mag typen; voor de start en na Enter is het er niet. Een fout krijgt geen eigen kleur (zoals voordien: geen rood).
- **Waarom:** de dikke onderrand maakte van het vak een toets, en de rand die van kleur wisselde, leek iets te betekenen (juist of fout) wat hij niet betekende (projectdocument 91, O1 en O3).
- **De dikte is een voorstel van Claude** (het document: "toon het"): dun genoeg om geen derde dikke lijn te zijn naast de kaart en de knop Verder, en dezelfde lijn als de knop eronder. In het blad "Dictee A" is de rand 2,5 px; wil Nick die, dan is het een regel.

### 2. De knop "Nog eens horen" onder het vak (variant A)

Gekozen door Nick op 8 december 2026 uit twee varianten (projectdocument 97, deel 2; keuze 34). Hij liet de plaats eerst aan Fable ("Fable kiest de beste plek"), en koos dan A.

- **Wat was er mis:** de knop stond in een derde kolom rechts naast het vak. Die kolom loopt door tot onder de tekstballon van Jef, die van onder naar boven groeit: bij een ballon van twee of drie regels lagen de knop en de ballon over elkaar (op een laptop op 125 % altijd; zie de schermafbeelding "voor").
- **Wat nu:** de knop staat gecentreerd onder het typvak, in een vaste strook (`.dictee-strook`). Na Enter komt in dezelfde strook de zin ("Juist!" of "Zo schrijf je het: slim"), en daaronder de knop Verder op haar vaste plaats. Knop en zin zijn nooit tegelijk te zien: er komt geen hoogte bij en er verspringt niets (K20). De kolom van Jef is vrij voor zijn ballon.
- **Het typvak is breder:** hoogstens 520 px (was ongeveer 400 naast de knop).
- **"Typ eerst wat je hoort."** (na een lege Enter) staat nu op de vaste regel onder het werk, waar ook "Een zin begint met een hoofdletter en eindigt met een punt." staat; in de strook staat op dat moment de knop. Bij de volgende toets staat de herinnering er weer.
- **De knop is een gewone knop:** wit, de dunne inktlijn, geen schaduw (punt 60). Op een laag venster is hij 36 px hoog, zoals voordien.
- **Waarom A en niet B** (de knop rechts aan het vak): A haalt de knop uit de kolom van Jef in plaats van hem op te schuiven, de knop staat waar het kind kijkt en waar de ballon van Jef naar verwijst ("Klik op Nog eens horen"), en het vak mag breed blijven voor de zinnen van rustpunt 3 en 4.
- **Nagemeten in Chrome** (rustpunt 1 en 4; 1366 x 768, 1093 x 614 en 1366 x 600; voor de start, tijdens het typen en na Enter): het vak, de strook, de regel eronder en de knop Verder staan in de drie toestanden op exact dezelfde plaats. Tussen de knop en de ballon van Jef blijft 221 tot 295 px; tussen het vak en de ballonnen 71 tot 108 px. De ballon van Jef is drie regels hoog.
- **De stem in het dictee is niet gewijzigd** (keuze 40): ze spreekt ook als voorlezen uitstaat. Dat blijft om over na te denken.
- **Tests:** `tests/rustpunt.test.ts` (de bestaande test van het dictee, uitgebreid): de strook staat onder het vak; de knop en de zin zijn nooit samen te zien; de zin na een lege Enter staat op de regel onder het werk.

### 3. Lucht onder de band op een spelscherm

Beslist door Nick op 5 december 2026 (keuze 29): eerst meer lucht tussen de lichtblauwe band van de oefenregel en de rand van de strook; pas daarna bekijken of de kleur van de band nog stoort. De band zelf blijft (keuze 4).

- **Eerst gemeten** (Chrome, het spel van elke les, de band van onder tot de lijn boven de strook):

| Venster | Lucht onder de band, voor | Lucht onder de band, na | Tussen de opdracht en de band, voor | na |
|---|---|---|---|---|
| 1366 x 768 | 3,8 px | 17,9 px | 22,8 px | 15,9 px |
| 1366 x 650 | -0,7 px | 11,3 px | 16,4 px | 10,3 px |
| 1093 x 614 (een laptop op 125 %) | -1,3 px | 10,0 px | 15,4 px | 9,7 px |
| 1366 x 600 | -1,5 px | 9,5 px | 14,9 px | 9,4 px |

  Op elk venster lager dan 768 px raakte de band de lijn van de strook (een negatief getal: de band stak eroverheen). Dat is wat Nick zag.
- **Voorstel van Claude, zo gebouwd:** de zone van de opdracht gaat van 20% naar 16,5% van het podium, en wat vrijkomt, gaat onder de band (`.spel-veld`: 4,2% van het podium, van 8 tot 18 px). De opdracht, de band en de strook staan zo ongeveer even ver van elkaar.
- **De strook hoeft er niet lager voor te worden** (ze blijft hoogstens 56% van het podium), en de band zelf is niet veranderd: dezelfde letters, dezelfde kleur, dezelfde maat. De opdracht staat 7 px hoger op 1366 x 768 en 6 px hoger op 125 %; ze is even groot.
- **De spelletjes met een lange regel** (les 15 en 16) hebben een lagere band; daar was er al lucht (25 px), en dat is nu 34 tot 38 px.
- **Meer lucht dan dit** kan alleen als de strook lager wordt (bijvoorbeeld 54% in plaats van 56%: ongeveer 8 px erbij op 1366 x 768). Niet gedaan; Nick beslist of het nodig is, en of de kleur van de band nu nog stoort.
- **Tests:** geen nieuwe (jsdom meet geen lay-out); de bestaande tests van de spelstroken slagen ongewijzigd. De tabel hierboven is de controle.

### 4. Het slotscherm: de stempels in een eigen vak

Beslist door Nick op 5 december 2026 (keuze 30, "zoals de mock-up B + rust"; het nummer zonder nul: keuze 39).

- **De stempels staan in een eigen vak** (`.stempel-vak`): wit, een lichte lijn, met bovenaan het etiket "REISPAS · LES 4" in typemachineletters (een nieuwe tekst, `eind.reispas`), lucht boven de stempels, en eronder "2 van de 3 stempels" in Andika 700 (was klein en in de zachte kleur).
- **De kaart en de hoofdknop zijn de twee dikke lijnen.** De andere knoppen ("Extra oefenen", "Naar les 5") hebben de dunne inktlijn, zonder schaduw (punt 60).
- **De opbouw van het slotscherm is die van de app gebleven:** de stempels bovenaan, wat Fien en Jef zeggen in hun tekstballon, Fien en Jef eronder, de knoppen onderaan. In de mock-up staan Fien en Jef links met een vertelkader en de stempels rechts; bij een verschil gaat de opbouw van de app voor (projectdocument 98).
- **Fien en Jef staan iets kleiner** als er stempels zijn (30% van het podium in plaats van 38%): zo past het vak erboven in de kaart, ook bij twee stempels, als de tekstballon vier regels telt. Nagemeten in Chrome met nul tot drie stempels, op 1366 x 768 en op 1093 x 614: alles blijft binnen de kaart (boven het vak blijft 9 tot 48 px).
- **Tests:** `tests/stempels.test.ts` (een nieuwe test: het vak, het etiket zonder nul, de zin, een hoofdknop).

### 5. Het stempelen beweegt, met een zacht geluidje

Beslist door Nick op 5 december 2026 (keuze 21: "de stempels mogen er een voor een op komen"; keuze 35: een keer, niet opnieuw te starten) en op 8 december 2026 ("met een zacht geluidje"). De uitwerking is een voorstel van Claude: Nick ziet en hoort ze voor de pull request. Vervangt de regel van punt 55 ("de stempels staan er meteen, geen klap").

- **De beweging** (docs/stijlgids.md, deel 17, "Het stempelen"): het slotscherm opent met alles op zijn plaats en drie lege stippelcirkels. Na 0,4 seconde komt de eerste stempel neer: hij begint 20 % groter en doorzichtig en zakt in 0,2 seconde op zijn plaats. Elke volgende begint 0,4 seconde later; drie stempels zijn klaar na 1,4 seconde. Alleen grootte en dekking: geen draaiing, geen stuiter, geen flits, geen confetti.
  - Waarom zo: de beweging toont dat de stempel verdiend is op het moment dat het kind kijkt, en ze is voorbij voor het kind verder klikt. Er hangt niets van af: de zin "2 van de 3 stempels" en de knoppen staan er van bij het begin en werken meteen. Wie de beweging mist, mist geen informatie.
- **Een keer:** alleen als het slotscherm opent na een oefening. Wordt hetzelfde slotscherm opnieuw getekend (hetzelfde resultaat), dan staan de stempels er meteen. In de lijst van de lessen en op de reispas staan ze er altijd meteen.
- **Hoe het gebouwd is:** elke plek is een lege stippelcirkel met de stempel erbovenop (`stempelPlekken()` in `src/weergave/figuren.ts`). De beweging staat in `src/stijl.css` ("Het stempelen"), met de eigenschap `scale`: de vaste schuine stand van een stempel (-9, 6 en -4 graden) blijft zoals hij is. De tijden staan een keer in de code (`STEMPELEN` in `src/blokken/afsluiter.ts`) en een keer in de stijl; een test houdt ze gelijk.
- **De klank:** een korte, doffe "tok" van 0,18 seconde (`src/geluid/stempel.wav`, 7 982 bytes, mono, 22 050 Hz): een lage toon die in 20 ms zakt van ongeveer 320 Hz naar 170 Hz en in een twintigste van een seconde uitsterft, met een heel kort gedempt ruisje aan het begin.
  - **Berekend, niet opgenomen** (`scripts/maak-stempelklank.py`): er zit geen geluid van iemand anders in, er is dus geen licentie van derden, en wie een andere klank wil, past de getallen aan. Geen CDN: het bestand zit in de repository, zoals de lettertypes. Het is altijd een eigen bestand (`?no-inline`), omdat de pagina alleen geluid van de eigen site toelaat (de regel in `index.html`).
  - **Rond 200 Hz, niet lager:** de kleine luidsprekers van een laptop geven onder 150 Hz bijna niets. Nagemeten: alle energie zit tussen 150 en 400 Hz.
  - **Zacht:** de piek van het bestand is 60 % van het maximum, en de app speelt het op halve sterkte (`KLANK.sterkte` in `src/weergave/klank.ts`). Een klank per stempel die neerkomt, 30 ms voor de stempel stilstaat; nooit bij een plek zonder stempel.
- **Welke instelling volgt de klank? Voorstel: het luidsprekertje in de bovenbalk.** Staat voorlezen uit (de standaard), dan is het stempelen stil; staat het aan, dan klinkt de klank.
  - Waarom: het luidsprekertje is de knop waarmee een kind of een leerkracht zegt "deze app maakt geluid". Een klank terwijl het luidsprekertje doorstreept is, zou dezelfde verwarring geven als de stem van het dictee die bij een doorstreept luidsprekertje toch spreekt (projectdocument 97, B8). En deze opdracht bewaart niets nieuws (projectdocument 98, "Wat niet verandert"): een eigen stand voor de klank kon hier niet.
  - **Nick kiest na de proef.** De andere mogelijkheden: (a) de klank altijd, behalve met "minder beweging": dan klinkt het stempelen in elke klas, ook als voorlezen uit staat; (b) een eigen stand "Klank bij de stempels" op het leerkrachtscherm: dat is een nieuwe bewaarde instelling en dus een eigen opdracht.
- **Nooit over de voorleesstem heen:** met de klank wacht de stem tot 0,3 seconde na de laatste stempel (hoogstens 1,7 seconde na het openen) en leest dan wat Fien en Jef zeggen. Zonder klank (luidsprekertje uit, "minder beweging", terugkeren) leest de stem meteen, zoals vroeger. `slotscherm()` kreeg daarvoor de keuze `zegNaMs`.
- **Minder beweging** (keuze 22): vraagt het toestel om minder beweging, dan staan de stempels er meteen en klinkt er niets. De code zet dan de klasse `.komt-neer` niet en plant geen klank; de stijl schakelt de beweging bovendien zelf uit (`prefers-reduced-motion`).
- **Een klank is een extraatje:** weigert de browser het afspelen of is er geen geluid, dan gaat het slotscherm gewoon door.
- **Om te zien en te horen:** `docs/beelden/schermafbeeldingen/2026-12-08-keuzes-december/stempelen-klikbare-proef.html` (een bestand, alles erin; met knoppen voor het aantal stempels, het luidsprekertje, "minder beweging" en de sterkte). In dezelfde map: het stempelen in de app, beeld per beeld.
- **Nagekeken in Chrome** (les 4, twee stempels, 1366 x 768): de eerste stempel is zichtbaar vanaf 0,4 seconde en staat er op 0,6 seconde, de tweede op 1,0 seconde; de klanken vallen op 0,57 en 0,97 seconde; de derde plek blijft een stippelcirkel. Met "minder beweging": de stempels staan er vanaf het eerste beeld, geen klank, geen animatie.
- **Tests:** `tests/stempels.test.ts` (zes nieuwe: de tijden in de code en in de stijl, alles staat er bij het openen, geen klank met het luidsprekertje uit, een klank per stempel en de stem erna, een keer, de lijst van de lessen staat stil).
- **Label:** eigen keuze, niet onderzocht. De vorm van de beweging en de klank zijn een voorstel; de regel "kort, een keer, er hangt niets van af" volgt uit punt 60.

### 6. "Minder beweging": elke beweging in de app valt eronder

Beslist door Nick op 5 december 2026 (keuze 22: de app volgt altijd de instelling van het toestel, geen knop in de app). Projectdocument 98 vroeg: kijk na dat elke beweging eronder valt, en schrijf een test.

- **Wat er vandaag beweegt** (nagelopen in `src/stijl.css` en in de code):

| Wat | Waar | Viel het al onder "minder beweging"? |
|---|---|---|
| Verschijnen en aangaan in 180 ms (`.zacht`, de lamp, een raam, de voortgangsbalk, een nieuwe letter op de kaart) | de oefenschermen | ja |
| Het toverspoor | het wekscherm (verhaal) | ja, in de code (`weergave/spoor.ts`) |
| De opwindsleutel die draait | het wekscherm | ja, met een klasse uit de code |
| **De gloed van de opwindsleutel** (dooft uit in 0,4 seconde) | het wekscherm | **nee: die doofde ook met "minder beweging" zacht uit** |
| Het stempelen en de stempelklank (nieuw, deel 5 hierboven) | het slotscherm van een les | ja |

- **Een vangnet als laatste regel van de stijl:** met `prefers-reduced-motion` staat voor alles `animation: none`, `transition: none` en `scroll-behavior: auto`. Zo valt ook de gloed van de sleutel eronder (ze gaat dan aan en uit zonder overgang, zoals de lamp), en alles wat later gebouwd wordt.
  - Waarom een vangnet en geen lijst: een lijst van uitzonderingen vergeet je bij te werken, en dat is hier ook gebeurd (de gloed). De regel van Nick is "dan beweegt er niets", zonder uitzondering; een regel voor alles zegt hetzelfde.
  - Het kan omdat elke beweging in de app begint en eindigt in een stand die ook zonder beweging klopt: de stempels staan er, de lamp is aan, de sleutel staat een tandje verder. Er wacht nergens code op het einde van een overgang.
  - De bestaande regels per onderdeel blijven staan: ze zeggen bij het onderdeel zelf wat er gebeurt.
- **Beweging uit de code vraagt het zelf na** (`minderBeweging()` in `src/weergave/dom.ts`): het toverspoor vliegt niet, het stempelen krijgt de klasse `.komt-neer` niet en plant geen klank.
- **Geen klank met "minder beweging"** (voorstel uit projectdocument 98, zo gebouwd): wie zijn toestel rustig zet, krijgt ook geen tok. De voorleesstem blijft werken: dat is geen beweging, en het kind zette ze zelf aan.
- **Nagekeken in Chrome** (1366 x 768, het startscherm, de intro en twee oefenblokken van les 2, het tabblad Verhaal): met "minder beweging" heeft geen enkel element nog een overgang of een animatie (411 tot 678 elementen per scherm, ook de `::before` en `::after`); zonder zijn het alleen de Enter-regel en de voortgangsbalk. Op het slotscherm: geen lopende animatie en geen klank (deel 5).
- **Tests:** `tests/minder-beweging.test.ts` (14 tests): het vangnet staat als laatste regel; de lijst van wat beweegt is precies de lijst hierboven (komt er iets bij, dan faalt de test tot het in de stijlgids staat); geen oneindige animatie; de code heeft geen andere bron van beweging of klank; het stempelen staat er meteen en zwijgt; het spoor vliegt niet.

## 64. De lestitels van les 6 tot 16: een titel betekent twee dingen (8 december 2026)

Beslist door Nick op 5 december 2026, na een brainstorm (projectdocument 95; gebouwd met projectdocument 98, deel 5). De titels zijn beslist en worden niet opnieuw geopend.

**Het probleem.** In les 1 tot 5 betekent elke titel twee dingen tegelijk: "Fien en Jef krijgen buren" zegt wat de vingers doen (er komen letters naast de f en de j) en wat Fien en Jef doen. Daardoor kan de titelprent de titel gewoon tonen. Vanaf les 6 zeiden de titels alleen nog wat de vingers doen. Vier titels na elkaar met "naar de zolder" (les 8 tot 11) geven vier bijna dezelfde prenten, het verhaal trekt intussen naar buiten, en een titel over een vinger is moeilijk te tekenen zonder een hand of een toetsenbord.

**De regel.**

1. **Een titel betekent twee dingen:** wat de vingers doen, wordt iets wat Fien en Jef doen op de plek van het spel van die les.
2. **De titelprent toont de plek, nooit wat het volgende hoofdstuk onthult.**
3. **De uitleg over de vingers blijft waar hij al stond:** in de begroeting ("Vandaag gaan je pinken naar de zolder: naar de a en de p.") en in de toetsjes van de nieuwe letters in de lijst. De begroetingen en de doelen zijn niet veranderd.

Waarom: de titel is het eerste wat een kind van een les ziet. Een beeld bij de beweging (wijzen, schuin als de wieken) helpt de beweging onthouden, en de titelprent kan hetzelfde tonen als de titel zegt. Label: eigen keuze, niet onderzocht (de regel volgt uit wat in les 1 tot 5 werkt).

**De titels** (het veld `titel` in `src/content/nl-BE/les-N.json`):

| Les | Letters | Plek (spel) | Titel tot 8 december | Titel nu |
|---|---|---|---|---|
| 6 | q m | zolder | De pinken doen mee | **Iedereen is thuis** |
| 7 | n b | boomgaard | Samen naar de kelder | Samen naar de kelder (blijft; de prent verhuist naar de boomgaard) |
| 8 | a p | markt | De pinken naar de zolder | **Een appel en een peer** |
| 9 | r u | zandweg | De wijsvingers naar de zolder | **De wijsvingers wijzen omhoog** |
| 10 | t y | molen | Schuin naar de zolder | **Schuin als de wieken** |
| 11 | o z | vijver | De ringvingers naar de zolder | **Ringen in de vijver** |
| 12 | v c | boerderij | Links naar de kelder | **Linksaf naar de boerderij** |
| 13 | w x | wegwijzer | De laatste twee letters | De laatste twee letters (blijft) |
| 14 | Shift | borden | Hoofdletters met Shift | **Een hand houdt vast** |
| 15 | , . | kaartje | De komma en de punt | **Een kaartje schrijven** |
| 16 | alles | brug | Alles door elkaar | Alles door elkaar (blijft) |

Wat de titelprent toont, de torens aan de horizon (elke les een beetje groter, vanaf les 7; in les 15 door het raam) en de regel voor de hond (sporadisch, en zeker waar hij iets betekent) staan in `docs/prentenlijst.md` (T6 tot T16). De prenten zelf zijn voor de tekenronde; tot dan staat er een plaatshouder. De voorstellen die Nick niet koos, staan in projectdocument 95.

**Wat niet veranderd is, bewust:**

- **De stappen van de klassikale start** in les 8 tot 12 en 15 heten nog zoals de oude titel ("De pinken naar de zolder", "De komma en de punt"). Dat zijn de namen van een activiteit voor de leerkracht, en ze zeggen daar juist wat de vingers doen. Projectdocument 95 vroeg alleen het veld `titel` van de les. Te beslissen door Nick, samen met de fiches in de handleiding.
- **Het eerste stapje van les 15 en 16** (de intro) heet nog "De komma en de punt" en "Alles door elkaar": de naam van het stapje, niet van de les.
- **Les 14, de klassikale start:** de leerkracht zegt er "De hand die niet typt, houdt Shift vast." en "Vasthouden, tikken, loslaten". De zin "Een hand houdt vast, de andere typt" staat er niet letterlijk. Gemeld aan Nick, niet toegevoegd (projectdocument 98, deel 5, punt 4).
- Oudere punten in dit document noemen de titels van toen: die blijven als geschiedenis.

**Nagekeken op het scherm:** de langste titel vanaf les 6, "De wijsvingers wijzen omhoog", is een teken korter dan de oude titel van les 9. In Chrome nagemeten op negen breedtes van 1093 tot 1366 px, met elke les als de les van nu: geen titel is afgekapt; de krapste rij houdt 3,9 px over op 1093 px (zoals voor de nieuwe titels: de krapste rij is die van les 1).

**Tests:** `tests/lestitels.test.ts` (de acht nieuwe titels, de drie die blijven, geen dubbele titel, de begroetingen onveranderd); `tests/startscherm-rij.test.ts` rekent voor elke les na dat de titel in de rij past.

**Buiten de repository** (projectchat): de fiches van les 6, 8, 9, 10, 11, 12, 14 en 15 in de bewerkbare handleiding, het overzicht van de fiches in het pdf-script en het jaarplan.

## 65. Elke nieuwe letter vijf keer in de eindoefening, en reeksjes ook na het spel en in extra oefenen (8 december 2026)

Beslist door Nick op 8 december 2026, stap voor stap in de chat (projectdocument 99, hoofdstuk 9; de opdracht staat in projectdocument 100). Drie kleine wijzigingen, elk een eigen commit.

**Het waarom in een zin.** Een letter die een of drie keer in de eindoefening staat, wordt niet gemeten; en reeksjes slijpen de beweging in, maar kwamen na de eerste oefenregels nergens meer terug.

### 1. Elke nieuwe letter minstens 5 keer in de eindoefening

- **De regel:** in les 3 tot 13 staat elke nieuwe letter (`nieuweToetsen`) minstens **5 keer** in de volledige eindoefening (`regels`) en minstens **3 keer** in de korte versie (`regelsKort`). In les 15 geldt hetzelfde voor de komma en de punt (Nick, 11.40 uur: "Ik wil ze ook op 5.").
- **Buiten de regel:** les 14 (Shift is geen teken dat in een regel staat) en les 16 (geen nieuwe toets). Les 1 en 2 voldeden al ruim en zitten mee in de test.
- **De slaagregel verandert niet:** 90%, de stempels zoals voordien.
- **Waarom:** een kind mag in de eindoefening ongeveer 8 fouten maken. Stond de y er een keer in (les 10), dan kon het slagen zonder de y te kennen, en de klastest kon niet meten of kinderen de letter kennen. Dit is juister meten, niet moeilijker maken. "Minstens een derde nieuwe letters" (projectdocumenten 29 en 99) is in gewone Nederlandse zinnen niet haalbaar; daarom een regel per letter. De getallen 5 en 3 zijn gekozen, niet bewezen.
- **Woordkeuze (Nick, 11.02 uur):** "Minder alledaags is niet erg. Er mag woordenschat inzitten die ze niet kennen. Dat helpt bij de woordenschatverrijking." Daarom mogen typt, pyjama, mixen en luxe. "heg" blijft in les 5.
- **Steunt op:** de telling in projectdocument 99 (hoofdstuk 9); eigen keuze, te toetsen in de klastest.

Wat veranderde in `src/content/nl-BE/` (een schuine streep scheidt regels). In les 5 tot 13 kwam er geen woord en geen zin bij: alles stond al in de woordenbank en in de lijst `zinnen`.

| Les | Eindoefening nu | Korte versie nu |
|---|---|---|
| 5 | hij heg gids geel egel / hij is heel lief / de fles is leeg / jef is de held | hij geel egel gids / hij is heel lief |
| 6 | qm mq qsq mlm qm / melk helm film lijm / slim hemel meisje / mee meel geel egel | (ongewijzigd) |
| 7 | (ongewijzigd) | bed bel eend kind / fien is blij |
| 9 | (ongewijzigd) | muur deur brug / de uil is bruin |
| 10 | typt pyjama baby trein / fien en jef typen / de baby is klein / het is feest in de stad | typt baby trein / fien en jef typen |
| 11 | zon zomer zus hond / de zomer is mooi / de zee is groot en zout / ons huis is oud en mooi | zon zee hond / de zomer is mooi |
| 12 | vos vogel licht school / de vis is in de vijver / de cavia is zacht / de school is dicht | vos licht school nacht / de vis is in de vijver |
| 13 | taxi extra mixen luxe / wij zwaaien naar de zwaan / het water is warm / de taxi is zwart | taxi extra mixen / wij zwaaien naar de zwaan |
| 15 | Een, twee, drie. / Fien typt, Jef kijkt. / Een appel, een peer en een banaan. / Kom, Jef. Het kaartje is klaar. | Ja, ja, ja. / Kom, Jef. Het kaartje is klaar. |

De telling van de nieuwe toetsen, voor en na (volledig, en kort):

| Les | Volledig | Kort | Tekens volledig | Tekens kort |
|---|---|---|---|---|
| 5 | g 3 naar 5, h 6 naar 5 | g 3 naar 3, h 1 naar 3 | 61 naar 67 | 28 naar 34 |
| 6 | q 4 naar 5, m 13 naar 14 | q 4, m 7 (ongewijzigd) | 67 naar 70 | 27 |
| 7 | n 10, b 6 (ongewijzigd) | n 3 naar 3, b 2 naar 3 | 72 | 25 naar 29 |
| 9 | r 10, u 8 (ongewijzigd) | r 2 naar 4, u 5 naar 6 | 78 | 28 naar 29 |
| 10 | t 11 naar 7, y 1 naar 5 | t 4 naar 4, y 2 naar 3 | 81 naar 78 | 32 |
| 11 | o 16 naar 13, z 3 naar 6 | o 7 naar 5, z 2 naar 3 | 83 naar 80 | 29 naar 28 |
| 12 | v 7 naar 6, c 4 naar 6 | v 4 naar 4, c 2 naar 3 | 83 naar 79 | 38 naar 44 |
| 13 | w 8 naar 6, x 3 naar 5 | w 5 naar 3, x 1 naar 3 | 79 | 39 naar 41 |
| 15 | komma 2 naar 5, punt 4 naar 5 | komma 2 naar 3, punt 2 naar 3 | 97 naar 102 | 32 naar 42 |

- **Les 15:** de zin "Kom, Jef. Het kaartje is klaar." is nieuw (een komma en twee punten; ze sluit aan bij het spel "Het kaartje" en bij hoofdstuk 6 van het verhaal). Ze staat ook achteraan in de lijst `zinnen` van les 15. Met 31 tekens is ze te lang voor een samengestelde regel van "Extra" of van de oefenpagina (hoogstens 25 tekens): daar komt ze niet. "Wij zijn Fien en Jef." verdween uit de eindoefening, maar blijft in het spel en in de lijst `zinnen`.
- **Nagekeken:** geen tip en geen tekst van een eindoefening noemt een woord dat verdween (de tips zijn algemeen: "Lees de zin eerst. Typ hem dan rustig."). In de klassikale start van les 5 schrijft de leerkracht "jef is de held" op het bord: die zin staat nog in de volledige eindoefening, niet meer in de korte. `docs/11-lessen-data.md` toont nog de oude eindoefening van les 5; dat document is een verouderde kopie en zegt dat zelf bovenaan. Of de handleiding een eindoefening citeert, is hier niet na te kijken: ze staat buiten de repository.
- **Tests:** `tests/eindoefening-nieuwe-letters.test.ts` (de regel 5 en 3 voor les 1 tot 13 en les 15; de regels van de tabel letterlijk; geen nieuw woord in les 5 tot 13). De bestaande tests die alleen keken of de letter voorkomt, blijven staan.

### 2. Een beurt "Extra" bij een les begint met een regel reeksjes

- **Wat:** in **les 3 tot 13** begint het blok met de regels van een beurt "Extra" met **een regel reeksjes van die les**; daarna komen de 4 samengestelde regels zoals voordien. Samen 5 regels ("1 van 5").
- **Welke regel:** een van de regels van het eerste blok "reeks" van de les (Oefenregels 1), behalve de laatste, want die heeft woorden. In les 7: "jnj fbf jnj fbf", "jnj jnj fbf fbf", "jn fb nj bf jn fb" of "nb bn nbn bnb nb bn". Gekozen met dezelfde toevalsfunctie als de rest van de beurt.
- **Niet in les 1 en 2** (daar bestaat een beurt al helemaal uit groepjes) **en niet in les 14 tot 16.** Daar blijven het 4 regels.
- **Alleen "Extra" bij een les.** De oefenpagina ("Mijn oefening van vandaag", "Een les", "Mijn moeilijke letters") verandert niet.
- **In de code:** `reeksjesRegels` en `regelsVanExtraBeurt` in `src/logica/extraoefenen.ts`, naast `maakExtraBeurt` en `maakOefenRegels`. Die twee zijn niet veranderd: de bestaande tests steunen erop (drie kwart uit de les, nooit twee keer hetzelfde item na elkaar), en de oefenpagina gebruikt `maakOefenRegels`. `extraBlokken` in `src/schermen/les.ts` roept `regelsVanExtraBeurt` aan.
- **De metingen** van de regel tellen mee zoals die van de andere regels: ze staat in hetzelfde blok, dus in dezelfde poging "extra". De duur van het blok (3 minuten) bleef; de regel is ongeveer een halve minuut werk.
- **Waarom:** andere cursussen komen terug op de beweging van een nieuw letterpaar (TypingClub "Review", TypeTastic "Warm-up", KTouch). Bij ons kwamen de woorden terug, maar de beweging (thuis, nieuw, thuis) niet. Een regel per beurt spreidt de oefening over de dagen, laat het mengen met oude letters staan en vraagt geen uitzonderingen in de code. De sterkere variant (een herhalingsbeurt na elke nieuwe les) is niet gekozen.
- **Steunt op:** andere cursussen, en onderzoek over gespreid oefenen (projectdocument 99, hoofdstuk 3, 4 en 9); bij kinderen is het bewijs dun.
- **Tests:** `tests/extra-reeksjes.test.ts`: "Extra" bij les 7 heeft 5 regels en de eerste is een regel reeksjes van Oefenregels 1; bij les 1, 2 en 14 tot 16 blijven het er 4, dezelfde als voordien; elke regel voldoet aan de regelcontrole; over veel beurten komt elke regel reeksjes aan bod; op het scherm telt de poging "extra" de vijf regels.

### 3. Twee regels reeksjes meer in les 3 tot 13

- **Regel A, in Oefenregels 1:** meteen na de regel "thuis, nieuw, thuis" komt dezelfde beweging twee keer na elkaar. In les 7: na "jnj fbf jnj fbf" komt "jnj jnj fbf fbf". Oefenregels 1 heeft zo 5 regels: vier met reeksjes, dan de regel met woorden.
- **Regel B, in Oefenregels 2:** het blok na het spel begint met de regel "thuis, nieuw, thuis" van Oefenregels 1, voor de woorden. Zo komt de beweging na het spel nog een keer terug. Oefenregels 2 heeft een regel meer.

| Les | De regel die er al stond (nu ook regel B) | Regel A (nieuw, er meteen na) |
|---|---|---|
| 3 | ded kik ded kik | ded ded kik kik |
| 4 | sds lkl sds lkl | sds sds lkl lkl |
| 5 | fgf jhj fgf jhj | fgf fgf jhj jhj |
| 6 | qsq mlm qsq mlm | qsq qsq mlm mlm |
| 7 | jnj fbf jnj fbf | jnj jnj fbf fbf |
| 8 | qaq mpm qaq mpm | qaq qaq mpm mpm |
| 9 | frf juj frf juj | frf frf juj juj |
| 10 | ftf jyj ftf jyj | ftf ftf jyj jyj |
| 11 | lol szs lol szs | lol lol szs szs |
| 12 | fvf dcd fvf dcd | fvf fvf dcd dcd |
| 13 | qwq sxs qwq sxs | qwq qwq sxs sxs |

- In les 4 en 6 is de bestaande regel de derde regel van Oefenregels 1, in de andere lessen de eerste. In die twee lessen ligt de nieuwe letter zelf op de thuisrij: het groepje is "nieuw, buur, nieuw" ("sds", "qsq").
- Er komt geen nieuw groepje bij. Regel A blijft in de vorm "jnj jnj fbf fbf" (elk groepje eindigt op de toets waar het begon); de dichtere vorm ("jnjn fbfb") is bekeken en niet gekozen (Nick, 11.30 uur).
- **Les 1, 2 en 14 tot 16 veranderen niet.** De duur van de blokken bleef: samen ongeveer een minuut meer per les.
- **Waarom:** reeksjes oefenen de beweging zelf, zonder lezen. Nick (11.13 uur): "Ik vraag me af of de mini reeksjes zinvol zijn voor de automatisatie van de beweging van de handen." En om 11.17 uur: "Ik wil B doen, het mag steviger." Onderzoek over bewegingsleren steunt een schema dat begint in blokken (telkens hetzelfde) en daarna stap voor stap meer mengt (Porter en Magill, 2010; bij kinderen van de lagere school: Saemi e.a., 2012). Het gaat over sportvaardigheden, niet over typen, en goed onderzoek bij kinderen is schaars.
- **Steunt op:** onderzoek (bewegingsleren, niet typen) en andere cursussen (TypingClub, Typewriter); projectdocument 99, hoofdstuk 9. Vervangt de keuze van die ochtend ("behouden, maar nagaan").
- **Niet gekozen, bewaard:** een eigen blok met alleen reeksjes voor de woorden; een brugregel met herhaalde woorden ("bed bed bij bij"); de eigen foutwoorden opnieuw typen (na de klastest).
- **Tests:** `tests/reeksjes-in-de-les.test.ts`: Oefenregels 1 heeft vier regels reeksjes voor de eerste woorden; regel A staat meteen na de bestaande regel en heeft dezelfde groepjes; Oefenregels 2 begint met een regel reeksjes en heeft daarna alleen woorden en zinnen; les 1, 2 en 14 tot 16 zijn onveranderd. De teller in `tests/inhoud.test.ts` ("gebruikt alleen geleerde toetsen") ging van 1593 naar 1616: 22 regels reeksjes en de nieuwe zin van les 15.

**Nagekeken, en de tekst boven Oefenregels 2 (beslist door Nick, 8 december 2026, 17.46 uur).** Geen tip en geen tekst van de twee blokken noemt een aantal regels of "de laatste regel" (een test bewaakt dat). De tekst van Oefenregels 1 blijft kloppen ("Naar de kelder en terug. Typ wat je ziet."). De tekst van Oefenregels 2 beschreef de eerste regel niet meer: er stond "Echte woorden met de N en de B, en een zin." (in les 3 "Allemaal echte woorden. Lees ze eerst, typ ze dan."), terwijl het blok nu begint met een regel reeksjes. De bouwchat van 100 liet dat open, want een zin voor kinderen kiest Nick. Nick koos het voorstel: de tekst zegt eerst wat de eerste regel is, en dan wat volgt.

| Les | De tekst boven Oefenregels 2 |
|---|---|
| 3 | Eerst nog een keer de E en de I. Dan echte woorden. Lees ze eerst, typ ze dan. |
| 4 en 5 | Eerst nog een keer de S en de L. Dan echte woorden. (in les 5: de G en de H) |
| 6 | Eerst nog een keer de Q en de M. Dan echte woorden met de M. |
| 7 tot 13 | Eerst nog een keer de N en de B. Dan echte woorden en een zin. (in elke les de eigen twee letters) |

- De woorden van de oude tekst blijven waar het kan: "Lees ze eerst, typ ze dan" in les 3, "met de M" in les 6 (er zijn geen woorden met de q), "en een zin" vanaf les 7.
- **Gemeten in de browser** (les 3, 6 en 7, op 1366 x 768 en op 125 %): de tekst staat op een regel en er hoeft niet geschoven te worden. De langste is die van les 3 (78 tekens).
- **Niet aangepast:** de tip van Fien of Jef naast het blok. In les 3 zegt die "Lees eerst het woord. Typ het dan letter per letter.", en de eerste regel ("ded kik ded kik") heeft geen woorden. Dat is een keuze voor Nick.
- **Test:** `tests/reeksjes-in-de-les.test.ts` (de tekst per les, letterlijk). Het beeld van voor de aanpassing staat in `docs/beelden/schermafbeeldingen/2026-12-08-document-100/03-les-7-oefenregels-2-1366x768.webp`.

**Schermafbeeldingen:** `docs/beelden/schermafbeeldingen/2026-12-08-document-100/` (een beurt "Extra" bij les 7 met de regel reeksjes bovenaan, en Oefenregels 1 en 2 van les 7; de lijst staat in `LEESMIJ.md`).

**Voor de klastest** (projectchat, plan in projectdocument 16 en 78): fouten op nieuwe tegenover oude letters meten, in de eindoefening en in extra oefenen; en kijken of kinderen blijven steken bij de eerste regel met woorden van Oefenregels 1 (nu de vijfde regel).

## 66. De lijn van "gekozen" is even dik als het kader van een kaart, zonder rand erbuiten (8 december 2026)

**Herzien op 8 december 2026, avond (punt 68 tot 70 en 77):** gekozen is geen inktlijn meer, maar een donker vlak (een rij een band, een kaart of omslag het etiket "GEKOZEN").

Beslist door Nick op 8 december 2026 (12.02 tot 12.10 uur), na vier opmerkingen bij de app op main na pull request 75; de opdracht staat in projectdocument 102 (deel 3). **Herziet de dikte van de ring uit punt 60** (deel 3, "Gekozen is een ring") en uit projectdocument 93 (keuze 17): gekozen blijft een lijn in de inktkleur, maar niet meer 3 px binnen het vak.

**Wat Nick zag:**

- "De kaders van eerste letters en meer letters hebben een andere kleur dan de vorige kaders van de strip en de lestitels. Er loopt ook een kleine witte rand rond de zwarte rand." (startscherm, het gekozen deel)
- "Ik vind ook de lijn rond fien en jef kiezen voor jou te dik. Deze is niet in verhouding met de andere lijnen zoals het kader rond de prent en opdracht links." (tabblad Oefenen)
- "Hetzelfde met de lijn rond eerste letters enzo. Deze mag even dik als het kader links."
- "En ook de lijn bij het selecteren van een les. Deze staat ook te dik."

**De oorzaak, een voor alle plekken:** de ring was een schaduw binnen het vak (`--ring: inset 0 0 0 3px var(--inkt)`). Hij kwam bovenop de rand die het vak al had (de inktlijn van "Mijn oefening van vandaag": samen ongeveer 5 px) of binnen een doorzichtige rand (2 px wit rond het gekozen deel, 1 px roomkleur rond een gekozen omslag, 1 px wit rond een gekozen keuze).

**De regel:** wat gekozen is, krijgt een lijn die **even dik is als het kader van een kaart** (de inktlijn `--lijn`, de rand van `.kaart`), in dezelfde inktkleur. Er blijft **niets buiten die lijn**. Een rand die het vak al heeft, telt mee en komt er niet bij. Het vak houdt zijn maat.

1. **Een regel voor elke plek:** het gekozen deel op het startscherm, de gekozen rij in de lessenlijst, de gekozen omslag op het tabblad Verhaal, de gekozen kaart en de gekozen keuzes op de oefenpagina, het gekozen tabblad en een ingedrukte knop op het leerkrachtscherm. Gezocht naar meer plekken: er zijn er geen. Het gele tabblad in de bovenbalk (Lessen, Oefenen, Verhaal) en "Voorlezen aan" zijn geen "gekozen" maar "hier ben je", en blijven geel.
2. **Een rand, geen schaduw.** De lijn is de rand van een laag boven het vak (`::after` met `border: var(--ring)`; `--ring` is nu `var(--lijn) solid var(--inkt)`). Een rand en een schaduw van 2,5 px ronden niet altijd op dezelfde manier af; een rand rondt af zoals de rand van de kaart ernaast. Omdat de laag geen plaats inneemt, verandert de maat van het vak niet en verspringt er niets bij het kiezen. De eigen rand van het vak wordt doorzichtig, het vlak stopt aan zijn binnenkant en de laag begint aan zijn buitenkant (`--eigen-rand`).
3. **Het gekozen deel** heeft het vlak van een kaart (`--vlak`) in plaats van wit. Het gekozen tabblad van het leerkrachtscherm blijft wit, zoals de knoppen ernaast: projectdocument 102 vroeg de roomkleur alleen voor de delen.
4. **"Mijn oefening van vandaag", gekozen:** alleen de inktlijn met de slagschaduw, zonder ring erbij.
5. **"Mijn oefening van vandaag", niet gekozen** (het kind koos "Een les" of "Alle letters door elkaar"): de lichte lijn zonder slagschaduw, zoals de kaarten eronder (op voorstel van Claude; Nick, 12.10 uur: "Ja dat is prima."). Zonder de extra ring was er anders geen verschil meer tussen gekozen en niet gekozen. Zo betekent de inktlijn op die pagina altijd: dit is gekozen. Rechts en onder blijft 5 px vrij voor de schaduw, zodat de kaart niet verspringt.
6. **De focusring** (blauw, 2 px, buiten het vak) is niet veranderd. Ook niet: het gele etiket "Hier ben je", de gele tabbladen bovenaan, de hoofdknop en de slagschaduw van de grote kaart.

**Gemeten in Chrome** (hoeveel schermpixels inkt op de rand van het vak, op een schermafbeelding; de volledige tabel staat in de stijlgids, deel 17, "Nagekeken voor de lijn van gekozen"):

| | Het kader links | Gekozen, voor | Gekozen, na |
|---|---|---|---|
| 1366 x 768 (100 %) | 2 | 3 (5 op "Mijn oefening van vandaag") | 2 |
| Een laptop op 125 % (1093 x 614) | 2,5 | 3,4 tot 3,7 (6,2 op "Mijn oefening van vandaag") | 2,4 tot 2,5 |

- Net buiten de lijn ligt nu overal de kleur van de achtergrond; voor de aanpassing lag er wit of roomkleur van het vak zelf.
- Bij het kiezen van een andere rij, kaart, keuze of omslag blijft elk vak op zijn plaats en even groot (nagemeten, beide maten).
- "Mijn oefening van vandaag" heeft nu altijd een eigen rand van 1 px in plaats van 2 px: de kaart is 2 px lager en de kaarten eronder staan 2 px hoger dan voordien. Dat is een keer, niet bij het kiezen.
- **Niet nagekeken:** een echt Chromebookscherm. Op 125 % is gemeten met een venster van 1093 x 614 en 1,25 schermpixels per pixel van de stijl; een echt toestel kan een rand naar hele schermpixels afronden, maar doet dat dan voor de lijn van "gekozen" en voor het kader op dezelfde manier.

**Waarom:** de dikke inktlijn is de blikvanger van een scherm (punt 60: hoogstens twee keer per scherm). Een lijn die dikker is dan die van het kader, trekt meer aandacht dan het kader waar het kind moet kijken. De witte rand was geen keuze, maar een gevolg van hoe de ring getekend was. Een regel in plaats van losse aanpassingen: dezelfde ring zat op zeven plekken; met een regel komt het niet terug.

**Steunt op:** eigen keuze van Nick (8 december 2026); de meting hierboven. Niet onderzocht.

**Een punt dat blijft staan (punt 62, 3b):** de lichte lijn rond de keuzeknoppen, de kaarten "Of kies zelf" en de omslagen is vaag voor iets waar je op klikt (1,4 tot 1,6 op 1). Nu de inktlijn op de oefenpagina alleen nog "gekozen" betekent, is dat verschil duidelijker, maar de vraag van punt 62 is hiermee niet beantwoord.

**Tests:** `tests/gekozen-lijn.test.ts` (de lijn gebruikt `--lijn`, de dikte van de rand van `.kaart`; op elke plek een rand en geen schaduw; de eigen rand telt mee; nergens nog de ring van 3 px; het gekozen deel heeft het vlak van een kaart; de focusring en het geel zijn niet veranderd). De tests die de ring van 3 px verwachtten (`tests/startscherm-rij.test.ts`, `tests/oefenpagina.test.ts`, `tests/leerkracht-tabbladen.test.ts`, `tests/verhaal-scherm.test.ts`), kijken nu naar de nieuwe regel.

**Voor en na:** `docs/beelden/schermafbeeldingen/2026-12-08-document-102/` (de lijst staat in `LEESMIJ.md`), met uitsneden van een hoek van de lijn naast het kader, vier keer vergroot.

## 67. Het tabblad Verhaal: het tandwiel terug op de omslag, en een knop om de machine meteen te wekken (8 december 2026)

Beslist door Nick op 8 december 2026 (12.16 en 12.18 uur), na een proef die hij in de projectchat zag; projectdocument 102 (deel 4). Nick: "Vroeger stond er op het verhaal ook een tandwiel zodat ze zagen dat ze daar tegen een 'machine' konden typen. Kan je dat daar terugplaatsen? En misschien moet er ook een knop om die opdracht direct terug uit te voeren zonder de strip opnieuw te lezen?" En: "Ja dat mag."

**1. Het tandwiel op de omslag.**

- Op de omslag van elk hoofdstuk met een machine (nu hoofdstuk 3, 4, 5 en 7) staat weer een tandwiel: een rondje van 28 px met een tandwiel van 18 px, in de hoek rechts onder, binnen de omslag. Kaartkleur met een dunne lijn van 1 px: het is geen blikvanger.
- **Grijs** als de machine nog slaapt, **donker** (de inktkleur) als ze wakker is, **lichter grijs** op een omslag zonder prent (op slot of komt later). Zo was het voor pull request 75.
- Het stond er tot 8 december (34 px, de dikke lijn, half over de rand van de omslag). Bij de nieuwe opbouw van het tabblad (variant 4, punt 62) viel het weg; de stijlgids zei toen "wie iets toevoegt, haalt iets weg". De machine stond alleen nog onderaan de grote kaart, als het hoofdstuk gekozen was.
- **Een schermlezer** hoort bij de omslag "Hier slaapt een machine." of "Hier is een machine wakker." (de omslag zelf is een prent zonder tekst).
- **Waarom:** het tandwiel toont waar een kind tegen een machine kan typen, nog voor het een hoofdstuk kiest. Zonder tandwiel zie je dat pas na een klik op de omslag.

**2. De knop om meteen te wekken.** (Herzien op 8 december 2026, avond, punt 76: de knop staat nu onderaan in de regel van de machine en draagt haar naam.)

- Naast "Lees nog eens" op de kaart links staat een tweede knop. Ze staat er **alleen als het hoofdstuk een machine heeft en het kind de strip al een keer las** (het hoofdstuk is "gelezen"). Zo blijft gelden: eerst lezen, dan wekken.
- **Een klik** opent het hoofdstuk bij het blok van de machine ("Hoe moeilijk wil je het?"), zonder de stroken ervoor (`app.naarHoofdstuk(h, blok)`, met het blok van het type "machine" uit `blokkenVan`). Wat na het wekken komt (de slotstrook), blijft zoals in de strip. De regels van het wekken zelf, de niveaus en het lied zijn niet veranderd.
- **Een tweede knop** met de dunne inktlijn (`knop-tweede`), even hoog als de hoofdknop, met een klein tandwiel voor de tekst. "Lees de strip" of "Lees nog eens" blijft de hoofdknop; de focus en Enter blijven bij de hoofdknop.
- **De tekst: "Wek de machine" als ze nog slaapt, "Wek nog eens" als ze wakker is.** Projectdocument 102 vroeg "Wek de speurhond" en "Wek de speurhond nog eens", met de naam van de machine, en liet toe de lange tekst in te korten als ze er niet naast past. Gemeten op 1366 x 768 (en op 125 %, waar de kaart even breed is): de kaart is binnen haar marge 439 px breed en "Lees nog eens" met de Enter-toets 266 px. Daarnaast is er 163 px. "Wek de speurhond" is 171 px en "Wek de verkenner" 167 px: te breed ("Wek de lantaarn", 155 px, en "Wek de ridder", 139 px, zouden wel passen). Met "nog eens" erbij past geen enkele: 202 tot 233 px. "Wek de machine" (155 px) en "Wek nog eens" (139 px) passen bij elke machine, en het zijn de woorden van de knop in het wek-vak van de strip. De naam van de machine staat er voor wie een schermlezer gebruikt, en in de regel van de machine eronder ("De speurhond is wakker").
- **Voor Nick, als hij de naam toch op de knop wil:** dat kan alleen door de hoofdknop smaller te maken (bijvoorbeeld zonder de getekende Enter-toets op dit scherm) of de kaart breder. De teksten staan in `teksten.json` (`verhaal.wek`, `verhaal.wekOpnieuw`); "{machine}" in de tekst wordt de naam.
- **De maat:** de twee knoppen staan naast elkaar op een regel, samen 414 px ("Wek nog eens") of 431 px ("Wek de machine") van de 439 px. De kaart houdt haar maat en geen scherm schuift, op 1366 x 768 en op 125 %.
- **Waarom:** nog eens wekken, moeilijker, is oefenen; daarvoor hoeft de strip niet opnieuw. De knop haalt een drempel weg.

**Steunt op:** eigen keuze van Nick (8 december 2026). Niet onderzocht en niet op een Chromebook bekeken.

**Tests:** `tests/verhaal-scherm.test.ts`, acht nieuwe: alleen de omslagen van hoofdstuk 3, 4, 5 en 7 hebben een tandwiel; het is donker als de machine wakker is; een schermlezer hoort het; de knop staat er alleen bij een gelezen hoofdstuk met een machine; de tekst in de twee standen; "Lees nog eens" blijft de hoofdknop met Enter; een klik opent het hoofdstuk bij het blok van de machine; daar staat meteen "Hoe moeilijk wil je het?", en na het wekken komt de slotstrook.

**Voor en na:** `docs/beelden/schermafbeeldingen/2026-12-08-document-102/` (beeld 05 tot 07).

## 68. Wat je kunt kiezen, heeft een licht vlak zonder lijn; wat gekozen is, een donker vlak (8 december 2026, avond)

Beslist door Nick op 8 december 2026 (19.16 tot 19.28 uur), na het nalopen van de app op main na pull request 77; de opmerkingen staan in projectdocument 103 (K3, K4, O2, O3 en O9), de opdracht in projectdocument 104 (de regel en deel 1). **Herziet punt 66** (gekozen is de inktlijn, even dik als het kader) **en punt 5 van projectdocument 102** ("Mijn oefening van vandaag" licht als ze niet gekozen is; zie punt 70).

**De woorden van Nick:** "Kunnen de kaders ook zichtbaar zijn met de dunne lijn, zonder de inktlijn? Dan valt het beter op dat ze aangeklikt kunnen worden, nu is het gewoon tekst." (19.17 uur, over de delen op het startscherm). "Ik wil dus het witte/beige kadertje overal zonder lijn als ze niet aangeklikt zijn?" (19.22 uur). Hij wil niet dat het te veel inktlijnen worden en te druk wordt (19.16 uur). Uit twee varianten in de echte app koos hij variant 2: "Ik kies ook 2" (19.26 uur).

**De regel:**

1. **Wat je kunt kiezen en niet gekozen is:** een licht vlak, zonder lijn. Het vlak steekt net af van waar het op staat: op de pagina de roomkleur van een kaart (`--vlak`), binnen een kaart een iets donkerder beige (nieuw: `--vlak-knop`, `#F4EEE1`). Op de vraag van Nick (19.26 uur: "is de achtergrondkleur dan dezelfde als die van de lessen?"): bij de delen ja; op het tabblad Oefenen zou dat vlak onzichtbaar zijn in de kaart, daarom het tweede vlak.
2. **Wat gekozen is (een kleine knop of een tabblad):** een donker vlak (de inktkleur) met witte letters, zonder lijn.
3. **Uitzonderingen, met een reden:** een rij in de lessenlijst (punt 69) en een kaart of omslag om te kiezen (punt 70 en 77) krijgen geen donker vlak: dat is te zwaar voor zoveel inhoud, en de toetsjes, de stempels en de prenten verliezen hun kleur.
4. **Niet veranderd:** het gele etiket "Hier ben je" en "Nu bezig" op het leerkrachtscherm (dat is "hier ben je", geen keuze; projectdocument 103, K5: Nick, 19.32 uur, "Prima."), de gele tabbladen Lessen, Oefenen en Verhaal in de bovenbalk, het gele luidsprekertje, de hoofdknop, de focusring (blauw, buiten het vak).
5. **Waar:** de delen op het startscherm (deel 1 van projectdocument 104: een deel dat nog dicht is, heeft een vager vlak, de kaartkleur op 55 %, grijze letters en het slotje), de keuzeknoppen op het tabblad Oefenen (punt 70), en het leerkrachtscherm: de tabbladen (op de pagina, het vlak van een kaart), de groepen lessen en de standen in Instellingen (in een kaart, het tweede vlak). Een ingedrukte knop op het leerkrachtscherm is donker; ook de schakelaar "Proef van het verhaal uitzetten", die een knop met `aria-pressed` is. Een knop die iets doet ("Fiche", "Bekijk resultaten"), houdt de dunne inktlijn. Gezocht naar meer plekken met de lijn van "gekozen": er zijn er geen.
6. **Hoe:** de laag boven het vak (`::after` met `border: var(--ring)`), `--ring` en `--eigen-rand` zijn weg (deel 10 van projectdocument 104).

**Waarom:** minder inktlijnen. De dikke inktlijn met slagschaduw blijft de blikvanger (punt 60); "gekozen" heeft nu een eigen teken (een vlak of een etiket) dat niet met de blikvanger botst. Een licht vlak toont dat je op iets kunt klikken: de delen lazen als gewone tekst. Dezelfde regel op Lessen, Oefenen en het leerkrachtscherm: een kind leert ze een keer.

**Steunt op:** eigen keuze van Nick (8 december 2026; projectdocument 103), uit varianten in de echte app (een kladkopie van main 6176ce0). Niet onderzocht en niet op een Chromebook bekeken. Het lichte vlak haalt tegen zijn ondergrond geen 3 op 1 (ongeveer 1,1 op 1): het toont dat je kunt klikken, wat gekozen is, is het donkere vlak (14,2 op 1 wit op inkt). In de klastest bekijken of kinderen de lichte vlakken als knop herkennen.

**Tests:** `tests/gekozen-vlak.test.ts` (nieuw; vervangt `tests/gekozen-lijn.test.ts`), en aangepast: `tests/startscherm-rij.test.ts`, `tests/leerkracht-tabbladen.test.ts`.

## 69. De gekozen rij in de lessenlijst: een beige band van rand tot rand, met een streepje (8 december 2026, avond)

Beslist door Nick op 8 december 2026 (19.28 uur); projectdocument 103 (O2), projectdocument 104 (deel 2). **Herziet punt 66 voor de rij.**

**De woorden van Nick:** "Nadenken over hoe de selectiebalk eruitziet bij lessen. De manier waarop hij nu rond de les staat, oogt niet mooi. Hij komt niet tot aan de zijkanten van het kader." (19.02 uur). Uit vier varianten: "Ik ging ook voor 2 kiezen." (19.28 uur). Op zijn vraag over de eerste en de laatste rij ("Die zijn namelijk groter met afgeronde hoek") zag hij dat de kaart de band afknipt in haar eigen hoek.

- **Geen binnenmarge meer** in de lijst (was 6 px, en 4 px op een smal venster) en geen ronde hoeken op een rij: de gekozen rij loopt van rand tot rand. De kaart knipt de eerste en de laatste rij af in haar eigen ronde hoek (`overflow: hidden`). De eerste en de laatste rij zijn even hoog als de andere. De tekst staat op dezelfde plaats als voordien (de rij heeft 18 px binnenruimte in plaats van 6 + 12, en 12 in plaats van 4 + 8 op een smal venster).
- **Gekozen:** een beige band (`--band`, `#ECE3CF`) met een donker streepje van 6 px links (de inktkleur), geen lijn eromheen. De rij met "Hier ben je" houdt haar etiket; is ze ook gekozen, dan heeft ze ook de band.
- **Het streepje** staat tegen de linkerrand en houdt boven en onder 9 px vrij (rechts afgerond, 3 px). Gevraagd in 104: "Bekijk of het streepje in de hoek van de eerste en de laatste rij mooier recht blijft (iets van de rand af); kies wat het rustigst oogt en toon het." Getoond, telkens op de eerste en de laatste rij, op beide maten (`docs/beelden/schermafbeeldingen/2026-12-08-document-104/15-hoeken-streepje-drie-varianten.png`): **a** van rand tot rand (het streepje buigt mee in de hoek van de kaart, en oogt daar als een half rond lipje), **b** 3 px van de rand af (in de hoek nog net afgeknipt), **c** boven en onder ingekort (recht in de hoek, op elke rij even lang). Gekozen: **c**, eigen keuze van Claude bij het bouwen. Wil Nick liever a, dan is dat `top: 0; bottom: 0` in `.rij-knop.is-gekozen::before`.
- **Onder de muis:** een heel licht vlak (`--rij-hover`, `#F7F2E6`), duidelijk lichter dan de band. Het vroegere `#F3EBD8` lag te dicht bij de band.
- **De focusring** (blauw, 2 px) lag in de binnenmarge van 6 px; nu ligt hij binnen de rand van de rij (`outline-offset: -2px`), zodat de kaart hem niet wegknipt. De gekozen rij met de focus houdt haar band.

**Waarom:** dezelfde gedachte als punt 68: een licht vlak dat afsteekt, zonder extra inktlijn. Het streepje maakt het duidelijk zonder de kleuren van de toetsjes en de stempels te raken. Een donker vlak (variant 3) is te zwaar voor een hele rij en de stempels verliezen hun blauw.

**Steunt op:** eigen keuze van Nick (8 december 2026); de vorm van het streepje is een eigen keuze van Claude. Niet onderzocht.

**Tests:** `tests/gekozen-vlak.test.ts` (de lijst zonder binnenmarge, de band, het streepje, hover lichter dan de band, de focusring binnen de rij); `tests/startscherm-rij.test.ts` rekent nog na dat geen titel afgekapt is op 1093 px.

## 70. Het tabblad Oefenen: het etiket GEKOZEN en keuzeknoppen als vlak (8 december 2026, avond)

Beslist door Nick op 8 december 2026 (19.20 uur: "We gaan voor C."), uit drie varianten in de echte app; projectdocument 103 (K3, K4 en O3), projectdocument 104 (deel 3). **Herziet punt 66 voor deze pagina en punt 5 van projectdocument 102.**

**De woorden van Nick:** "Nadenken over het aanduiden op het tabblad Oefenen. Het oogt wel mooier als het kader er standaard staat bij Mijn oefening van vandaag, maar hoe maken we duidelijk dat het aangeduid is?" (19.03 uur).

- **"Mijn oefening van vandaag"** heeft altijd de inktlijn met de slagschaduw, gekozen of niet. Van 8 december (pull request 77) tot deze avond had ze de lichte lijn zolang ze niet gekozen was.
- **Een gekozen kaart** ("Mijn oefening van vandaag", "Een les", "Alle letters door elkaar", "Mijn moeilijke letters") krijgt geen extra lijn, maar een donker etiket **"✓ GEKOZEN"** op de bovenrand, rechts, half over de rand (12 px boven de rand, 16 px van rechts; de inktkleur, witte typemachineletters, 13 px, hoofdletters met letterafstand, een getekend vinkje). De kaarten die niet gekozen zijn, houden hun lichte lijn. Het etiket staat er altijd en is alleen zichtbaar op de gekozen kaart, zodat er niets verspringt; voor een schermlezer zegt de knop zelf dat hij gekozen is (`aria-pressed`), het etiket is versiering. De tekst staat in `teksten.json` (`etiket.gekozen`).
- **Het etiket botst niet met de letters rechts boven in "Een les":** die staan nu 4 px lager dan de titel. Nagemeten: 9 px lucht op 1366 x 768, 4 px op 125 % (voordien zou het daar 0 px geweest zijn).
- **De keuzeknoppen** (het lesnummer, "Wat typ je?", "Hoe lang?"): geen lijn, het iets donkerdere beige (`--vlak-knop`); gekozen het donkere vlak met witte letters. Een knop die niet kan: een vager vlak en grijze letters, zonder handje. De tekst in `src/stijl.css` over de lichte lijn "te kiezen door Nick (98, deel 3b)" is weg: beslist.

**Waarom:** in variant A (zoals het was) betekende de inktlijn op deze pagina "gekozen", en had "Mijn oefening van vandaag" haar kader alleen als ze gekozen was; dat oogde minder mooi. Variant B (de dunne inktlijn rond alles wat je kiest) maakte gekozen en niet gekozen bijna niet meer uit elkaar te houden (1,5 px tegenover 2,5 px) en drukker. Variant C: minder inktlijnen, en gekozen blijft duidelijk.

**Steunt op:** eigen keuze van Nick (8 december 2026). Niet onderzocht en niet op een Chromebook bekeken.

**Tests:** `tests/oefenpagina.test.ts` (het etiket op elke kaart, alleen zichtbaar op de gekozen; "Mijn oefening van vandaag" altijd met de slagschaduw; een gekozen keuze donker; nergens geel); `tests/gekozen-vlak.test.ts`.

## 71. Het totaal van de stempels: met het stempelicoon en het getal in blauw (8 december 2026, avond)

Beslist door Nick op 8 december 2026 (19.22 uur: "Ik vond B ook het beste."), uit vier varianten in de echte app; projectdocument 103 (O10), projectdocument 104 (deel 4).

**De woorden van Nick:** "Ook de 38 stempels staat er een beetje verloren. Kunnen we dit mooier uitwerken? Misschien met een stempel icoontje erbij." (19.18 uur).

- Rechts naast "De weg naar de stad": de gezette stempel uit de lessenlijst (`stempelIcoon`, 30 px, -8 graden), dan het getal vet in de koptekst (Baloo 2, 20 px) in het blauw van een stempel (`--stempel`), dan het woord "stempels" in de leesletter, grijs (`--zacht`), zoals voordien. Bij een stempel: "1 stempel".
- **Voor een schermlezer** blijft het een zin ("38 stempels"): het getal en het woord zijn gewone tekst, het icoon is versiering (`aria-hidden`). De zin komt uit `teksten.json` (`start.stempels`, `start.stempel`) met het getal op zijn plaats, zodat een andere taal een andere volgorde kan hebben.
- **Op het tabblad Verhaal** staat geen totaal van de stempels, maar "3 van de 7 hoofdstukken gelezen". 104 vroeg dezelfde vorm "als het totaal daar staat": dat is niet zo, dus daar is niets veranderd.

**Steunt op:** eigen keuze van Nick (8 december 2026). Niet onderzocht.

**Tests:** `tests/startscherm.test.ts` (het icoon is versiering, het getal en het woord vormen de zin, het getal in het blauw van een stempel).

## 72. Dezelfde bovenbalk op het tabblad Verhaal, en een zacht streepje tussen de tabbladen en Oefenbord (8 december 2026, avond)

Gevraagd door Nick op 8 december 2026; projectdocument 103 (O1 en O8), projectdocument 104 (deel 5).

**De woorden van Nick:** "Als ik op verhaal klik, verdwijnt de titelbalk en komt er alleen een knop terug naar lessen. Eigenlijk zou de bovenkant hetzelfde moeten blijven als bij oefenen en lessen." (19.01 uur). "In de mock-up stond ook een zacht verticaal of twee verticale streepjes tussen de tabs en oefenbord. Ik vond dat wel mooi." (19.15 uur).

- **O1:** het tabblad Verhaal heeft dezelfde bovenbalk als Lessen en Oefenen (`startKop()`): het logo links; rechts de tabbladen Lessen, Oefenen, Verhaal (Verhaal geel: "hier ben je"), Oefenbord en het luidsprekertje. `startKop` en `modusTabs` kennen nu ook "verhaal". Het scherm gebruikt dezelfde kader als het startscherm (`.scherm-start`). Het past op 1366 x 768 en op 125 % zonder schuiven (punt 62; projectdocument 93, keuze 31). De titel "Het verhaal" (`verhaal.titel`) staat niet meer op het scherm; het merkje "nieuw" blijft op het tabblad Verhaal zolang er een nieuw hoofdstuk is.
- **O8:** in de mock-up "B + rust" staat **een** streepje, tussen de tabbladen en de knoppen: 1 px breed, 28 px hoog, in de lichte lijn. Zo staat het er nu ook (`.kop-streep`, versiering), op elk scherm met de bovenbalk, en alleen als er tabbladen zijn.

**Waarom:** een kind ziet op elk tabblad dezelfde balk en vindt de tabbladen altijd op dezelfde plaats. Het streepje scheidt waar je naartoe gaat (de tabbladen) van de knoppen.

**Steunt op:** eigen keuze van Nick (8 december 2026). Niet onderzocht.

**Tests:** `tests/verhaal-scherm.test.ts` (de bovenbalk met Verhaal geel, het streepje, Oefenbord en het luidsprekertje; Lessen brengt je terug); `tests/startscherm.test.ts` (het streepje, en zonder tabbladen geen streepje).

## 73. "Zoek de toets" in een beurt van de oefenpagina: de knop Start in het midden (8 december 2026, avond)

Gevraagd door Nick op 8 december 2026 (19.13 uur), met een schermafbeelding; projectdocument 103 (O7), projectdocument 104 (deel 6).

**De woorden van Nick:** "Dit is ook een raar kader, want je ziet geen toets. Misschien startknop in het midden?"

- Voor de start van een beurt stond bij "Druk op de toets die je ziet." een lege witte kaart met dikke inktlijn en slagschaduw in het midden, met de knop Start ernaast. Nu staat **de knop Start in het midden, op de plaats van de kaart**; na Start verschijnt de kaart daar.
- **Er verspringt niets:** de kaart en de knop staan op elkaar (`.stapel`), de kaart is onzichtbaar maar neemt haar plaats in (punt 12c; projectdocument 14, K20). Enter start, zoals voordien; een ingehouden Enter niet.
- **Andere blokken met een lege kaart voor de start:** er zijn er geen. In de les en bij Extra start "Zoek de toets" meteen (er is geen knop Start), en de lettercheck van een rustpunt toont meteen haar eerste letter. Alleen de eerste kaarten van een beurt op de oefenpagina wachten op Start (`metStart`).

**Steunt op:** eigen keuze van Nick (8 december 2026). Niet onderzocht.

**Tests:** `tests/oefenpagina.test.ts` (voor de start de knop zichtbaar en de kaart onzichtbaar op dezelfde plaats; na Enter omgekeerd; er komt niets bij en er gaat niets weg).

## 74. De stempelklank voorlopig uit (8 december 2026, avond)

Beslist door Nick op 8 december 2026 (19.05 uur); projectdocument 103 (O4), projectdocument 104 (deel 7). **Herziet punt 63 voor de klank.**

**De woorden van Nick:** "Stempelanimatie is tof, maar het geluid ben ik nog niet van overtuigd. We houden het geluid bij, maar halen het even uit onze tool."

- **De beweging van het stempelen blijft** (punt 63). **De klank speelt niet meer**, ook niet met het luidsprekertje aan; de stem leest dan meteen voor (ze wacht niet meer op de stempels).
- **Het bestand en de code blijven bewaard** (`src/geluid/stempel.wav`, `scripts/maak-stempelklank.py`, `speelStempelklank`). Terugzetten is een regel: `STEMPELKLANK = true` in `src/weergave/klank.ts`. De tests van de klank zetten haar aan (`KLANK.aan`), zodat de code klaar blijft.
- **De vraag welke instelling de klank volgt** (het luidsprekertje of een eigen knop; punt 1 van de vijf punten uit de bouw van projectdocument 98) vervalt voorlopig.

**Steunt op:** eigen keuze van Nick (8 december 2026).

**Tests:** `tests/stempels.test.ts` (de klank speelt niet, ook met het luidsprekertje aan; de stempels komen wel neer en de stem leest meteen); de tests van de klank zelf blijven, met de klank aangezet.

## 75. Oefenregels 2: twee regels reeksjes, een duidelijke tekst en een tip over de beweging (8 december 2026, avond)

Beslist door Nick op 8 december 2026 (19.12 en 19.16 uur); projectdocument 103 (O5, O6 en K1), projectdocument 104 (deel 8). **Bouwt verder op punt 65, wijziging 3.**

**De woorden van Nick:** "Ik zag de regel, maar de opdracht is niet duidelijk. Het lijkt alsof je de regel eerst veel gaat oefenen en dan pas woorden en een zin krijgt." (19.10 uur, over "Eerst nog een keer de R en de U. Dan echte woorden en een zin."). "Is het ook mogelijk om twee regels nog eens te doen met de letters daar in plaats van een?" en na het advies van Claude: "Zet ze er maar bij." (19.12 uur). Over de tip in les 3: "Je mag je voorkeuren gebruiken." (19.16 uur).

1. **Twee regels reeksjes:** in les 3 tot 13 begint Oefenregels 2 met twee regels reeksjes in plaats van een. De tweede regel heeft dezelfde vorm als regel A van punt 65 (wijziging 3): dezelfde twee groepjes als de eerste regel, in de volgorde 1 1 2 2 ("jnj jnj fbf fbf" na "jnj fbf jnj fbf"), zoals in Oefenregels 1. Geen nieuw groepje. Elf regels meer in de lessen (de lesinhoud telt nu 1627 items in plaats van 1616). De duur van de blokken in de lesdata is niet veranderd. **Een keuze bij het bouwen:** 104 zegt "in dezelfde vorm als de eerste en als in 100 (wijziging 3)"; gekozen is de vorm van regel A, omdat de regel zo niet gewoon dezelfde regel twee keer is en het blok dezelfde volgorde heeft als Oefenregels 1. Wil Nick liever twee keer dezelfde regel, dan is dat een verandering in de lesdata.
2. **De tekst boven het blok:** "Eerst twee korte regels met de X en de Y. Dan echte woorden." met "en een zin" waar het blok een zin heeft, en de rest van de vroegere zin erachter waar die er was. Les 3: "Eerst twee korte regels met de E en de I. Dan echte woorden. Lees ze eerst, typ ze dan."; les 6: "… Dan echte woorden met de M."; les 9: "Eerst twee korte regels met de R en de U. Dan echte woorden en een zin." Het woord "kort" is bewust: het zegt dat het niet lang duurt. De regel uit punt 65 dat geen tekst een aantal regels noemt, geldt niet voor deze tekst: het aantal klopt met het blok, en een test kijkt dat na. De langste tekst (les 3, 87 tekens) staat op een regel, op 1366 x 768 en op 125 %.
3. **De tip in les 3:** "Na de e en de i komt je middelvinger meteen terug naar je plek." (in plaats van "Lees eerst het woord. Typ het dan letter per letter."). **Een afwijking van 104:** daar staat "terug naar huis". In de lessen staat nooit "terug naar huis", want het huis is het hele toetsenbord (stijlgids, deel 9; `tests/inhoud.test.ts` bewaakt dat); "je plek" zegt hetzelfde in de woorden van de app (zoals de tip van de eindoefening in les 3: "Na de zolder altijd terug naar je plek."). Wil Nick toch "huis", dan moet die regel eerst weg.
4. **De tips van les 4 tot 13** gaan al over de beweging of de bultjes ("Hou je wijsvingers op de bultjes.", "Na de u gaat je wijsvinger terug naar het bultje."): geen enkele vraagt nog om eerst een woord te lezen. Niets te melden.

**Waarom:** eerst in blokken, dan mengen (Porter en Magill, 2010; projectdocument 99, hoofdstuk 9). Een regel van 15 tekens kost een kind van het vierde leerjaar ongeveer 15 tot 20 seconden; de tweede regel geeft de hand na het spel nog eens dezelfde beweging voor de woorden komen.

**Steunt op:** **eigen keuze** (Nick) voor het aantal, met **onderzoek** als steun voor de richting (eerst in blokken, dan mengen), niet voor het aantal: hoeveel herhaling het best is, is nergens onderzocht. In de klastest nakijken of kinderen bij die regels afhaken of ze saai vinden; dan zijn ze makkelijk weer te schrappen.

**Tests:** `tests/reeksjes-in-de-les.test.ts` (Oefenregels 2 begint met de regel "thuis, nieuw, thuis" en dan regel A; de tekst begint met "Eerst twee korte regels"; de tip in les 3; geen tip van les 3 tot 13 vraagt om een woord te lezen), `tests/inhoud.test.ts` (het aantal items).

## 76. De knop om te wekken staat onderaan bij de machine, met haar naam (8 december 2026, avond)

Beslist door Nick op 8 december 2026 (19.16 uur), op voorstel van Claude; projectdocument 103 (K2), projectdocument 104 (deel 9). **Herziet punt 67, deel 2, voor de plaats en de tekst van de knop.**

- De knop om een machine meteen te wekken stond naast "Lees nog eens", zonder naam ("Wek de machine", "Wek nog eens"). Nu staat ze **rechts in de regel van de machine, onderaan de kaart** (bij de prent, de naam en de tandwielen van de machine) en draagt ze **de naam**: "Wek de speurhond" en "Wek de speurhond nog eens" (`verhaal.wek` en `verhaal.wekOpnieuw` met `{machine}`; de app zet de eerste letter van de naam klein: "De speurhond" wordt "de speurhond"). De verborgen naam voor een schermlezer is weg: hij staat op de knop zelf.
- **"Lees nog eens"** staat alleen in zijn rij, als hoofdknop, met de getekende Enter-toets. Variant C (de Enter-toets weghalen) is niet gekozen.
- **Het past** (de terugval B was niet nodig): de knop is 44 px hoog en met "nog eens" 202 px ("Wek de ridder nog eens") tot 233 px ("Wek de speurhond nog eens") breed, zonder "nog eens" smaller; de regel van de machine is 439 px breed, op 1366 x 768 en op 125 %. Nagemeten in Chrome voor hoofdstuk 3, 4, 5 en 7: de knop eindigt op de rechterrand van de regel, en geen scherm schuift.
- **Een gevolg:** naast de knop komt de naam van de machine soms op twee regels ("De speurhond / is wakker", in twee even lange regels). Daarom is de regel van de machine nu altijd zo hoog als twee regels naam met de tandwielen eronder (80 px; op 125 % 78 px), met of zonder machine en met of zonder knop: er verspringt niets bij het kiezen van een ander hoofdstuk. Voordien was de regel 66 px; de kaart is dus 14 px hoger.

**Waarom:** de knop hoort bij de machine: wie de regel "De speurhond is wakker" leest, ziet meteen hoe hij haar nog eens wekt. Met de naam weet een kind wat de knop doet.

**Steunt op:** eigen keuze van Nick (8 december 2026). Niet onderzocht en niet op een Chromebook bekeken.

**Tests:** `tests/verhaal-scherm.test.ts` (de knop staat in de regel van de machine, "Lees nog eens" alleen; de tekst met de naam, voor elke machine; de vaste hoogte van de regel).

## 77. De gekozen omslag op het tabblad Verhaal: het etiket GEKOZEN (8 december 2026, avond)

Projectdocument 103 (K4), projectdocument 104 (deel 10): "Dezelfde gedachte als deel 3: een gekozen omslag krijgt geen inktlijn meer." Voor de omslagen liet Nick de keuze aan de bouwchat, met voor en na. **Herziet punt 66 voor de omslag.**

- Een gekozen omslag krijgt **hetzelfde etiket "✓ GEKOZEN"** als een gekozen kaart op het tabblad Oefenen (punt 70), op de bovenrand, 8 px van rechts (een omslag is smaller dan een kaart). De omslag houdt haar lichte lijn en haar maat; de titel wordt vet, zoals voordien. Het tandwiel op de omslag (punt 67) blijft.
- **Tussen de twee rijen omslagen is 18 px** (was 8 tot 12 px): het etiket van een omslag in de tweede rij steekt 12 px boven haar rand uit en komt zo niet tegen de rij erboven. Tussen de kolommen blijft het zoals het was.
- **Getoond naast een donkere band onder de omslag** (6 px in de inktkleur langs de onderrand, `docs/beelden/schermafbeeldingen/2026-12-08-document-104/16-omslagen-twee-varianten.png`). De band is iets stiller, maar bij zeven omslagen in een rooster minder duidelijk, en het is een ander teken dan op Oefenen. Gekozen: het etiket, een eigen keuze van Claude bij het bouwen: een teken voor "gekozen" op elke kaart, een kind leert het een keer. Wil Nick de band, dan is dat een kleine verandering in `src/stijl.css`.

**Steunt op:** eigen keuze (Claude, binnen de regel van punt 68 en 70). Niet onderzocht en niet op een Chromebook bekeken.

**Tests:** `tests/verhaal-scherm.test.ts` (geen inktlijn meer, het etiket op elke omslag en alleen zichtbaar op de gekozen, meer lucht tussen de rijen); `tests/gekozen-vlak.test.ts`.

**Voor en na (punt 68 tot 77):** `docs/beelden/schermafbeeldingen/2026-12-08-document-104/` (de lijst staat in `LEESMIJ.md`).

## 78. De titelprenten van 9 december in de app, zonder kleurcorrectie (9 december 2026)

Gevraagd door Nick op 9 december 2026 (5.22 en 5.26 uur): "Kunnen we de prenten nu gaan importeren in onze app? Je doet er toch geen kleurcorrecties meer op zoals voordien hé?" Opdracht: projectdocument 108. Achtergrond: projectdocumenten 105, 106 en 107 (de tekenronde, de prenten in lagen, de hoge resolutie). Bronmateriaal: `docs/beelden/titelprenten-9-december/` (met README).

- **Les 2 tot 16 hebben elk een titelprent** in `src/beelden/titelprenten/` (810 x 540, webp: het vak van 405 x 270 op dubbele resolutie). Les 2 tot 5 vervangen de prenten van 2 december (zelfde namen, nieuwe tekeningen). Les 6 tot 16 krijgen in hun lesdata het veld `titelprent` (`les-6-iedereen-thuis` tot `les-16-door-elkaar`; de lijst staat in `prentenlijst.md`, T2 tot T16). De lege vakken van les 6 tot 16 zijn weg; het mechanisme zelf (`src/weergave/prenten.ts`) is niet veranderd.
- **Geen kleurcorrectie meer.** Geen filter, tint, verloop of contrastaanpassing op de titelprenten, in de code noch in de CSS. Het oude afwerkingsscript (`scripts/afwerk-prenten.py`, projectdocument 94) wordt voor deze prenten niet gebruikt. De prenten zijn op licht, fris papier getekend en zo goedgekeurd door Nick; dat sluit aan bij punt 14 van projectdocument 90 (geen vergeeld papier meer voor nieuwe prenten).
- **De kaart op het startscherm** toont de titelprent van de les van nu. Het vak is daar breder dan 3 op 2, op een lager venster veel breder (492 x 225 op 1093 x 560), dus valt er boven en onder iets weg. Met de oude uitlijning (`object-position: 50% 30%`, meer weg van onder) vielen op een laag venster hoofden half weg in les 6 (Jef ligt op de grond), 11 (Fien hurkt op de steiger), 13 (Jef bukt) en 16 (Jef zit bij de rugzak). **Nu 50% 70%**: er valt meer weg van boven (lucht, dak, de lamp in les 15) en minder van onder. Nagekeken voor les 2 tot 16 op 1366 x 768, 1093 x 614, 1093 x 560 en 910 x 512: alle hoofden en de torens blijven in beeld. Op het laagste venster (910 x 512) komt het haar van Fien in les 2 tot net onder de bovenrand en valt de bovenkant van de wegwijzer in les 13 weg.
- **De intro** houdt haar vak van 3 op 2: daar valt niets weg. Op een lager venster wordt de prent kleiner (405 x 270 op 1366 x 768, 290 x 193 op 1093 x 614, 238 x 159 op 1093 x 560).

**Waarom:** de prenten waren de laatste plaatshouders in de lessen; met de torens die elke les groter worden, ziet een kind zonder woorden dat Fien en Jef dichter bij de stad komen (punt 64). De uitlijning op het startscherm verschuift omdat in de nieuwe prenten de figuren vaker laag in het beeld zitten, liggen of hurken; boven staat meestal lucht.

**Steunt op:** vraag en goedkeuring van Nick (de prenten, geen kleurcorrectie); eigen keuze (Claude) voor de uitlijning van 70%, getoond met voor en na. Niet onderzocht en niet op een Chromebook bekeken.

**Tests:** `tests/titelprent.test.ts` (les 2 tot 16 tonen hun prent zonder leeg vak, elk een eigen prent; het lege vak wordt getest met een les zonder prent in de test zelf), `tests/les6-9.test.ts` en `tests/les10-13.test.ts` (de titelprent heet `les-<nummer>-...`).

**Schermafbeeldingen:** `docs/beelden/schermafbeeldingen/2026-12-09-document-108/` (de intro van les 2, 6, 9, 12 en 16 en het startscherm met les 6 en 12, telkens op 1366 x 768 en op 125 %; de kaart op het startscherm voor les 6 tot 16 op 1093 x 560, voor en na).

## 79. Een prent voor les 0, les 1 en de vier rustpunten; de stad netjes uitgeknipt (9 december 2026)

Gevraagd door Nick op 9 december 2026: "We moeten nog prenten voor de rustpunten. Ook start en les 1." Hij keurde de zes prenten na drie rondes goed (6.48 tot 7.25 uur) en gaf de go om in te bouwen en samen te voegen. Achtergrond: projectdocument 109. Bronmateriaal: `docs/beelden/titelprenten-9-december/` (met README).

- **Les 0 en les 1** krijgen het veld `titelprent` (`les-0-welkom`, `les-1-thuisrij`). Ze tonen hun prent op de kaart van het startscherm. Op de intro verandert niets: les 0 begint met de strip, en de intro van les 1 heeft haar eigen opbouw (Fien en Jef met elk een ballon).
- **Een rustpunt heeft nu ook een prent.** Het type `Rustpunt` krijgt het veld `titelprent` (dezelfde map, `src/beelden/titelprenten/`), en `rustpunten.json` vult het in: `rustpunt-1-picknick`, `rustpunt-2-boomstam`, `rustpunt-3-hooibaal`, `rustpunt-4-uitzicht`. De kaart op het startscherm toont die prent, zowel als het rustpunt aan de beurt is als wanneer het kind de rij kiest. Zonder prent blijft het vak zoals voordien: Fien en Jef in lucht en gras. De schermen van het rustpunt zelf zijn niet veranderd.
- **De stad opnieuw uitgeknipt.** In de vorige uitknip bleven een witte zoom rond de torens en papier tussen de spaken van het tandwiel staan. De titelprenten met de stad (les 3, 7 en 9 tot 14) zijn opnieuw samengezet met de nette uitknip; verder is er niets aan veranderd. `docs/beelden/titelprenten-9-december/figuren/torens.webp` is vervangen.
- **Geen kleurcorrectie**, zoals in punt 78.
- **De hond staat niet op de prent van les 0**: die is er op dat moment in het verhaal nog niet (Nick, 7.02 uur). Ze verschijnt pas in les 6.

**Waarom:** met deze zes prenten heeft elke rij van "De weg naar de stad" een eigen prent: geen lege vakken meer op het startscherm. De rustpunten tonen samen de reis: thuis, langs de weg, op de boerderij, en op de heuvel met de stad voor het grijpen.

**Steunt op:** vraag en goedkeuring van Nick (de zes prenten, de nette stad, inbouwen en samenvoegen). Niet onderzocht en niet op een Chromebook bekeken.

**Tests:** `tests/titelprent.test.ts` (les 0 tot 16 tonen hun prent; de 17 lessen en de 4 rustpunten hebben elk een eigen prent), `tests/startscherm-rij.test.ts` (elke rij van elk deel toont op de kaart een eigen prent, nooit het lege vak), `tests/startscherm.test.ts` (het lege vak blijft getest, met een les zonder prent in de test zelf).

**Schermafbeeldingen:** `docs/beelden/schermafbeeldingen/2026-12-09-document-109/` (de lijst staat in `LEESMIJ.md`).

## 80. Het algoritme voor de klastest: elke poging telt mee, de nieuwste letters, en bewaren wat gericht was (9 december 2026)

Beslist door Nick op 9 december 2026. Achtergrond: projectdocument 30 (adaptief oefenen) en projectdocument 110 (de opdracht; ook in `docs/opdrachten/2026-12-09-algoritme-klastest.md`). Dit vult punt 53 (de regel voor "Mijn moeilijke letters") en punt 54 ("Extra" telt mee) aan. Er verandert niets op een scherm.

**Waarom nu:** Nick (7.26 uur): "Is het niet goed om een algoritme te doen voor klastesten? Dan kunnen we nagaan wat werkt." De klastest wacht toch op de accounts, en de metingen komen dan vanzelf in de database. Bouwen we het algoritme pas na de klastest, dan is er een tweede klastest nodig om te zien of het iets oplevert. Wel eenvoudig: alleen het hart van document 30 (A1). Hoe meer er tegelijk verandert, hoe minder we kunnen zeggen wat werkte.

- **1. Elke poging telt mee vanaf de les waar het kind nu is.** Een poging krijgt naast `les` een tweede nummer, `meetLes`: de hoogste van de eigen les en de laatste les die het kind afwerkte (`meetLesVan` in `src/logica/metingen.ts`; de laatste in `oefenLessen(...)`). Een uitzondering staat onder "Na de review": een les die het kind nog nooit afwerkte. De regel voor de moeilijke letters (`src/logica/moeilijk.ts`) leest `meetLes`, en valt terug op `les` bij een oude poging zonder dat nummer. Dat geldt voor elke poging: een les (opnieuw) doen, een rustpunt, het verhaal (blok "machine"), "Extra" en de oefenpagina.
  - **Waarom:** Nick (8.24 uur): "En wat als het kind 'opnieuw' blijft doen ipv extra oefenen omdat het extra stempels wil?" Een kind dat een oude les opnieuw doet, oefent de letters van die les. Telde dat niet mee, dan mist het algoritme net bij dat kind veel. Er is geen nieuwe grens nodig: de regel van de twee lessen (punt 53, regel 2) doet het werk. Een kind dat de les van nu opnieuw doet, leert de nieuwe letters nog: de eigen les is dan ook de les van nu, dus die letters tellen nog niet mee.
  - **Wat per les leest, blijft `les` lezen:** het slot, de stempels, de tijd en de snelheid per les op het leerkrachtscherm, en "Dagen extra geoefend". Daar verandert niets.
  - **"Extra" en de oefenpagina** houden in `les` de laatste afgewerkte les, zoals in punt 54. Hun `meetLes` is hetzelfde nummer. We hebben ze niet omgebouwd naar "eigen les in `les`": dat zou oude en nieuwe pogingen een ander nummer geven in `les`, zonder dat het iets oplevert.
- **2. "Mijn oefening van vandaag" zonder moeilijke letters: een derde op de nieuwste letters.** Heeft het kind geen moeilijke letters, dan richt de beurt een derde van de items (en van de kaarten, zie "Na de review") op de nieuwe letters van de laatste afgewerkte les die nieuwe letters heeft (`nieuwsteLetters` en `maakPlan` in `src/logica/oefenen.ts`). Alleen a tot z: geen spatie, Shift, komma of punt. Een kind van les 14, 15 of 16 krijgt dus de w en de x van les 13. Met moeilijke letters: zoals voordien, alleen die letters (er wordt niet bijgevuld als er maar een is). Na een rustpunt: zoals voordien. De andere keuzes ("Een les", "Alle letters door elkaar", "Mijn moeilijke letters") veranderen niet. Het slotscherm zegt niets over de nieuwste letters.
  - **Waarom:** zo heeft elk kind een gerichte beurt, ook een kind zonder zwakke letters (document 30, hoofdstuk 5b, punt 4: geen leeg scherm en geen "je bent klaar"). De nieuwste letters vragen het meest oefening; "eerst de moeilijke letters, anders de nieuwste" was al voorgesteld in document 75b en 77.
- **3. Elke beurt van de oefenpagina bewaart welke letters gericht waren, en waarom.** Een poging van blok "oefenen" krijgt het veld `gericht`: de letters (`letters`), de reden (`bron`: "moeilijk", "nieuwst", "rustpunt" of "niets") en `toegepast` (was de beurt ook echt op die letters gericht; nu altijd waar).
  - **Klaar voor de schakelaar per kind:** `maakPlan` kent al "niet richten". De beurt is dan nergens op gericht, maar het plan onthoudt wat het algoritme gekozen zou hebben, en de poging bewaart dat met `toegepast: false`. Niemand in de app gebruikt dat nu: de schakelaar zelf is er nog niet.
  - **Waarom:** in de klastest willen we bij elk kind zien of het algoritme de juiste letters koos, ook bij de kinderen waar het niets aan het oefenen verandert (document 78: de metingen gaan naar de database).
  - **De beurt zelf** (`beurten`, voor "ging al beter" en de bolletjes) houdt in `letters` alleen de moeilijke letters of die van een rustpunt, zoals voordien; de nieuwste letters staan alleen bij de poging.
- **Oude gegevens:** een voortgang zonder de nieuwe velden werkt. Oude pogingen krijgen geen `meetLes` en geen `gericht` en tellen zoals voorheen. Een kapotte waarde in een van de twee velden valt weg; de poging blijft.

**Na de review (9 december 2026).** Een onafhankelijke review van de tak vond twee punten; Nick besliste op 9 december dat ze aangepast worden.

- **Een les die het kind nog nooit afwerkte, telt met haar eigen nummer** (`meetLes` = `les`). De hoogste van de eigen les en de laatste afgewerkte les geldt alleen als de les al eens afgewerkt is (opnieuw doen), en bij "Extra", de oefenpagina, een rustpunt en het verhaal.
  - **Waarom:** in de stand "woord" kan een kind een les overslaan. Een kind dat ziek was bij les 5, les 8 met de klas deed en les 5 daarna voor het eerst inhaalt, leert de g en de h nog. Met het nummer van les 8 zouden die letters meteen meetellen, tegen regel 2 van punt 53 in.
  - **Hoe "ooit afgewerkt" bepaald wordt:** zoals "Extra is open" (`isExtraOpen`): de les is afgewerkt, of een keer tot het einde gedaan. Dat is dezelfde maat als "de laatste afgewerkte les". Het wordt bekeken op het moment dat het kind de les opent, en geldt dan voor de hele doorloop: ook de eindoefening van die eerste keer telt met het eigen nummer.
- **De kaarten "druk op de toets die je ziet" worden alleen gericht als dat de letters vaker toont.** Krijgen de gerichte letters bij gewoon door elkaar al een derde of meer van de kaarten, dan blijven de kaarten door elkaar, zoals voor deze wijziging. De oefenregels blijven gericht.
  - **Waarom:** met weinig kaartletters gaf "een derde uit de gerichte letters" minder dan het kind zonder richten kreeg (les 2: de d en de k gingen van 50% naar 34% van de kaarten; les 1: de f en de j van 66% naar 57%). Richten mag een letter nooit minder vaak tonen.
  - Dit geldt voor elke gerichte beurt: de nieuwste letters, de moeilijke letters en de letters na een rustpunt.

**Bewust niet in deze stap:**

- **De schakelaar per kind** (het algoritme aan of uit): die komt met de accounts, op de aparte loginpagina voor de leerkracht (Nick, 8.27 uur).
- **"Extra" bij een les richten op de moeilijke letters:** "Extra" blijft "drie kwart uit de les".
- **A2 tot A5 van document 30:** de hulp per toets afbouwen (A2), weggezakte letters (A3), de gerichte les na een rustpunt volgens de metingen (A4) en het tempo van Letterregen (A5).
- **De aanduiding voor de leerkracht** (welke letter, sinds wanneer): wacht op de accounts (document 77).

**Steunt op:** de beslissingen van Nick van 9 december 2026 en projectdocumenten 30 en 110. Niet getest met kinderen: of het algoritme de juiste letters kiest, moet de klastest tonen (daarvoor dient punt 3).

**Tests:** `tests/algoritme-klastest.test.ts`: de negen zinnen van document 110, elk als test met de zin als naam. Na de review kwamen er vier zinnen bij: de beurt na een rustpunt bewaart als reden "rustpunt" (door de echte app); het slotscherm zegt niets over de nieuwste letters; een kind van les 1 of 2 krijgt zijn nieuwe letters minstens even vaak op de kaarten als zonder richten; en een gemiste les voor het eerst inhalen telt de nieuwe letters van die les nog niet. `tests/extra-en-drie-sterren.test.ts` is bijgewerkt (een les opnieuw doen houdt `les`, en krijgt het meetnummer van de les van nu).

## 81. De kaart "Mijn moeilijke letters" na elke les bijwerken (9 december 2026)

Beslist door Nick op 9 december 2026 (10.27 uur). Achtergrond: projectdocument 111 (het naspelen met kinderen die beter worden) en projectdocument 112, hoofdstuk 3 (de opdracht; ook in `docs/opdrachten/2026-12-09-kaart-na-elke-les.md`). Dit vult punt 53 aan ("een plek en twee momenten"): de plek blijft dezelfde (`werkKaartBij`), er komen momenten bij. Er verandert niets op een scherm.

- **Nieuw:** de kaart wordt ook bijgewerkt telkens als een les, een beurt "Extra", een rustpunt of het verhaal (een machine wekken) bewaard is en het slotscherm komt. Met dezelfde functie `werkKaartBij`, met de letters van de open lessen (zoals op de oefenpagina), en daarna bewaren als de kaart veranderde (`werkKaartBijOpSlot` in `src/schermen/les.ts`).
  - **Een les en "Extra":** bij de afsluiter (het slotscherm met de stempels, of de korte afsluiter van "Extra"). Ook als de eindoefening niet gehaald is: het kind heeft dan toch getypt en het is bewaard.
  - **Een rustpunt:** bij het slot van het rustpunt ("Klaar").
  - **Het verhaal:** als de machine haar slot toont (wakker of papier op). In het verhaal bewaart alleen de machine wat het kind typte, een keer, net voor haar slot.
- **Zoals voorheen:** de oefenpagina openen en "Mijn oefening van vandaag" werken de kaart bij; de andere keuzes van de oefenpagina en de beurt na een rustpunt lezen de kaart zoals ze is. Het logboek krijgt alleen een regel als er andere letters op de kaart komen.
- **Op het scherm verandert niets.** Het slotscherm toont de kaart niet en zegt niets nieuws. Het leerkrachtscherm toont de kaart nu niet.
- **Waarom:** in het naspelen (document 111, kind J) zag de regel de zwakke letter in 75% van de lessen, maar de kaart toonde ze in 33%: de kaart werd alleen bijgewerkt als het kind de oefenpagina opende. De kaart moet bij elk kind bij zijn voor de aanduiding voor de leerkracht en voor wat er later in de database komt (document 112, stap 6 en 8).
- **Tegen:** de kaart verandert op een moment dat het kind ze niet ziet. Dat is geen probleem: het kind ziet de kaart pas op de oefenpagina, en daar werd ze toch al bijgewerkt.

**Eigen keuzes bij het bouwen:**

- **Pas als het slotscherm er staat.** De kaart wordt bijgewerkt nadat het slotscherm getekend is, niet bij elke bewaarde poging tijdens de les. Zo telt de les die net afgewerkt is mee bij "de letters van de open lessen" (de afsluiter werkt de les af), en komt er geen regel in het logboek voor een letter die halverwege een les even op de kaart zou komen.
- **Een beurt van de oefenpagina zelf** werkt de kaart op haar slotscherm niet bij: dat stond niet in de opdracht, en wie terug naar de oefenpagina gaat, krijgt de kaart daar toch bijgewerkt.
- **Wie een les halverwege stopt,** krijgt geen slotscherm en dus nog geen nieuwe kaart. Wat het kind typte, is wel bewaard en telt de volgende keer mee.

**Steunt op:** projectdocumenten 111 (kind J, voorstel 3) en 112; eigen keuze.

**Tests:** `tests/kaart-na-elke-les.test.ts`: de vijf zinnen van document 112, hoofdstuk 3, elk als test met de zin als naam, door het echte lesscherm (zin 5 door de echte app). Een kind van les 7 doet les 8 tot 16 zonder ooit de oefenpagina te openen: na elke les klopt de kaart met de regel, de zwakke e komt erop en gaat er weer af. Het slotscherm van een les is precies hetzelfde, of de kaart er nu verandert of niet.

## 82. Meer woorden en zinnen met de q en de x: woordenbank versie 5 (9 december 2026)

Beslist door Nick op 9 december 2026 (11.43 uur: "Al je voorstellen zijn goed."). Achtergrond: projectdocument 111 (het naspelen) en projectdocument 112, stap 3 (de opdracht; ook in `docs/opdrachten/2026-12-09-woorden-q-en-x.md`). Dit vult punt 45 (woordenbank versie 3) en versie 4 (de namen van les 14 tot 16) aan.

- **Waarom:** in het naspelen bleek dat de q en de x bijna nooit in de oefenregels voorkomen: de q alleen in "quiz" (les 11), de x in zes woorden en een zin van les 13. In het Nederlands staat na de q altijd een u, en de u komt pas in les 9. In les 6, waar de q nieuw is, kan dus geen woord met een q staan: woorden met een q kunnen pas vanaf les 9.
- **Wat erbij kwam** (in de woordenbank `tests/woordenbank.ts` en in de lesdata, de woorden in hun lijst en de zinnen bij de zinnen van de les):
  - **Les 9:** aquarel, aquarium, squash. Zinnen: "ik speel squash", "maak een aquarel".
  - **Les 11:** equator. Zin: "de quiz is leuk".
  - **Les 12:** quiche, aquaduct. Zin: "mama bakt een quiche".
  - **Les 13:** lynx, pixel, saxofoon, excursie, experiment, examen, box. Zinnen: "we gaan op excursie", "een pixel is heel klein", "wie speelt saxofoon".
  - **Voornamen (vanaf les 14):** Quinten, Max, Felix en Alex in `VOORNAMEN`, en in de woordenlijst van les 14 na de andere voornamen (zoals de bestaande). Geen nieuwe zinnen met deze namen.
- **Twee gewone woorden erbij in de bank:** "bakt" en "speelt" stonden niet in de woordenbank en zijn nodig voor de zinnen van les 12 en 13. Ze staan bij les 10, de vroegste les waar ze kunnen (de t). Omdat de woordenlijst van les 6 tot 13 gelijk is aan haar deel van de bank (punt 45), staan ze ook in de woordenlijst van les 10.
- **Weggelaten:** "de lynx loopt in de sneeuw" (les 13) telt 26 tekens. Een zin van les 7 tot 13 is hoogstens 25 tekens, zodat ze op een regel van extra oefenen past (`EXTRA.maxLengte`; punt 45). De zin is niet veranderd, alleen weggelaten; het woord "lynx" staat er wel in.
- **Niet veranderd:** de oefenregels, het spel en de eindoefening van de lessen. De nieuwe woorden en zinnen komen in extra oefenen en op de oefenpagina, die uit de lijsten van de les kiezen.

**Steunt op:** projectdocumenten 111 en 112 (stap 3); de vaste regels van de woordenbank (punt 45).

**Tests:** `tests/woorden-q-en-x.test.ts` (de nieuwe woorden en zinnen op hun plek, geen q voor les 9, de vier voornamen in geen zin). Tellers: de lesinhoud telt 1653 items (was 1627; `tests/inhoud.test.ts`), de woordenbank 821 woorden (was 806; `tests/les6-9.test.ts` en `tests/les10-13.test.ts`), `VOORNAMEN` 31 namen (was 27; `tests/shift-les14-15.test.ts`).

## 83. De omslagen van het verhaal en de welkomstprent met de nieuwe Jef in de app (10 december 2026)

Gevraagd door Nick op 9 december 2026 (18.10 uur); zijn keuzes per hoofdstuk staan in projectdocument 114, de opdracht in projectdocument 115. Bronmateriaal: `docs/beelden/omslagen-9-december/` (met README, pull request 85). Nummer 83 en niet 82: pull request 84 (woorden met de q en de x) gebruikt 82.

- **Elk hoofdstuk van Tokkeldorp heeft een omslag.** `omslag-1-torens` tot `omslag-7-brug` staan in `src/beelden/verhaal/` (810 x 540, webp, de maat van de titelprenten). Hoofdstuk 1 tot 3 vervangen de voorlopige omslagen (600 x 400, oude kleren en stijl); hoofdstuk 4 tot 7 krijgen in `verhaal.json` het veld `omslag`. Het mechanisme (`omslagprent` in `src/weergave/prenten.ts`) is niet veranderd. Een gesloten hoofdstuk toont nog altijd het grijze vak met het slotje.
- **De welkomstprent (Start) heeft de nieuwe Jef.** De oude Jef keek scheel; hij is op 9 december opnieuw getekend en op dezelfde plaats gezet (projectdocument 114, versie B). Vervangen: `src/beelden/titelprenten/les-0-welkom.webp` en in de bronnen van 9 december `titelprenten/les-0-welkom`, `groot/les-0-welkom` en `figuren/jef-L0`.
- **Geen kleurcorrectie** (Nick, 9 december: "Laat de kleur voorlopig maar zo."), zoals bij punt 78.
- **Een fout hersteld op de grote kaart van het tabblad Verhaal.** De prent vulde haar vak niet: de rij van het rooster (`.verhaal-prent`, `display: grid`) was zo hoog als de prent zelf (327 px bij een vak van 250 of minder). Daardoor deed `object-position: 50% 70%` niets: de prent stond bovenaan en de onderkant viel weg. Met de nieuwe omslagen, waar de figuren laag in het beeld staan, vielen zo op 1093 x 614 en lager de hoofden van Fien en Jef in bijna elk hoofdstuk weg. Nu heeft `.verhaal-prent` een rij en een kolom zo groot als het vak (`grid-template: minmax(0, 1fr) / minmax(0, 1fr)`), en werkt de afgesproken uitlijning van 50% 70% zoals bedoeld. De uitlijning zelf is niet veranderd.
  - **Waarom:** de opdracht vraagt terug te brengen wat wegvalt, zonder de uitlijning te veranderen. Dit doet allebei: het laat de bestaande regel werken.
- **Hoofdstuk 5, 6 en 7 krijgen een eigen hoogte op de grote kaart** (nieuw veld `omslagHoogte` in `verhaal.json`, de verticale object-position in procent; zonder veld geldt 70%): hoofdstuk 5 op 55%, hoofdstuk 6 op 40%, hoofdstuk 7 op 35%. Nick liet de keuze aan Claude (10 december, 5.39 uur: "Door maar wat je het beste lijkt te ogen.").
  - **Waarom:** met 70% vielen op 1093 x 614 en lager het hoofd van de ridder (7), de propeller van de verkenner (6) en de borden van de wegwijzer (5) boven weg. Geen enkele vaste waarde redt alles: lager zetten voor alle hoofdstukken brengt de ridder terug, maar dan valt de hurkende Fien in hoofdstuk 3 weg. In deze drie omslagen staat het onderwerp (de machine, de wegwijzer) hoog, in de andere staan Fien en Jef laag.
  - **De waarden:** berekend voor 70, 55, 45 en 35% op de vier vensters en nagekeken in de browser. 7 op 35%: de ridder met zijn pluim staat overal in beeld. 6 op 40%: de verkenner met zijn propeller staat overal helemaal in beeld. 5 op 55%: een midden tussen de borden van de wegwijzer (boven) en de verkenner op de grond (onder); lager valt de verkenner weg.
  - **Wat er nu nog wegvalt:** op 1366 x 768 niets. Op 910 x 512 het bovenste bord van de wegwijzer (5) half, en in hoofdstuk 7 de hond onderaan. Fien en Jef staan op alle vensters met hun gezicht in beeld, de torens ook.
- **De kleine omslagen rechts** blijven gecentreerd. Met 50% 70% verandert er bijna niets: het vakje is ongeveer even breed als de prent, er valt vooral links en rechts iets af. Op elk hoofdstuk blijven de figuren en het onderwerp herkenbaar; op het laagste venster dekt het tandwiel een stukje van Jef in hoofdstuk 4, 5 en 7.

**Steunt op:** opdracht en keuzes van Nick (projectdocumenten 114 en 115); eigen keuze (Claude) voor het herstel van het vak en voor de hoogte van hoofdstuk 5, 6 en 7, op vraag van Nick, getoond met voor en na. Niet op een Chromebook bekeken.

**Tests:** `tests/omslagen.test.ts`: hoofdstuk 1 tot 7 hebben een omslag in `verhaal.json` (met hun nummer in de naam, elk een andere); elk bestand bestaat in `src/beelden/verhaal/`; met alles open tonen de kleine omslagen en de grote kaart voor elk hoofdstuk een prent; een gesloten hoofdstuk houdt het slotje; de prent op de grote kaart vult haar vak; hoofdstuk 5, 6 en 7 hebben hun eigen hoogte en de kleine omslagen blijven gecentreerd. Geen bestaande test verwachtte dat hoofdstuk 4 tot 7 geen omslag hadden.

**Schermafbeeldingen:** `docs/beelden/schermafbeeldingen/2026-12-10-document-115/` (het tabblad Verhaal met elk hoofdstuk gekozen op 1366 x 768, hoofdstuk 4, 6 en 7 op 125 %, het welkomstscherm in Start, de grote kaart voor en na het herstel op 1093 x 614 en 910 x 512, de kleine omslagen gecentreerd en op 70%, de berekende uitlijningen 70, 55 en 45%, en de grote kaart van alle hoofdstukken op de vier vensters).

## 84. Fien en Jef op de oefenpagina in de nieuwe kleren (10 december 2026)

Gevraagd door Nick op 10 december 2026 (05.49 uur: "Als volgende stap wil ik de fien en jef vervangen die op de oefenpagina staan."); hij koos voorstel B om 06.24 uur ("B is goed."). Achtergrond en opdracht: projectdocumenten 116 en 117.

**Wat:** de oefenpagina toont een nieuwe prent `samen-oefenen.png` in plaats van `samen-zwaaien.png`: Fien houdt een leeg kaartje voor zich, Jef wijst met een open hand naar rechts, naar de kaarten. Nieuw in `src/weergave/figuren.ts`: de soort `"oefenen"` in het type `Samen`. In `src/schermen/oefenen.ts` wordt `samen("zwaaien", 320)` nu `samen("oefenen", 320)`. De lescode (`src/schermen/lescode.ts`) houdt `samen-zwaaien`; geen andere schermen veranderen, geen kleurcorrectie.

**Waarom:** de figuren op de oefenpagina droegen nog de oude kleren (grijsbeige trui met schildje, beige cargoshort). De nieuwe prent volgt de kleren A uit projectdocument 106 en het modelblad P2. Fien en Jef kijken hier naar de kijker, een uitzondering op de regel LEVEN (106): op de kaart "Mijn oefening van vandaag" kiezen zij voor het kind en spreken ze het kind aan ("Wij kozen iets voor jou.").

**Uitknippen:** het origineel uit ChatGPT (1024 x 1536, licht papier) staat in `docs/beelden/samen/samen-oefenen-origineel.png`, de transparante versie op dezelfde maat in `docs/beelden/samen/samen-oefenen.png`, de scripts in `scripts/knip-samen-oefenen/`. Het papier aan de rand gaat weg, ook tussen de staart en het hoofd van Fien en tussen de broekspijpen van Jef, en de witte stukjes tussen de lokken aan de buitenrand van het haar van Fien. Het kaartje, de ogen, de tanden, de koordjes, de sokken en de witte glanslijnen midden in het haar blijven staan. De versie van 720 hoog is gemaakt zoals in `scripts/maak-figuren.py` (samen()); "oefenen" staat nu ook in de lijst `SAMEN` van dat script.

**Nagekeken op 1366 x 768 en 125 % (1093 x 614):** de ballon blijft boven de figuren, er verspringt niets, de voeten staan op dezelfde lijn als voordien (onderkant 741 px op 1366 x 768, zoals de oude prent), de open hand van Jef blijft ruim links van de kaarten (287 tegenover 346 px). De nieuwe prent is iets smaller dan de oude (534 tegenover 577 px breed op 720 hoog).

**Steunt op:** keuze van Nick, 10 december 2026. Niet op een Chromebook bekeken.

**Tests:** `tests/samen-oefenen.test.ts`: de prent staat bij de andere prenten van Fien en Jef samen; `samen("oefenen")` toont ze als hele figuur; de oefenpagina toont ze en de lescode houdt de zwaaiende prent.

**Schermafbeeldingen:** `docs/beelden/schermafbeeldingen/2026-12-10-document-117/` (de oefenpagina voor en na, op 1366 x 768 en op 125 %).

## 85. De losse figuren en de prenten samen in de nieuwe kleren (11 december 2026)

Gevraagd door Nick op 11 december 2026 (05.16 uur: "Doe maar de 10 tekeningen. [...] De spelstrook is voor een volgende ronde."). Tekenronde: projectdocumenten 118 en 119; opdracht: projectdocument 120. De bestanden zijn klaargemaakt in de projectchat met `scripts/maak-figuren.py` (opnieuw gedraaid bij de bouw: dezelfde uitvoer).

**Wat:**
- **De tien losse houdingen zijn nieuw getekend** in de nieuwe kleren: duim, blij, trots, aanmoedigend en nadenkend, voor Fien en voor Jef (`docs/beelden/figuren/`, `src/beelden/<kind>-<houding>.png`).
- **"trots" is nu een vuist in de lucht**, met de andere hand op de heup.
- **Zwaai komt uit de welkomstprent:** `fien-L0` en `jef-L0` B (punt 83) zijn de nieuwe `fien-zwaai` en `jef-zwaai`, zonder nieuwe tekening.
- **De drie prenten samen zijn nieuw:** zwaaien (lescode), wijzen (intro) en trots (slotschermen, reispas, slot van de oefenpagina), en daarmee ook het bovenlijf `samen-trots-lijf`. Op de prent trots steken ze allebei een duim omhoog. Samen met `samen-oefenen` (punt 84) dragen nu alle prenten samen de nieuwe kleren.
- **De spelstroken houden voorlopig de oude figuren.** De oude zwaaifiguren staan apart als `src/beelden/fien-strook.png` en `jef-strook.png` (297 x 720 en 277 x 720); `src/spellen/strook-basis.ts` en `src/spellen/beek-strook.ts` gebruiken die. `FIEN_BREEDTE` en `JEF_BREEDTE` blijven, want ze horen bij die oude figuren.
- Verder verandert er niets: geen andere schermen, geen kleurcorrectie. In `src/weergave/figuren.ts` en `scripts/maak-figuren.py` is alleen de uitleg bijgewerkt.

**Waarom:** Nick wil de figuren in de oude kleren (grijsbeige trui met schildje, beige cargoshort) vervangen. De nieuwe figuren volgen de kleren A uit projectdocument 106, zoals de welkomstprent en `samen-oefenen`. Trots moest duidelijk anders zijn dan duim (beslissing F2 in projectdocument 119). De spelstrook komt in een volgende tekenronde; tot dan blijft ze precies zoals ze was.

**Nagekeken op 1366 x 768 en op 125 % (1093 x 614),** voor en na, met dezelfde woorden op beide (vaste toevalsgetallen): Goed zitten, de typregels van les 1, de intro van les 1, het slotscherm van een geslaagde les, het slot van extra oefenen, het slot van een beurt op de oefenpagina, de lescode, de start van een rustpunt, de reispas, de toetsenbordcheck en de spelstroken van les 1 (beek) en les 3 (dijk).
- Er verspringt niets in de hoogte: elke figuur heeft dezelfde bovenkant, onderkant en hoogte als voordien. De nieuwe figuren zijn wel iets smaller (bv. samen wijzen 135 in plaats van 160 px breed op 1366 x 768, samen trots 254 in plaats van 286 px); ze blijven gecentreerd op hun plaats.
- De tekstballonnen blijven boven de figuren en staan op dezelfde plaats. Alleen bij de intro schuiven de twee ballonnen naast samen wijzen elk ongeveer 12 px naar binnen, mee met de smallere prent; bij de lescode schuift de ballon 4 px naar links.
- De bovenlijven staan op hun lijn (onderkant 2 px boven de onderkant van de lijn, zoals voordien).
- De spelstroken zijn pixel voor pixel gelijk aan voordien.

**Op te merken:**
- De losse `fien-trots` en `jef-trots` worden nu nergens getoond: het wekscherm van een machine gebruikt `samen-trots-lijf` (slotscherm, `samenPrent` in `src/blokken/oefenscherm.ts`). Bij trots meet het script de lengte tot de top van de vuist, dus het hoofd is daar iets kleiner; niet aangepast, omdat de figuur niet getoond wordt (projectdocument 120).
- De kleine tekeningen op de kaartjes van Goed zitten (voeten plat, rug recht, schouders los) dragen nog de oude kleren; ze hoorden niet bij deze ronde.
- De haarkleur van de nieuwe figuren is iets roder en donkerder dan in de rest van de app (projectdocument 120); later te vergelijken.

**Steunt op:** keuze van Nick, 11 december 2026; projectdocumenten 118 tot 120. Niet op een Chromebook bekeken.

**Tests:** geen nieuwe of aangepaste test; geen bestaande test legde de afmetingen van de oude figuren vast. Alle tests en de build slagen.

**Schermafbeeldingen:** `docs/beelden/schermafbeeldingen/2026-12-11-document-120/` (elk scherm voor en na, op 1366 x 768 en op 125 %).
