"""Zet de prenten van 2 december klaar voor de spelstroken van de app.

Gebruik (vanuit de hoofdmap van het project, Python 3 met Pillow):
    python3 scripts/maak-spelstroken.py

Invoer:  docs/beelden/prenten-2-december/decors/les-XX-<plek>.webp (2172 x 724)
         docs/beelden/prenten-2-december/knipsels/<plek>/<naam>.webp
         docs/beelden/prenten-2-december/figuren/hond-<houding>.png
Uitvoer: src/beelden/spel/<plek>/decor.webp
         src/beelden/spel/<plek>/<naam>.webp (strak bijgesneden, hoogstens 240 breed)
         src/beelden/spel/hond-<houding>.webp (strak bijgesneden, 320 hoog)

Een knipsel is in de strook hoogstens ongeveer 90 punten breed (van 2172):
240 pixels blijft scherp als het scherm meeschaalt. Het script drukt per
knipsel de verhouding hoogte op breedte af; die staat in de strookmodules.
"""

from pathlib import Path

from PIL import Image

BRON = Path("docs/beelden/prenten-2-december")
DOEL = Path("src/beelden/spel")
KNIPSEL_BREEDTE = 240
HOND_HOOGTE = 320
MIN_ALFA = 8
# Knipsels die de app niet gebruikt (docs/beslissingen.md, 40): de mand staat al in
# het decor, het lampje is een hele lantaarnpaal die niet op de paaltjes past, en
# de paal van de wegwijzer staat al in het decor van les 13.
NIET_GEBRUIKT = {"mand", "lampje-groot", "lampje-klein", "paal"}

DECORS = {
    "beek": "les-01-beek",
    "wei": "les-02-wei",
    "dijk": "les-03-dijk",
    "sneeuw": "les-04-sneeuw",
    "tuin": "les-05-tuin",
    "zolder": "les-06-zolder",
    "boomgaard": "les-07-boomgaard",
    "markt": "les-08-markt",
    "zandweg": "les-09-zandweg",
    "molen": "les-10-molen",
    "vijver": "les-11-vijver",
    "boerderij": "les-12-boerderij",
    "wegwijzer": "les-13-wegwijzer",
}


def strak(prent):
    kader = prent.getchannel("A").point(lambda a: 255 if a > MIN_ALFA else 0).getbbox()
    return prent.crop(kader)


def main():
    for plek, decor in DECORS.items():
        map_ = DOEL / plek
        map_.mkdir(parents=True, exist_ok=True)
        Image.open(BRON / "decors" / f"{decor}.webp").convert("RGB").save(map_ / "decor.webp", quality=84, method=6)
        knipsels = BRON / "knipsels" / plek
        for bestand in sorted(knipsels.glob("*.webp")) if knipsels.exists() else []:
            if bestand.stem in NIET_GEBRUIKT:
                continue
            prent = strak(Image.open(bestand).convert("RGBA"))
            if prent.width > KNIPSEL_BREEDTE:
                prent = prent.resize((KNIPSEL_BREEDTE, round(prent.height * KNIPSEL_BREEDTE / prent.width)), Image.LANCZOS)
            prent.save(map_ / bestand.name, quality=88, method=6)
            print(f"{plek}/{bestand.stem}: verhouding {prent.height / prent.width:.3f}")
    for houding in ["staand", "zittend", "snuffelend"]:
        prent = strak(Image.open(BRON / "figuren" / f"hond-{houding}.png").convert("RGBA"))
        schaal = HOND_HOOGTE / 563  # dezelfde schaal voor elke houding: de hond blijft even groot
        prent = prent.resize((round(prent.width * schaal), round(prent.height * schaal)), Image.LANCZOS)
        prent.save(DOEL / f"hond-{houding}.webp", quality=88, method=6)
        print(f"hond-{houding}: {prent.width} x {prent.height}")


if __name__ == "__main__":
    main()
