// De strook van "Lichtjes langs de zandweg" (les 9; docs/beslissingen.md, 36 en
// 40): de zandweg bij avond, met tien paaltjes met een lampje dat nog niet
// brandt (het decor), vijf achteraan en vijf vooraan. Met de goede letters
// gaan ze een voor een aan, van links naar rechts.
//
// Het knipsel "lampje" is een hele lantaarnpaal en past niet op de paaltjes van
// het decor. Daarom tekent de app het licht zelf: een warme gloed op het glas.
// Het spel zegt niets over de lantaarn op poten: die is voor de strip (hoofdstuk 4).

import decor from "../beelden/spel/zandweg/decor.webp";
import { svg } from "../weergave/dom";
import { prentStrook } from "./prentstrook";
import { LIJN, PLEK_NU, type Plek, type Staan } from "./strook-basis";

const WEG = 500;
/** Het glas van de tien lampjes, van links naar rechts, gemeten op de prent: achteraan klein, vooraan groot. */
const PLEKKEN: Plek[] = [
  { x: 666, y: 492, r: 20 },
  { x: 725, y: 369, r: 15 },
  { x: 898, y: 492, r: 20 },
  { x: 913, y: 369, r: 15 },
  { x: 1102, y: 369, r: 15 },
  { x: 1126, y: 492, r: 20 },
  { x: 1294, y: 369, r: 15 },
  { x: 1355, y: 492, r: 20 },
  { x: 1485, y: 369, r: 15 },
  { x: 1582, y: 492, r: 20 },
];
export const LICHTJES_PLEKKEN = PLEKKEN.length;

const START: Staan = { fien: 330, jef: 450, hond: 560, voeten: WEG, hoogte: 270 };
const EINDE: Staan = { fien: 1830, jef: 1945, hond: 1705, voeten: WEG, hoogte: 270 };

export function plaatsVanLichtje(nummer: number): Plek {
  return PLEKKEN[nummer];
}

function lichtje(plek: Plek, _nummer: number, soort: "stuk" | "plek"): SVGElement {
  if (soort === "plek") return svg("ellipse", { cx: plek.x, cy: plek.y, rx: plek.r * 0.8, ry: plek.r, ...PLEK_NU });
  // een lampje dat brandt: het glas warm, van dieper geel in het midden naar
  // oranje aan de rand, met een krans in twee lagen; alles staat stil (beslissingen 44)
  return svg(
    "g",
    { class: "lichtje-aan" },
    svg("circle", { cx: plek.x, cy: plek.y, r: plek.r * 3, class: "lichtjes-krans" }),
    svg("circle", { cx: plek.x, cy: plek.y, r: plek.r * 1.9, class: "lichtjes-krans-binnen" }),
    svg("ellipse", { cx: plek.x, cy: plek.y, rx: plek.r * 0.72, ry: plek.r * 0.95, class: "lichtjes-glas", stroke: LIJN, "stroke-width": 2 }),
    svg("ellipse", { cx: plek.x, cy: plek.y - plek.r * 0.1, rx: plek.r * 0.4, ry: plek.r * 0.55, class: "lichtjes-kern" }),
  );
}

const spel = prentStrook({ naam: "lichtjes", decor, plekken: PLEKKEN.length, plaats: plaatsVanLichtje, vorm: lichtje, start: START, einde: EINDE });
export const lichtjesStrook = spel.strook;
export const LICHTJES_FIGUREN = spel.figuren;
