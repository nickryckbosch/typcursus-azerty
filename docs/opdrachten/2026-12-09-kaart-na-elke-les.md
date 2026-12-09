# Opdracht: de kaart "Mijn moeilijke letters" na elke les bijwerken

Opgesteld op 9 december 2026 door de projectchat (Opus), met Nick. Dit is **projectdocument 112, hoofdstuk 3** (stap 2 van het plan voor het algoritme); de rest van document 112 (het plan nu en met de accounts) staat alleen in het projectdocument. Wat er gebouwd is, staat in `docs/beslissingen.md`, punt 81. Steunt op document 111 (het naspelen) en beslissingen 53 en 80.

## Beslist door Nick (9 december 2026, 10.27 uur)

- **Nu:** de kaart wordt alleen bijgewerkt als het kind de oefenpagina opent (`src/schermen/oefenen.ts`) of "Mijn oefening van vandaag" start (`src/app.ts`), met `werkKaartBij` uit `src/logica/moeilijk.ts` (beslissingen 53: "een plek en twee momenten").
- **Nieuw:** de kaart wordt ook bijgewerkt telkens als een les, een beurt "Extra", een rustpunt of het verhaal (een machine wekken) bewaard is en het slotscherm komt. Met dezelfde functie `werkKaartBij`, met de letters van de open lessen (zoals op de oefenpagina), en daarna bewaren.
- **Op het scherm verandert niets.** Het slotscherm toont de kaart niet en zegt niets nieuws. Het leerkrachtscherm toont de kaart nu niet.
- **Het logboek van de kaart** krijgt zoals nu alleen een regel als er andere letters op de kaart komen.

## Waarom

- In het naspelen (document 111, kind J) zag de regel de zwakke letter in 75% van de lessen, maar de kaart toonde ze in 33%: de kaart wordt alleen bijgewerkt als het kind de oefenpagina opent.
- De kaart moet bij elk kind bij zijn voor de aanduiding voor de leerkracht en voor wat er in de database komt (met de accounts).
- **Tegen:** de kaart verandert op een moment dat het kind ze niet ziet. Geen probleem: het kind ziet de kaart pas op de oefenpagina, en daar werd ze toch al bijgewerkt.

## Tests (zinnen die Nick leest; document 89)

1. Een kind dat na les 7 nooit de oefenpagina opent, heeft na elke les een kaart die klopt met de regel.
2. Na het slot van een les staat er niets nieuws op het scherm.
3. De kaart wordt ook bijgewerkt na een beurt "Extra", een rustpunt en het verhaal.
4. Het logboek van de kaart krijgt alleen een regel als er andere letters op de kaart komen.
5. De oefenpagina openen en "Mijn oefening van vandaag" werken zoals voorheen.

## Werkwijze

Een nieuwe tak vanaf de laatste main (`claude/kaart-na-elke-les`). Geen mock-up. `docs/beslissingen.md` bijwerken als een nieuw punt. Samenvoegen pas na het ja van Nick. Geen klemtoonaccenten.
