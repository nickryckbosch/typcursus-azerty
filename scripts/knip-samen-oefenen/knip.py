"""Knipt samen-oefenen uit het origineel van ChatGPT (licht papier -> transparant).

Achtergrond = het papier dat aan de rand vastzit, plus twee ingesloten stukjes
papier: tussen de staart en het hoofd van Fien (27) en tussen de broekspijpen
van Jef (134). Het kaartje van Fien, de ogen, tanden, koordjes, sokken, veters
en de witte glanslijnen in het haar blijven staan.
"""
import cv2, numpy as np
from PIL import Image

PAPIER = np.array([238, 246, 251])  # BGR, gemeten aan de rand
im = cv2.imread('bron.png')
d = np.abs(im.astype(np.int16) - PAPIER).max(2)
pap = (d < 16).astype(np.uint8)
n, lab = cv2.connectedComponents(pap, connectivity=4)
achter = np.isin(lab, [1, 27, 134])

alfa = np.where(achter, 0, 255).astype(np.float32)
# zachte rand: de pixels net naast de achtergrond zijn een mengsel van lijn en papier
ring = (cv2.dilate(achter.astype(np.uint8), np.ones((3, 3), np.uint8)) > 0) & ~achter
a = np.clip(d / 70.0, 0, 1)
alfa[ring] = a[ring] * 255
# kleur ontdoen van het papier in de rand
kleur = im.astype(np.float32)
af = (alfa / 255.0)[..., None]
zuiver = np.where(af > 0.02, (kleur - (1 - af) * PAPIER) / np.maximum(af, 0.02), 0)
kleur = np.where(ring[..., None], np.clip(zuiver, 0, 255), kleur)

rgba = np.dstack([kleur[..., ::-1], alfa]).astype(np.uint8)
bron = Image.fromarray(rgba, 'RGBA')
bron.save('samen-oefenen-bron.png')  # 1024 x 1536, voor docs/beelden/samen/

# zoals scripts/maak-figuren.py, samen()
prent = bron.copy()
prent.putalpha(prent.getchannel('A').point(lambda v: 0 if v < 16 else v))
prent = prent.crop(prent.getchannel('A').point(lambda v: 255 if v > 8 else 0).getbbox())
breedte = round(prent.width * 720 / prent.height)
klein = prent.resize((breedte, 720), Image.LANCZOS).quantize(256, method=Image.Quantize.FASTOCTREE)
klein.save('samen-oefenen.png', optimize=True)
print('samen-oefenen', klein.size)
