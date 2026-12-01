// De strook van "Lichtjes langs de zandweg" (les 9; docs/beslissingen.md, 36):
// het wordt avond, en elke juiste toets steekt een lichtje aan. De lichtjes
// staan aan weerszijden van de weg, om en om achteraan en vooraan, van links
// naar rechts. Het spel zegt niets over de lantaarn op poten: die is voor de
// strip (hoofdstuk 4).
//
// Drie lagen (strook-basis.ts): het decor (de zandweg bij avond), de stukken
// (de lichtjes), en Fien, Jef en de hond.

import { t } from "../content";
import { svg } from "../weergave/dom";
import type { SpelStrook } from "./typspel";
import { LIJN, PLEK_NU, middenVan, strookBasis, stukkenLaag, type Plek, type Staan } from "./strook-basis";

const WEG = 500;
/** De rij lichtjes: van links tot rechts, de hoogte van de rij achteraan en vooraan. */
const RIJ = { vanX: 720, totX: 1590, achter: 352, voor: 462 };

const START: Staan = { fien: 330, jef: 450, hond: 590, voeten: WEG, hoogte: 270 };
const EINDE: Staan = { fien: 1830, jef: 1945, hond: 1705, voeten: WEG, hoogte: 270 };
export const LICHTJES_FIGUREN = { start: middenVan(START), einde: middenVan(EINDE) };

/** Waar lichtje `nummer` (vanaf 0) van `aantal` staat: om en om achteraan (kleiner) en vooraan. */
export function plaatsVanLichtje(nummer: number, aantal: number): Plek {
  const deel = aantal > 1 ? nummer / (aantal - 1) : 0;
  const achter = nummer % 2 === 0;
  const afstand = aantal > 1 ? (RIJ.totX - RIJ.vanX) / (aantal - 1) : 40;
  return {
    x: RIJ.vanX + (RIJ.totX - RIJ.vanX) * deel,
    y: achter ? RIJ.achter : RIJ.voor,
    // nooit zo groot dat twee lichtjes van dezelfde rij elkaar raken
    r: Math.min(achter ? 11 : 13, afstand * 0.75),
  };
}

function lichtje(plek: Plek, _nummer: number, soort: "stuk" | "plek"): SVGElement {
  if (soort === "plek") return svg("circle", { cx: plek.x, cy: plek.y, r: plek.r, ...PLEK_NU });
  // een lichtje dat brandt: geel (de kleur van een raam dat brandt), met een zachte krans; die staat stil
  return svg(
    "g",
    {},
    svg("circle", { cx: plek.x, cy: plek.y, r: plek.r * 1.6, class: "lichtjes-krans" }),
    svg("circle", { cx: plek.x, cy: plek.y, r: plek.r, fill: "#ffee99", stroke: LIJN, "stroke-width": 2.5 }),
  );
}

/** @param aantal zoveel lichtjes staan er langs de weg: een per teken dat het kind typt */
export function lichtjesStrook(aantal: number): SpelStrook {
  const basis = strookBasis("lichtjes-strook", "#8c97bd");
  const lichtjes = svg("g", {});
  basis.stukken.append(lichtjes);
  const steekAan = stukkenLaag(lichtjes, aantal, plaatsVanLichtje, lichtje);

  function zet(aan: number, metVolgende = true): void {
    steekAan(aan, metVolgende);
    basis.zetLabel(t("lichtjes.strook", { gedaan: Math.min(aan, aantal), totaal: aantal }));
  }

  basis.zetFiguren(START);
  zet(0);

  return {
    element: basis.element,
    zet: (aan) => zet(aan),
    toonEinde() {
      zet(aantal, false);
      basis.zetFiguren(EINDE);
      basis.element.dataset.einde = "ja";
      basis.zetLabel(t("lichtjes.einde"));
    },
  };
}
