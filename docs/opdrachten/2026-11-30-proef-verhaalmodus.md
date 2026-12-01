# Opdracht: een werkende proef van de verhaalmodus, achter een schakelaar

> **Aangevuld op 1 december 2026:** het toverspoor op het wekscherm (docs/beslissingen.md, punt 33) en het script van zeven hoofdstukken met lege vakken, de slotstrook na het wekken, opschriften en de drie noten in de wind (punt 34; projectdocument 50).

Opgesteld en uitgevoerd door de projectchat (Fable) op 30 november 2026, na het akkoord van Nick ("Je mag het beginnen maken"). De redenering staat in projectdocument 39 (V6 tot V9) en projectdocument 40; de mock-ups: https://claude.ai/artifact/KMSr6tkp1bLk8oQq7BKZUw (scherm 5 tot 11).

## Waarom een proef in de app

Nick: "Ik ga pas bijsturingen ontdekken als ik er echt in aan het werken ben." Een losse pagina zou dubbel werk zijn: het typen, het toetsenbord, de handen, de bovenbalk en de strook bestaan al in de app. De proef staat daarom in de app zelf, maar achter een schakelaar op het leerkrachtscherm die standaard uit staat. Zolang hij uit staat, ziet de klas er niets van.

## Wat

1. **De schakelaar.** Leerkrachtscherm (Ctrl + Shift + L), onderaan: "Proef: het verhaal". Hij geldt alleen op dat toestel.
2. **Het tabblad.** Staat de proef aan, dan staan op het startscherm twee tabbladen: Lessen en Verhaal (later komt Spelletjes rechts ernaast).
3. **Het verhaaloverzicht.** De weg naar de stad met zeven omslagen, het gekozen hoofdstuk met de knop "Lees de strip", en het lied van de stad (een stukje per machine).
4. **Twee hoofdstukken om te lezen.** Hoofdstuk 1 is de strook van les 0 (dezelfde data, niet overgeschreven). Hoofdstuk 3 heeft een strook van twee liggende prenten: de boomgaard en het wek-vak met de speurhond.
5. **Een machine wekken.** Hoe moeilijk (een, twee of drie tandwielen), woorden typen, een noot per juist woord, een tandje van de veer per fout, geen klok. Wakker: de machine staat in kleur en het kind krijgt een stukje van het lied. Veer afgelopen: opnieuw proberen; er gaat niets verloren.
6. **De data.** `src/content/nl-BE/verhaal.json` (hoofdstukken en machines), de prenten in `src/beelden/verhaal/`, `src/beelden/machines/` en `src/beelden/strip/`.
7. **Tests, stijlgids (deel 13), beslissingen (punt 22), prentenlijst, testlijst.**

## Wat de proef niet heeft

- **Geen geluid.** Het lied is een tekening. De regels "je wint het stukje op een klok / met een tweede stem / op de volle beiaard" uit de mock-up staan er daarom niet.
- **Hoofdstuk 2 en 4 tot 7** staan er als "komt later": er zijn nog geen prenten.
- **De prenten zijn voorlopig:** de boomgaard en de speurhond komen uit de verkenning van Nick, verkleind. De speurhond is een uitsnede uit het blad met vijf machines.
- **De tekst van hoofdstuk 3 is een voorbeeld.** In het ontwerp gaat dit hoofdstuk open na les 6; in de proef na les 5, omdat les 6 nog niet bestaat.
- **Het verhaalkaartje op het slot van een les (V4) en de deelprent (V5)** zijn niet gebouwd.

## Wat nog volgt

- Nick probeert de proef en zegt wat anders moet.
- Daarna: de echte prenten en teksten per hoofdstuk, het geluid, en de beslissing of de schakelaar weg mag.
