// De strook van "Markt op het dorpsplein" (les 8; docs/beslissingen.md, 36 en
// 40): de kraam met drie planken staat in het decor. Met de goede letters komt
// er fruit en groenten op: eerst de onderste plank van links naar rechts, dan
// de middelste, dan de bovenste. Om en om tomaat, komkommer, citroen, aubergine.

import decor from "../beelden/spel/markt/decor.webp";
import aubergine from "../beelden/spel/markt/aubergine.webp";
import citroen from "../beelden/spel/markt/citroen.webp";
import komkommer from "../beelden/spel/markt/komkommer.webp";
import tomaat from "../beelden/spel/markt/tomaat.webp";
import { plekkenInRijen, prentStrook } from "./prentstrook";
import { VOORAAN, type Plek, type Staan } from "./strook-basis";

/** Fien, Jef en de hond staan vooraan op de grond, vlak boven de onderrand (projectdocument 71, N6). */
const GROND = VOORAAN;
/** De bovenkant van de drie planken (van onder naar boven) en hun randen, gemeten op de prent. */
const PLEKKEN = plekkenInRijen([
  { aantal: 8, van: 940, tot: 1280, onder: 443, r: 19 },
  { aantal: 8, van: 955, tot: 1265, onder: 395, r: 18 },
  { aantal: 8, van: 970, tot: 1250, onder: 364, r: 17 },
]);
export const MARKT_PLEKKEN = PLEKKEN.length;

const START: Staan = { fien: 330, jef: 450, hond: 590, voeten: GROND, hoogte: 270 };
const EINDE: Staan = { fien: 1800, jef: 1915, hond: 1640, voeten: GROND, hoogte: 270 };

export function plaatsOpKraam(nummer: number): Plek {
  return PLEKKEN[nummer];
}

const spel = prentStrook({
  naam: "markt",
  decor,
  plekken: PLEKKEN.length,
  plaats: plaatsOpKraam,
  knipsels: [
    { href: tomaat, verhouding: 1.012 },
    { href: komkommer, verhouding: 0.692 },
    { href: citroen, verhouding: 0.775 },
    { href: aubergine, verhouding: 1.146 },
  ],
  start: START,
  einde: EINDE,
});
export const marktStrook = spel.strook;
export const MARKT_FIGUREN = spel.figuren;
