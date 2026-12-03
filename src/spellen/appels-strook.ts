// De strook van "Appels plukken" (les 7; docs/beslissingen.md, 36 en 40): de
// boomgaard met een lage mand (het decor), en met de goede letters komen er
// appels op de mand, als een hoop: vijf onderaan, dan vier, drie, twee en een.
// De mand is een hele lage mand zonder losse voorrand (projectdocument 55): de
// appels liggen er bovenop, niet erachter.

import decor from "../beelden/spel/boomgaard/decor.webp";
import geel from "../beelden/spel/boomgaard/appel-geel.webp";
import rood from "../beelden/spel/boomgaard/appel-rood.webp";
import { plekkenInRijen, prentStrook } from "./prentstrook";
import { VOORAAN, type Plek, type Staan } from "./strook-basis";

/** Fien, Jef en de hond staan vooraan op de grond, vlak boven de onderrand (projectdocument 71, N6). */
const GROND = VOORAAN;
/** De bovenrand van de mand en haar midden, gemeten op de prent. */
const MAND = { midden: 1085, rand: 456 };
const R = 20;
const PLEKKEN = plekkenInRijen(
  [5, 4, 3, 2, 1].map((aantal, rij) => ({ aantal, van: MAND.midden - (aantal - 1) * 22, tot: MAND.midden + (aantal - 1) * 22, onder: MAND.rand - rij * 30, r: R })),
);
export const APPELS_PLEKKEN = PLEKKEN.length;

const START: Staan = { fien: 330, jef: 450, hond: 590, voeten: GROND, hoogte: 270 };
const EINDE: Staan = { fien: 1800, jef: 1915, hond: 1640, voeten: GROND, hoogte: 270 };

/** Waar appel `nummer` (vanaf 0) ligt: eerst de onderste rij van links naar rechts, dan de rij erboven. */
export function plaatsVanAppel(nummer: number): Plek {
  return PLEKKEN[nummer];
}

const spel = prentStrook({
  naam: "appels",
  decor,
  plekken: PLEKKEN.length,
  plaats: plaatsVanAppel,
  knipsels: [
    { href: rood, verhouding: 1.163 },
    { href: geel, verhouding: 1.11 },
  ],
  start: START,
  einde: EINDE,
});
export const appelsStrook = spel.strook;
export const APPELS_FIGUREN = spel.figuren;
