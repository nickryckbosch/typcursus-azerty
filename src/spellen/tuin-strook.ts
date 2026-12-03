// De strook van "De hond vindt de weg" (les 5; docs/beslissingen.md, 36 en 40):
// de tuin bij het huis van Fien en Jef. Met de goede letters komen er twaalf
// tegels op het pad naar het huis. De hond met de koperen stofbril snuffelt
// eerst links; op het einde zit hij bij Fien en Jef, voor het huis.

import decor from "../beelden/spel/tuin/decor.webp";
import t1 from "../beelden/spel/tuin/tegel-1.webp";
import t2 from "../beelden/spel/tuin/tegel-2.webp";
import t3 from "../beelden/spel/tuin/tegel-3.webp";
import t4 from "../beelden/spel/tuin/tegel-4.webp";
import { plekkenInRijen, prentStrook } from "./prentstrook";
import { VOORAAN, type Plek, type Staan } from "./strook-basis";

/** Fien, Jef en de hond staan vooraan op het gras (projectdocument 71, N6). */
const GROND = VOORAAN;
/** De tegels liggen plat op het gras als een pad, van links naar de deur, op de hoogte van de voeten (projectdocument 71, N6). */
const PLEKKEN = plekkenInRijen([{ aantal: 12, van: 650, tot: 1540, onder: VOORAAN, r: 34 }]);
export const TUIN_PLEKKEN = PLEKKEN.length;

const START: Staan = { fien: 330, jef: 450, hond: 575, hondHouding: "snuffelend", voeten: GROND, hoogte: 270 };
const EINDE: Staan = { fien: 1700, jef: 1815, hond: 1590, hondHouding: "zittend", voeten: GROND, hoogte: 270 };

export function plaatsVanTegel(nummer: number): Plek {
  return PLEKKEN[nummer];
}

const spel = prentStrook({
  naam: "tuin",
  decor,
  plekken: PLEKKEN.length,
  plaats: plaatsVanTegel,
  knipsels: [
    { href: t1, verhouding: 0.721 },
    { href: t2, verhouding: 0.78 },
    { href: t3, verhouding: 0.804 },
    { href: t4, verhouding: 0.788 },
  ],
  start: START,
  einde: EINDE,
});
export const tuinStrook = spel.strook;
export const TUIN_FIGUREN = spel.figuren;
