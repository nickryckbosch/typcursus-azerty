// De strook van "Een schaap in de wei" (les 12; docs/beslissingen.md, 38 en 40):
// de boerderij met een lege wei achter een omheining (het decor). Met de goede
// letters komen er twaalf schapen in de wei: zes achteraan, dan zes vooraan.
// Het poortje staat links in het decor, waar Fien en Jef bij de start staan.

import decor from "../beelden/spel/boerderij/decor.webp";
import schaap from "../beelden/spel/boerderij/schaap.webp";
import { plekkenInRijen, prentStrook } from "./prentstrook";
import { VOORAAN, type Plek, type Staan } from "./strook-basis";

/** Fien, Jef en de hond staan vooraan op de grond, vlak boven de onderrand (projectdocument 71, N6). */
const GROND = VOORAAN;
/** Het gras binnen de omheining, gemeten op de prent: de schapen staan boven de voorste omheining. */
const PLEKKEN = plekkenInRijen([
  { aantal: 6, van: 800, tot: 1540, onder: 412, r: 32 },
  { aantal: 6, van: 760, tot: 1600, onder: 458, r: 36 },
]);
export const BOERDERIJ_PLEKKEN = PLEKKEN.length;

const START: Staan = { fien: 330, jef: 450, hond: 590, voeten: GROND, hoogte: 270 };
const EINDE: Staan = { fien: 1800, jef: 1915, hond: 1680, voeten: GROND, hoogte: 270 };

export function plaatsVanSchaap(nummer: number): Plek {
  return PLEKKEN[nummer];
}

const spel = prentStrook({
  naam: "boerderij",
  decor,
  plekken: PLEKKEN.length,
  plaats: plaatsVanSchaap,
  knipsels: [
    { href: schaap, verhouding: 0.838 },
  ],
  start: START,
  einde: EINDE,
});
export const boerderijStrook = spel.strook;
export const BOERDERIJ_FIGUREN = spel.figuren;
