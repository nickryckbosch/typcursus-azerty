"""Maakt de prenten van Fien en Jef voor de app uit de twaalf losse bronprenten.

Gebruik (vanuit de hoofdmap van het project, Python 3 met Pillow):
    python3 scripts/maak-figuren.py

Sinds 11 december 2026 komen alle bronnen uit de tekenronde van die dag, in de
nieuwe kleren (kleren A, projectdocument 106; tekenronde: projectdocument 119):
- duim, blij, trots, aanmoedigend en nadenkend, voor Fien en voor Jef: nieuw
  getekend in ChatGPT, meteen op een transparante achtergrond (originelen
  1024 x 1536), dus er hoeft niets uitgeknipt te worden. Trots is een vuist in
  de lucht met de andere hand op de heup, zodat het anders is dan de duim;
- zwaai: Fien en Jef uit de welkomstprent (fien-L0 en jef-L0 B), zonder nieuwe
  tekening;
- de prenten samen zwaaien, wijzen en trots: nieuw getekend, ook transparant.
  Samen oefenen is van 10 december (projectdocument 117).
De spelstroken gebruiken dit script niet meer: zij houden voorlopig de oude
zwaaifiguren in src/beelden/fien-strook.png en jef-strook.png (projectdocument
120). Die worden hier niet gemaakt en niet overschreven.
Van 2 tot 10 december kwamen de bronnen uit docs/beelden/prenten-2-december/figuren/,
trots uit de houdingenbladen van 30 november (scripts/knip-houdingen.py).

Invoer:  docs/beelden/figuren/<kind>-<houding>.webp
         (twaalf bronprenten, elk een hele figuur op een doorzichtige
         achtergrond, strak bijgesneden)
         docs/beelden/samen/samen-<soort>.png (Fien en Jef samen, zie samen())
Uitvoer: src/beelden/<kind>-<houding>.png en src/beelden/samen-<soort>.png

Dit script vervangt scripts/knip-figuren.py, dat de figuren uit een blad met
zes houdingen knipte. De bronprenten zijn nu los en al doorzichtig, dus er
hoeft niets meer uitgeknipt te worden.

Wat het script doet:
- Het snijdt elke prent bij tot op de figuur.
- Elke houding krijgt dezelfde lichaamslengte als de andere houdingen van
  hetzelfde kind, met de voeten op dezelfde lijn. Zo verspringt er niets als
  een houding wisselt (K20).
- Fien is iets kleiner dan Jef (VERHOUDING_FIEN). De bronprenten zijn apart
  gemaakt en zeggen daar niets over; de verhouding is die van de vorige reeks.
- "zwaai" wordt de hele figuur (bv. de start van een rustpunt). De andere
  houdingen worden op de helft afgesneden, ter hoogte van de zak van de trui:
  een gezichtje met bovenlijf naast de oefening.
- De prenten zijn dubbel zo groot als de vorige reeks (720 en 600 pixels hoog
  in plaats van 360 en 300): ze blijven scherp als het scherm meeschaalt op
  een groot venster of op het bord.
"""

from pathlib import Path
from statistics import median

from PIL import Image

BRON = Path("docs/beelden/figuren")
BRON_SAMEN = Path("docs/beelden/samen")
DOEL = Path("src/beelden")

KINDEREN = ["fien", "jef"]
HOUDINGEN = ["zwaai", "duim", "blij", "trots", "aanmoedigend", "nadenkend"]
SAMEN = ["zwaaien", "wijzen", "trots", "oefenen"]
SAMEN_LIJF = ["trots"]

VERHOUDING_FIEN = 350 / 360  # lichaamslengte van Fien tegenover Jef, zoals in de vorige reeks
HOOGTE_HEEL = 720  # hele figuur: hoogte van de prent
HOOGTE_LIJF = 1200  # maat waarop de bovenlijven berekend worden
SNEDE = 0.50  # bovenlijf: dit deel van de prent, van boven gerekend
MIN_ALFA = 8  # bijna doorzichtige pixels tellen niet mee voor de rand van de figuur


def figuur(naam):
    """De bronprent, strak bijgesneden tot op de figuur."""
    prent = Image.open(BRON / f"{naam}.webp").convert("RGBA")
    kader = prent.getchannel("A").point(lambda a: 255 if a > MIN_ALFA else 0).getbbox()
    return prent.crop(kader)


def op_doek(prent, lengte, doekhoogte):
    """Schaalt de figuur naar de gevraagde lichaamslengte en zet ze met de
    voeten onderaan op een doorzichtig doek met een vaste hoogte."""
    breedte = round(prent.width * lengte / prent.height)
    geschaald = prent.resize((breedte, lengte), Image.LANCZOS)
    doek = Image.new("RGBA", (breedte, doekhoogte), (0, 0, 0, 0))
    doek.paste(geschaald, (0, doekhoogte - lengte))
    return doek


def bewaar(prent, naam):
    # 256 kleuren volstaan voor vlakke prenten en maken de bestanden veel kleiner.
    klein = prent.quantize(256, method=Image.Quantize.FASTOCTREE)
    klein.save(DOEL / f"{naam}.png", optimize=True)
    print(f"{naam}: {klein.width} x {klein.height}")


def samen():
    """Fien en Jef samen op een prent (projectdocument 37, T13).

    Bron: docs/beelden/samen/samen-<soort>.png (1024 x 1536, transparant).
    Uitvoer: src/beelden/samen-<soort>.png, de hele prent, 720 pixels hoog,
    en voor "trots" ook samen-trots-lijf.png: het bovenlijf, op dezelfde
    manier gesneden als de losse figuren, voor het slotscherm (waar Fien en Jef
    achter een rand staan).
    """
    for soort in SAMEN:
        prent = Image.open(BRON_SAMEN / f"samen-{soort}.png").convert("RGBA")
        prent.putalpha(prent.getchannel("A").point(lambda a: 0 if a < 16 else a))
        prent = prent.crop(prent.getchannel("A").point(lambda a: 255 if a > MIN_ALFA else 0).getbbox())
        breedte = round(prent.width * HOOGTE_HEEL / prent.height)
        bewaar(prent.resize((breedte, HOOGTE_HEEL), Image.LANCZOS), f"samen-{soort}")
        if soort in SAMEN_LIJF:
            breedte = round(prent.width * HOOGTE_LIJF / prent.height)
            groot = prent.resize((breedte, HOOGTE_LIJF), Image.LANCZOS)
            lijf = groot.crop((0, 0, groot.width, round(HOOGTE_LIJF * SNEDE)))
            kader = lijf.getbbox()
            bewaar(lijf.crop((kader[0], 0, kader[2], lijf.height)), f"samen-{soort}-lijf")


def main():
    DOEL.mkdir(parents=True, exist_ok=True)
    samen()
    for kind in KINDEREN:
        verhouding = VERHOUDING_FIEN if kind == "fien" else 1.0
        prenten = {h: figuur(f"{kind}-{h}") for h in HOUDINGEN}
        print(f"{kind}: lichaamslengte in de bron, mediaan {median(p.height for p in prenten.values())} pixels")
        for houding, prent in prenten.items():
            if houding == "zwaai":
                bewaar(op_doek(prent, round(HOOGTE_HEEL * verhouding), HOOGTE_HEEL), f"{kind}-{houding}")
            else:
                doek = op_doek(prent, round(HOOGTE_LIJF * verhouding), HOOGTE_LIJF)
                lijf = doek.crop((0, 0, doek.width, round(HOOGTE_LIJF * SNEDE)))
                # Lege kolommen links en rechts weg (armen en benen onder de snede).
                kader = lijf.getbbox()
                lijf = lijf.crop((kader[0], 0, kader[2], lijf.height))
                bewaar(lijf, f"{kind}-{houding}")


if __name__ == "__main__":
    main()
