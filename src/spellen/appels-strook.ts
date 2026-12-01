// De strook van "Appels plukken" (les 7; docs/beslissingen.md, 36): elke juiste
// toets legt een appel in de mand. De appels liggen in rijen op elkaar, van
// onder naar boven; elke rij is een appel korter, zoals een hoop.
//
// Drie lagen (strook-basis.ts): het decor (de boomgaard), de stukken (de mand
// en de appels), en Fien, Jef en de hond.

import { t } from "../content";
import { svg } from "../weergave/dom";
import type { SpelStrook } from "./typspel";
import { LIJN, PLEK_NU, middenVan, strookBasis, stukkenLaag, type Plek, type Staan } from "./strook-basis";

const GROND = 500;
/** De mand: de bovenrand, en hoe breed de hoop appels hoogstens is. */
const MAND = { midden: 1150, rand: 432, breedte: 560 };
const RIJEN = 4;

const START: Staan = { fien: 330, jef: 450, hond: 590, voeten: GROND, hoogte: 270 };
const EINDE: Staan = { fien: 1800, jef: 1915, hond: 1650, voeten: GROND, hoogte: 270 };
export const APPELS_FIGUREN = { start: middenVan(START), einde: middenVan(EINDE) };

/** Zoveel appels liggen er in de onderste rij, zodat er in vier rijen plaats is voor allemaal. */
function onderste(aantal: number): number {
  return Math.max(RIJEN, Math.ceil((aantal + (RIJEN * (RIJEN - 1)) / 2) / RIJEN));
}

/** Waar appel `nummer` (vanaf 0) van `aantal` ligt: eerst de onderste rij van links naar rechts, dan de rij erboven. */
export function plaatsVanAppel(nummer: number, aantal: number): Plek {
  const n = onderste(aantal);
  const stap = Math.min(36, (MAND.breedte - 40) / n);
  const r = stap * 0.46;
  let rij = 0;
  let rest = nummer;
  while (rij < RIJEN - 1 && rest >= n - rij) {
    rest -= n - rij;
    rij++;
  }
  const inRij = n - rij;
  return {
    x: MAND.midden + (rest - (inRij - 1) / 2) * stap,
    y: MAND.rand - r * 0.5 - rij * stap * 0.84,
    r,
  };
}

function appel(plek: Plek, nummer: number, soort: "stuk" | "plek"): SVGElement {
  if (soort === "plek") return svg("circle", { cx: plek.x, cy: plek.y, r: plek.r, ...PLEK_NU });
  // twee soorten appels, om en om: rood en geel
  return svg("circle", { cx: plek.x, cy: plek.y, r: plek.r, fill: nummer % 3 === 1 ? "#e3c14a" : "#d4553f", stroke: LIJN, "stroke-width": 2.5 });
}

/** @param aantal zoveel appels passen er in de mand: een per teken dat het kind typt */
export function appelsStrook(aantal: number): SpelStrook {
  const basis = strookBasis("appels-strook", "#cfe2b6");
  const links = MAND.midden - MAND.breedte / 2;
  const appels = svg("g", {});
  basis.stukken.append(
    // de mand: een brede korf, smaller naar onder
    svg("path", {
      class: "appels-mand",
      d: `M${links},${MAND.rand} L${links + MAND.breedte},${MAND.rand} L${links + MAND.breedte - 46},${GROND} L${links + 46},${GROND} Z`,
      fill: "#c99a5b",
      stroke: LIJN,
      "stroke-width": 3,
      "stroke-linejoin": "round",
    }),
    appels,
  );
  const leg = stukkenLaag(appels, aantal, plaatsVanAppel, appel);

  function zet(gelegd: number, metVolgende = true): void {
    leg(gelegd, metVolgende);
    basis.zetLabel(t("appels.strook", { gedaan: Math.min(gelegd, aantal), totaal: aantal }));
  }

  basis.zetFiguren(START);
  zet(0);

  return {
    element: basis.element,
    zet: (gelegd) => zet(gelegd),
    toonEinde() {
      zet(aantal, false);
      basis.zetFiguren(EINDE);
      basis.element.dataset.einde = "ja";
      basis.zetLabel(t("appels.einde"));
    },
  };
}
