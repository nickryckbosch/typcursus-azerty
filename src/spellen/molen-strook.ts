// De strook van "Een zak meel op de kar" (les 10; docs/beslissingen.md, 38 en
// 40): de molen aan de rand van het dorp, met een lege kar ervoor. Met de goede
// letters komen er twaalf zakken meel op de kar: zeven vooraan, vijf erachter.

import decor from "../beelden/spel/molen/decor.webp";
import z1 from "../beelden/spel/molen/zak-meel-1.webp";
import z2 from "../beelden/spel/molen/zak-meel-2.webp";
import { plekkenInRijen, prentStrook } from "./prentstrook";
import { VOORAAN, type Plek, type Staan } from "./strook-basis";

/** Fien, Jef en de hond staan vooraan op de grond, vlak boven de onderrand (projectdocument 71, N6). */
const GROND = VOORAAN;
/** De laadbak van de kar, gemeten op de prent: de zakken staan achter de zijplank. */
const PLEKKEN = plekkenInRijen([
  { aantal: 7, van: 825, tot: 1250, onder: 408, r: 34 },
  { aantal: 5, van: 870, tot: 1205, onder: 372, r: 32 },
]);
export const MOLEN_PLEKKEN = PLEKKEN.length;

const START: Staan = { fien: 330, jef: 450, hond: 590, voeten: GROND, hoogte: 270 };
const EINDE: Staan = { fien: 1800, jef: 1915, hond: 1680, voeten: GROND, hoogte: 270 };

export function plaatsVanZak(nummer: number): Plek {
  return PLEKKEN[nummer];
}

const spel = prentStrook({
  naam: "molen",
  decor,
  plekken: PLEKKEN.length,
  plaats: plaatsVanZak,
  knipsels: [
    { href: z1, verhouding: 1.179 },
    { href: z2, verhouding: 1.221 },
  ],
  start: START,
  einde: EINDE,
});
export const molenStrook = spel.strook;
export const MOLEN_FIGUREN = spel.figuren;
