# Opdracht: de oefenpagina (tabblad Oefenen) en de knop "Extra"

Opgesteld door de projectchat (Opus) op 30 november 2026, na het akkoord van Nick op de mock-up: "Je mag de oefenpagina zo bouwen. Ziet er goed uit." Uit te voeren met **Fable** in Claude Code (groot nieuw onderdeel en nieuw scherm, document 07).

- **Redenering:** projectdocument 41, hoofdstuk 3 (O1 tot O4).
- **Mock-ups:** https://claude.ai/artifact/M6hguDpm7h42X93KBSEaHo, scherm 1 tot 4. Scherm 2 is klikbaar.
- **Aanleiding:** de juf van het vierde leerjaar (zij werkte al met Typ10) wil een pagina om extra te oefenen.

Begin met nakijken of je op main zit (document 07, "Eerst de tak nakijken").

## Waarom

Extra oefenen kan nu alleen per les. Een vaste pagina geeft de leerkracht een plek voor de dagstarter, de werkbrief of de hoek, en het kind kan kiezen wat en hoe lang het oefent, ook thuis zonder leerkracht. Oefenen hoort bij de kern, daarom staat het tabblad naast Lessen, voor Verhaal.

## Wat

### 1. Startscherm (mock-up scherm 1)

- **Tabbladen:** Lessen · Oefenen · Verhaal. Verhaal blijft achter de schakelaar van de proef (zoals nu). Oefenen staat er altijd, zodra extra oefenen bij minstens een les open is (K15: de les een keer tot het einde gedaan). Daarvoor staat er geen tabblad Oefenen. Staat de verhaalproef uit en is Oefenen er, dan zijn er dus twee tabbladen: Lessen en Oefenen.
- **In de lessenlijst** heet de knop "Extra oefenen" voortaan **"Extra"** (idee van Nick). Hij doet hetzelfde als nu: de oefeningen van die les.
- De grote knop "Extra oefenen bij les X" in de kaart bovenaan blijft zoals hij is.

### 2. De oefenpagina (mock-up scherm 2)

Zelfde bovenbalk, ballon en figuren als het startscherm. Van boven naar onder:

1. **"Mijn oefening van vandaag"** (standaard gekozen), met de onderregel "Fien en Jef kiezen voor jou". Zolang het adaptieve algoritme er niet is (document 30, fase 4): alle geleerde letters door elkaar, met losse toetsen, woorden en (vanaf les 4) zinnen door elkaar. De zin op de kaart noemt de letters niet als er nog geen moeilijke letters zijn: dan "Alle letters door elkaar.".
2. **"Of kies zelf"**, drie kaarten:
   - **Een les:** knoppen met het nummer van elke les waar extra oefenen open is. Kiezen = de items van die les, zoals "Extra" nu (drie kwart uit die les, de rest uit vroegere lessen).
   - **Alle letters door elkaar:** alle items van alle open lessen, gelijk verdeeld. Onder de titel de geleerde letters.
   - **Mijn moeilijke letters:** hoogstens twee probleemtoetsen volgens de regel van document 12 (gebruik `overzichtPerToets` in metingen.ts). Een derde van de items bevat die letters, twee derde is gemengd (document 30, regel 2). Spiegelfouten samen (document 12). **Zolang er geen probleemtoets is, of te weinig metingen (minder dan 20 keer per toets), staat de kaart er niet.** Dan zijn er twee kaarten; de breedte van de kaarten verandert niet (geen verspringen: zet een leeg vak op de derde plaats).
3. **Onderaan een balk:**
   - **"Wat typ je?"**: Losse toetsen · Woorden · Zinnen. Bij "Mijn oefening van vandaag" staat er in de plaats "Van alles een beetje". Wat niet kan, is grijs en niet te kiezen: Zinnen als er geen zinnen zijn in de gekozen lessen (les 1 tot 3); bij les 1 en 2 heet Woorden "Groepjes" (K5).
   - **"Hoe lang?"**: 5 min · 10 min · 15 min. **Standaard 10 minuten** (voorstel in document 41, niet tegengesproken door Nick).
   - De knop **"Start · 10 min"** (het getal volgt de keuze).
4. **De ballon** links verandert met de keuze (zinnen uit de mock-up, positief: "De s en de l willen nog even met je spelen.").
5. De pagina onthoudt de laatste keuze op dat toestel.

### 3. Oefenen (mock-up scherm 3)

- **Eerst lezen, dan starten:** zoals elke oefening wacht de beurt op Start. De tijd loopt pas daarna.
- **Een beurt is een lus van korte blokken:** 5 kaarten "Druk op de toets die je ziet", dan 2 oefenregels, dan weer kaarten, enzovoort (idee van Nick, 28 november: rijen afwisselen met kaarten). Bij "Losse toetsen" alleen kaarten; bij Woorden of Zinnen de regels uit die soort. Hergebruik de bestaande blokken (zoek-toets, typregels) en de generator van extraoefenen.ts: breid die uit met de gekozen bronnen en soort, niet een tweede generator.
- **De tijdbalk:** bovenaan in het midden, onder de titel "Oefenen · [keuze]". Een balk die volloopt in de groene kleur, met "Nog ongeveer 6 minuten" (afgerond op hele minuten; de laatste minuut: "Nog even"). **Geen seconden, geen klok die tikt, geen geluid.** De tijd telt alleen actieve tijd (zoals de Tijdmeter: een pauze of een verborgen tabblad telt niet).
- **De tijd is om:** het kind maakt de regel of de kaart af, daarna komt het slotscherm. Nooit midden in een regel stoppen.
- **Stoppen kan altijd** met de knop links bovenaan ("‹ Stoppen"), zonder vraag en zonder dat er iets verloren gaat. Een gestopte beurt telt niet als "af".
- Het telt niet mee voor de sterren (zoals extra oefenen nu). De metingen per toets worden wel bewaard, zoals bij extra oefenen.

### 4. Slotscherm (mock-up scherm 4)

- "Goed geoefend!", hoe lang het kind oefende, en als een moeilijke letter beter ging dan de vorige beurt een zin zoals "De s en de l gingen al beter dan vorige keer." (anders geen zin; nooit een zin over wat slechter ging).
- **De drie bolletjes "Deze week extra geoefend"** volgens L5 in projectdocument 36: een bolletje per dag zonder nieuwe les waarop het kind minstens een beurt tot het einde deed, hoogstens drie. Een lesdag is de dag waarop het kind een les voor het eerst doet. Een beurt op de oefenpagina en "Extra" bij een les tellen allebei.
- Knoppen: **"Nog 5 minuten"** (een nieuwe beurt van 5 minuten met dezelfde keuze) en **"Terug naar oefenen"**.

### 5. Wat de app bewaart

Per beurt (oefenpagina en "Extra"): de datum, de keuze (soort, lessen, letters), de geplande en de actieve minuten, en of de beurt af was. Dat is nodig voor de bolletjes en later voor de leerkrachtpagina (document 36). Zet het versienummer van de voortgang alleen omhoog als oude gegevens anders gelezen moeten worden, en zet oude gegevens om zonder verlies (zoals in opslag.ts).

### 6. Leerkrachtscherm

In de tabel met tijden een regel per keuze van de oefenpagina (of een regel "Oefenpagina" met het aantal beurten en de minuten deze week). Hou het klein; de echte leerkrachtpagina komt later.

## Wat niet

- **Geen adaptief algoritme.** "Mijn oefening van vandaag" is voorlopig "alle letters door elkaar"; document 30 volgt in fase 4.
- **Geen "opdracht van de juf"** bovenaan de pagina: dat vraagt accounts (fase 5).
- **Geen nieuwe woordenbank** in deze opdracht. Gebruik de lijsten van de lessen. Valt het op dat woorden te vaak terugkomen in 15 minuten, noteer het in de takenlijst (projectdocument 41 stelt een woordenbank voor).
- **Geen Spelletjes-knop** op het slotscherm: het tabblad Spelletjes bestaat nog niet.

## Regels die blijven gelden

- Rust op het scherm: niets beweegt vanzelf, niets verspringt (K20, K27). De tijdbalk groeit zonder animatie, per minuut of per paar seconden, zonder te springen.
- Eerst lezen, dan starten (K28).
- Elke samengestelde regel voldoet aan regelcheck.ts.
- Geen klemtoonaccenten in teksten.
- Teksten in teksten.json.

## Klaar als

- Tests voor: welke lessen en letters er te kiezen zijn, de grijze knoppen, de generator per keuze en soort (alleen geleerde toetsen, een derde gericht bij moeilijke letters), de tijd (alleen actief, regel afmaken), de bolletjes (lesdag telt niet, gestopte beurt telt niet, hoogstens drie) en het omzetten van oude gegevens.
- docs/beslissingen.md (een nieuw punt), docs/stijlgids.md (de oefenpagina en de tijdbalk), docs/testlijst.md.
- **Schermafbeeldingen op 1366 x 768 voor de pull request**, aan Nick tonen: het startscherm met de tabbladen en de knop "Extra", de oefenpagina (met en zonder "Mijn moeilijke letters"), een kaart en een regel met de tijdbalk, en het slotscherm. Pas na zijn akkoord de pull request.
