"""Knipt de houdingenbladen van Fien en Jef in losse bronprenten.

Gebruik (vanuit de hoofdmap van het project, Python 3 met Pillow):
    python3 scripts/knip-houdingen.py
    python3 scripts/maak-figuren.py

Invoer:  docs/beelden/houdingen/houdingen-<kind>.png
         (een blad uit ChatGPT per kind, 1536 x 1024, transparante achtergrond,
         vijf figuren van links naar rechts: zwaai, blij, duim, nadenkend,
         aanmoedigend; projectdocument 37, T10)
Uitvoer: docs/beelden/figuren/<kind>-<houding>.webp
         (de bron voor scripts/maak-figuren.py; "trots" is dezelfde prent als "duim")

Waarom zo:
- De achtergrond is al transparant. Er wordt niets weggeknipt op kleur, zodat
  de randen glad blijven (een eis van Nick: geen gekartelde randen).
- Rond de figuren hangt een heel zwakke waas (alfa onder 16). Die gaat eerst
  op nul, anders telt hij mee bij het zoeken naar de figuren en het bijsnijden.
- De figuren raken elkaar niet. Elke reeks kolommen waar ergens alfa boven 40
  is, is een figuur.
- De webp is verliesloos, met alfakanaal.
"""

from pathlib import Path

from PIL import Image

BRON = Path("docs/beelden/houdingen")
DOEL = Path("docs/beelden/figuren")

KINDEREN = ["fien", "jef"]
VOLGORDE = ["zwaai", "blij", "duim", "nadenkend", "aanmoedigend"]
KOPIE = {"trots": "duim"}  # trots is dezelfde prent als duim

WAAS = 16  # alfa onder deze waarde wordt 0
DREMPEL = 40  # alfa boven deze waarde telt als figuur
MIN_BREEDTE = 30  # smallere reeksen kolommen zijn geen figuur
MARGE = 4  # pixels rond de figuur


def zonder_waas(blad):
    blad = blad.convert("RGBA")
    alfa = blad.getchannel("A").point(lambda a: 0 if a < WAAS else a)
    blad.putalpha(alfa)
    return blad


def figuren(blad):
    """De kolommen (van, tot) van elke figuur, van links naar rechts."""
    masker = blad.getchannel("A").point(lambda a: 255 if a > DREMPEL else 0)
    breedte, hoogte = masker.size
    pixels = masker.load()
    gevuld = [any(pixels[x, y] for y in range(0, hoogte, 2)) for x in range(breedte)]
    reeksen, start = [], None
    for x, vol in enumerate(gevuld + [False]):
        if vol and start is None:
            start = x
        elif not vol and start is not None:
            if x - start > MIN_BREEDTE:
                reeksen.append((start, x))
            start = None
    return reeksen, masker


def main():
    DOEL.mkdir(parents=True, exist_ok=True)
    for kind in KINDEREN:
        blad = zonder_waas(Image.open(BRON / f"houdingen-{kind}.png"))
        reeksen, masker = figuren(blad)
        if len(reeksen) != len(VOLGORDE):
            raise SystemExit(f"{kind}: {len(reeksen)} figuren gevonden in plaats van {len(VOLGORDE)}")
        for houding, (van, tot) in zip(VOLGORDE, reeksen):
            kader = masker.crop((van, 0, tot, masker.height)).getbbox()
            links = max(0, van - MARGE)
            rechts = min(blad.width, tot + MARGE)
            boven = max(0, kader[1] - MARGE)
            onder = min(blad.height, kader[3] + MARGE)
            prent = blad.crop((links, boven, rechts, onder))
            prent.save(DOEL / f"{kind}-{houding}.webp", lossless=True)
            print(f"{kind}-{houding}: {prent.width} x {prent.height}")
        for kopie, bron in KOPIE.items():
            Image.open(DOEL / f"{kind}-{bron}.webp").save(DOEL / f"{kind}-{kopie}.webp", lossless=True)
            print(f"{kind}-{kopie}: kopie van {bron}")


if __name__ == "__main__":
    main()
