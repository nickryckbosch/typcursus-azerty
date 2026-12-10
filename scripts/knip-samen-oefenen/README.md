# Uitknippen van samen-oefenen (10 december 2026)

Bron: `docs/beelden/samen/samen-oefenen-origineel.png` (ChatGPT, 1024 x 1536, licht papier).
Uitvoer: `docs/beelden/samen/samen-oefenen.png` (zelfde maat, transparant) en
`src/beelden/samen-oefenen.png` (720 hoog, zoals `scripts/maak-figuren.py`, samen()).

Kopieer het origineel als `bron.png` naar een lege map en voer daar uit:

    python3 knip.py    # het papier aan de rand weg, plus het papier tussen de staart en het hoofd van Fien en tussen de broekspijpen van Jef
    python3 knip2.py   # de witte stukjes tussen de lokken aan de buitenrand van het haar

Het kaartje van Fien, de ogen, de tanden, de koordjes, de sokken en de witte glanslijnen midden in het haar blijven staan. Daarna maakt `scripts/maak-figuren.py` (of de laatste stap van knip.py) de versie van 720 hoog.
