"""Afwerking van de prenten (W5 in projectdocument 81): licht papier en zuiverdere kleuren.

Er wordt niets opnieuw getekend: lijnen, verhoudingen en formaat blijven exact gelijk.
Alleen de kleur verandert. Beslist door Nick op 5 december 2026 (projectdocument 94).

Gebruik (vanuit de hoofdmap van het project, Python 3 met Pillow en NumPy):
    python3 scripts/afwerk-prenten.py            # werkt de prenten uit LIJST af
    python3 scripts/afwerk-prenten.py pad.webp   # een los bestand, voor een proef

Invoer en uitvoer: dezelfde bestanden in src/beelden/ (ze worden overschreven).
Draai het script maar een keer over een prent: een tweede keer maakt ze niet witter
(het papier is dan al neutraal), maar de kleur wordt wel nog eens voller. Wil je
opnieuw beginnen, haal de originelen dan terug uit git (git checkout van src/beelden/).

Hoe het werkt (in de kleurruimte Lab):
1. Het papier = het gemiddelde van de lichtste 3 % van de pixels.
2. De kleurzweem van het papier gaat weg, het sterkst in de lichte delen en nauwelijks
   in de donkere (inktlijn, schaduw). Zo wordt het papier wit zonder dat middentonen
   (een beige weg) naar lila doorslaan.
3. De helderheid wordt zo geschaald dat het papier bijna wit is (L = 97).
4. De kleur gaat x 1,30.
5. Wat dicht bij de kleur van het papier ligt, verliest zijn restkleur (geen roze zweem).
6. Prenten met bewust warm licht (HALF) krijgen de helft van de verandering.

Alleen voor prenten met papier (geen doorzichtige achtergrond). Knipsels en de
spelstroken krijgen een eigen behandeling (nog te beslissen).
"""

import sys
from pathlib import Path

import numpy as np
from PIL import Image

PAPIER_L = 97.0
VERZADIGING = 1.30

# Keuze Nick, 5 december 2026: de 15 prenten met vergeeld papier.
LIJST = [
    "src/beelden/titelprenten/les-2-buren.webp",
    "src/beelden/titelprenten/les-3-zolder.webp",
    "src/beelden/titelprenten/les-4-ringvingers.webp",
    "src/beelden/titelprenten/les-5-op-bezoek.webp",
    "src/beelden/strip/h3-1-boomgaard.webp",
    "src/beelden/strip/les0-1-huis.webp",
    "src/beelden/strip/les0-2-wei.webp",
    "src/beelden/strip/les0-3-torens.webp",
    "src/beelden/verhaal/omslag-1-torens.webp",
    "src/beelden/verhaal/omslag-2-zolder.webp",
    "src/beelden/verhaal/omslag-3-boomgaard.webp",
    "src/beelden/machines/lantaarn.webp",
    "src/beelden/machines/ridder.webp",
    "src/beelden/machines/speurhond.webp",
    "src/beelden/machines/verkenner.webp",
]
# Bewust warm licht (de ochtendzon): halve afwerking. Les 4 is ook een maatstafprent.
HALF = {"les-4-ringvingers"}

# --- sRGB <-> Lab (D65), zonder extra bibliotheek ---
_M = np.array([[0.4124564, 0.3575761, 0.1804375],
               [0.2126729, 0.7151522, 0.0721750],
               [0.0193339, 0.1191920, 0.9503041]])
_MI = np.linalg.inv(_M)
_WIT = np.array([0.95047, 1.0, 1.08883])


def _naar_lab(rgb):
    lin = np.where(rgb <= 0.04045, rgb / 12.92, ((rgb + 0.055) / 1.055) ** 2.4)
    xyz = lin @ _M.T / _WIT
    f = np.where(xyz > (6 / 29) ** 3, np.cbrt(xyz), xyz / (3 * (6 / 29) ** 2) + 4 / 29)
    return np.dstack([116 * f[..., 1] - 16, 500 * (f[..., 0] - f[..., 1]), 200 * (f[..., 1] - f[..., 2])])


def _naar_rgb(lab):
    fy = (lab[..., 0] + 16) / 116
    f = np.dstack([fy + lab[..., 1] / 500, fy, fy - lab[..., 2] / 200])
    xyz = np.where(f > 6 / 29, f ** 3, 3 * (6 / 29) ** 2 * (f - 4 / 29)) * _WIT
    lin = np.clip(xyz @ _MI.T, 0, 1)
    return np.where(lin <= 0.0031308, 12.92 * lin, 1.055 * lin ** (1 / 2.4) - 0.055)


def afwerken(im, sterkte=1.0):
    rgb = np.asarray(im.convert("RGB")).astype(np.float64) / 255.0
    lab = _naar_lab(rgb)
    L0, a0, b0 = lab[..., 0], lab[..., 1], lab[..., 2]
    licht = L0 >= np.percentile(L0, 97)
    pL, pa, pb = L0[licht].mean(), a0[licht].mean(), b0[licht].mean()
    w = np.clip((L0 - 20.0) / (pL - 20.0), 0, 1) ** 1.5
    a = (a0 - pa * w) * VERZADIGING
    b = (b0 - pb * w) * VERZADIGING
    L = np.clip(L0 * (PAPIER_L / pL), 0, 100)
    k = np.clip((L0 - (pL - 8.0)) / 8.0, 0, 1)
    a *= 1 - 0.9 * k
    b *= 1 - 0.9 * k
    L = L0 + (L - L0) * sterkte
    a = a0 + (a - a0) * sterkte
    b = b0 + (b - b0) * sterkte
    uit = _naar_rgb(np.dstack([L, a, b]))
    return Image.fromarray((np.clip(uit, 0, 1) * 255 + 0.5).astype(np.uint8)), (pL, pa, pb)


def main(paden):
    for pad in map(Path, paden):
        sterkte = 0.5 if pad.stem in HALF else 1.0
        bron = Image.open(pad)
        uit, (pL, pa, pb) = afwerken(bron, sterkte)
        uit.save(pad, quality=90, method=6)
        print(f"{pad}  sterkte {sterkte}  papier was L {pL:.1f}, a {pa:.1f}, b {pb:.1f}")


if __name__ == "__main__":
    main(sys.argv[1:] or LIJST)
