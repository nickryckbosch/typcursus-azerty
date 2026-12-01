// De strook van "Wat ligt er onder het laken?" (les 6; docs/beslissingen.md, 36).
//
// Dit spel werkt anders dan de andere: er komt niets bij, er gaat iets weg.
// Op de zolder staat een draagkoffer onder een oud laken. Bij elke juiste
// toets ligt het laken een stukje verder van de koffer: schuin naar rechts en
// naar beneden, tot het als een hoopje op de vloer ligt. De koffer komt zo
// stuk voor stuk tevoorschijn, eerst het handvat en de linkerhoek.
//
// Er beweegt niets (K16): het laken verspringt per toets een stapje, zonder
// overgang. De koffer blijft dicht: openen gebeurt in de strip (hoofdstuk 2).
//
// Drie lagen (strook-basis.ts): het decor (de zolder), de stukken (de koffer
// en het laken), en Fien, Jef en de hond. Met prenten wordt het laken een
// knipsel dat de app op dezelfde manier verschuift en bij de vloer afsnijdt.

import { t } from "../content";
import { svg } from "../weergave/dom";
import type { SpelStrook } from "./typspel";
import { LIJN, middenVan, strookBasis, type Staan } from "./strook-basis";

const VLOER = 500;
/** De draagkoffer: links, boven, breedte, hoogte. Het handvat steekt er 34 boven uit. */
const KOFFER = { x: 990, y: 344, breedte: 300, hoogte: 156 };
/** Zo ver ligt het laken op het einde van zijn eerste plaats: naar rechts en naar beneden. */
export const LAKEN_WEG = { x: 410, y: 196 };

// Fien en Jef staan eerst links; op het einde rechts van de koffer, voorbij het
// hoopje. De hond zit de hele tijd links voor de koffer: hij vond hem.
const START: Staan = { fien: 330, jef: 450, hond: 850, voeten: VLOER, hoogte: 270 };
const EINDE: Staan = { fien: 1800, jef: 1915, hond: 850, voeten: VLOER, hoogte: 270 };
export const LAKEN_FIGUREN = { start: middenVan(START), einde: middenVan(EINDE) };

let teller = 0;

function koffer(): SVGGElement {
  const { x, y, breedte, hoogte } = KOFFER;
  const lijn = { stroke: LIJN, "stroke-width": 3 };
  const midden = x + breedte / 2;
  return svg(
    "g",
    { class: "laken-koffer" },
    // het handvat
    svg("path", { d: `M${midden - 46},${y} v-18 q0,-16 16,-16 h60 q16,0 16,16 v18`, fill: "none", ...lijn, "stroke-width": 7, "stroke-linejoin": "round" }),
    svg("rect", { x, y, width: breedte, height: hoogte, rx: 14, fill: "#a9754b", ...lijn }),
    // de naad van het deksel en de twee sloten
    svg("line", { x1: x, y1: y + 46, x2: x + breedte, y2: y + 46, ...lijn }),
    svg("rect", { x: x + 44, y: y + 34, width: 26, height: 26, rx: 4, fill: "#d9a441", ...lijn }),
    svg("rect", { x: x + breedte - 70, y: y + 34, width: 26, height: 26, rx: 4, fill: "#d9a441", ...lijn }),
    // het tandwiel op het deksel: een ring met een gat
    svg("circle", { cx: midden, cy: y + 98, r: 26, fill: "#d9a441", ...lijn }),
    svg("circle", { cx: midden, cy: y + 98, r: 9, fill: "#a9754b", ...lijn }),
  );
}

/** Het laken over de koffer: een doek met twee plooien, tot op de vloer. */
function laken(): SVGGElement {
  const lijn = { stroke: LIJN, "stroke-width": 3, "stroke-linejoin": "round" };
  return svg(
    "g",
    { class: "laken-doek" },
    svg("path", { d: `M930,${VLOER + 40} L958,312 Q966,274 1010,272 L1270,272 Q1314,274 1322,312 L1350,${VLOER + 40} Z`, fill: "#f4efe4", ...lijn }),
    svg("path", { d: `M1060,300 Q1046,400 1066,${VLOER}`, fill: "none", ...lijn, "stroke-width": 2 }),
    svg("path", { d: `M1228,300 Q1246,400 1222,${VLOER}`, fill: "none", ...lijn, "stroke-width": 2 }),
  );
}

/** Het laken op het einde: een hoopje op de vloer, rechts van de koffer. */
function hoopje(): SVGGElement {
  const links = 930 + LAKEN_WEG.x;
  const lijn = { stroke: LIJN, "stroke-width": 3, "stroke-linejoin": "round" };
  return svg(
    "g",
    { class: "laken-hoopje" },
    svg("path", { d: `M${links},${VLOER} q40,-62 130,-40 q70,-34 150,-6 q80,-12 110,46 Z`, fill: "#f4efe4", ...lijn }),
    svg("path", { d: `M${links + 130},${VLOER - 40} q24,14 20,40`, fill: "none", ...lijn, "stroke-width": 2 }),
  );
}

/** @param aantal zoveel stapjes heeft het laken nodig: een per teken dat het kind typt */
export function lakenStrook(aantal: number): SpelStrook {
  const basis = strookBasis("laken-strook", "#dccdb4");
  // Het laken wordt bij de vloer afgesneden: wat eronder zou komen, is weg.
  const knip = `laken-knip-${++teller}`;
  const doek = laken();
  const laag = svg("g", { "clip-path": `url(#${knip})` }, doek);
  basis.stukken.append(
    svg("clipPath", { id: knip }, svg("rect", { x: 0, y: 0, width: 2172, height: VLOER })),
    koffer(),
    laag,
  );

  function zet(gedaan: number): void {
    const deel = aantal > 0 ? Math.min(gedaan, aantal) / aantal : 1;
    doek.setAttribute("transform", `translate(${(LAKEN_WEG.x * deel).toFixed(1)} ${(LAKEN_WEG.y * deel).toFixed(1)})`);
    basis.element.dataset.stap = String(Math.min(gedaan, aantal));
    basis.zetLabel(t("laken.strook", { gedaan: Math.min(gedaan, aantal), totaal: aantal }));
  }

  basis.zetFiguren(START);
  zet(0);

  return {
    element: basis.element,
    zet,
    toonEinde() {
      zet(aantal);
      laag.replaceChildren(hoopje());
      laag.removeAttribute("clip-path");
      basis.zetFiguren(EINDE);
      basis.element.dataset.einde = "ja";
      basis.zetLabel(t("laken.einde"));
    },
  };
}
