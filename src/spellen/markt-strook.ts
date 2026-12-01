// De strook van "Markt op het dorpsplein" (les 8; docs/beslissingen.md, 36):
// elke juiste toets legt een stuk fruit of een groente op de kraam. De kraam
// heeft drie planken; eerst de onderste van links naar rechts, dan de volgende.
//
// Drie lagen (strook-basis.ts): het decor (het dorpsplein), de stukken (de
// kraam en wat erop ligt), en Fien, Jef en de hond.

import { t } from "../content";
import { svg } from "../weergave/dom";
import type { SpelStrook } from "./typspel";
import { LIJN, PLEK_NU, middenVan, strookBasis, stukkenLaag, type Plek, type Staan } from "./strook-basis";

const GROND = 500;
/** De kraam: van links tot rechts, en de bovenkant van de drie planken (van onder naar boven). */
const KRAAM = { links: 790, rechts: 1510, planken: [452, 388, 324] };
const PLANK_DIKTE = 12;

const START: Staan = { fien: 330, jef: 450, hond: 590, voeten: GROND, hoogte: 270 };
const EINDE: Staan = { fien: 1800, jef: 1915, hond: 1650, voeten: GROND, hoogte: 270 };
export const MARKT_FIGUREN = { start: middenVan(START), einde: middenVan(EINDE) };

/** Waar stuk `nummer` (vanaf 0) van `aantal` ligt: op welke plank, en waar op die plank. */
export function plaatsOpKraam(nummer: number, aantal: number): Plek {
  const perPlank = Math.max(1, Math.ceil(aantal / KRAAM.planken.length));
  const stap = Math.min(46, (KRAAM.rechts - KRAAM.links - 40) / perPlank);
  const r = stap * 0.42;
  const plank = Math.min(KRAAM.planken.length - 1, Math.floor(nummer / perPlank));
  const opPlank = nummer - plank * perPlank;
  const midden = (KRAAM.links + KRAAM.rechts) / 2;
  return { x: midden + (opPlank - (perPlank - 1) / 2) * stap, y: KRAAM.planken[plank] - r, r };
}

/** Vier eenvoudige vormen, om en om: rond, plat, rond, hoog. */
const SOORTEN = [
  { kleur: "#d4553f", rx: 1, ry: 1 },
  { kleur: "#8da84a", rx: 1, ry: 0.62 },
  { kleur: "#e3c14a", rx: 1, ry: 1 },
  { kleur: "#7a5387", rx: 0.74, ry: 1 },
];

function stuk(plek: Plek, nummer: number, soort: "stuk" | "plek"): SVGElement {
  const s = SOORTEN[nummer % SOORTEN.length];
  // elk stuk ligt op de plank: een platte vorm ligt lager
  const vak = { cx: plek.x, cy: plek.y + plek.r * (1 - s.ry), rx: plek.r * s.rx, ry: plek.r * s.ry };
  return soort === "plek" ? svg("ellipse", { ...vak, ...PLEK_NU }) : svg("ellipse", { ...vak, fill: s.kleur, stroke: LIJN, "stroke-width": 2.5 });
}

/** @param aantal zoveel stukken passen er op de kraam: een per teken dat het kind typt */
export function marktStrook(aantal: number): SpelStrook {
  const basis = strookBasis("markt-strook", "#eadcc2");
  const waren = svg("g", {});
  const lijn = { stroke: LIJN, "stroke-width": 3 };
  basis.stukken.append(
    svg(
      "g",
      { class: "markt-kraam" },
      // de twee staanders
      svg("rect", { x: KRAAM.links, y: KRAAM.planken[2] - 46, width: 16, height: GROND - KRAAM.planken[2] + 46, fill: "#b98a57", ...lijn }),
      svg("rect", { x: KRAAM.rechts - 16, y: KRAAM.planken[2] - 46, width: 16, height: GROND - KRAAM.planken[2] + 46, fill: "#b98a57", ...lijn }),
      // de drie planken
      ...KRAAM.planken.map((y) => svg("rect", { x: KRAAM.links - 14, y, width: KRAAM.rechts - KRAAM.links + 28, height: PLANK_DIKTE, rx: 3, fill: "#d8b27c", ...lijn })),
    ),
    waren,
  );
  const leg = stukkenLaag(waren, aantal, plaatsOpKraam, stuk);

  function zet(gelegd: number, metVolgende = true): void {
    leg(gelegd, metVolgende);
    basis.zetLabel(t("markt.strook", { gedaan: Math.min(gelegd, aantal), totaal: aantal }));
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
      basis.zetLabel(t("markt.einde"));
    },
  };
}
