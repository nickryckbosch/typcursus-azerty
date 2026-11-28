# Opdracht: placeholders voor prenten en een prentenlijst (Fable)

Opgesteld door de projectchat op 28 november 2026 (17.45 uur), op de afspraak "eerst de lessen, prenten en verhaal later" (projectdocument 07, beslist door Nick). In de repository gezet op 28 november (21.40 uur), met het ja van Nick. **Met Fable**, want het is een regel die voor alle lessen geldt.

Uitvoeren **na de test op een Chromebook van maandag 30 november**. Vraag Nick eerst wat die test opleverde. Staat de opdracht `docs/opdrachten/2026-11-28-vormgeving-na-test.md` nog open, vraag dan welke eerst komt: beide raken het spelsjabloon (K22).

Kijk eerst na of je tak de hoofdversie bevat. Maak een nieuwe tak vanaf main.

## Waarom

De lessen zijn de kern van het oefenen en het leren (Nick). De prenten en het verhaal komen in een keer na de klastest (projectdocumenten 07 en 31). Tot dan staat er een placeholder, zodat de schermindeling later niet verspringt (K20) en het tekenwerk maar een keer gebeurt (M6 in projectdocument 27-merk).

## Wat

0. Verander niets aan les 0 en 1, behalve fouten (stopregel in projectdocument 07).

1. **Lesdata.** Geef elke les en elk spel een veld voor de prent dat leeg mag zijn, en elke les een veld voor de openingszin van het verhaal dat leeg mag zijn. Pas de namen aan aan wat er al in `src/content/nl-BE` staat.

2. **Geen prent.** Is het veld van de prent leeg, dan toont de app het vak op dezelfde plek en in dezelfde maat als met een prent, als een egaal vlak in een zachte kleur uit de stijlgids. Geen tekst in het vak. Wat de app zelf tekent (stenen, bal, keien), staat op dat vlak.

3. **Geen openingszin.** Is het veld leeg, dan toont de app niets op die plek en verspringt er niets.

4. **Prentenlijst.** Maak `docs/prentenlijst.md` met een regel per vak: nummer, les, plek in het dorp, wat er op de prent moet, maat en verhouding van het vak, wat de app erbovenop tekent, en de stand (placeholder of prent klaar). Vul de lijst voor les 0 tot 5 en houd ze bij voor elke nieuwe les.

5. **Tests.** Een les zonder prent en zonder openingszin werkt volledig. De schermindeling is gelijk met en zonder prent.

6. **Wat geen placeholder mag zijn:** het huis, het toetsenbord, de handen, de vingerkleuren en de houding.

7. **Tonen.** Toon schermafbeeldingen van een les met en zonder prent, op 1366 x 768, voor je een pull request maakt. Zet het waarom in `docs/beslissingen.md`.

## Wat er later bijkomt (niet in deze opdracht)

Les 6 tot 16 komen na de klastest, met dezelfde placeholders, drie tussenstops en een herhalingsweek na elke tussenstop (projectdocument 28, H2). De gerichte les per kind in de herhalingsweek is een aparte opdracht (projectdocument 30, 5b).
