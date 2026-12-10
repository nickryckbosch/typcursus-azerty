"""Tweede pas: witte stukjes tussen de lokken aan de buitenrand van het haar.
Ze zijn witter dan het papier, dus de eerste pas zag ze niet als achtergrond.
Alleen stukjes in het haar (boven y 470) die binnen 3 px van de achtergrond
liggen, worden doorzichtig; glanslijnen midden in het haar, ogen en tanden blijven."""
import cv2, numpy as np
from PIL import Image
im = cv2.imread('bron.png').astype(np.int16)
b = cv2.imread('samen-oefenen-bron.png', cv2.IMREAD_UNCHANGED)
achter = b[..., 3] == 0
wit = ((im.min(2) > 222) & ((im.max(2) - im.min(2)) < 22) & ~achter).astype(np.uint8)
n, lab, st, cen = cv2.connectedComponentsWithStats(wit, connectivity=8)
buur = cv2.dilate(achter.astype(np.uint8), np.ones((7, 7), np.uint8)) > 0
weg = np.zeros_like(achter)
gekozen = []
for i in range(1, n):
    if cen[i][1] >= 470: continue
    m = lab == i
    if (m & buur).any():
        weg |= m; gekozen.append((i, int(st[i, 4]), tuple(cen[i].astype(int))))
print(gekozen)
# zachte rand rond de nieuwe gaten
weg_d = cv2.dilate(weg.astype(np.uint8), np.ones((3, 3), np.uint8)) > 0
ring = weg_d & ~weg & ~achter
alfa = b[..., 3].astype(np.float32)
alfa[weg] = 0
licht = im.min(2).astype(np.float32)
a = np.clip((255 - licht) / 120.0, 0, 1) * 255
alfa[ring] = np.minimum(alfa[ring], a[ring])
b[..., 3] = alfa.astype(np.uint8)
cv2.imwrite('samen-oefenen-bron.png', b)
