// De strook van "Keien voor de dijk" (les 3; docs/beslissingen.md, 40): de beek
// staat hoog. Met de goede letters komen er tien keien op de rand van de dijk,
// van links naar rechts. De hond is er nog niet: die vinden Fien en Jef in les 5.

import decor from "../beelden/spel/dijk/decor.webp";
import k1 from "../beelden/spel/dijk/kei-1.webp";
import k2 from "../beelden/spel/dijk/kei-2.webp";
import k3 from "../beelden/spel/dijk/kei-3.webp";
import k4 from "../beelden/spel/dijk/kei-4.webp";
import { plekkenInRijen, prentStrook } from "./prentstrook";
import { VOORAAN, type Plek, type Staan } from "./strook-basis";

/** Fien, Jef en de hond staan vooraan op de grond, vlak boven de onderrand (projectdocument 71, N6). */
const GROND = VOORAAN;
/** De keien liggen op de rand van de dijk, net onder het water, gemeten op de prent. */
const PLEKKEN = plekkenInRijen([{ aantal: 10, van: 680, tot: 1520, onder: 486, r: 40 }]);
export const DIJK_PLEKKEN = PLEKKEN.length;

const START: Staan = { fien: 330, jef: 450, voeten: GROND, hoogte: 270 };
const EINDE: Staan = { fien: 1800, jef: 1915, voeten: GROND, hoogte: 270 };

export function plaatsVanKei(nummer: number): Plek {
  return PLEKKEN[nummer];
}

const spel = prentStrook({
  naam: "dijk",
  decor,
  plekken: PLEKKEN.length,
  plaats: plaatsVanKei,
  knipsels: [
    { href: k1, verhouding: 1.175 },
    { href: k2, verhouding: 0.867 },
    { href: k3, verhouding: 1.25 },
    { href: k4, verhouding: 0.821 },
  ],
  start: START,
  einde: EINDE,
});
export const dijkStrook = spel.strook;
export const DIJK_FIGUREN = spel.figuren;
