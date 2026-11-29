# Opdracht: een opdracht bovenaan, "terug naar je plek" bij het toetsenbord (Fable)

Opgesteld door de projectchat op 29 november 2026, na een mockup die Nick zag en goedkeurde ("Je mag het zo laten uitwerken allemaal"). Mockup met schermen voor en na: https://claude.ai/artifact/YE4EWJA59W4u5dmeifG93B . **Met Fable**: het is een regel voor alle lessen waarin een vinger zijn plek verlaat.

Uitvoeren **nu, voor de test op een Chromebook van maandag 30 november**: Nick wil het oplichten van de toetsen daar al testen (29 november, 14.26 uur). Dit is de eerste opdracht in de rij; `2026-11-28-vormgeving-na-test.md`, `2026-11-28-placeholders-en-prentenlijst.md` en de opdracht over het openen van de lessen komen daarna, elk in een eigen sessie (een chat tegelijk aan de code, projectdocument 07). Houd het klein en veilig: de hoofdversie moet maandagochtend werken. Voeg samen na het ja van Nick, ten laatste zondagavond, zodat GitHub Pages de nieuwe versie op tijd toont.

Kijk eerst na of je tak de hoofdversie bevat. Maak een nieuwe tak vanaf main. De stopregel voor les 0 en 1 geldt (projectdocument 07): les 1 verandert hier niet.

## Waarom

In "Zoek op de zolder" (les 3) stond bovenaan: "Druk op de letter die je ziet. Is het een letter van de zolder, ga dan meteen terug naar je plek." Nick vond dat te veel; de regel ging verloren. Twee soorten informatie op een plek (wat je doet, en hoe je vinger beweegt), een voorwaarde die het kind bij elke letter moet nagaan, en een zin die er ook staat bij letters waar niets terug moet. De hulpzin onder het toetsenbord zag Nick zelfs niet.

Steunt op: eigen keuze, toepassing van K16, K20 en K26. Kanttekening: onderzoek naar motorisch leren raadt aan de aandacht op een doel buiten het lichaam te richten (projectdocument 13, B5); "terug naar de d" doet dat (een toets), "terug naar je plek" minder. Niet opgezocht voor typen bij kinderen.

## Wat

1. **De opdracht bovenaan is een handeling, kort en overal dezelfde.** In "Zoek de toets" van les 2, 3 en 5: "Druk op de letter die je ziet." (zoals les 4 al heeft). Les 1 blijft zoals ze is (stopregel). Geen tweede zin.

2. **De hulpzin staat boven het toetsenbord, vlak onder de kaart** (voorstel B in de mockup; beslist door Nick). Hij staat dus tussen het podium en het toetsenbord, iets vetter dan nu. Geldt voor elk scherm met de hulpzin, in alle lessen. Niets verspringt (K20): de plek blijft dezelfde, ook als de zin leeg is.

3. **De regel staat in de hulpzin, alleen wanneer hij nodig is.** Na een letter van de zolder of de kelder komt er een zin bij:
   - middelvinger, ringvinger of pink: "Typ de e met je linkermiddelvinger. Dan terug naar de d." (de toets van die vinger in de woonkamer);
   - wijsvinger (g, h, en later r, t, u, y, v, b, n): "... Dan terug naar het bultje.";
   - een letter van de woonkamer krijgt niets extra. De app beslist, niet het kind.
   Zet de zinnen in `teksten.json`, zonder klemtoonaccenten, en de regel in `docs/stijlgids.md` (schrijfregel van K26).

4. **Vaste eerste kaarten die de beweging laten inoefenen** (beslist door Nick: na het oefenbord in de klas nog eens inoefenen, om het teruggaan te automatiseren). Een veld in de lesdata, bijvoorbeeld `begin`, met een vaste reeks die eindigt op de thuistoets:
   - les 3: d e d e d e d, dan k i k i k i k;
   - les 5: f g f g f g f, dan j h j h j h j;
   - daarna willekeurig zoals nu, zodat het aantal kaarten 24 wordt (14 vast, 10 willekeurig; ongeveer 2 minuten).
   Waarom eindigen op de thuistoets: de laatste beweging is dan de terugkeer. Waarom eerst apart en dan gemengd: projectdocument 29. Les 2 en 4 krijgen geen vaste reeks: daar verlaat geen vinger zijn plek.

5. **Na een juiste letter van de zolder of de kelder licht de toets in de woonkamer kort op, als rand.**
   - Alleen een rand in de vingerkleur, de toets blijft wit; ongeveer een halve seconde; daarna dooft hij uit. Er beweegt niets.
   - Anders dan de volgende toets (die is gevuld en blijft tot het kind drukt): gevuld betekent "druk hier", een rand betekent "hier woont je vinger". Zo zijn er nooit twee gevulde toetsen tegelijk (K20).
   - Alleen zolang de hulp voor die letter zichtbaar is. Als de hulp later per toets afbouwt (K17), verdwijnt ook dit.
   - **Wat ons van mening zou doen veranderen:** drukken kinderen na een letter van de zolder vaker de toets van de woonkamer terwijl er een andere letter gevraagd was (te zien in de metingen per toets: de verkeerd gedrukte toets), dan laten we het oplichten weg.

6. **Tests.**
   - De vaste reeks komt eerst en eindigt op de thuistoets; daarna geen twee keer na elkaar dezelfde toets (bestaande regel van `zoekReeks`).
   - De hulpzin krijgt "Dan terug naar ..." alleen bij letters van de zolder en de kelder, met de juiste toets of het bultje per vinger.
   - In les 2 tot 5 heeft "Zoek de toets" een opdracht van een zin.
   - Een aanslag gaat nooit verloren, ook niet tijdens het oplichten.

7. **Tonen.** Schermafbeeldingen op 1366 x 768 van les 3 en les 5, voor en na, en van het moment van oplichten. Geen pull request voor Nick ja zegt. Zet het waarom in `docs/beslissingen.md`, met een verwijzing naar deze opdracht en de mockup.

## Niet in deze opdracht

- De tekstballon van Fien en Jef bij de oefenregels blijft de plek voor tips zoals "Je middelvinger gaat naar de zolder en komt meteen terug".
- Les 6 tot 16 volgen dezelfde regel als ze gebouwd worden.
