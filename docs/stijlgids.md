# Stijlgids

De ontwerpregels voor elk scherm van de typcursus (beslissingen K15 tot K21, K26, K27 en K28). Een nieuw scherm volgt deze regels. De waarden staan op een plaats in de code: bovenaan `src/stijl.css`, als CSS-variabelen. Pas je daar een kleur aan, dan verandert ze overal.

Bij elke regel staat waarop ze steunt:

- **onderzoek**: er is onderzoek, met de bron erbij;
- **andere cursussen**: andere typcursussen doen het ook zo;
- **eigen keuze**: onze eigen keuze, te toetsen in de klastest.

De volledige bronnenlijst staat in projectdocument 13 (onderzoeksagenda) en 14 (functies van de app) van het claude.ai-project "Typcursus azerty".

## 1. Rust

- **Hoeveel er mag bewegen, hangt af van wat het kind doet** (Nick, 5 december 2026; projectdocument 93, keuze 10, 21, 22, 26 en 27; beslissingen, punt 60). Tot dan gold overal "er beweegt niets".
  - **Tijdens het oefenen** (het kind typt: oefenregels, "Zoek de toets", extra oefenen, het dictee): er beweegt niets, behalve de toets en de vinger die oplichten.
  - **In een les, buiten het typen** (intro, uitleg, slotscherm): weinig beweging mag. Een beweging tegelijk, kort (een paar seconden), ze stopt vanzelf, het kind kan ze opnieuw starten, en nooit terwijl het kind nog leest (K28).
  - **In een spel tijdens een les** (de stroken): de prent of de strook mag bewegen; de letters die het kind typt en het toetsenbord staan stil.
  - **Op het tabblad Spelletjes** (later): alles mag bewegen.
  - **De instelling "minder beweging" van het toestel geldt altijd** (`prefers-reduced-motion`): dan beweegt er niets, ook niet in spelletjes. Geen knop in de app.
- **Wat er vandaag beweegt** (alles valt onder "minder beweging"; `tests/minder-beweging.test.ts` houdt de lijst bij): de korte overgang van 180 ms hieronder, het toverspoor en de opwindsleutel met haar gloed op het wekscherm (deel 13), en het stempelen op het slotscherm van een les (deel 17). Met "minder beweging" klinkt ook de stempelklank niet. Een vangnet als laatste regel van `src/stijl.css` zet dan elke animatie en overgang uit, ook van wat later gebouwd wordt; beweging uit de code vraagt het zelf na (`minderBeweging()`). Het stempelen loopt een keer en is niet opnieuw te starten: het is een beloning, geen uitleg (keuze 35). De stroken van de spelletjes in een les staan nog stil; beweging in de strook mag, maar is niet gebouwd.
- Niets verspringt: elk oefenscherm heeft vaste zones, en wat later verschijnt, staat er van bij het begin en neemt zijn ruimte al in (beslissing 12c).
- Verschijnen en aangaan (de Enter-regel, "Wacht op de lamp.", de lamp, een raam, een nieuwe letter op de kaart) gebeurt met een korte, rustige overgang van 180 ms, en meteen als het toestel om minder beweging vraagt. Tijdens het oefenen is dat de enige beweging.
- Tijdens het oefenen zijn er geen animaties: niets schudt, wiebelt, knippert, springt of schuift. Een fout zie je doordat de cursor blijft staan en de juiste toets en vinger even sterker oplichten.
- Fien en Jef staan stil. Ze veranderen alleen van houding bij de start (zwaaien) en op het einde (duim omhoog of aanmoedigen), nooit bij elke toets of fout.
- Een spel heeft een vaste prent: de strook onderaan de kaart (deel 11). Het decor verandert nooit. De vooruitgang staat in de strook zelf: er komt per goede toets een stuk bij (bijvoorbeeld een stapsteen), vandaag zonder beweging (de regel hierboven laat beweging in de strook toe, nooit in de letters of het toetsenbord). In een spel mag er ook iets weggaan: in les 6 ligt het laken per goede toets een stapje verder van de koffer. Het verspringt, het schuift niet: er is geen overgang (deel 11). Wat het kind typt, staat nooit in de prent.

**Waarop steunt dit? Onderzoek.** Versiering die niets met de leerstof te maken heeft, leidt af en doet minder leren (het "seductive details"-effect):

- Rey (2012), A review of research and a meta-analysis of the seductive detail effect, Educational Research Review 7(3).
- Sundararajan en Adesope (2020), Keep it coherent: a meta-analysis of the seductive details effect, Educational Psychology Review 32.
- Wong en Adesope (2021), Meta-analysis of emotional designs in multimedia learning, Educational Psychology Review 33: meer motivatie bij stilstaand dan bij geanimeerd materiaal.

Kanttekening: dat onderzoek gaat over leren uit tekst en uitleg, niet over typen. Of het ook voor een typcursus geldt, toetsen we in de klastest.

## 2. Kleuren

| Wat | Kleur | Variabele |
|---|---|---|
**Sinds 4 december 2026: stijl B, Stripalbum (deel 17).** Tot dan was de kaart wit met een rand van 1 px, en waren de knoppen blauw (`--accent`). De achtergrond is dezelfde gebleven.

| Wat | Kleur | Variabele |
|---|---|---|
| Achtergrond (havermout) | `#F6F1E9` | `--achtergrond` |
| Kaart | `#FFFDF7` | `--vlak` |
| Tekstballon, letterkaart, toets | `#FFFFFF` | `--wit` |
| Tekst en inktlijn | `#1B2A4A` | `--tekst`, `--inkt` |
| Secundaire tekst | `#4A5A78` | `--zacht` |
| Nog dicht, kleine bijschriften | `#66728A` | `--dicht` |
| Getypte letters in een oefenregel | `#8A96AA` | `--vaag` |
| Hoofdknop (terracotta) | `#B94A2F` | `--knop` |
| Vertelkader, en klein voor "hier ben je" en "nieuw" (deel 17) | `#FFE08A` | `--kader` |
| Lichte lijn rond een grote kaart (de inktkleur op 18 %) | `rgba(27, 42, 74, 0.18)` | `--lijn-licht` |
| Stempel (blauwe inkt) | `#2F5DA8` | `--stempel` |
| Stippellijn in een lijst | `#C9BFA8` | `--stippel` |
| Rand van een toets, lijn onder een figuur | `#CFC5AE` | `--rand-knop` |
| Zachte scheiding in een tabel | `#DDD3BD` | `--rand` |
| Focusring van een knop, Enter die wacht | `#1F5FBF` | `--accent` |

Waarop steunt dit? **Eigen keuze** (Nick, uit drie voorstellen, 4 december 2026; projectdocumenten 83 tot 85), te toetsen in de klastest.

### Vingerkleuren (palet C)

| Vinger | Vol | Licht |
|---|---|---|
| Wijsvinger | `#1F5FC8` | `#D6E4FA` |
| Middelvinger | `#F0A030` | `#FCE6C4` |
| Ringvinger | `#2E9D63` | `#D3EEDF` |
| Pink | `#C9A3F0` | `#F1E7FC` |
| Duim | `#8A94A6` | `#E3E7EE` |

**Waarop steunt dit? Onderzoek (een nabootsing), door Nick gekozen na een vergelijking van drie paletten.**

- We bootsten na hoe kinderen met een rood-groenzwakte de kleuren zien, met de simulatiematrices van Machado, Oliveira en Fernandes (2009, IEEE Transactions on Visualization and Computer Graphics 15(6)) voor deuteranopie en protanopie. Het verschil tussen twee kleuren maten we in CIELAB.
- In het palet van het eerste prototype (Okabe en Ito, Color Universal Design, https://jfly.uni-koeln.de/color/) vielen ringvinger, pink en duim voor rood-groenzwakke kijkers bijna samen: het kleinste verschil, tussen pink en duim, was ongeveer 7.
- In het eerste ontwerp van K19 vielen wijsvinger en pink voor roodzwakke kijkers bijna samen (ongeveer 13).
- In palet C is het kleinste verschil ongeveer 25 (deuteranopie) en 28 (protanopie).
- Het blijft een nabootsing, geen test met kinderen: te controleren in de klastest.

**Kleur draagt nooit alleen de boodschap.** Het onderscheid zit ook in:

- de plaats van de vinger op de getekende hand;
- vol tegenover licht, en een dikkere omtrek rond de vinger die moet typen (de volle pinkkleur is licht, dus kleur alleen is daar te weinig);
- de zin in woorden boven het toetsenbord ("Typ de k met je rechtermiddelvinger").

## 3. Lettertypes

- **Andika**: alles wat kinderen lezen en typen (oefenregels, letters op toetsen en stenen). De kleine l heeft altijd een staartje (variant cv39, `font-feature-settings: "cv39" 1` op `:root`), zodat ze niet op een grote I of een streepje lijkt (beslissingen, punt 25).
- **Andika, gewone dikte (400)**: lopende tekst, dus alles in een tekstballon en de zinnen van een intro.
- **Andika, vet (700)**: alleen waar het iets aanduidt: de opdracht bovenaan, "Vandaag leer je ...", korte meldingen zoals "Wacht op de lamp.", de hulpzin boven het toetsenbord, de les van nu in de lijst, en de letters op toetsen en kaarten. Nooit dikker dan 700. Een titel in de lijst van de lessen is gewoon (400).
- **Baloo 2** (500, 600 en 800; de trap staat in deel 18): koppen, knoppen, de bovenbalk en korte labels van de app. Tot 4 december 2026 was dat Nunito (deel 17). In Baloo 2 lijken de grote I en de kleine l op elkaar: daarom staat een letter die het kind moet lezen of typen altijd in Andika.
- Waarom niet alles vet: bijna alle tekst stond in Nunito 700 en de opdracht in 800. Nick vond dat "heel vet en druk" (28 november 2026). Vet is voor wat moet opvallen, niet voor alles.
- **Courier Prime, vet (700), in hoofdletters** (`--etiket`, klasse `.etiket`; sinds 8 december 2026, deel 17): alleen voor korte etiketten uit de wereld van het verhaal: op een prent ("LES 4", "RUSTPUNT 1"), bij de stempels ("REISPAS · LES 4"), in het verhaal ("HOOFDSTUK 3") en op de oefenpagina ("FIEN EN JEF KIEZEN VOOR JOU"). Het nummer staat zonder nul ervoor. Niet in de lijst van de lessen, en nooit voor wat een kind moet lezen om verder te kunnen. Minstens 13 px. In de tekst van de pagina staat het etiket in gewone letters ("Les 4"); de hoofdletters zet de stijl, zodat een schermlezer het als een woord leest.
- De lettertypes zitten in de repository (`src/lettertypes/`), alleen de Latijnse tekens. Geen Google Fonts, geen CDN. Alle drie vallen onder de SIL Open Font License; de licentieteksten staan in dezelfde map.
- De huidige oefenregel is ongeveer 48 px groot.

Waarop steunt dit? **Eigen keuze.** Andika is door SIL ontworpen voor beginnende lezers (duidelijke a, g, l en I); er is geen effectstudie die we kennen. Te toetsen in de klastest.

## 4. Kaarten, knoppen en tekstballonnen

**Sinds 8 december 2026 geldt de trap in de lijnen van deel 17 ("De trap in de lijnen, gekozen en het geel"); wat je kiest, volgt de regel van "gekozen" (deel 17, sinds 8 december 2026, avond).** In het kort:

- Kaart die de blikvanger is (de grote kaart van het startscherm, van de oefenpagina en van het verhaal, een slotscherm): kaartkleur, inktlijn van 2,5 px, slagschaduw, hoeken van 12 px. Hoogstens twee dikke lijnen met slagschaduw per scherm: deze kaart en de hoofdknop.
- Grote kaart waar niets op te klikken valt (de lijst van de lessen, de balk van de oefenpagina, een paneel van het leerkrachtscherm): kaartkleur, een lichte lijn van 1 px (`--lijn-licht`), geen schaduw (`.kaart-licht`).
- De kaart van een oefenscherm in een les of een rustpunt: kaartkleur met de inktlijn van 2,5 px, zonder schaduw (deel 17, niet gewijzigd op 8 december).
- Hoofdknop: terracotta met witte tekst, inktlijn en slagschaduw, op elk scherm, ook met het toetsenbord erop (deel 17). Een per scherm.
- Tweede knop en gewone knop ("Nog eens", "Nog eens horen", "Terug naar les 4", "Oefenbord", "Opnieuw", de knoppen van de bovenbalk en van het leerkrachtscherm): wit, een dunne inktlijn (`--lijn-knop`, 1,5 px in de volle inktkleur), geen schaduw. De tweede knop is alleen groter. Tot 8 december had de tweede knop de dikke lijn met slagschaduw en de gewone knop een inktlijn van 2 px.
- Wat je kiest (een deel, een tabblad, een keuzeknop, een groep of stand op het leerkrachtscherm): een licht vlak zonder lijn; gekozen een donker vlak met witte letters (deel 17). Een gewone knop die iets doet, houdt de dunne inktlijn.
- Knoppen zijn minstens 38 px hoog; de hoofdknop minstens 48 px.
- De knop Verder of Start: de hoofdknop met de Enter-toets erin getekend ("Verder" en daarnaast het toetsje "Enter ↵"). Enter en de knop doen hetzelfde (K27, deel 10).
- Focus (toetsenbordbediening): een ring van 3 px in `--tekst`, op 3 px afstand (`outline` met `outline-offset`). Rond een knop is de ring blauw (`--accent`, 2 px) en staat hij verder af (4 px, en 7 px bij een knop met slagschaduw): zo lijkt hij niet op een tweede inktlijn. De ring verandert de vorm of de maat van de knop niet.
- Tekstballon: wat Fien en Jef zeggen staat in een witte ballon met afgeronde hoeken (22 px), een inktlijn van 2,5 px en een staartje met dezelfde lijn dat naar het figuurtje wijst.
- Tekst in een tekstballon: overal even groot (`--ballon-tekst`, 21 px op een Chromebook, nooit kleiner dan 16 px). Dat geldt voor de doelzin, de tip naast de oefenregels, wat Fien en Jef zeggen in de intro en op het startscherm. Een opdracht of uitleg in een ballon (`.grote-tekst`) is groter. Kleiner is Andika in gewone dikte te fijn om vlot te lezen (Nick, 28 november 2026).

Waarop steunt dit? **Eigen keuze.**

## 5. Schermtoetsenbord en handen

- Belgisch AZERTY: drie letterrijen en de spatiebalk. Geen cijferrij, geen F-toetsen.
- Elke toets heeft onderaan een streep in de vingerkleur.
- Geleerde toets: wit met een donkere letter. Niet geleerde toets: vaag (`#EFEAE2`, letter `#A39B8F`).
- De toets die moet komen: lichte vingerkleur als achtergrond en een ring in de volle vingerkleur.
- Bultjes op f en j.
- Randtoetsen (Tab, zoektoets, Shift links en rechts, Enter in twee delen) zijn vaag en zonder opschrift. Uitzondering: moet het kind op Enter drukken om verder te gaan, dan licht de Enter-toets op, met opschrift.
- **Alleen in "Toetsenjacht" (les 0)** zijn Shift (links en rechts), Enter en Backspace echte toetsen: wit, met hun naam erop en de streep van de pink (paars). De Backspace-toets ligt in de cijferrij; alleen in deze stap staat die ene toets erbij, rechts boven Enter. De kaart is in deze stap dus iets lager. Er komt geen cijferrij bij (`toonNaamtoetsen`).
- **Een toets die het kind indrukt (les 0):** ze licht een halve seconde op in de volle kleur van de vinger, met een wit opschrift, en dooft dan (`lichtOp`). In "Voel de bultjes" blijven de twee toetsen branden tot ze allebei gevonden zijn. In les 1 tot 5 licht een ingedrukte toets niet op: alleen de toets die moet komen is aangeduid. Zie beslissingen 12u en 12x.
- Links en rechts een getekende hand: vier afgeronde vingers, een handpalm die naar onder smaller wordt en een duim die schuin naar de spatiebalk wijst. Eerst alle vormen met alleen een omtrek, daarna dezelfde vormen gevuld erbovenop, zodat er geen lijnen door de hand lopen.
- De vinger die moet typen krijgt de volle vingerkleur en een dikkere omtrek, de andere de lichte kleur.
- **De hulpzin** staat boven het toetsenbord, vlak onder de witte kaart: "Typ de k met je rechtermiddelvinger" of "Druk de spatiebalk in met je duim". Andika vet (700), op een regel, met een stip in de vingerkleur. De regel houdt altijd zijn hoogte, ook leeg. Onder het toetsenbord zag Nick de zin niet (beslissingen 12w).
- **Terug naar je plek** staat alleen in de hulpzin ("Dan terug naar de d."). De toets in de woonkamer krijgt geen rand: op het toetsenbord licht alleen de toets op die moet komen (beslissingen 12x).
- **In les 0 tot 5 is de hulp altijd zichtbaar:** de doeltoets en de vinger lichten op voor het kind typt. Later bouwen we dat traag af, met een hulpknop (K17, nog niet gebouwd).

**Waarop steunt de zichtbare hulp? Onderzoek, met een eigen keuze erbovenop.** Bij volwassenen leert minder feedback soms beter; bij kinderen is daar geen steun voor:

- Sullivan, Kantak en Burtner (2008), Motor learning in children: feedback effects on skill acquisition, Physical Therapy.
- Goh, Kantak en Sullivan (2012), Research Quarterly for Exercise and Sport.
- van der Veer e.a. (2022), systematic review in PLOS ONE: geen steun voor minder feedback bij kinderen.
- Yechiam, Erev, Yehene en Gopher (2003), Human Factors: na een typcursus vallen mensen terug op kijken. Daarom bouwen we de hulp later wel af.

Er is geen studie bij kinderen over schermtoetsenborden. Hoe lang de hulp zichtbaar blijft, is dus een **eigen keuze**, te toetsen in de klastest.

Kleurstrepen per vinger en getekende handen: **andere cursussen** doen dat ook (zie projectdocument 02 en 06).

## 6. Opbouw van de schermen

- **Startscherm (sinds 4 december 2026, deel 17):** een bovenbalk over de hele breedte (kaartkleur, inktlijn eronder) met links het logo (twee toetsen F en J met "Fien en Jef" en "fijn en juist", in HTML) en rechts samen de tabbladen Lessen, Oefenen en Verhaal, de knop Oefenbord en het luidsprekertje voor voorlezen; niets meer (deel 18). Tot 4 december stonden er ook "Tokkeldorp · leer tokkelen met tien vingers" onder het logo en de startzin met de slogan. Links een grote kaart (500 px, slagschaduw) met de titelprent van de les van nu, een etiket "LES 4" in typemachineletters (deel 17; tot 8 december een geel etiket), de titel, de nieuwe letters en de hoofdknop "Verder met les 4". Rechts "De weg naar de stad" met het totaal van de stempels, een tabblad per deel en een kaart met een rij per les: het nummer, de titel, de nieuwe toetsen als kleine toetsjes en helemaal rechts de stempels. Een klik op een rij toont die les op de grote kaart; alleen op de kaart start je iets (deel 19). Tot 4 december: links Fien en Jef met een tekstballon, rechts de kaart "Verder waar je was" en de lijst "Alle lessen".
- **Typscherm:** bovenbalk met de knop "Lessen", in het midden "Les 2 · Oefenregels 1" met een balkje per blok, rechts het luidsprekertje voor voorlezen. Links een stilstaand figuurtje met een korte tip in een tekstballon. In het midden een witte kaart met de oefenregels. Onderaan het toetsenbord met de handen.
- **Oefenkaart (zoek de toets, de lamp, de stappen van Start, "Klaar voor de start"):** dezelfde bovenbalk, en een witte kaart met vaste zones: de opdracht groot bovenaan (met de toets getekend in de zin), de prent of het signaal in het midden, Fien en Jef er vlak links naast met hun tekstballon. Bij de lamp staat de knop Start onder de lamp; bij "Licht aan" komt de knop Verder op het einde op de plaats van de opdracht.
- **Praatscherm (K27: de intro):** Fien en Jef, hun tekstballon en de prent staan als een groep in het midden van de kaart, de knop er vlak onder (`oefenscherm(ctx, { opbouw: "midden" })`). Zie deel 10.
- **De intro met de titelprent (projectdocument 39, V2; vanaf les 2):** links een vast vak van 405 x 270 (3 op 2), met eronder "Les 2", de titel van de les en de nieuwe toetsen, en daaronder een regel voor de openingszin van het verhaal. Rechts de tekstballon, met de knop "Tokkelen maar!" er vlak onder. Fien en Jef staan in het vak. Zonder prent toont het vak lucht en gras met de prent "samen wijzen" erin, zonder tekst. Het vak en de regels hebben altijd dezelfde plek en maat. Les 0 (het huis) en les 1 (twee ballonnen) houden hun eigen intro.
- **Een strook van de strip (projectdocument 39, V8 en V11):** een kaart in de kleur van albumpapier, zonder toetsenbord, met drie vierkante prenten (392 x 392) of twee liggende (598 x 399) naast elkaar en de knop Verder eronder. Elke prent heeft een dunne donkere kader. Het vertelkader (lichtgeel, linksboven) en de tekstballonnen (wit, met het staartje naar beneden, links of rechts naargelang wie spreekt) zet de app erbij. Vandaag beweegt er niets in een strook van de strip (mag wel, weinig: deel 1).
- **Slotscherm (K27 fase 2: het einde van een les, het einde van extra oefenen, de vraag om verder te gaan):** Fien en Jef groot in het midden, hun zin in een tekstballon erboven, de knoppen even breed eronder (`slotscherm()`). Het toetsenbord is weg en de kaart vult het scherm.
- **Toetsenbordcheck:** dezelfde bouwsteen als een slotscherm (`slotscherm()`), met het toetsenbord erbij: Fien in het midden, wat ze zegt in een tekstballon erboven, de toets of de uitleg ernaast, de knop Verder eronder.
- **Voortgang (K20):** een dunne, grijze balk langs de onderrand van de witte kaart, met rechts klein de teller. Geen vingerkleur. Een spel heeft geen balk: daar toont de strook zelf hoe ver je bent (deel 11).
- **Spelscherm (het spelsjabloon, deel 11):** dezelfde bovenbalk, een witte kaart met bovenaan de opdracht, in het midden groot wat het kind typt, links de doelzin in een tekstballon, en onderaan de strook: de prent van het spel (1270 op 230), die ook de vooruitgang toont. Onder de kaart het toetsenbord met de handen. Krimpt de prent op een lager scherm, dan krimpt de kaart mee.
- Alles past op een Chromebook van 1366 x 768 zonder scrollen (zie beslissing 12b). Is het venster groter, dan schaalt het hele scherm mee als een dia (deel 10, "Schalen als een dia").

Waarop steunt dit? **Eigen keuze** (startscherm per deel, een kaart "Verder waar je was"). Extra oefenen bij een les: **andere cursussen** bieden ook extra oefening (Typing.com, Keybr).

## 7. Prenten

- **Tekenstijl: de klassieke Belgische klare lijn** (projectdocument 37, T1, sinds 30 november 2026): een dunne inktlijn met kleine onregelmatigheden, egale vlakke kleuren zonder verloop of glans, gedempte drukkleuren op licht papier (zie de regel over licht papier hieronder), natuurlijke verhoudingen. Geen clipart-look (dikke gelijke lijnen, felle kleuren). Fien draagt in Tokkeldorp twee staartjes (T9).
- Fien en Jef komen uit twee houdingenbladen in `docs/beelden/houdingen/` (een per kind, vijf houdingen, transparante achtergrond). `scripts/knip-houdingen.py` knipt ze in twaalf losse bronprenten in `docs/beelden/figuren/` (zwaai, duim, blij, trots, aanmoedigend, nadenkend; trots is dezelfde prent als duim). `scripts/maak-figuren.py` maakt er de prenten voor de app van in `src/beelden/`. De oudere bladen (`fien-en-jef-modelblad.png`, `fien-en-jef-zes-houdingen.png`) blijven als geschiedenis in `docs/beelden/`.
- **Fien en Jef samen** (projectdocument 37, T13): drie prenten in `docs/beelden/samen/` (zwaaien, wijzen, trots), ook gemaakt met `scripts/maak-figuren.py`. Op die prenten staat **Fien links en Jef rechts**, zoals de F links en de J rechts op het toetsenbord (sinds 30 november 2026; zie docs/beslissingen.md, 23 en 24). Ze kijken recht naar de kijker, met het lichaam naar voren of een beetje naar elkaar toe, nooit van elkaar weg. Die regel geldt voor elke prent waarop ze samen staan. Ze staan waar Fien en Jef als groep in het midden staan: het startscherm (zwaaien), de intro (wijzen: Fien wijst naar links, weg van Jef) en een slotscherm (zwaaien bij een vraag, het bovenlijf met een duim bij een geslaagde les). In de vaste zone naast een oefening en bij aanmoedigen blijven de losse figuren.
- **De prenten van de strip** staan in `src/beelden/strip/`, de titelprenten in `src/beelden/titelprenten/`. De lesdata noemt de naam van het bestand, zonder extensie. Een prent heeft nooit tekst, ballonnen of een kader: die zet de app erbij (projectdocument 37, T7). Vraag per prent een rustige, lege zone bovenaan (de lucht) voor de teksten, en zeg wie links en wie rechts staat. Twee formaten: vierkant (1 op 1) en liggend (3 op 2); zo hoeft er niets bijgesneden te worden.
- **Prenten staan op licht papier, niet vergeeld** (sinds 5 december 2026; beslissingen, punt 59). Papier en kleurtoon komen uit `scripts/afwerk-prenten.py`, niet uit de opdracht aan het tekenprogramma (projectdocument 81, W5). Vraag in een opdracht dus geen vergeeld papier of albumpapier: het script maakt het papier bijna wit en de kleuren zuiverder, zonder iets opnieuw te tekenen (lijnen en formaat blijven gelijk). Draai het script een keer per prent. Een prent met bewust warm licht krijgt de halve afwerking (nu alleen les 4, de ochtendzon). Het script is alleen voor prenten met papier: niet voor knipsels met een doorzichtige achtergrond en niet voor de decors van de spelstroken (die krijgen later een eigen behandeling).
- **Nieuwe prenten om uit te knippen** komen altijd met een transparante achtergrond: een effen achtergrond wegknippen geeft gekartelde randen (Nick, 30 november 2026).
- De andere prenten in dezelfde stijl (welkomprent van het dorp, houdingskaart, de eerste spelprenten voor beek, overgooien, dijk, slee en egel) staan in `docs/beelden/prenten/`. Ze worden niet in de app gebruikt.
- **Een spelstrook is een prent in drie lagen** (sinds 1 december 2026; deel 11, `docs/beslissingen.md`, 35): een decor zonder figuren, de losse stukken die erbij komen (bij "Over de beek" de stapstenen, als knipsels op een transparante achtergrond), en Fien en Jef uit `src/beelden/`. De bronprenten staan in `docs/beelden/spelstroken/`; `scripts/maak-beekstrook.py` maakt er de prenten voor de app van in `src/beelden/beek/`. Zo komen de spelstroken en de strip uit een hand.
- **Een decor voor een strook vraag je zonder mensen en zonder de stukken die erbij komen**, met alles wat belangrijk is (het doel, de plek waar het kind naartoe werkt, de plaats voor Fien en Jef) in een lage, liggende band. De strook is 1270 op 230: ze toont maar een band van ongeveer een derde van een prent van 16 op 9. Rustiger dan de strip: dezelfde klare lijn, minder details.
- **De veilige zone van een decor (regel voor elk nieuw decor, sinds 1 december 2026; beslissing 35).** De strook is niet op elk scherm even hoog: 230 op een breedte van 1270 in een venster van 1366 x 768, en ongeveer 176 op 1270 in een venster van 1366 x 600 (een Chromebook met adresbalk en tabbladen). De app vult altijd de hele breedte en laat boven en onder landschap wegvallen. Daarom:
  - **Vraag het decor in 3 op 1** (2172 x 724 in ChatGPT), liggend, zonder mensen en zonder de losse stukken.
  - **De veilige zone is een band over de volle breedte in het midden van de prent, 300 punten hoog** (van 212 tot 512 gemeten van boven; ongeveer de middelste 40% van de hoogte). Daarin staat alles wat belangrijk is: het doel in zijn geheel (het huis met dak), het pad of de plaatsen van de stukken, en de plek waar Fien en Jef staan, met hun voeten en hun hoofd.
  - **Rond de veilige zone staat alleen landschap dat mag wegvallen:** boven ongeveer 30% lucht (212 punten), onder ongeveer 30% gras of water (212 punten). Op 1366 x 768 toont de strook een band van 393 hoog (van 165 tot 559): daar zie je dus een stuk van die lucht en dat gras. De bovenste en onderste 165 punten zijn nooit te zien; ze zijn er alleen als reserve.
  - **Aan de zijkanten:** hou links en rechts ongeveer 5% (110 punten) vrij van alles wat belangrijk is. De kaart heeft afgeronde hoeken, en de tekstballonnen hangen aan de randen.
  - Voor een prompt, in een zin: "Liggende prent, 3 op 1. Alles wat belangrijk is staat in de middelste 40% van de hoogte; de bovenste 30% is lege lucht, de onderste 30% is gras of water zonder details; niets belangrijks in de buitenste 5% links en rechts."
- **Een decor zonder veilige zone** (zoals het decor van de beek nu: het huis staat tegen de bovenrand van de band, de stenen liggen onderaan) kan niet verder bijgesneden worden. Daar krimpt de prent op een lager scherm in haar geheel, en het witte kader van de kaart krimpt mee tot de breedte van de prent (deel 11). Een nieuwe versie van het beekdecor met het huis lager, binnen de veilige zone, volgt later; dan vult de strook weer in elk venster de hele breedte.
- Een prent met figuren blijft volledig in beeld: liever een kleinere, gecentreerde prent met afgeronde hoeken dan een bijgesneden prent. Een decor zonder figuren mag bijgesneden worden tot een band.
- "Over de beek" gebruikt het decor `beek-decor` (de oever links, de beek die schuin naar het huis loopt, het paadje, het huis rechts). In de strook staat het huis tot aan de dakrand: het dak en de kruinen van de knotwilgen vallen buiten de band. Nick koos dat zo (beslissing 35); een breder decor met het hele huis ligt klaar als `beek-decor-breed`.

Waarop steunt dit? **Eigen keuze** van Nick (27 november 2026, projectdocument 17, W7): de eerste stijl met dikke bruine lijnen oogde te kleuterachtig voor het vijfde en zesde leerjaar. Te toetsen in de klastest.

## 8. Getekende voorwerpen: het huis en de lamp

Voorwerpen die de app zelf tekent, hebben dezelfde tekenstijl als de prenten van Fien en Jef: een dunne zwarte omtrek (`#1F1F1F`, 1,8 dik in de tekening van het huis), afgeronde hoeken en vlakke, zachte kleuren.

### De gevel van "Het toetsenbordhuis" (Start, stap 6)

Sinds 1 december 2026 (beslissingen, punt 31) staat het huis in Start als een smalle gevel rechts naast het schermtoetsenbord, op de plaats van de getekende rechterhand.

- De gevel is getekend in de eenheid van het toetsenbord (een lettertoets is 48, de ruimte tussen twee rijen 8). Elke verdieping is 56 hoog en staat precies op de hoogte van haar rij: de zolder naast de bovenste rij letters, de woonkamer naast de middelste, de kelder (onder het gras, grijzer) naast de onderste. Het dak staat naast de cijferrij en blijft leeg.
- Het schermtoetsenbord toont in deze stap de cijferrij als een rij lege, vage toetsen, en de letters van de drie rijen zijn goed leesbaar, ook al zijn ze nog niet geleerd. De getekende handen zijn weg en het toetsenbord is groter: het toetsenbord is hier het beeld.
- Twee ramen per verdieping, met dezelfde raamkleuren als hieronder (uit `#3B4256`, aan `#FFEE99`). Een raam gaat aan bij elke juiste letter; er knippert niets.
- De naam van een verdieping staat in een wit vakje links van de ramen (Andika, vet). Ze verschijnt als Fien en Jef de verdieping voorstellen en blijft daarna staan: eerst het ding, dan de naam.
- De verdieping die aan de beurt is, krijgt dezelfde blauwe rand als haar rij op het schermtoetsenbord: zo horen rij en verdieping bij elkaar.
- De melding na een verkeerde rij staat in de hulpregel tussen de kaart en het toetsenbord (deel 9), niet in de kaart: het kind kijkt op dat moment naar het toetsenbord.
- De tekening staat in de code: `src/weergave/gevel.ts`. Later kan er een prent van het huis achter komen; de ramen, de rand en de namen blijven van de app.

Waarop steunt dit? **Eigen keuze** (Nick, na een mock-up, 1 december 2026), als antwoord op de klastest van 30 november: geen kind zag wat het huis met het toetsenbord te maken had.

### Het huis met negen ramen (K21)

Dit was het huis van het spel "Licht aan in het huis". Het spel is weg (beslissingen, punt 31); de tekening blijft in de code voor een intro met het huis en voor later (de wandplaat). Geen les toont ze nu.

- Vier even hoge lagen van 66: dak, zolder, woonkamer en kelder (onder de grondlijn). Het dak is de cijferrij, een vierde rij boven de zolder; het blijft leeg in les 0 tot 5.
- Negen even grote ramen van 38 x 38 met een kruis, geen vensterbank. De rijen zijn gelijk, omdat de rijen op het toetsenbord ook gelijk zijn.
- De woorden staan in een eigen kolom links, in afgeronde vakjes van 150 x 40, in Andika (24). Nooit over de tekening. De vakjes zijn groter dan in de eerste referentie, voor de leesbaarheid op een kleine Chromebook.
- Het vakje van de verdieping die aan de beurt is, wordt geel (`#FFEE99`, de kleur van een raam dat brandt) met een donkere omtrek en vette donkere tekst, en blijft stil staan. Er knippert niets. De hulprand eromheen blijft blauw, net als de balk rond de rij op het schermtoetsenbord: zo horen woord en rij bij elkaar. Waarom geel: "hier gaat het licht aan" past bij de doelzin (Nick, 28 november 2026). Blauw op het toetsenbord omdat geel op de lichte toetsen te weinig opvalt.
- Fien en Jef staan naast het huis, niet in een raam.
- De referentietekening staat in de code: `src/weergave/huis.ts`.

Waarop steunt dit? **Eigen keuze** (K21), als gevolg van het rijenbeeld in de projectdocumenten 08, 10 en 18.

**Raamkleuren: licht aan `#FFEE99`, licht uit `#3B4256`. Waarop steunt dit? Onderzoek (methode).** De kleuren zijn nagemeten tegen de vingerkleuren van palet C, met het model van Machado, Oliveira en Fernandes (2009) en het verschil in CIELAB:

| | normaal | deuteranopie | protanopie |
|---|---|---|---|
| Licht aan: kleinste verschil met een vingerkleur | 25 | 23 | 26 |
| Licht uit: kleinste verschil met een vingerkleur | 33 | 33 | 33 |

Het vroegere geel `#FFD34D` haalde maar 13 tegenover het oranje van de middelvinger. Verander de raamkleuren dus niet zonder nieuwe meting.

### De lamp van "Duim op de spatiebalk"

> Sinds de ombouw van les 0 (beslissingen 12u) gebruikt geen les de lamp nog. De bouwsteen blijft bestaan (`src/weergave/lamp.ts`, `zoek-toets` met alleen de spatiebalk), met zijn tests.

- Een gloeilamp met dezelfde omtrek en dezelfde kleuren als de ramen: uit `#3B4256`, aan `#FFEE99`.
- Als ze brandt, staan er stralen rond: zo zie je het ook zonder op de kleur te letten.
- Ze staat van bij het begin in beeld, op een vaste plek. Een klein beeldje van dezelfde lamp staat in de opdracht naast het woord "lamp".
- De tekening staat in `src/weergave/lamp.ts`.

Waarop steunt dit? **Eigen keuze**, te toetsen door een kind de oefening zonder uitleg te laten doen.

## 9. Opdrachten en teksten (K26)

Elke tekst die een kind leest, volgt deze regels. Ze gelden ook voor elke nieuwe les en elk nieuw spel.

- **Elke oefening en elk spel heeft een opdracht:** wat doe je (welke toets, welke rij). Hoogstens drie korte zinnen. In de lesdata is dat het veld `tekst`.
- **Elk spel heeft een doelzin** (veld `doel`): waar werk je naartoe, en wat doet een goede toets. Bijvoorbeeld: "Het wordt donker. Doe jij de lichten aan? Elke goede toets laat een raam branden." De doelzin staat het hele spel in de tekstballon van Fien en Jef (`oefenscherm(ctx, { doel })`), zodat het kind kan teruglezen.
- **Wat de tekst belooft, moet je zien gebeuren.** Zegt het slot "We zijn thuis", dan toont de prent Fien en Jef bij hun huis. Kan het beeld dat (nog) niet, dan past de tekst zich aan.
- **Een woord betekent altijd hetzelfde:**
  - **het huis** is het hele toetsenbord;
  - **de woonkamer** is de rij met de bultjes (waar de F en de J liggen), **de zolder** de rij erboven, **de kelder** de rij eronder. De cijferrij is het dak. Schrijf niet "de bovenste, middelste of onderste rij": een toetsenbord heeft meer rijen (cijfers, F-toetsen), dus "bovenste" is niet duidelijk. De bultjes voel je zonder te kijken (test 28 november: een kind vroeg "Wat is de bovenste rij?");
  - **je plek**: elke vinger heeft een eigen plek in de woonkamer. Na elke toets gaat de vinger "terug naar zijn plek". Schrijf nooit "terug naar huis": wie op de zolder is, is nog altijd in het huis;
  - **thuis** alleen in de startzin ("vingers thuis") en waar Fien en Jef uitleggen wat dat is ("Dan zijn Fien en Jef thuis", "Fien en Jef blijven thuis", en in les 0 het slot van Voel de bultjes: "Zo liggen je vingers thuis."): de wijsvingers op de F en de J, de andere vingers ernaast, de duimen op de spatiebalk. Na die uitleg mag een opdracht het woord gebruiken ("Laat je vingers thuis liggen."). In een verhaal (het dorp, de hond) betekent huis gewoon een huis. Zo is "de zolder van ons huis" in het spel van les 6 de echte zolder van het huis van Fien en Jef; de lesteksten van les 6 noemen de rij van het toetsenbord daar niet "de zolder".
- **De opdracht bovenaan is een handeling, de regel over de beweging staat in de hulpzin** (beslissingen 12w). "Zoek de toets" heeft overal dezelfde opdracht van een zin: "Druk op de letter die je ziet." Geen voorwaarde die het kind zelf moet nagaan ("Is het een letter van de zolder, ..."): de app zet de regel alleen in de hulpzin wanneer hij nodig is.
  - middelvinger, ringvinger of pink weg van zijn plek: "Typ de e met je linkermiddelvinger. Dan terug naar de d." (de toets van die vinger in de woonkamer);
  - wijsvinger weg van het bultje: "Typ de g met je linkerwijsvinger. Dan terug naar het bultje.";
  - een toets waar de vinger woont: niets extra.
- **Een rij krijgt de eerste keren in een les haar plaats erbij:** "de woonkamer, de rij met de bultjes".
- **De laatste zin van een intro zegt wat de les brengt** ("Vandaag leer je de f en de j."), geen vraag zonder antwoord.
- **Woorden die een kind van 9 kent**, korte zinnen, Vlaams Nederlands, zonder klemtoonaccenten.

### De thuisregel (29 november 2026)

**Elk kind moet thuis, zonder leerkracht, alle opdrachten in de app begrijpen. Dan begrijpt het ze in de klas ook zonder hulp van de juf.** Beslist door Nick; het waarom staat in beslissingen 12y. De regel breidt de schrijfregel (K26) uit:

1. **Wat, waarmee, waar.** Elke opdracht zegt wat het kind doet, met welke vinger of hand, en op welke toets of plek. "Tik met de vinger op de kaart" in plaats van "Tik met de vinger die je ziet".
2. **Verwijs alleen naar wat op het scherm staat en benoemd is.** "De getekende handen naast het toetsenbord", niet "de hand": het kind heeft zelf ook handen.
3. **Een nieuw woord wordt uitgelegd de eerste keer dat het in de app valt** (thuis, woonkamer, oefenbord). "Zo liggen je vingers thuis." komt na de zin die zegt hoe ze liggen.
4. **Geen tekst die het kind moet lezen terwijl het niet kijkt** (ogen dicht), tenzij voorlezen aan staat. Zeg het voor de ogen dichtgaan, of laat de zin staan tot het kind klaar is.
5. **Een tijdelijke zin blijft lang genoeg staan, of het kind bepaalt zelf wanneer het verder gaat.** Een zin die na twee seconden vanzelf verdwijnt, mist een kind dat traag leest.
6. **"Vraag het aan je juf of meester" is nooit de enige hulp.** Thuis is er geen juf.

- **Waarover gaat de regel?** Over het begrijpen van de opdrachten in de app. De klassikale start en het oefenbord met de leerkracht blijven.
- **Nakijken:** lees elke nieuwe of gewijzigde opdracht als "een kind van 9 dat alleen thuis zit". De testlijst heeft er een punt voor.
- **Waar is hij al toegepast?** Op de vier bijsturingen van les 0 van 29 november (Toetsenjacht, Voel de bultjes, het slot ervan, en Links, rechts, duim), en op elke stap van de nieuwe Start van 1 december (beslissingen, punt 31). De andere lessen volgen later.

### Eerst lezen, dan starten (K28)

- **Gebeurt er in een oefening iets vanzelf** (een lamp die aangaat, later de vallende letters van Letterregen, alles met een tijd), **dan begint ze pas als het kind op Start drukt.** Tot dan staat de opdracht in beeld en gebeurt er niets. De start is Enter of de knop Start, waarin de Enter-toets getekend staat (`scherm.toonEnter(start, "start")`). De knop staat bij het signaal, bijvoorbeeld onder de lamp (K27, deel 10); een losse zin "Druk op Enter om te starten" is er niet meer.
- Een toets voor de start krijgt wel een reactie (K23): "Druk eerst op Start." Hij telt niet als aanslag en niet als fout.
- **Een knop in een zin wordt getekend**, zoals een toets: `((Start))` wordt een klein blauw knopje, net als `[spatie]` een getekende toets wordt. Geen aanhalingstekens ("Start" lijkt dan een citaat) en geen los woord (dan lijkt het een gewoon woord). Zo herkent het kind meteen wat het op het scherm moet zoeken (Nick, 28 november 2026).
- Oefeningen die op het kind wachten (oefenregels, "Zoek de toets", een spel waarin je typt), hebben geen startknop nodig: daar gebeurt niets voor het kind typt. De eindoefening had al een start.
- **Een beurt van de oefenpagina** begint wel met Start (de tijd loopt pas daarna). Bij "Zoek de toets" staat de knop Start dan in het midden, op de plaats van de kaart; na Start verschijnt de kaart daar. De kaart en de knop staan op elkaar, zodat er niets verspringt (sinds 8 december 2026; projectdocument 103, O7; beslissingen 73). Tot dan stond er een lege kaart met de knop ernaast: een kaart zonder toets oogde vreemd.
- **Waarom:** bij "Duim op de spatiebalk" ging de lamp na 0,9 seconde aan, terwijl het kind de opdracht nog moest lezen (Nick, 27 november 2026). Een kind dat traag leest of de voorleesstem afwacht, mist zo het signaal.

**Controle:** `tests/inhoud.test.ts` faalt als een oefening geen opdracht heeft, als een spel geen doelzin heeft, als een opdracht of doelzin langer is dan drie zinnen, of als ergens "terug naar huis" staat. Voor de thuisregel kijkt de test alleen na dat les 0 nergens naar "de hand" verwijst; de rest is leeswerk. De testlijst vraagt bij elk spel: "Kan iemand zonder uitleg zeggen wat hij moet doen, en waar hij naartoe werkt?"

**Waarop steunt dit? Eigen keuze**, na de vaststelling bij drie testers op 27 november 2026: Nick, zijn dochter van 11 en een volwassene zonder uitleg liepen vast op een opdracht. Die laatste vroeg bij "Over de beek": "Hoe ben ik aan het huis geraakt?" Het past bij K20 (woord en beeld kloppen). Uitwerking in projectdocument 21.

## 10. Rust en overzicht (K27)

Elk scherm volgt deze acht regels. Ze gelden ook voor elk nieuw scherm en elk nieuw spel.

1. **Een blikvanger per scherm:** de opdracht, of het ding waarmee het kind bezig is. Al de rest is kleiner of rustiger.
2. **Wat bij elkaar hoort, staat bij elkaar, in een middenkolom.** Niets staat aan de uiterste randen van de kaart, behalve de bovenbalk.
3. **Fien en Jef staan samen, dicht bij hun tekstballon,** als een groep.
4. **Een manier om verder te gaan:** een knop "Verder" (of "Start") waarin de Enter-toets getekend staat. De losse zin "Druk op Enter om verder te gaan" valt weg. Enter blijft werken.
5. **Knoppen zien eruit als knoppen.** Sinds stijl B (deel 17) en de trap in de lijnen (deel 17): de hoofdknop is terracotta met de dikke inktlijn en de slagschaduw; een tweede knop is wit met een dunne inktlijn, zonder schaduw. (Tot 4 december 2026: de hoofdknop vol blauw, de tweede knop met een lichte vulling, `--accent-licht`.) De focusrand voor het toetsenbord is een ring rond de knop (`outline` met `outline-offset`) en verandert de vorm of de maat van de knop niet. De hoofdknop is de knop die Enter kiest.
6. **Voeg je iets toe aan een scherm, haal dan iets weg,** of zeg waarom het niet kan.
7. **De vaste zones van K20 blijven:** niets verspringt tijdens een oefening, wat later verschijnt heeft zijn ruimte al (deel 1, beslissing 12c). Een slotscherm is een nieuw scherm: daar mag de indeling anders zijn (geen toetsenbord).
8. **Geen beweging tijdens het oefenen** (K16, deel 1). Buiten het typen mag er weinig bewegen, in een spel de strook; "minder beweging" van het toestel gaat altijd voor (deel 1, sinds 5 december 2026).

**Fase 2 (28 november 2026; `docs/beslissingen.md`, 12p): wat de regels per soort scherm betekenen**

- **Een slotscherm** (einde van een les, einde van extra oefenen, "wil je verdergaan?"): Fien en Jef groot in het midden, hun zin in een tekstballon erboven, de knoppen even breed eronder. Er valt niets te typen, dus het toetsenbord is weg en de kaart vult het scherm.
- **Een scherm met een prent** ("Klaar voor de start"): Fien en Jef staan met hun tekstballon vlak naast de prent. Geen lege zone rechts voor de knop Verder: hij komt op de plaats van de opdracht, die op het einde verdwijnt.
- **Een spel in het spelsjabloon:** de tekstballon staat direct boven Fien en Jef in de strook (deel 11).
- **Een uitkomst** (de toetsenbordcheck): Fien groot met de duim omhoog, vlak onder haar tekstballon en vlak boven de knop Verder. Dezelfde bouwsteen als een slotscherm.
- **Wat Fien en Jef zeggen, staat in hun tekstballon**, niet als opdracht bovenaan: ook de slotzin van een spel en de zin op een slotscherm. De opdracht bovenaan is alleen voor wat het kind moet doen.
- **De tekstballon staat vlak bij wie spreekt**, met het staartje naar hem of haar. Spreken Fien en Jef elk apart (intro van les 1), dan krijgt elk een eigen tekstballon.
- **Alle knoppen van een slotscherm zijn even breed** (`.knoppen.even-breed`).

**Schalen als een dia (12p)**

- Het ontwerp is 1366 x 768. Op een groter venster schaalt het hele scherm in dezelfde verhouding mee tot het venster gevuld is; wat overblijft, heeft de achtergrondkleur. Nooit kleiner dan 1: op een Chromebook met adresbalk past de indeling zich aan de hoogte aan, zoals vroeger (12b).
- **Regel voor de stijl:** gebruik nooit `vh` of `vw`, maar `var(--vh)` en `var(--vw)`. Maten binnen een les blijven in `cqh` en `cqw`.
- Code: `src/logica/schaal.ts` (de regel), `src/weergave/schaal.ts` (zet de schaal), `src/stijl.css` onderaan.

**Bouwstenen voor een nieuwe les**

Een nieuwe les is lesdata (`src/content/nl-BE/les-N.json`) en, voor een nieuw spel, een strook. Bouw niets als uitzondering voor een les: gebruik deze bouwstenen. Geen enkele bouwsteen test op het nummer van een les.

| Wat je wil | Bouwsteen | Hoe |
| --- | --- | --- |
| Een intro met een tekst | intro-blok met `tekst` | Een witregel (`\n\n`) in de tekst wordt een nieuwe alinea. |
| Een intro in stukken: zinnen bovenaan, Fien en Jef elk met een eigen tekstballon, een zin boven Verder | intro-blok met `tekstBoven` (een of twee zinnen), `fien`, `jef`, `tekstOnder` | Zonder deze velden valt de intro terug op `tekst`. De twee samen mag niet (`tests/inhoud.test.ts`). |
| Het huis naast de introtekst | `"prent": "huis"` in het intro-blok | |
| De namen van de rijen in de randtoetsen | `"rijnamen": true` in het intro-blok | Code: `toetsenbord.toonRijnamen(true)`; de intro zet het weer uit. |
| Fien en Jef zeggen iets, het kind kiest of gaat verder (einde van een les, een vraag, een uitkomst) | `slotscherm(ctx, { figuren, zin, knoppen })` | Opties: `wie` (Fien, Jef of beide), `boven` (bv. sterren), `naast` (bv. een toets of uitleg), `toetsenbord: true` om het toetsenbord te houden, `enter: true` op een knop voor de knop Verder. |
| Fien en Jef naast hun tekstballon, met de knop Verder eronder | `oefenscherm(ctx, { opbouw: "midden" })` | Voor een praatscherm midden in een les. |
| Een oefening met een prent of signaal | `oefenscherm(ctx, { doel, figuren })` | `doel` is de tekstballon boven Fien en Jef; `scherm.zetDoel()` zet er op het einde de slotzin in; `enterPlaats: "opdracht"` zet de knop Verder op de plaats van de opdracht. |
| Een spel | `spelscherm(ctx, { opdracht, doel, strook, figuren })` (deel 11) | `figuren: { start, einde }` zegt waar Fien en Jef in de strook staan; de tekstballon volgt. |
| Een strook van de strip (twee of drie prenten met tekst van de app) | strip-blok met `prenten` | Per prent: `prent` (bestand in `src/beelden/strip/`), `beschrijving`, en naar keuze `vertel` en `ballonnen` (`tekst`, `wie`: links of rechts). |
| De titelprent en de openingszin op de intro | `titelprent` en `openingszin` in de les | Allebei mogen leeg zijn; het vak en de regel blijven. |
| Het einde van een les | afsluiter-blok met `tekst` | Gebruikt `slotscherm()`; de knoppen volgen uit de voortgang. |

**Waar staat het in de code?**

- De opbouw "midden": `oefenscherm(ctx, { opbouw: "midden" })` in `src/blokken/oefenscherm.ts`, stijl `.oefenkaart-midden` in `src/stijl.css`. Voor schermen waar Fien en Jef iets zeggen en het kind alleen verder moet.
- De gedeelde bouwsteen `slotscherm()` (opbouw "toren"): in hetzelfde bestand.
- Een intro in stukken: `src/blokken/intro.ts`.
- De knop Verder of Start: `scherm.toonEnter()`. Een blok mag de knop bij zijn signaal zetten met `scherm.enter` (zo staat Start onder de lamp).
- Tweede knop: klasse `knop-tweede`.

**Waarop steunt dit?**

- **Onderzoek**, voor het principe dat details die niets met de taak te maken hebben afleiden: Rey (2012) en Sundararajan en Adesope (2020), zie deel 1. Kanttekening: dat onderzoek gaat over leren uit tekst en uitleg, niet over typen.
- **Eigen keuze**, voor de acht concrete regels, na de vaststelling van Nick en de testers op 27 november 2026 (de schermen oogden druk; zie `docs/beslissingen.md`, punt 12j). Te toetsen in de klastest.

## 11. Het spelsjabloon (K22)

Elk spel in een les gebruikt dezelfde indeling (`src/spellen/sjabloon.ts`). Een nieuw spel is een strook, een lijst met wat het kind typt, en een slotzin.

1. **De opdracht bovenaan**, even groot als op de andere oefenschermen: "Typ wat je ziet."
2. **Wat het kind typt, staat in het midden**, groot en altijd op dezelfde plek, in dezelfde vorm als bij de oefenregels: getypte letters grijs, de volgende letter in de lichte vingerkleur met een streep in de volle kleur. Nooit op een steen, een bal of een vlaggetje.
3. **De doelzin (deel 9) staat in een tekstballon direct boven Fien en Jef in de strook**, het hele spel, met het staartje naar hen, in dezelfde lettergrootte als de andere tekstballonnen. Het spel zegt waar Fien en Jef staan (`figuren: { start, einde }`); de stijl rekent uit waar het staartje komt. De ballon mag links naast de opdracht omhoog komen: de opdracht staat in het midden, de ballon links, ze raken elkaar niet. De ballon is hoogstens 30% van de kaart breed. Staan Fien en Jef op het einde dicht bij de rechterrand (voorbij 80% van de strook), dan hangt de slotzin aan de rechterrand van de kaart, zoals de doelzin aan de linkerrand, en blijft het staartje bij hen.
4. **De strook onderaan** is de prent van het spel en toont de vooruitgang: bij "Over de beek" ligt er per goede toets een stapsteen bij, in een pad van de oever naar het huis. Er is geen teller en geen balk; de strook zegt het zelf. Wie iets toevoegt, haalt iets weg (deel 10).
5. **Wat aan de beurt is in de strook, krijgt een donkere rand** (`#1b2a4a`), nooit blauw: blauw is de kleur van de wijsvinger. De plek die aan de beurt is, heeft de vorm van het stuk zelf (de steen), wit gevuld met die donkere rand. **De plekken die later komen** zijn een kleine, dunne, lichte kring: het kind ziet hoe ver het nog is, en het beeld blijft rustig.
6. **Bij een fout** krijgt de letter een stippelrand, en lichten de juiste toets en vinger op. Er schudt niets.
7. **Er beweegt niets tijdens het typen.** Er komt alleen een stuk bij (een steen), of er verspringt een stuk (het laken van les 6). Alleen op het einde verandert de strook (Fien en Jef staan bij hun huis), komt de slotzin in een tekstballon boven Fien en Jef (waar ze dan staan) en de knop Verder op de plaats van de regel. De opdracht verdwijnt; haar plaats blijft.

**De strook** heeft een vaste verhouding: 1270 op 230, zo breed als de kaart en hoogstens 56% van de hoogte van het podium. Op 1366 x 768 is ze 230 hoog; dat is het maximum waarbij de opdracht en de letters hun plaats houden. De zone van de opdracht is daarom iets lager (16,5% van het podium; tot 8 december 2026 20%); de tekst blijft even groot. **Onder de lichtblauwe band van de regel staat lucht** tot de bovenrand van de strook (Nick, 5 december 2026, keuze 29): 18 px op 1366 x 768 en 10 px op een laptop op 125 %, ongeveer evenveel als tussen de opdracht en de band. Tot dan was dat 4 px, en op een lager venster raakte de band de lijn van de strook. De band zelf en de strook zijn daarvoor niet veranderd (beslissingen, punt 63). **Het kader krimpt mee met de prent.** Op een lager scherm (een Chromebook met adresbalk en tabbladen) krimpt de prent in haar geheel, en de witte kaart wordt even breed als de prent: 1066 breed in een venster van 1366 x 650, 972 in 1366 x 600. Er staat nooit wit links of rechts van de prent; naast de kaart zie je de achtergrond van de pagina. De opdracht, de letters en de tekstballonnen blijven in het smallere kader, en er schuift niets over de letters of het schermtoetsenbord (nagekeken op 1366 x 768, 650 en 600). Dit geldt alleen voor een spel; de andere schermen houden hun brede kaart. Een decor met een veilige zone (deel 7) heeft dit niet nodig: daar vult de strook altijd de hele breedte (de stroken van les 6 tot 9, hieronder).

**Drie lagen prenten** (`src/spellen/beek-strook.ts`): het decor, de stukken die erbij komen (de stenen), en Fien en Jef. De app tekent zelf niets meer, behalve de lichte kringen en de schaduw onder de voeten; ze zet de stukken op hun plaats. Alle plaatsen staan in de punten van het decor, en de strook toont een liggende band uit het decor over de volle breedte, met een vaste onderrand. Een ander decor is dus: een ander bestand, een andere band, een ander pad en andere plaatsen voor Fien en Jef; het spel zelf verandert niet. Vooraan zijn Fien en Jef groter dan achteraan bij het doel (perspectief). Hoe je een decor vraagt, staat in deel 7.

**De stroken van les 6 tot 9** (`src/spellen/strook-basis.ts`; `docs/beslissingen.md`, 36) zijn de eerste met een veilige zone (deel 7):

- **Alle plaatsen staan in de punten van een decor van 3 op 1 (2172 x 724).** De strook toont de band in het midden over de volle breedte. In een lager venster wordt de strook lager en valt er boven en onder decor weg; **de kaart blijft even breed** (klasse `spel-veilig`). Nagekeken op 1366 x 768 en 1366 x 650.
- **Zolang de prenten er niet zijn:** het decor is een egaal vlak, de stukken zijn eenvoudige vormen met de dunne donkere lijn van deel 8, en de hond is een eenvoudige vorm. Er staat nooit een beschrijving in het vlak. Fien en Jef zijn de echte prenten.
- **Fien en Jef staan bij de start links en op het einde rechts** (voorbij 80% van de strook), met de hond erbij. In het midden zou de slotzin over de knop Verder vallen.
- **Wat het kind typt:** vijf regels van twee woorden, met woorden van hoogstens vijf letters. Drie woorden op een regel raken de tekstballon met de doelzin.
- **Een spel waarin iets weggaat** (les 6, het laken): het stuk verspringt per juiste toets een even groot stapje, zonder overgang, en wordt afgesneden waar het de vloer raakt. Er komen dan geen plekken: het stuk zelf toont hoe ver het kind is. Regel 5 (de donkere rand) geldt alleen waar er iets bijkomt.
- **De slotzin** van een spel staat vanaf les 5 in de lesdata (`slot` in het spel-blok).

**Waarop steunt dit? Eigen keuze**, als toepassing van deel 1 (rust), deel 6 (vaste zones), deel 9 (opdrachten) en deel 10 (overzicht). Nick zag een mockup en koos op 27 november 2026: de letters staan in het midden, Fien en Jef zwaaien op het einde. Op 1 december 2026 koos hij, weer na een mock-up, voor een strook met prenten van 1270 op 230 in plaats van een strook die de app tekent (`docs/beslissingen.md`, 35). Te toetsen in de klastest: vinden kinderen de spelletjes saai, of zien ze geen verschil met de oefenregels? Dan krijgt elk spel een korte beloning op het einde of een kleine verandering in de strook, nooit in de tekst.

## 12. Start (les 0)

Goed zitten, Jouw toetsenbord, Toetsenjacht en De bultjes gebruiken dezelfde opbouw: de opdracht bovenaan, Fien en Jef met hun tekstballon vlak links naast het voorwerp waar het om gaat, samen als een groep in het midden van de kaart. Op het einde komt de knop Verder op de plaats van de opdracht. Het toetsenbordhuis heeft alleen Fien en Jef met hun tekstballon in de kaart: het voorwerp is daar het toetsenbord zelf, met de gevel ernaast (deel 8). Vingers thuis is een slotscherm met het toetsenbord erbij.

De regel van Start is **eerst tonen, dan doen** (beslissingen, punt 31): het schermtoetsenbord wijst eerst aan wat het kind moet drukken; daarna vraagt de app het zonder hulp, en komt de hulp pas na een fout of na even wachten.

- **De tekstballon van Fien en Jef** heeft zijn plaats van bij het begin. In Goed zitten staat er de startzin in, in Jouw toetsenbord en Toetsenjacht de zin over de toets, in Het toetsenbordhuis de zin over de rij. In De bultjes is hij leeg.
- **Een melding van de app** ("Nog niet. Kijk op het toetsenbord.", "Eerst je handen in je schoot.") staat op een vaste regel onder het voorwerp, in dezelfde stijl als "Wacht op de lamp." (`maakMelding`). De regel is er van bij het begin; er verspringt niets. In Het toetsenbordhuis staat de melding in de hulpregel boven het toetsenbord (deel 8).
- **Goed zitten:** drie kaartjes naast elkaar (wit, rand `--rand-knop`, titel in Nunito, uitleg in Andika), de knop Verder eronder. Later krijgt elk kaartje een prent boven de titel (`src/beelden/houding/`); zolang ze er niet is, staat er geen leeg vak.
- **Jouw toetsenbord:** de spatiebalk groot getekend, zoals een toets van de Toetsenjacht, met haar naam eronder. Na de druk een vinkje op haar plaats; op het schermtoetsenbord blijft de spatiebalk branden.
- **Toetsenjacht:** de toets groot getekend in een vak met een vaste maat (tekenvlak 360 op 150), wit met een donkere omtrek en onderaan de streep in de vingerkleur, zoals een toets van het schermtoetsenbord. Het teken op de toets is getekend, geen letterteken: zo is het op elk toestel hetzelfde. Enter heeft de vorm van een omgekeerde L, zoals op een Belgische Chromebook. De naam staat eronder (Nunito, vet).
- **De bultjes:** twee toetsen met een bultje, zonder letter. Ingedrukt: blauw (de wijsvinger) met een wit bultje. In de eerste beurt (open ogen) wijst het schermtoetsenbord de twee toetsen aan; met de ogen dicht niet meer.
- **De bultjes, het aftellen tussen twee beurten:** onder de twee toetsen staat een zin (Nunito, vet) met daaronder een groot cijfer. Eerst "Gevonden!" (een seconde), dan "Handen in je schoot" met 3, 2, 1 (elk een seconde), dan "Ogen dicht. Zoek de bultjes." (blijft staan). De zin en het cijfer hebben elk een vaste plek en een vaste hoogte, ook als ze leeg zijn; het cijfer wisselt ter plaatse en er beweegt niets. De melding "Eerst je handen in je schoot." staat op haar gewone regel eronder.
- **Vingers thuis:** Fien en Jef samen in het midden, hun zin in een tekstballon erboven. De getekende handen tonen alle vingers in kleur en op het schermtoetsenbord branden de acht thuistoetsen en de spatiebalk in de volle kleur van hun vinger. De knop Verder heeft zijn plaats van bij het begin en verschijnt na de spatiebalk; de tekstballon houdt zijn hoogte als de zin wisselt.
- **Klaar:** in Jouw toetsenbord en Toetsenjacht komt op de plaats van het voorwerp een vinkje. In Het toetsenbordhuis branden alle ramen.
- Er beweegt niets: in Start is het kind bijna altijd aan het doen (deel 1, "tijdens het oefenen").

Waarop steunt dit? **Eigen keuze**, in de lijn van de bestaande schermen; de stappen en de teksten komen uit projectdocument 44 en de mock-up die Nick op 1 december 2026 goedkeurde (beslissingen, punt 31).

## 13. Het verhaal (proef, 30 november 2026)

De redenering staat in projectdocument 39 (V6 tot V9); de beslissingen in punt 22.

- **Twee soorten vlakken.** De schermen van de app blijven wit en rustig. Wat bij de strip hoort (een prent, een omslag, het paneel van het gekozen hoofdstuk) staat op albumpapier (`#f5eedd`) of heeft een zwart kader van 2 pixels met hoeken van 3 pixels. Zo zie je meteen wat verhaal is en wat app is.
- **Bovenaan dezelfde bovenbalk als Lessen en Oefenen** (sinds 8 december 2026, avond; projectdocument 103, O1; beslissingen 72): het logo, de tabbladen met Verhaal geel, het zachte streepje, Oefenbord en het luidsprekertje (deel 18). Tot dan stond er alleen een knop terug naar Lessen, met de titel "Het verhaal". Het scherm past nog zonder schuiven op 1366 x 768 en op 125 %.
- **Het verhaaloverzicht (sinds 8 december 2026: variant 4, de kaart links en de omslagen rechts).** Gekozen door Nick: "Dat oogt meer als een stripreeks." (projectdocument 93, keuze 31 en 36; 97, deel 4; beslissingen, punt 62). Geen buitenste kaart meer (kader in kader in kader; projectdocument 90, punt 2): twee kolommen op de achtergrond, zoals het startscherm.
  - **Links, de grote kaart** (hoogstens 500 px breed, de dikke lijn en de slagschaduw): de omslag van het gekozen hoofdstuk met het etiket "HOOFDSTUK 3" in typemachineletters, de titel (extra vet, een keer per scherm), de zin, de hoofdknop "Lees de strip" (of "Lees nog eens"), en onder een stippellijn de regel van de machine: haar prent in een rondje, "De speurhond slaapt nog" en haar drie tandwielen, en bij een gelezen hoofdstuk rechts de knop om de machine meteen te wekken (zie hieronder).
  - **Rechts:** de kop "De weg naar de stad" met "2 van de 7 hoofdstukken gelezen"; daaronder de zeven hoofdstukken als omslagen in een rooster van vier naast elkaar (vier en drie); daaronder, na een stippellijn en zonder kader, "Het lied van de stad" met de notenbalk.
  - **Een omslag in het rooster:** de prent, het nummer en de titel, en de staat. Een lichte lijn, ook als ze gekozen is. De gekozen omslag krijgt het donkere etiket "✓ GEKOZEN" op haar bovenrand, rechts (8 px van rechts), zoals een gekozen kaart op het tabblad Oefenen, en haar titel is vet (sinds 8 december 2026, avond; projectdocument 104, deel 10; beslissingen 77). Tussen de twee rijen omslagen is 18 px, zodat het etiket van de tweede rij niet tegen de eerste komt. (Van 8 december, middag, tot die avond de inktlijn van "gekozen"; ervoor een ring van 3 px.) Een hoofdstuk op slot of zonder prenten toont een grijs vak met een slotje, en de titel in de gedempte kleur. Heeft het hoofdstuk een machine, dan staat er een tandwiel in de hoek rechts onder van de omslag (zie "Het tandwiel" hieronder).
  - **De omslag kiest wat de kaart toont**, zoals de rij op het startscherm (deel 19). Bij openen staat de kaart op het eerste hoofdstuk dat nieuw is, anders op het laatste dat open is. De gekozen prent staat dus twee keer in beeld, klein en groot: zo is te zien welke omslag bij de kaart hoort. Een klik op een omslag start nooit iets: alleen een knop op de kaart doet dat ("Lees de strip", of de knop om te wekken). Enter kiest de hoofdknop; de pijltjes kiezen een ander hoofdstuk.
  - **Niets verspringt bij het kiezen:** de prent, de titel (een regel), de zin (twee regels hoog), de knop en de regel van de machine hebben elk een vaste hoogte, ook als ze leeg zijn (een hoofdstuk op slot heeft geen knop, hoofdstuk 1, 2 en 6 hebben geen machine).
  - **Zonder schuiven** op 1366 x 768 en op een laptop met de schaal op 125 % (1093 x 614): op een lager venster geeft alleen de prent van de kaart hoogte af, en de omslagen krimpen mee; het blijven vier kolommen. De uitleg onder het lied valt weg op een laag venster.
  - Tot 8 december: een grote kaart met drie zones onder elkaar (de zeven omslagen op een rij, een paneel met het gekozen hoofdstuk en een kaart van de machine, het lied in een kader).
- **De toestand van een hoofdstuk** staat onder zijn omslag, in woorden en met een teken, nooit alleen met kleur: een vinkje en "gelezen", het merkje "nieuw", een slotje en "na les 6", of "komt later". Een hoofdstuk dat dicht is of later komt, toont geen prent.
- **Het merkje "nieuw":** klein geel (`--kader`), zonder lijn, in Baloo 2 (deel 17: geel is klein). Alleen voor iets dat het kind nog niet las.
- **Het tandwiel** is het merkteken van een machine: op de omslag van haar hoofdstuk, op de grote kaart bij dat hoofdstuk (licht als het niveau nog niet gehaald is, donker als het gehaald is), en als maat voor hoe moeilijk (een, twee of drie). Bij een maat staat altijd ook het woord: makkelijk, gewoon, moeilijk.
  - **Op de omslag** (sinds 8 december 2026, projectdocument 102; beslissingen 67): een rondje van 28 px met een tandwiel van 18 px, in de hoek rechts onder, binnen de omslag (4 px van de rand). Kaartkleur met een dunne lijn van 1 px: het is geen blikvanger. Grijs (`#8b8b8b`) als de machine nog slaapt, donker (de inktkleur) als ze wakker is, lichter grijs (`#b9b1a2`, ook de lijn) op een omslag zonder prent (op slot of komt later). Nu op hoofdstuk 3, 4, 5 en 7. Een schermlezer hoort "Hier slaapt een machine." of "Hier is een machine wakker.". Zo ziet een kind waar het tegen een machine kan typen, nog voor het een hoofdstuk kiest.
  - Het tandwiel stond er al tot 8 december (34 px, de dikke lijn, half over de rand van de omslag). Bij de nieuwe opbouw van het tabblad die ochtend viel het weg ("wie iets toevoegt, haalt iets weg"); Nick vroeg het dezelfde dag terug: "Vroeger stond er op het verhaal ook een tandwiel zodat ze zagen dat ze daar tegen een 'machine' konden typen."
- **De knop om meteen te wekken** (sinds 8 december 2026, projectdocument 102; beslissingen 67 en 76): een tweede knop (wit, de dunne inktlijn), 44 px hoog, met een klein tandwiel van 16 px voor de tekst, **rechts in de regel van de machine**, onderaan de kaart, bij haar naam en haar tandwielen. Ze staat er alleen bij een hoofdstuk met een machine dat het kind al las: eerst lezen, dan wekken. Een klik opent het hoofdstuk bij "Hoe moeilijk wil je het?", zonder de stroken ervoor; de slotstrook erna blijft. "Lees nog eens" staat alleen in zijn rij, als hoofdknop, met de getekende Enter-toets.
  - **De tekst draagt de naam van de machine:** "Wek de speurhond" als ze nog slaapt, "Wek de speurhond nog eens" als ze wakker is (`verhaal.wek` en `verhaal.wekOpnieuw` met `{machine}`; de app zet de eerste letter van de naam klein). Nick koos variant A op 8 december 2026, avond (projectdocument 103, K2). Van 8 december, middag, tot die avond stond de knop naast "Lees nog eens", zonder naam ("Wek de machine", "Wek nog eens"): met de naam paste ze daar niet.
  - **De maat:** de knop is met "nog eens" 202 px ("Wek de ridder nog eens") tot 233 px ("Wek de speurhond nog eens") breed, zonder "nog eens" smaller, en past in de regel op 1366 x 768 en op 125 %. De naam van de machine komt ernaast soms op twee regels ("De speurhond / is wakker", in twee even lange regels). Daarom is de regel van de machine altijd zo hoog als twee regels naam met de tandwielen eronder (80 px; 78 px op 125 %), met of zonder knop en met of zonder machine: er verspringt niets bij het kiezen.
- **Een machine die slaapt, is grijs; wakker is ze in kleur.** Dezelfde prent, grijs gemaakt door de app. Bij het wekken komt de kleur per juist woord terug.
- **Het wek-vak** is de laatste prent van een strook: de machine met eronder een witte balk met wat er aan de hand is en de knop "Wek de machine". De balk bedekt de prent niet. Is de prent vierkant en het vak breder, dan loopt ze links en rechts zacht over in de kleur van haar papier. Sinds de afwerking met licht papier (beslissingen 59) is dat bijna wit (`#f4f2f1`, grijs `#f2f2f2` als de machine slaapt), gemeten op de randen van de machineprenten.
- **Het wekken** gebruikt de vaste plek en vorm van een typopdracht (deel 11): het woord groot in het midden, getypte letters grijs, de volgende letter in de lichte vingerkleur met de streep. Links de machine, onder het woord twee meters met elk een korte kop: de noten van haar stukje ("3 van de 8 woorden") en het papier van het kind ("4 van de 6 vellen": kleine staande blaadjes met twee grijze regeltjes; beslissingen 29). Een noot of vel dat er nog niet of niet meer is, blijft als stippellijn staan: zo verspringt er niets.
- **Het toverspoor** (beslissingen 33): na een juist woord vliegen zes kleine lichtpuntjes in messing (`#e6b450`, lichte rand `#fff1c9`) in een halve seconde van de nieuwe noot naar de opwindsleutel, in een zachte boog onder het woord door. De staart is zwakker en op het einde dooft alles uit. Het woord en het schermtoetsenbord blijven stil. Nooit twee sporen tegelijk. Met "minder beweging" op het toestel vliegt er niets. Dit is de enige beweging op een typscherm, en alleen op het wekscherm.
- **De opwindsleutel** tekent de app op de machineprent: twee ringen op een as, messing (`#d9a441`) met een donkere omtrek van 3, geen glans. Hij is niet grijs als de machine slaapt: zo is te zien waar de noten naartoe gaan. Per juist woord draait hij 45 graden en licht hij kort op (een zachte gele gloed, 0,45 seconde).
- **Het slot** is het gewone slotscherm (deel 10): Fien en Jef met hun zin in de tekstballon, de machine ernaast, de knoppen eronder. Onder de machine staat het lied tot nu op een notenbalk: de noten die het kind al had in de donkere tekstkleur, de vier nieuwe in messing.
- **"Niet nu: lees verder"** staat klein en rechts onder de drie niveaus, als tweede knop. De drie niveaus blijven de keuze.
- **De slotstrook** (na het wekken) is een gewone strook zonder wek-vak.
- **Een opschrift** (tekst op een kaartje, een strookje of een blad in het verhaal): een stukje papier (`#fffaf0`, dunne donkere rand, een kleine vaste schaduw), een beetje scheef (2 graden), in een typemachineletter (Courier, vet). Het staat in het midden van de prent, onder de tekstballonnen. De enige plaats waar de app een derde lettertype gebruikt: het is tekst uit de wereld van het verhaal, niet van de app.
- **De drie noten in de wind** (de strook van Start): drie kleine noten met een steel, donkerblauw (`#2f3b52`), in de lucht van de prent, rechts van de tekstballon. Ze staan stil.
- **Een wek-vak in een strook van drie prenten** is vierkant: de tekst staat dan boven de knop in plaats van ernaast.

Waarop steunt dit? **Eigen keuze**, in de lijn van deel 1, 10 en 11; de mock-ups zijn door Nick goedgekeurd ("Ik vind je mockup zeer goed"; het toverspoor op 1 december: "Toverspoor is goed."). Het opschrift, de slotstrook en "Niet nu: lees verder" zag Nick nog niet (beslissingen 34).

## 14. De oefenpagina en de tijdbalk (30 november 2026)

De beslissingen staan in punt 26; de redenering in projectdocument 41.

**De oefenpagina**

*Herschreven op 8 december 2026 (projectdocument 93, keuze 16, 17 en 24; beslissingen, punt 62). Tot dan stond hier nog de stijl van voor stijl B (blauwe randen, Nunito, een blauwe knop Start).*

- **Dezelfde bovenbalk als het startscherm** (met het zachte streepje tussen de tabbladen en Oefenbord; deel 18), links Fien en Jef met hun tekstballon. De tabbladen Lessen · Oefenen · Verhaal staan op dezelfde plaats: wisselen van tabblad verschuift ze niet. Het tabblad waar je bent, is klein geel met een inktlijn ("hier ben je"; deel 17).
- **Van boven naar onder:** de kaart "Mijn oefening van vandaag", het label "Of kies zelf", drie kaarten naast elkaar ("Een les", "Alle letters door elkaar", "Mijn moeilijke letters"), en onderaan een balk met "Wat typ je?", "Hoe lang?" en rechts de knop "Start · 10 min".
*Bijgestuurd op 8 december 2026, avond (variant C; projectdocument 103, K3, K4 en O3; projectdocument 104, deel 3; beslissingen 70).*

- **"Mijn oefening van vandaag" is altijd de blikvanger:** een gewone kaart (kaartkleur) met de dikke inktlijn en de slagschaduw, gekozen of niet (Nick: "Het oogt wel mooier als het kader er standaard staat"), en bovenaan het etiket "FIEN EN JEF KIEZEN VOOR JOU" in typemachineletters (deel 17); de titel in Baloo 2, een korte zin in Andika. Geen geel vlak: Nick vond de pagina met veel geel "minder rustig" (4 december 2026; projectdocument 88). Rechts en onder blijft altijd 5 px vrij voor de schaduw. (Van 8 december, middag, tot die avond had ze de lichte lijn zolang ze niet gekozen was.)
- **De kaarten om zelf te kiezen en de balk onderaan** hebben een lichte lijn (`--lijn-licht`), zonder schaduw, ook als ze gekozen zijn.
- **Een gekozen kaart krijgt het etiket "✓ GEKOZEN"** op haar bovenrand, rechts, half over de rand (12 px boven de rand, 16 px van rechts): donker (de inktkleur), met witte typemachineletters, 13 px, hoofdletters met letterafstand, en een getekend vinkje (`gekozenEtiket()` in `src/weergave/figuren.ts`). Geen extra lijn. Het etiket staat er altijd en is alleen zichtbaar op de gekozen kaart: er verspringt niets. Voor een schermlezer zegt de knop zelf dat hij gekozen is; het etiket is versiering. De letters rechts boven in "Een les" staan 4 px lager dan de titel, zodat ze niet tegen het etiket komen.
- **Een keuzeknop** (het lesnummer, "Wat typ je?", "Hoe lang?"): het iets donkerdere beige (`--vlak-knop`, de knoppen staan in een kaart), zonder lijn. **Gekozen:** een donker vlak (de inktkleur) met witte letters. Geen geel. **Een knop die niet kan** (bijvoorbeeld zinnen bij een les zonder zinnen): een vager vlak en grijze letters (`--dicht`), zonder handje.
- **Er is een hoofdknop:** Start, terracotta met de dikke inktlijn en de slagschaduw, rechts onderaan. Het getal op de knop volgt de gekozen tijd; de knop is altijd even breed.
- **Niets verspringt.** Elke kaart en knop staat er van bij het begin. Kiezen verandert alleen een vlak, een etiket of een woord, zonder overgang.
  - Is er geen kaart "Mijn moeilijke letters", dan blijft haar vak leeg.
  - "Woorden" en "Groepjes" staan op dezelfde knop, die altijd even breed is.
  - De drie knoppen van "Wat typ je?" en de zin "Van alles een beetje" staan op dezelfde plaats; een van de twee is zichtbaar.
  - De ballon van Fien en Jef groeit naar boven; de figuren blijven staan.
- **De letters op een kaart** zijn de kleine toetsen met de streep van hun vinger, zoals in de lessenlijst.
- Op een lager scherm krimpen de kaarten mee; de balk met Start blijft onderaan in beeld. Nagekeken op 1366 x 768 en 1280 x 600.

**De tijdbalk (een beurt van de oefenpagina)**

- **Waar:** in de bovenbalk, in het midden, onder de titel "Oefenen · [keuze]", op de plaats van de balkjes van een les. Links staat "Stoppen", rechts "Voorlezen".
- **Hoe:** ongeveer 320 pixels breed, 10 pixels hoog, afgerond; de grond in `#ddd4c6` (zoals de balkjes), de vulling in `--goed`. Eronder in kleine letters (13 pixels, `--zacht`) "Nog ongeveer 6 minuten"; in de laatste minuut "Nog even".
- **Geen tijdsdruk:** geen seconden, geen cijfers die aftellen, geen klok, geen geluid, geen kleur die verandert als de tijd bijna om is. De balk zegt hoe lang het kind nog oefent, niet hoe snel het moet gaan.
- **Geen beweging (het kind typt; deel 1):** de balk heeft geen overgang en loopt niet vanzelf. Hij groeit in kleine stappen (een honderdste) terwijl het kind typt, en gaat nooit achteruit.
- **De regel onder de balk houdt haar hoogte,** ook op het slotscherm, waar ze leeg is: de bovenbalk verspringt niet.
- De rest van het scherm is het gewone oefenscherm (deel 6): de kaart, de hulpzin, het toetsenbord en de handen. Voor de start staat de knop Start in het midden, op de plaats van de eerste kaart; na Start verschijnt de kaart daar (deel 9, K28; sinds 8 december 2026).

**Het slotscherm van een beurt**

- Links de prent "samen trots" (Fien en Jef met een duim), rechts de tekst, links uitgelijnd: "Goed geoefend!" (Baloo 2, groot), een zin in Andika, "Deze week extra geoefend" met drie bolletjes, en twee knoppen naast elkaar: "Nog 5 minuten" (de hoofdknop, terracotta) en "Terug naar oefenen" (een tweede knop: wit met de dunne inktlijn).
- **Een bolletje** is 26 pixels groot: vol in `--goed`, of leeg met een grijze rand (`#b9c0cc`). Er staan er altijd drie. Voor wie de bolletjes niet ziet, staat er "1 van de 3 dagen".
- Geen sterren en geen cijfers over fouten of snelheid. Een zin over een letter komt er alleen als die letter beter ging.
- Zoals op elk slotscherm (deel 10) komt de focus pas na 0,7 seconde op de hoofdknop, en kiest een spatie of een ingehouden Enter niets.

Waarop steunt dit? **Eigen keuze**, in de lijn van deel 1 (rust), deel 6 (vaste zones) en deel 10 (overzicht); de mock-up is door Nick goedgekeurd op 30 november 2026.
- **Boven de gekozen les** staan haar nieuwe letters als kleine toetsen (`.chip`), gecentreerd boven het nummer; bij de eerste les links uitgelijnd. De rij houdt altijd haar hoogte (30 px), ook als ze leeg is.

## 15. Het woord van de leerkracht (1 december 2026)

Het scherm waar het kind het woord typt dat een les opent (beslissingen, punt 32). Het is geen oefening: een rustig scherm met een ding om te doen.

- **Opbouw:** de bovenbalk met "Les 2 · Het woord van je juf of meester", een witte kaart, en eronder het schermtoetsenbord met de getekende handen. In de kaart: Fien en Jef (klein, zwaaiend) met hun tekstballon ernaast; eronder de opdracht ("Typ het woord en druk op Enter", met de Enter-toets getekend), het typvak, de vaste regel voor de melding en de knop "Start de les".
- **Het typvak:** breed, wit, met de rand van een knop en onderaan een dikkere streep in accentblauw, zoals een toets. De letters groot (Andika, vet), met een streepje waar de volgende letter komt. Hoogstens twaalf letters.
- **Verkeerd woord:** de melding verschijnt op haar vaste regel, in de gewone tekstkleur. Het vak wordt niet rood en er schudt niets (K16). Het woord blijft staan.
- **Juist woord:** het vak krijgt een groene rand (de kleur van het vinkje), de opdracht verdwijnt (haar plaats blijft), Fien en Jef zeggen "Juist! Les 2 is open." en de knop "Start de les" verschijnt op zijn vaste plaats (K20).
- **Het schermtoetsenbord** toont de toets die het kind drukt en wijst niets aan.
- **Op het startscherm:** de knop "Typ het woord" is de hoofdknop van de kaart "Verder waar je was" en een gewone rijknop in de lijst. Een eerdere les zonder 90% heeft een open stip (een ring in accentblauw) in plaats van de volle stip van de les die aan de beurt is: een rij tegelijk valt op (K27).
- **Op het slotscherm:** de regel "Voor les 3 krijg je een woord van je juf of meester." staat klein en rustig onder de knoppen, niet in de tekstballon.
- **Op het leerkrachtscherm:** "nog geen 90%" staat in een klein vakje met een rode rand naast "nee". Rood mag hier: het kind ziet dit scherm niet.

Waarop steunt dit? **Eigen keuze** (Nick, na een mock-up, 1 december 2026), in de lijn van deel 1 (rust), deel 6 (vaste zones) en deel 10 (overzicht).

## 16. Het leerkrachtscherm in tabbladen (3 december 2026)

Het scherm voor de leerkracht (Ctrl + Shift + L) was een lange pagina. Het is nu drie tabbladen, in de stijl van de app (beslissingen, punt 52). Het kind ziet dit scherm niet.

- **Opbouw:** de bovenbalk met "Voor de leerkracht", daaronder een rij met links de drie tabbladen (Dit toestel, Lessen, Instellingen) en rechts een regel uitleg, en daaronder een kaart met een lichte lijn (deel 17) met het gekozen tabblad. Het scherm is precies zo hoog als het venster: de pagina schuift nooit. Alleen de inhoud van de kaart schuift, en alleen als de leerkracht zelf iets opent (Meer cijfers, een fiche, de resultaten van een rustpunt).
- **De tabbladen** volgen de regel van "gekozen" (deel 17; beslissingen 68): het vlak van een kaart zonder lijn, het gekozen tabblad donker met witte letters (Nick, 5 december 2026: het leerkrachtscherm volgt dezelfde regel als de rest, geen eigen, zakelijker stijl). Tot 4 december was het gekozen tabblad ook donker, van 4 tot 8 december geel, op 8 december (middag tot avond) wit met de inktlijn. Ze hebben een vaste maat en een vaste plaats; er verspringt niets als je wisselt (deel 6). Het zijn echte knoppen (muis, Tab en Enter). Het gekozen tabblad blijft staan tot het scherm sluit.
- **Dit toestel** is gemaakt voor een foto per Chromebook: bovenaan de naam van het kind (een typvak) en de datum van vandaag, daaronder twee tabellen naast elkaar (Start tot les 8, les 9 tot 16). Rijen van 46 px, cijfers van 24 px, vet: leesbaar op een foto van het hele scherm. Een les die niet gedaan is, blijft leeg (geen streepjes: een lege rij leest rustiger). Onderaan een regel die de eenheden uitlegt. De knop "Meer cijfers" wisselt de tabel met de andere cijfers; "Terug naar de tabel" brengt je terug.
- **Lessen:** vier groepsknoppen (pillen in het beige van een keuze, zonder lijn; de gekozen groep donker met witte letters), een rij per les (naam, titel, het woord in vet, de stand, de knop Fiche) en het rustpunt als laatste rij van zijn groep, op een lichtere band. De stand is een klein vakje: Klaar (zachtgroen), Nu bezig (klein geel: daar is het kind, "hier ben je"), Dicht (lichtgrijs). Het vakje is geen knop en geen keuze, dus geen donker vlak. Wat opengaat (de fiche, de resultaten), komt onder zijn eigen rij.
- **Instellingen:** twee kolommen. Links de schakelaars, elk een rij met links de titel en een zin uitleg en rechts de knop of knoppen; de knoppen van een stand zijn beige zonder lijn, de gekozen stand donker met witte letters (geen geel en geen terracotta: terracotta is voor de knop die iets doet; een knop die iets doet, zoals "Alle lessen openzetten", houdt de dunne inktlijn). Rechts het toetsenbord van dit toestel en, apart, een vak met een rode rand en de kop "Opgelet" voor het wissen. Rood mag hier: het kind ziet dit scherm niet.
- **Geen knop krijgt vanzelf de focus** als het scherm opent (zoals op het slotscherm, beslissing 50).

Waarop steunt dit? **Eigen keuze** (Nick, na een mock-up, 3 december 2026; projectdocumenten 73 en 74), in de lijn van deel 6 (vaste zones) en deel 10 (overzicht).

## 17. Stijl B, Stripalbum (4 december 2026)

De prenten zijn klare lijn. Met inktlijnen en vertelkaders worden de prenten en de app een geheel: die eenheid doet een eenvoudige stijl verzorgd ogen (beslissingen, punt 55; projectdocumenten 81 tot 85). Deel 1 (rust) blijft de eerste regel: hoe dichter bij het oefenen, hoe rustiger.

### De bouwstenen

| Wat | Hoe |
|---|---|
| Papier | Achtergrond `#F6F1E9` (havermout, zoals voor stijl B), kaart `#FFFDF7`. De stroken van de strip hebben dezelfde kleur als de pagina. Het albumpapier van de mock-up (`#FBF4E2`) vond Nick iets te fel (4 december 2026): de minder gele achtergrond is rustiger, en het geel van "Hier ben je" en van het gekozen tabblad valt er meer op. Het stripgevoel komt van de inktlijnen, de vertelkaders en de prenten, niet van de tint van het papier. De prenten zelf staan sinds 5 december 2026 ook op licht papier, niet vergeeld (deel 7; beslissingen, punt 59). |
| Inktlijn | Drie treden sinds 8 december 2026 (zie "De trap in de lijnen" hieronder): 2,5 px in de tekstkleur (`--lijn`, `--inkt`) rond de kaart die de blikvanger is, tekstballonnen, hoofdknoppen, vertelkaders en prenten; 1,5 px (`--lijn-knop`) rond een gewone knop en het typvak van het dictee; 1 px licht (`--lijn-licht`) rond een grote kaart. Hoeken van een kaart: 12 px. |
| Slagschaduw | Een effen vlak in de inktkleur, 4 px naar rechts en naar onder (`--slag`); 5 of 6 px onder een kaart. Geen zachte schaduwen, geen kleurverlopen. Hoogstens twee keer per scherm. |
| Hoofdknop | Terracotta `#B94A2F`, witte tekst, inktlijn, hoeken 10 px, slagschaduw. Op elk scherm, ook met het toetsenbord erop. |
| Tweede knop | Wit, de dunne inktlijn (`--lijn-knop`), hoeken 10 px, geen schaduw. Tot 8 december: kaartkleur met de dikke lijn en de slagschaduw. |
| Gewone knop | Wit, de dunne inktlijn (`--lijn-knop`), hoeken 8 px, geen schaduw. Tot 8 december: kaartkleur met een inktlijn van 2 px. |
| Tekstballon | Wit, inktlijn, hoeken 22 px, staartje met dezelfde lijn. |
| Vertelkader | Geel `#FFE08A`, inktlijn, rechte hoeken (`.vertelkader`): voor wat de verteller zegt. Tot 8 december ook voor wat gekozen is en voor het etiket op een prent; gekozen heeft nu een eigen teken (een donker vlak, zie hieronder), en het etiket staat in typemachineletters. |
| Etiket | Courier Prime 700 in hoofdletters, minstens 13 px, een lichte letterspatiering, kaartkleur, een inktlijn van 1,5 px, hoeken 3 px (`.etiket`). |
| Wat je kunt kiezen | Een licht vlak, zonder lijn: op de pagina het vlak van een kaart (`--vlak`, `#FFFDF7`), binnen een kaart een iets donkerder beige (`--vlak-knop`, `#F4EEE1`). |
| Gekozen | Een donker vlak in de inktkleur met witte letters, zonder lijn (een deel, een tabblad, een keuzeknop). Een rij in de lessenlijst: een beige band (`--band`, `#ECE3CF`) met een donker streepje van 6 px links. Een kaart of omslag: het etiket "✓ GEKOZEN". Sinds 8 december 2026, avond; ervoor de inktlijn van 2,5 px (`--ring`), en tot 8 december een ring van 3 px binnen het vak. |
| Etiket "GEKOZEN" | Omgekeerd `.etiket`: de inktkleur met witte typemachineletters (13 px), een getekend vinkje, op de bovenrand van een gekozen kaart of omslag (`.gekozen-etiket`). |
| Klein geel | "Hier ben je", "nieuw", en het tabblad in de bovenbalk waar je bent: `--kader`, klein. |
| Stippellijn | 2 px gestippeld `#C9BFA8` tussen de rijen van een lijst. |
| Koppen en knoppen | Baloo 2, 500, 600 en 800 (de trap: deel 18). |
| Stap waar je bent | De balkjes in de bovenbalk: gedaan in de inktkleur, de stap van nu geel met een inktlijn, de rest `#DDD3BD`. |
| Handen | Omtrek in de inktkleur: 2 px, en 3 px voor de vinger die typt. |

### De regels

- **De slagschaduw staat alleen op de hoofdknop en op de kaart die de blikvanger is,** hoogstens twee keer per scherm (sinds 8 december 2026, zie "De trap in de lijnen" hieronder): de letterkaart van "Zoek de toets", de grote kaart van het startscherm, van de oefenpagina en van het verhaal, en een slotscherm. De grote kaart van een oefenscherm krijgt alleen de inktlijn. Een tweede knop heeft geen schaduw meer.
- **De hoofdknop is overal terracotta**, met witte tekst, ook op een scherm met het toetsenbord erop, ook "Tokkelen maar!" op de intro en het knopje in een zin ("Druk dan op Verder"). Beslist door Nick op 5 december 2026 (projectdocument 93, keuze 19). **Geschrapt:** "Op een scherm met het toetsenbord erop is de hoofdknop donker." Dat was een eigen keuze van Claude (4 december), uit vrees dat terracotta op het oranje van de middelvinger zou lijken. **Waarom ze weg is:** de knop draagt het woord "Verder" en het Enter-tekentje, en ze verschijnt pas als het kind klaar is met typen; een knop die op elk scherm dezelfde kleur heeft, hoeft een kind maar een keer te leren. Nagekeken bij een toets van de middelvinger: zie "Nagekeken" onderaan.
- **De toetsen krijgen geen inktlijn:** veertig omlijnde vakjes zijn te druk. Een dunne zandkleurige rand volstaat.
- **De oefenregel is niet veranderd** (keuze van Nick, projectdocument 84): de lichtblauwe band `#F4F8FE`, de getypte letters in `--vaag`, het teken dat moet komen in de lichte vingerkleur met een streep in de volle kleur.
- **Wat gekozen is, heeft een donker vlak (een rij een band, een kaart een etiket); geel betekent alleen nog "hier ben je".** Zie "De trap in de lijnen, gekozen en het geel" hieronder. Terracotta is voor de knop die iets doet. (Tot 8 december 2026, middag: "Wat gekozen is, is geel met een inktlijn"; tot die avond: de inktlijn.)
- **Rood en groen blijven wat ze waren:** rood alleen op het leerkrachtscherm ("Opgelet"), groen voor een vinkje.

### De trap in de lijnen, gekozen en het geel (5 en 8 december 2026)

Beslist door Nick op 5 en 8 december 2026 (projectdocument 93, keuze 16 tot 39; projectdocumenten 97 en 98; beslissingen, punt 60 tot 63). Stijl B blijft; deze regels maken hem rustiger. Nick over de mock-up "B + rust": "Ik vind het al veel beter zo."

**De trap in de lijnen, drie treden** (keuze 16 en 38)

| Trede | Lijn | Waarvoor |
|---|---|---|
| 1 | De dikke inktlijn (2,5 px, `--lijn`) met slagschaduw (`--slag`) | Hoogstens twee keer per scherm, op wat telt: de kaart die de blikvanger is, de hoofdknop, een prent van de strip. |
| 2 | De dunne inktlijn (`--lijn-knop`: 1,5 px in de volle inktkleur), een witte vulling, geen schaduw | Een gewone knop en een tweede knop: "Nog eens", "Nog eens horen", "Terug naar les 4", "Oefenbord", "Opnieuw". Ook het vak waarin het kind typt in het dictee. |
| 3 | De lichte lijn (1 px in `--lijn-licht`: de inktkleur op 18 %), geen schaduw | Een grote kaart waar niets op te klikken valt: de lijst van de lessen, de balk van de oefenpagina, een paneel van het leerkrachtscherm, het vak van de stempels (`.kaart-licht`). Ook een kaart die je kiest (een keuzekaart, een omslag): daar zegt het etiket "GEKOZEN" wat gekozen is. Een kleine knop om te kiezen ("10 min", een deel) heeft geen lijn maar een licht vlak. |

- **Een tekstballon en een vertelkader houden hun inktlijn van 2,5 px.** Ze zijn de taal van de strip en hebben geen schaduw: ze tellen niet mee voor "hoogstens twee keer".
- **De kaart van een oefenscherm** (in een les, een rustpunt) houdt de inktlijn van 2,5 px zonder schaduw: goedgekeurd in projectdocument 84 (keuze 5) en niet gewijzigd in deze ronde.
- **Onthouden (keuze 38):** Nick begint met de dunne inktlijn voor een gewone knop en komt erop terug als het niet goed oogt ("Onthoud keuze twee, maar we beginnen met 1"). De terugval is de lichte lijn van de mock-up van 4 december: 1 px, de inktkleur op 30 %. De lijn staat op een plaats, `--lijn-knop` bovenaan `src/stijl.css`; wisselen is een regel: `--lijn-knop: 1px solid rgba(27, 42, 74, 0.3);`. **Nu geldt: de dunne inktlijn.**
- **Waarom een trap:** met een dikke lijn rond alles stond er kader in kader in kader, en trok niets nog de aandacht (projectdocument 90, punt 2 en 5; 91, R1). **Waarom de knop niet de lichte lijn kreeg:** wit op havermout verschilt nauwelijks (ongeveer 1,1 op 1), en een lichte lijn is op een dof Chromebookscherm te vaag om een knop te herkennen (projectdocument 97, oordeel, punt 2). Label: eigen keuze, niet onderzocht.

**Wat je kunt kiezen, en wat gekozen is** (8 december 2026, avond; projectdocument 103, K3, K4, O2, O3 en O9; projectdocument 104; beslissingen 68 tot 70 en 77). Herziet de inktlijn van "gekozen" (beslissingen 66) en punt 5 van projectdocument 102.

- **Wat je kunt kiezen en niet gekozen is:** een licht vlak, **zonder lijn**. Het vlak steekt net af van waar het op staat: op de pagina (`--achtergrond`) de roomkleur van een kaart (`--vlak`): de delen op het startscherm, de tabbladen van het leerkrachtscherm. Binnen een kaart een iets donkerder beige (`--vlak-knop`, `#F4EEE1`): de keuzeknoppen op het tabblad Oefenen, de groepen en standen op het leerkrachtscherm. Zo ziet een kind dat het erop kan klikken (Nick: de delen lazen "gewoon [als] tekst"), zonder een lijn meer.
- **Wat gekozen is (een kleine knop of een tabblad):** een donker vlak (de inktkleur, `--inkt`) met witte letters, zonder lijn.
- **Een deel dat nog dicht is:** een vager vlak (de kaartkleur op 55 %) en grijze letters (`--dicht`), met het slotje.
- **Twee uitzonderingen, met een reden:** een donker vlak is te zwaar voor zoveel inhoud, en de toetsjes, de stempels en de prenten verliezen hun kleur.
  - **De gekozen rij in de lessenlijst:** een beige band van rand tot rand (`--band`, `#ECE3CF`) met een donker streepje van 6 px links; zie deel 19.
  - **Een gekozen kaart** (tabblad Oefenen) **of omslag** (tabblad Verhaal): het etiket "✓ GEKOZEN" op de bovenrand, rechts, half over de rand; de kaart houdt haar lichte lijn. Zie deel 13 en 14.
- **Het leerkrachtscherm** volgt dezelfde regel: een ingedrukte knop (een groep lessen, een stand in Instellingen, ook "Proef van het verhaal uitzetten") is donker met witte letters, een knop die niet ingedrukt is, het beige zonder lijn. Een knop die iets doet ("Fiche", "Bekijk resultaten", "Alles wissen"), houdt de dunne inktlijn.
- **Wat niet verandert:** het gele etiket "Hier ben je" en het gele "Nu bezig" op het leerkrachtscherm (dat zegt waar een kind is, het is geen keuze; projectdocument 103, K5), de gele tabbladen Lessen, Oefenen en Verhaal in de bovenbalk, het gele luidsprekertje als voorlezen aan staat, de hoofdknop, en de focusring (blauw, 2 px, buiten het vak; alleen in de lessenlijst binnen de rij).
- **Geel betekent alleen nog "hier ben je"**, en is altijd klein. Zo betekent een kleur een ding: geel "hier ben je", het donkere vlak "dit is gekozen", terracotta "dit doet iets".
- **Hoe (voor wie de stijl aanpast):** er is geen laag meer boven het vak en geen `--ring` of `--eigen-rand`. Een nieuwe plek om te kiezen krijgt het lichte vlak dat afsteekt van waar ze op staat (`--vlak` of `--vlak-knop`), en gekozen `background: var(--inkt)` met `color: var(--wit)`. Een kaart of omslag krijgt `gekozenEtiket()` en de regel `.… .gekozen-etiket { display: inline-flex }` voor de gekozen stand.
- **Waarom:** Nick wil niet dat het te veel inktlijnen worden en te druk wordt. De dikke inktlijn met slagschaduw blijft de blikvanger (keuze 16); "gekozen" heeft nu een eigen teken dat niet met de blikvanger botst. Dezelfde regel op Lessen, Oefenen en het leerkrachtscherm: een kind leert ze een keer. Label: eigen keuze (Nick, 8 december 2026, uit varianten in de echte app), niet onderzocht.
- **Geschiedenis:** van 8 december, middag, tot die avond was "gekozen" de inktlijn, even dik als het kader van een kaart, op de buitenkant van het vak (beslissingen 66); van 5 tot 8 december een ring van 3 px binnen het vak, en ervoor geel met een inktlijn.
- **"Hier ben je"** (keuze 23): een klein geel etiket rechts in een gewone rij; de rij zelf is niet geel. De titel van de les van nu blijft vet (Andika 700). Is de les van nu ook de gekozen rij, dan heeft ze het etiket en de band.

**Typemachineletters** (keuze 18 en 39)

- Courier Prime 700 in hoofdletters (`--etiket`, klasse `.etiket`), alleen voor korte etiketten: op een prent ("LES 4", "RUSTPUNT 1"), bij de stempels ("REISPAS · LES 4"), in het verhaal ("HOOFDSTUK 3") en op de oefenpagina ("FIEN EN JEF KIEZEN VOOR JOU").
- **Het nummer staat zonder nul ervoor** (keuze 39): "LES 4", niet "LES 04". In de mock-up staat nog "LES 04" en "HOOFDSTUK 03": de keuze gaat voor. Waarom: in de lijst en in de titels staat ook "Les 4", en een kind leest "nul vier" niet als een les.
- Niet in de lijst van de lessen, en nooit voor wat een kind moet lezen om verder te kunnen. Minstens 13 px.
- Waarom: een etiket uit de wereld van het verhaal (de reispas, de typemachine op zolder) mag eruitzien als getypt; alles wat het kind echt leest of typt, blijft Andika (deel 3).

**De toetsjes in de lijst van de lessen** (keuze 33): zie deel 19. Ze staan met lucht tussen de toetsjes en de stempels, niet meer tegen de stempels.

### Stempels in plaats van sterren

- **De stempel van een les** (`stempelIcoon` in `src/weergave/figuren.ts`, tekenvlak 100 x 100): een cirkel (straal 45, lijn 5), een dunne cirkel (straal 36), in het midden een huisje in lijn met een deurtje, links en rechts een stip. Blauwe inkt `#2F5DA8`, niets gevuld behalve de stippen.
- **Scheef gezet:** de drie stempels staan vast op -9, 6 en -4 graden. Vast, niet willekeurig: het scherm verschilt niet tussen twee keer kijken.
- **Leeg:** een gestippelde cirkel in `#B9AF9E`, zonder inhoud.
- **In de lijst van de lessen staan de stempels er meteen:** geen beweging, geen klank.
- **Op het slotscherm van een les staan ze in een eigen vak** (keuze 30): wit, een lichte lijn, met het etiket "REISPAS · LES 4" erboven en lucht boven de stempels; eronder "2 van de 3 stempels" in Andika 700. De kaart en de hoofdknop zijn de twee dikke lijnen van het slotscherm; de andere knoppen hebben de dunne inktlijn.
- **Het stempelen** (keuze 21 en 35; tot 8 december: "de stempels staan er meteen, geen klap"):
  1. Het slotscherm opent met alles op zijn plaats: het vak met drie lege stippelcirkels, de zin "2 van de 3 stempels", wat Fien en Jef zeggen, en de knoppen. De knoppen werken meteen.
  2. Na 0,4 seconde komt de eerste stempel neer: hij begint 20 % groter en doorzichtig en zakt in 0,2 seconde op zijn plaats (grootte en dekking, geen draaiing, geen stuiter).
  3. Elke volgende stempel begint 0,4 seconde na de vorige. Drie stempels zijn klaar na 1,4 seconde; het maximum is 1,6 seconde.
  4. Een plek zonder stempel blijft een stippelcirkel. Daarna beweegt er niets meer.
  5. Een keer: alleen als het slotscherm opent na een oefening; niet bij terugkeren naar dat scherm en nooit in de lijst van de lessen. Geen flits, geen confetti.
  6. **De klank is voorlopig uit** (Nick, 8 december 2026, avond: "Stempelanimatie is tof, maar het geluid ben ik nog niet van overtuigd. We houden het geluid bij, maar halen het even uit onze tool."; beslissingen 74). De beweging blijft; de stem leest meteen voor. Het bestand en de code blijven: terugzetten is `STEMPELKLANK = true` in `src/weergave/klank.ts`. Hoe de klank klinkt als ze terugkomt (Nick, 8 december: "met een zacht geluidje"): een korte, doffe "tok" (0,18 seconde, een lage toon rond 200 Hz die meteen uitsterft) telkens een stempel neerkomt; nooit bij een plek zonder stempel. Stil genoeg voor een klas met vijfentwintig Chromebooks: de app speelt ze op halve sterkte. Een eigen bestand in de repository (`src/geluid/stempel.wav`, berekend met `scripts/maak-stempelklank.py`), geen CDN.
     - **De klank volgt het luidsprekertje in de bovenbalk:** staat voorlezen uit (de standaard), dan is het stempelen stil. Een voorstel van Claude; de vraag welke instelling de klank volgt, vervalt zolang de klank uit is (beslissingen 63 en 74).
     - **De klank gaat nooit over de voorleesstem heen:** met de klank wacht de stem tot 0,3 seconde na de laatste stempel en leest dan pas voor wat Fien en Jef zeggen. Zonder klank leest de stem meteen voor, zoals vroeger.
  7. **Minder beweging** (keuze 22): staat dat aan op het toestel, dan staan de stempels er meteen, zonder klank.
  - Waarom: de beweging toont dat de stempel verdiend is, op het moment dat het kind kijkt, en ze is voorbij voor het kind verder klikt. Er hangt niets van af: de zin en de knoppen staan er van bij het begin. Label: eigen keuze, niet onderzocht.
- **Maten:** op het slotscherm zoals de sterren vroeger (tot 64 px), in de lijst van het startscherm 32 px.
- **Het totaal van de stempels** rechts naast "De weg naar de stad" (Nick, 8 december 2026, variant B; projectdocument 103, O10; beslissingen 71): de gezette stempel uit de lijst (30 px, -8 graden), dan het getal vet in de koptekst (Baloo 2, 20 px) in het blauw van een stempel (`--stempel`), dan het woord "stempels" in de leesletter, grijs (`--zacht`). Bij een stempel "1 stempel". Het icoon is versiering; het getal en het woord blijven de zin "38 stempels", ook voor een schermlezer. Tot dan stond er alleen "38 stempels" in grijs: dat stond er wat verloren. Op het tabblad Verhaal staat geen totaal van de stempels ("3 van de 7 hoofdstukken gelezen" blijft zoals het was).
- **Twee soorten stempels:** het huisje (Tokkeldorp) voor een les, het tandwiel (Tokkelstad) voor een rustpunt in de reispas. De tandwielen van de niveaus bij een machine blijven ook.
- **In de code en in de bewaarde gegevens heet het nog "sterren"** (`sterren()`, `lv.sterren`): hernoemen brengt de bewaarde voortgang in gevaar en levert het kind niets op.

### Het startscherm

Zie deel 6 en deel 19. De rij van een les is 58 px hoog: het nummer ("Les 3", Baloo 2, vet), de titel (Andika, gewoon; de les van nu vet), de nieuwe toetsen als kleine toetsjes, en helemaal rechts haar stempels, het kleine gele etiket "Hier ben je", of een slotje met "Na les 4". Een rustpunt staat als rij op zijn plaats, met een vinkje als het gedaan is. In de lijst staan geen knoppen: de hele rij is een knop. Per deel zijn er hoogstens zes rijen: de lijst past zonder schuiven. Van 4 december (stijl B) tot document 87 stonden de letters niet in de rij; ze kwamen terug omdat de knoppen weg zijn (er is plaats) en omdat de juf naar de letters verwijst.

### Nagekeken

- **Contrast:** elke tekst op de nagekeken schermen haalt 4,5 op 1 (grote tekst 3 op 1), op drie uitzonderingen na die niet veranderd zijn: de getypte letters en de tweede wachtende regel in een oefenregel (`--vaag`, 2,8 tot 2,9 op 1; keuze van Nick) en de witte letter op een ingedrukte toets in Start (2,1 op 1 op oranje en paars).
- **Afdrukken:** de reispas (liggend A5) drukt af op wit, met dezelfde lijnen; alleen de kopletter is Baloo 2. De handleiding staat niet in de repository en verandert niet mee.
- **Niet nagekeken:** een echt Chromebookscherm. De kaarten zijn iets warmer geworden; de kleuren op een dof scherm moeten opnieuw bekeken worden.

**Nagekeken op 8 december 2026** (de trap in de lijnen, de ring, de etiketten; beslissingen 60 tot 64). In Chrome, op 1366 x 768 en op 1093 x 614 (een laptop met de schaal op 125 %); de beelden staan in `docs/beelden/schermafbeeldingen/2026-12-08-keuzes-december/`.

- **De kleine typemachineletters:** inkt op wit 14,2 op 1, op een kaart 14,0 op 1, op havermout 12,7 op 1. Ze zijn klein (13 en 14 px) en vet; l, I en 1 zijn te onderscheiden, de O en de 0 lijken op elkaar (daarom alleen korte etiketten, nooit iets om over te typen; beslissingen 61).
- **De lichte lijn** (de inktkleur op 18 %) haalt 1,4 op 1 tegen havermout en 1,6 op 1 tegen een kaart. Dat is bewust weinig: ze omlijnt een vlak, ze draagt geen betekenis. **Let op:** ze staat ook rond drie dingen waar je wel op klikt: de kaarten "Een les" en "Alle letters door elkaar" en de keuzeknoppen op de oefenpagina, en de omslagen op het tabblad Verhaal. Voor de rand van iets klikbaars vraagt de richtlijn 3 op 1. Wat je er kiest, is te herkennen aan de inhoud (een titel, een omslag) en krijgt de lijn van "gekozen"; toch is dit een punt voor Nick (beslissingen 62, 3b). De dunne inktlijn haalt 12,7 op 1.
- **De focusring** (wie met Tab werkt) is blauw, 2 px, **buiten** het vak; de lijn van wat gekozen is, is inkt en ligt op de rand van het vak (tot 8 december: 3 px binnen het vak; zie "Nagekeken voor de lijn van gekozen" hieronder); de dunne inktlijn is 1,5 px op de rand. Het blauw haalt 5,4 op 1 tegen havermout en 6,0 op 1 tegen een kaart. Blauw tegen inkt is 2,3 op 1: het verschil zit vooral in de plaats (buiten, met een spleet) en de kleur. Een gekozen rij met de focus toont beide: de inktlijn op de rand en het blauw erbuiten.
- **Niets verspringt** bij het kiezen van een rij (de inhoud van de kaart en de knop "Terug naar les ..." staan voor alle 21 rijen op dezelfde hoogte) en bij het kiezen van een omslag (zeven hoofdstukken, drie standen, beide maten). Geen scherm schuift.
- **De knop "Nog eens horen" en de ballon van Jef raken elkaar niet:** er blijft 221 tot 295 px tussen.
- **Terracotta naast de middelvinger:** wit op terracotta 5,1 op 1; terracotta en het oranje van de middelvinger zijn goed uit elkaar te houden, ook voor wie rood en groen moeilijk onderscheidt (nagerekend voor twee vormen van kleurenblindheid).
- **Geen titel is afgekapt** in de lijst, van 1093 tot 1366 px, met elke les als de les van nu (de krapste rij houdt 3,9 px over op 1093 px).
- **Niet nagekeken:** een echt Chromebookscherm, en de stempelklank op de luidsprekers van een Chromebook in een klas.

**Nagekeken voor de lijn van gekozen, het tandwiel en de knop om te wekken** (8 december 2026, projectdocument 102; beslissingen 66 en 67). In Chrome, op 1366 x 768 en op 1093 x 614 (een laptop met de schaal op 125 %); de beelden en de uitsneden staan in `docs/beelden/schermafbeeldingen/2026-12-08-document-102/`. Gemeten op een schermafbeelding: hoeveel schermpixels inkt er op de rand van het vak liggen.

| Plek | 100 %, voor | 100 %, na | 125 %, voor | 125 %, na |
|---|---|---|---|---|
| Het kader links (de rand van `.kaart`), ter vergelijking | 2 | 2 | 2,5 | 2,5 |
| Het gekozen deel op het startscherm | 3, met 2 px wit erbuiten | 2 | 3,5 tot 3,7, met wit erbuiten | 2,5 |
| De gekozen rij in de lessenlijst | 3 | 2 | 3,5 | 2,5 |
| "Mijn oefening van vandaag", gekozen | 5 | 2 | 6,2 | 2,5 |
| De kaart "Een les", gekozen | 3 binnen de lichte lijn | 2 | 3,7 | 2,5 |
| Een gekozen keuze ("10 min", het lesnummer) | 3, met 1 px wit erbuiten | 2 | 3,4 tot 3,7 | 2,4 tot 2,5 |
| De gekozen omslag op het tabblad Verhaal | 3, met 1 px roomkleur erbuiten | 2 | 3,4 | 2,5 |
| Het gekozen tabblad en de gekozen groep op het leerkrachtscherm | 3 | 2 | 3,4 tot 3,7 | 2,4 tot 2,5 |

- **Even dik als het kader, op beide maten.** Op 125 % ligt een lijn niet altijd op hele schermpixels: de som van de inkt is dan 2,4 tot 2,5 in plaats van precies 2,5. De rand van `.kaart` doet hetzelfde.
- **Niets erbuiten:** net buiten de lijn ligt de kleur van de achtergrond (havermout, of de kaart waarop het vak staat), nergens nog wit of roomkleur van het vak zelf.
- **Niets verspringt:** bij het kiezen van een andere rij, een andere kaart of keuze op de oefenpagina en een andere omslag blijft elk vak op zijn plaats en even groot (nagemeten tot op een honderdste van een pixel, beide maten).
- **Een gevolg op de oefenpagina:** "Mijn oefening van vandaag" heeft nu altijd een rand van 1 px in plaats van 2 px; de kaart is daardoor 2 px lager en de kaarten eronder staan 2 px hoger dan voordien. Dat is een keer, niet bij het kiezen.
- **Het tabblad Verhaal:** de twee knoppen staan naast elkaar (zie deel 13) en geen scherm schuift.
- **Hoe gemeten is op 125 %:** in Chrome met een venster van 1093 x 614 en 1,25 schermpixels per pixel van de stijl. Op een echt toestel kan de browser een rand anders afronden (naar hele schermpixels); de lijn van "gekozen" en het kader zijn allebei een rand van `--lijn` en ronden dan op dezelfde manier af.
- **Niet nagekeken:** een echt Chromebookscherm.

**Nagekeken voor de regel van gekozen en de punten na de bouw** (8 december 2026, avond, projectdocument 104; beslissingen 68 tot 77). In Chrome, op 1366 x 768 en op 1093 x 614 (een laptop met de schaal op 125 %). De beelden voor en na staan naast elkaar in `docs/beelden/schermafbeeldingen/2026-12-08-document-104/` (links main na pull request 77, rechts de tak).

- **Geen scherm schuift**, ook niet het tabblad Verhaal met de bovenbalk en de knop om te wekken in de regel van de machine (de kaart eindigt op 656 px van 768, op 125 % op 550 px van 614).
- **Niets verspringt** bij het kiezen: een rij (de band neemt geen plaats in), een kaart (het etiket staat er altijd, onzichtbaar), een keuzeknop, een omslag, en een hoofdstuk met of zonder machine of knop (de regel van de machine is voor elk hoofdstuk 80 px, op 125 % 78 px; nagemeten voor hoofdstuk 3, 4, 5 en 7). Bij "Zoek de toets" staan de knop Start en de kaart op elkaar.
- **Het etiket "GEKOZEN"** botst niet: met de letters rechts boven in "Een les" (4 px lucht op 125 %, 9 px op 100 %), met de bovenbalk boven "Mijn oefening van vandaag" (7 px op 125 %), en met de rij omslagen erboven (18 px tussen de rijen).
- **Contrast** (nagerekend met de formule van WCAG): wit op de inktkleur 14,2 op 1 (het donkere vlak, het etiket); de inktkleur op `--vlak-knop` 12,3 op 1, op de band 11,1 op 1; grijs (`--dicht`) op het vage vlak van een deel dat dicht is 4,5 op 1. Een keuzeknop die niet kan: grijs op het vagere beige 4,45 op 1, net onder 4,5; een knop die niet te kiezen is, valt buiten die eis, en hij was voordien niet beter. Het lichte vlak zelf haalt tegen zijn ondergrond geen 3 op 1 (wit op havermout ongeveer 1,1 op 1, `--vlak-knop` op een kaart ongeveer 1,1 op 1): het toont dat je kunt klikken, maar draagt geen betekenis; wat gekozen is, is het donkere vlak (12 op 1 en meer).
- **Niet nagekeken:** een echt Chromebookscherm. Het lichte vlak (`--vlak-knop` op een kaart) is op een dof scherm misschien te zwak om een knop te herkennen: in de klastest bekijken.

Waarop steunt dit? **Eigen keuze** (Nick, uit drie voorstellen van Claude; projectdocumenten 82 tot 85).

## 18. Een rustiger bovenbalk en minder vet (4 december 2026)

Een bijsturing van stijl B, geen terugdraaiing (beslissingen, punt 56; projectdocument 86). Nick: "het geheel oogt te druk, we gaan wat aan de vetgedrukte tekst moeten doen, de bovenste banner eenvoudiger maken met minder drukte".

### De bovenbalk

- **Links het logo, rechts de rest samen:** links staat alleen het logo; rechts staan samen de tabbladen, Oefenbord en helemaal rechts het luidsprekertje voor voorlezen (Nick, 4 december 2026: "de knoppen lessen en oefenen en oefenbord samen groeperen rechts"). Tussen de tabbladen en de knoppen staat een zacht verticaal streepje (1 px, 28 px hoog, in de lichte lijn `--lijn-licht`), zoals in de mock-up "B + rust" (Nick, 8 december 2026, avond: "Ik vond dat wel mooi."; projectdocument 103, O8; beslissingen 72). Alleen als er tabbladen zijn. Dezelfde bovenbalk staat op Lessen, Oefenen en Verhaal. Niets meer: geen "Tokkeldorp · leer tokkelen met tien vingers" onder het logo, geen startzin, geen slogan. De balk is hoogstens 64 px hoog (was 72).
- **Voorlezen is een icoon:** een vierkante knop van 40 px met alleen een luidsprekertje, op elk scherm (ook in de lessen en het verhaal). Aan: de luidspreker met twee geluidsgolven, klein geel (het geluid staat aan: "hier ben je"). Uit: de luidspreker met een kruisje, in de kaartkleur. De zin "Voorlezen aan" of "Voorlezen uit" staat in aria-label (voor een schermlezer) en in title (als je erover gaat). Tot 4 december stond de zin in de knop.
- **Waarom:** een kind heeft er alleen de tabbladen en de twee knoppen nodig. Alles wat het kind kiest staat zo op een plek; het logo staat er alleen. De startzin hoort bij het begin van een les (Start, het houdingsblok, Vingers thuis), niet op een balk die altijd in beeld staat. "Tokkeldorp" staat al in de prenten en in het verhaal.

### De trap van de dikte

Als alles vet is, valt niets meer op. Daarom een vaste trap:

| Dikte | Waarvoor |
|---|---|
| **Extra vet (800)**, een keer per scherm | Wat het kind eerst moet zien. Op het startscherm: de titel van de les van nu in de grote kaart en de hoofdknop. Op een oefenscherm: alleen de hoofdknop, als die er staat. |
| **Vet (700)** | "Start", "Les 1" en "Rustpunt 1" vooraan in de lijst van de lessen (Nick, 4 december 2026: in 500 en in de zachte kleur leken ze dunner dan de titels ernaast). |
| **Halfvet (600)** | Koppen ("De weg naar de stad", de titel van een les in de bovenbalk), tabbladen, "Hier ben je", de gewone knoppen en de tweede knop. (Het etiket "LES 4" staat sinds 8 december in typemachineletters, Courier Prime 700.) |
| **Gewoon (500 in Baloo 2, 400 in Andika)** | Al de rest: labels, tellers ("1 van 4", "6 van 12"), de titels in de lijst, kleine bijschriften, de cijfers op het leerkrachtscherm. |

- **De basis van de app staat op 500**, niet meer op 700. Een element zonder eigen dikte is dus gewoon.
- **Andika** blijft voor alles wat het kind leest of typt, in 400; vet (700) alleen waar het iets aanduidt (deel 3).
- **Wat niet veranderd is:** de letters op de toetsen, de letterkaart van "Zoek de toets", de letterchips, wat het kind typt (het woord van de juf of meester, het dictee, de naam op de reispas), het logo, het woord "REISPAS" op de reispas, en het grote cijfer van het aftellen in Start.
- **Het leerkrachtscherm** volgt dezelfde trap, zakelijk: koppen in 600, de kop van een tabel in 600, de cijfers in 500.

### De kleine knoppen in de lijst van de lessen

- **Opnieuw, Extra, Start en Reispas in de lijst zijn tekstknoppen:** zonder inktlijn en zonder vulling, in de inktkleur, gewoon (500). Bij hover en focus een lichte achtergrond (`#F3EBD8`); voor wie met het toetsenbord werkt de focusring van 3 px in de tekstkleur.
- **Het klikvlak blijft groot:** 40 px hoog. De rand is er nog, maar doorzichtig, zodat er niets verspringt.
- **De grote kaart en haar hoofdknop** ("Verder met les 4") houden hun inktlijn en slagschaduw: zij dragen de stripstijl. De tweede knop ("Extra oefenen bij les 3") heeft sinds 8 december de dunne inktlijn, zonder schaduw (deel 17).
- **Waarom:** de inktlijn is de taal van de strip; op twaalf kleine knopjes wordt ze ruis. Ze hoort bij wat het belangrijkst is op het scherm.
- **Te bekijken:** zonder lijn lijkt een kleine knop meer op tekst. Ziet een kind niet dat het op "Opnieuw" kan klikken, dan komt er een dunne onderstreping bij.
- **Sinds deel 19** staan er geen knoppen meer in de lijst. Tot 8 december bleef de stijl van de tekstknop voor "Terug naar les 4" op de grote kaart; die is nu een echte tweede knop (deel 19), en de tekstknop wordt nergens meer gebruikt.

### De grote kaart op een lager venster

- **De kaart blijft heel in beeld**, ook als het venster lager is dan 768 px (een laptop met de schaal op 125 of 150 %). Alleen de prent geeft hoogte af, tot 110 px. De titel, de uitleg en de knoppen veranderen niet.
- **De prent wordt bijgesneden rond 30 % van boven:** zo vallen eerder de voeten weg dan de hoofden.
- **De twee knoppen staan naast elkaar:** 10 px ertussen. Op de smalste kaart (340 px) mag de tweede knop naar onder wikkelen; dan krimpt de prent wat meer.

Waarop steunt dit? **Eigen keuze** (Nick, 4 december 2026); de trap en de rustige knoppen zijn een voorstel van Claude.

## 19. De rij kiest wat de grote kaart toont (4 december 2026)

De lijst "De weg naar de stad" is alleen de weg; de grote kaart is de enige plek waar je een les start, opnieuw doet of extra oefent (beslissingen, punt 58; projectdocument 87). Het idee is van Nick.

### De lijst

- **De hele rij is een knop.** Een klik kiest de rij; de kaart toont dan die les of dat rustpunt. Een klik start nooit iets. Ook een les op slot is aanklikbaar: een kind mag vooruitkijken.
- **Klikbaar tonen:** het handje als cursor en bij hover een heel licht vlak (`--rij-hover`, `#F7F2E6`), duidelijk lichter dan de band van de gekozen rij. Geen pijltje. (Tot 8 december 2026, avond: `#F3EBD8`, te dicht bij de band.)
- **De band en het etiket** (sinds 8 december 2026, avond; Nick koos variant 2; projectdocument 103, O2; beslissingen 69): de gekozen rij krijgt een beige band van rand tot rand van de kaart (`--band`, `#ECE3CF`) met een donker streepje van 6 px links, en geen lijn eromheen. Het streepje staat tegen de linkerrand en houdt boven en onder 9 px vrij (afgeronde rechterhoeken van 3 px): zo blijft het ook in de ronde hoek van de eerste en de laatste rij recht, en is het op elke rij even lang. Getoond naast een streepje van rand tot rand (dat buigt mee in de hoek van de kaart) en een streepje iets van de rand af; dit oogde het rustigst (`docs/beelden/schermafbeeldingen/2026-12-08-document-104/15-hoeken-streepje-drie-varianten.png`). Geen donker vlak: de toetsjes en de stempels houden hun kleur. De rij wordt niet hoger of breder. De les van nu heeft rechts het kleine gele etiket "Hier ben je" en een vette titel; is ze ook gekozen, dan heeft ze ook de band. (Van 8 december, middag, tot die avond: de inktlijn van "gekozen" op de rand van de rij, die niet tot aan de zijkanten van de kaart kwam. Van 4 tot 8 december: de rij van nu geel.)
- **Geen binnenmarge meer, geen ronde hoeken op een rij:** de band loopt van rand tot rand. De kaart knipt de eerste en de laatste rij af in haar eigen ronde hoek (`overflow: hidden`, 12 px), zodat de band de ronding van de kaart volgt. De eerste en de laatste rij zijn even hoog als de andere. De tekst staat op dezelfde plaats als voordien (18 px van de rand; 12 px op een smal venster). (Tot 8 december, avond: een binnenmarge van 6 px, zodat de lijn van "gekozen" niet tegen de lichte lijn van de kaart lag.)
- **De focusring** is blauw (`--accent`, 2 px) en ligt **binnen** de rand van de rij (`outline-offset: -2px`): zonder binnenmarge zou de kaart hem erbuiten wegknippen. Bij focus heeft de rij het lichte vlak van hover; de gekozen rij houdt haar band.
- **Van links naar rechts:** het nummer, de titel, de nieuwe toetsen als kleine toetsjes, en helemaal rechts de stempels, "Hier ben je", het vinkje van een rustpunt of het slotje met "Na les 4".
- **De toetsjes:** `toetsChip()` in klein (26 px hoog), in de zachte vingerkleur met de streep van de vinger. Start: de spatiebalk; les 14: Shift; les 15: de komma en de punt; les 16 en de rustpunten: niets, de plek blijft leeg. Bij een les op slot zijn ze vager (doorzichtigheid 0,5), niet op de rij van de les van nu.
- **Lucht tussen de toetsjes en de stempels** (Nick, 5 december 2026, keuze 33: "het oogt netter en luchtiger"): de toetsjes staan links in een kolom van 92 px, dan 14 px, dan een kolom van 124 px waarin de stempels rechts staan. Tussen het laatste toetsje en de eerste stempel blijft zo ongeveer 70 px lucht, en alles staat onder elkaar. (Tot 8 december: een kolom van 58 px en een van 106 px, de toetsjes tegen de stempels.)
- **De titel wordt nooit afgekapt.** Wordt het krap, dan krimpt de lucht eerst, niet de titel.
- **Op een smal venster** (tot 1280 px breed; een laptop van 1366 x 768 op 125 % geeft 1093 px) staat de rij dichter: minder ruimte, stempels van 26 px, kleinere toetsjes, de titel op 16 px, en minder lucht tussen de toetsjes en de stempels (de maten staan in de media query in `src/stijl.css`). Zo is geen titel afgekapt (`tests/startscherm-rij.test.ts`).

### De grote kaart

- **Bij het openen** toont ze altijd de les (of het rustpunt) van nu, ook na een les, na Extra of na de oefenpagina. De keuze wordt nergens bewaard. Wisselen van tabblad per deel verandert de kaart niet.
- **De prent met het etiket ("LES 4", "RUSTPUNT 1", in typemachineletters), de titel en de toetsen met hun zin** staan er altijd. Alleen de knoppen en een zin verschillen:

| Gekozen rij | Hoofdknop | Tweede knop |
|---|---|---|
| De les van nu | "Verder met les 4" | "Extra oefenen bij les 3" |
| Een les die klaar is | "Extra oefenen" | "Opnieuw" |
| Een les die klaar is, zonder Extra (Start) | "Opnieuw" | |
| Een open les die niet aan de beurt is | "Start de les" | "Extra oefenen", als Extra open is |
| De les die op het woord wacht | "Typ het woord" | |
| Een les op slot | geen; de zin "Na les 4" met het slotje | |
| Een rustpunt dat open is | "Start het rustpunt" | |
| Een rustpunt dat gedaan is | "Opnieuw" | "Reispas", bij het rustpunt met de reispas |
| Een rustpunt op slot | geen; "Na les 6" met het slotje | |

- **"Terug naar les 4"** staat onder de knoppen van elke kaart behalve die van de les van nu: een echte tweede knop met een pijl naar links (wit, de dunne inktlijn), op een vaste plaats (Nick, 5 en 8 december 2026, keuze 20 en 38; wijkt af van K1 in projectdocument 87, waar het een tekstknop was: die leek te weinig op een knop; projectdocument 90, punt 6). Ze opent ook het tabblad van het deel van de les van nu. Zijn alle lessen klaar, dan is er geen les van nu en heet de knop "Terug": ze brengt je terug naar "Alle lessen zijn klaar!".
- **Geen stempels op de kaart:** ze staan een keer, in de rij.
- **De extra dikte (800)** blijft een keer per scherm: de titel op de kaart en de hoofdknop, welke les de kaart ook toont.
- **De hoogte van de kaart** verschilt: met "Terug naar les 4" is ze ongeveer 50 px hoger. Haar plaats en breedte blijven; de lijst beweegt niet.

### Toetsenbord en schermlezer

- Elke rij is een `<button>` met `aria-pressed` (de gekozen rij `true`) en een label dat alles zegt, bijvoorbeeld "Les 3, Even naar de zolder, nieuwe letters e en i, 1 van de 3 stempels". De toetsjes en de stempels zijn `aria-hidden`.
- De titel van de kaart heeft `aria-live="polite"` en meldt zo de nieuwe les.
- De focus staat bij het openen op de hoofdknop, blijft na een klik op een rij op die rij, en gaat na "Terug naar les 4" naar de hoofdknop. De kaart staat in de tabvolgorde voor de lijst.

Waarop steunt dit? **Eigen keuze** (Nick, 4 december 2026, zeven keuzes K1 tot K7 in projectdocument 87; bijgestuurd op 5 en 8 december, projectdocument 93, keuze 17, 20, 23, 33 en 38). De focusring en de compacte rij op een smal venster zijn een eigen keuze van Claude bij het bouwen.
