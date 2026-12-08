# Geluid

- `stempel.wav`: de stempelklank van het slotscherm van een les (docs/beslissingen.md, punt 63). 0,18 seconde, mono, 22 050 Hz, ongeveer 8 kB.
  **Voorlopig speelt de klank niet** (Nick, 8 december 2026; docs/beslissingen.md, punt 74). Het bestand en de code blijven bewaard; terugzetten is een regel: `STEMPELKLANK = true` in `src/weergave/klank.ts`.

De klank is berekend met `scripts/maak-stempelklank.py`, niet opgenomen: er zit geen geluid van iemand anders in. Ze valt onder de licentie van deze repository (zie `LICENSE`). Geen CDN: het bestand zit in de repository, zoals de lettertypes.
