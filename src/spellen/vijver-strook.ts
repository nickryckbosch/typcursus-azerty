// De strook van "Een eend of een kikker op een blad" (les 11; docs/beslissingen.md,
// 38 en 40): de vijver buiten het dorp, met zeven lege bladeren (het decor). Met
// de goede letters komt er op elk blad een dier, om en om een eend en een kikker.

import decor from "../beelden/spel/vijver/decor.webp";
import eend from "../beelden/spel/vijver/eend.webp";
import kikker from "../beelden/spel/vijver/kikker.webp";
import { prentStrook } from "./prentstrook";
import { VOORAAN, type Plek, type Staan } from "./strook-basis";

// Het voorste blad ligt laag in het decor (tot y 542). Op een laag venster
// (1366 x 620) toont de strook maar 313 van de hoogte; in het midden viel het
// voorste blad dan half weg. Daarom ligt de band hier 30 lager, en staan Fien,
// Jef en de hond 12 lager in het gras, zodat hun hoofd niet wegvalt
// (docs/beslissingen.md, 44).
const ZAKKEN = 30;
/** Fien, Jef en de hond staan vooraan op de grond, vlak boven de onderrand (projectdocument 71, N6). */
const GROND = VOORAAN;
/** Het midden van de zeven bladeren, van links naar rechts, gemeten op de prent. Een dier zit met zijn onderkant op het blad. */
const BLADEREN = [
  [653, 478],
  [828, 438],
  [928, 508],
  [1058, 428],
  [1218, 468],
  [1358, 517],
  [1418, 443],
];
const R = 40;
const PLEKKEN: Plek[] = BLADEREN.map(([x, y]) => ({ x, y: y + 4 - R, r: R }));
export const VIJVER_PLEKKEN = PLEKKEN.length;

const START: Staan = { fien: 300, jef: 420, hond: 540, voeten: GROND, hoogte: 270 };
const EINDE: Staan = { fien: 1800, jef: 1915, hond: 1680, voeten: GROND, hoogte: 270 };

export function plaatsOpBlad(nummer: number): Plek {
  return PLEKKEN[nummer];
}

const spel = prentStrook({
  naam: "vijver",
  decor,
  plekken: PLEKKEN.length,
  plaats: plaatsOpBlad,
  knipsels: [
    { href: eend, verhouding: 0.7 },
    { href: kikker, verhouding: 0.742 },
  ],
  start: START,
  einde: EINDE,
  zakken: ZAKKEN,
});
export const vijverStrook = spel.strook;
export const VIJVER_FIGUREN = spel.figuren;
