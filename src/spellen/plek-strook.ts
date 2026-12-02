// De vaste placeholderstrook (projectdocument 07, bijsturing van 1 december
// 2026, avond; docs/beslissingen.md, 38): een nieuwe les is eerst de oefening.
// Tot haar prent er is, toont het spel van elke nieuwe les dezelfde strook:
// een egaal vlak met een rij plekken, en elke juiste toets vult een plek.
// Geen eigen voorlopige vormen per spel, en geen plaatsen op een voorlopig decor.
//
// Komt de prent er, dan krijgt het spel zijn eigen strookmodule (zoals
// appels-strook.ts) met het decor, het knipsel en de plaatsen, gemeten op de
// echte prent. Deze strook blijft voor de lessen die nog wachten.
//
// Drie lagen (strook-basis.ts): het decor (een egaal vlak), de stukken (de
// plekken), en Fien, Jef en de hond.

import { t } from "../content";
import { svg } from "../weergave/dom";
import type { SpelStrook } from "./typspel";
import { LIJN, PLEK_NU, middenVan, strookBasis, stukkenLaag, type Plek, type Staan } from "./strook-basis";

const GROND = 500;
/** De rij plekken: van links tot rechts, in twee rijen om en om. */
const RIJ = { vanX: 720, totX: 1590, boven: 372, onder: 442 };

const START: Staan = { fien: 330, jef: 450, hond: 590, voeten: GROND, hoogte: 270 };
const EINDE: Staan = { fien: 1830, jef: 1945, hond: 1705, voeten: GROND, hoogte: 270 };
export const PLEK_FIGUREN = { start: middenVan(START), einde: middenVan(EINDE) };

/** Waar plek `nummer` (vanaf 0) van `aantal` ligt: van links naar rechts, om en om boven en onder. */
export function plaatsVanPlek(nummer: number, aantal: number): Plek {
  const deel = aantal > 1 ? nummer / (aantal - 1) : 0;
  const afstand = aantal > 1 ? (RIJ.totX - RIJ.vanX) / (aantal - 1) : 40;
  return {
    x: RIJ.vanX + (RIJ.totX - RIJ.vanX) * deel,
    y: nummer % 2 === 0 ? RIJ.boven : RIJ.onder,
    // nooit zo groot dat twee plekken van dezelfde rij elkaar raken
    r: Math.min(13, afstand * 0.75),
  };
}

function plek(p: Plek, _nummer: number, soort: "stuk" | "plek"): SVGElement {
  if (soort === "plek") return svg("circle", { cx: p.x, cy: p.y, r: p.r, ...PLEK_NU });
  // een gevulde plek: een egale schijf in een zachte kleur, geen vingerkleur
  return svg("circle", { cx: p.x, cy: p.y, r: p.r, fill: "#f3d9a4", stroke: LIJN, "stroke-width": 2.5 });
}

/** @param aantal zoveel plekken zijn er: een per teken dat het kind typt */
export function plekStrook(aantal: number): SpelStrook {
  const basis = strookBasis("plek-strook", "#e3e8d8");
  const plekken = svg("g", {});
  basis.stukken.append(plekken);
  const vul = stukkenLaag(plekken, aantal, plaatsVanPlek, plek);

  function zet(gevuld: number, metVolgende = true): void {
    vul(gevuld, metVolgende);
    basis.element.dataset.stap = String(Math.min(gevuld, aantal));
    basis.zetLabel(t("plek.strook", { gedaan: Math.min(gevuld, aantal), totaal: aantal }));
  }

  basis.zetFiguren(START);
  zet(0);

  return {
    element: basis.element,
    zet: (gevuld) => zet(gevuld),
    toonEinde() {
      zet(aantal, false);
      basis.zetFiguren(EINDE);
      basis.element.dataset.einde = "ja";
      basis.zetLabel(t("plek.einde"));
    },
  };
}
