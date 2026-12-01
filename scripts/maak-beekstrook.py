"""Maakt de prenten van de spelstrook "Over de beek" voor de app.

Gebruik (vanuit de hoofdmap van het project, Python 3 met Pillow, numpy en scipy):
    python3 scripts/maak-beekstrook.py

Invoer:  docs/beelden/spelstroken/beek-decor.webp (het decor, 1672 x 941)
         docs/beelden/spelstroken/beek-stenen.png (vier stapstenen op een
         doorzichtige achtergrond, 2172 x 724)
Uitvoer: src/beelden/beek/decor.webp
         src/beelden/beek/steen-1.webp tot steen-4.webp (200 breed)
         src/beelden/beek/plek-1.webp tot plek-4.webp: dezelfde vorm, wit met
         een donkere rand (#1b2a4a), voor de plek van de volgende steen

Wat het script doet:
- Het knipt de vier stenen uit op de eilanden van het alfakanaal (van links
  naar rechts) en verkleint ze tot 200 pixels breed. In de strook is een steen
  ongeveer 35 punten breed; 200 blijft scherp als het scherm meeschaalt.
- Het maakt van elke steen een "plek": de omtrek van de steen, wit gevuld,
  met een rand in de kleur van de tekst. Nooit blauw: blauw is de wijsvinger.

Verandert de maat van een steen, pas dan de verhoudingen aan in
src/spellen/beek-strook.ts (VORMEN). Het script drukt ze af.
"""

from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage

BRON = Path("docs/beelden/spelstroken")
DOEL = Path("src/beelden/beek")
BREEDTE = 200
RAND = (0x1B, 0x2A, 0x4A)


def main() -> None:
    DOEL.mkdir(parents=True, exist_ok=True)
    Image.open(BRON / "beek-decor.webp").convert("RGB").save(DOEL / "decor.webp", quality=88, method=6)

    blad = Image.open(BRON / "beek-stenen.png").convert("RGBA")
    alfa = np.array(blad)[:, :, 3]
    eilanden, _ = ndimage.label(alfa > 40)
    vakken = [(nr, vak) for nr, vak in enumerate(ndimage.find_objects(eilanden), 1)]
    vakken = [(nr, vak) for nr, vak in vakken if (vak[0].stop - vak[0].start) * (vak[1].stop - vak[1].start) > 20000]
    vakken.sort(key=lambda p: p[1][1].start)
    assert len(vakken) == 4, f"verwacht vier stenen, vond er {len(vakken)}"

    for i, (nr, vak) in enumerate(vakken, 1):
        marge = 6
        kader = (vak[1].start - marge, vak[0].start - marge, vak[1].stop + marge, vak[0].stop + marge)
        steen = np.array(blad.crop(kader))
        # alleen dit eiland houden: geen losse spikkels van het blad
        eigen = ndimage.binary_dilation(eilanden[kader[1] : kader[3], kader[0] : kader[2]] == nr, iterations=3)
        steen[:, :, 3] = np.where(eigen, steen[:, :, 3], 0)
        beeld = Image.fromarray(steen)
        klein = beeld.resize((BREEDTE, round(BREEDTE * beeld.height / beeld.width)), Image.LANCZOS)
        klein.save(DOEL / f"steen-{i}.webp", quality=90, method=6)

        vorm = klein.getchannel("A").point(lambda v: 255 if v > 128 else 0)
        binnen = vorm.filter(ImageFilter.MinFilter(13)).filter(ImageFilter.GaussianBlur(0.8))
        plek = Image.new("RGBA", klein.size, RAND + (0,))
        plek.putalpha(vorm.filter(ImageFilter.GaussianBlur(0.8)))
        wit = Image.new("RGBA", klein.size, (255, 255, 255, 0))
        wit.putalpha(binnen)
        Image.alpha_composite(plek, wit).save(DOEL / f"plek-{i}.webp", quality=90, method=6)
        print(f"steen-{i}: {klein.width} x {klein.height}")


if __name__ == "__main__":
    main()
