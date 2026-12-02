// De strook van "Over de beek": de prent van het spel, die ook toont hoe ver
// je bent (docs/stijlgids.md, deel 11; docs/beslissingen.md, 35).
//
// Drie lagen prenten, van achter naar voor. De app tekent zelf bijna niets
// meer; ze zet de stukken op hun plaats:
//   1. het decor (src/beelden/beek/decor.webp): de oever, de beek, het huis;
//   2. de stapstenen (vier vormen, steen-1 tot steen-4): een per goede toets;
//   3. Fien en Jef: eerst links vooraan op de oever, op het einde op het
//      paadje bij hun huis.
// De prenten komen uit scripts/maak-beekstrook.py.
//
// Alle plaatsen staan in de punten van het decor (1672 x 941). De strook toont
// een liggende band uit het decor, over de volle breedte. De onderrand van de
// band ligt net onder de stenen; een hogere strook zou meer naar boven tonen.
//
// Een ander decor? Vervang het bestand en pas hieronder DECOR, ONDER, PAD en
// de plaatsen van Fien en Jef aan. Het spel zelf verandert niet.
//
// Er beweegt niets: een steen ligt er of ligt er niet. Fien en Jef staan stil;
// ze wisselen een keer van oever, op het einde.

import { t } from "../content";
import { svg } from "../weergave/dom";
import fienZwaai from "../beelden/fien-zwaai.png";
import jefZwaai from "../beelden/jef-zwaai.png";
import decor from "../beelden/beek/decor.webp";
import steen1 from "../beelden/beek/steen-1.webp";
import steen2 from "../beelden/beek/steen-2.webp";
import steen3 from "../beelden/beek/steen-3.webp";
import steen4 from "../beelden/beek/steen-4.webp";
import plek1 from "../beelden/beek/plek-1.webp";
import plek2 from "../beelden/beek/plek-2.webp";
import plek3 from "../beelden/beek/plek-3.webp";
import plek4 from "../beelden/beek/plek-4.webp";

/** De maat van een spelstrook (stijlgids, deel 11): dezelfde als in src/stijl.css. */
export const BREEDTE = 1270;
export const HOOGTE = 230;

const DECOR = { breedte: 1672, hoogte: 941 };
/** de onderrand van de band die de strook toont: net onder de stenen */
const ONDER = 730;
const BAND = (DECOR.breedte * HOOGTE) / BREEDTE;
const BOVEN = ONDER - BAND;

/** de vier vormen: de steen, de plek (wit met donkere rand) en hoogte gedeeld door breedte */
const VORMEN = [
  { steen: steen1, plek: plek1, verhouding: 111 / 200 },
  { steen: steen2, plek: plek2, verhouding: 117 / 200 },
  { steen: steen3, plek: plek3, verhouding: 105 / 200 },
  { steen: steen4, plek: plek4, verhouding: 92 / 200 },
];

/** Het pad: van de linkeroever (bij Fien en Jef) naar de oever onder het paadje van het huis. */
const PAD = { vanX: 846, vanY: 694, totX: 1508, totY: 676 };
/** De stenen liggen om en om iets dichter en iets verder, zoals voetstappen. */
const UIT_HET_MIDDEN = 12;
const STEEN_BREEDTE = 47;

export interface Plaats {
  x: number;
  y: number;
  breedte: number;
}

/** Waar steen `nummer` (vanaf 0) van `aantal` ligt: het midden en de breedte, in de punten van het decor. */
export function plaatsVanSteen(nummer: number, aantal: number): Plaats {
  const deel = aantal > 1 ? nummer / (aantal - 1) : 0;
  const kant = nummer % 2 === 0 ? 1 : -1;
  return {
    x: PAD.vanX + (PAD.totX - PAD.vanX) * deel,
    y: PAD.vanY + (PAD.totY - PAD.vanY) * deel + kant * UIT_HET_MIDDEN,
    // verder weg is iets kleiner (perspectief)
    breedte: STEEN_BREEDTE * (1 - 0.1 * deel) * (kant === 1 ? 1 : 0.94),
  };
}

// Breedte gedeeld door hoogte van de zwaaiprenten (scripts/maak-figuren.py):
// pas ze aan als de prenten veranderen.
const FIEN_BREEDTE = 297 / 720;
const JEF_BREEDTE = 277 / 720;

/** Waar Fien en Jef staan: x van het midden van elk, y van de voeten, hun hoogte. */
interface Figuren {
  fien: number;
  jef: number;
  voeten: number;
  hoogte: number;
}
// Vooraan zijn ze groter dan bij het huis (perspectief).
const START: Figuren = { fien: 400, jef: 530, voeten: 714, hoogte: 250 };
const THUIS: Figuren = { fien: 1452, jef: 1536, voeten: 612, hoogte: 150 };

/**
 * Het midden tussen Fien en Jef, als deel van de breedte van de strook: daar
 * wijst het staartje van de tekstballon naar (sjabloon.ts).
 */
const middenVan = (p: Figuren) => (p.fien + p.jef) / 2 / DECOR.breedte;
export const BEEK_FIGUREN = { start: middenVan(START), einde: middenVan(THUIS) };

export interface BeekStrook {
  element: SVGSVGElement;
  /** zoveel stenen liggen er al; de volgende plek krijgt een donkere rand */
  zetStenen(gelegd: number): void;
  /** het einde: alle stenen liggen er, Fien en Jef staan bij hun huis */
  toonThuis(): void;
}

/** @param aantal zoveel stenen heeft het pad: een per teken dat het kind typt */
export function beekStrook(aantal: number): BeekStrook {
  const stenen = svg("g", {});
  const figuren = svg("g", {});
  const element = svg(
    "svg",
    { class: "strook beek-strook", viewBox: `0 ${BOVEN} ${DECOR.breedte} ${BAND}`, preserveAspectRatio: "xMidYMid meet", role: "img" },
    svg("image", { href: decor, x: 0, y: 0, width: DECOR.breedte, height: DECOR.hoogte }),
    stenen,
    figuren,
  );

  function zetFiguren(p: Figuren): void {
    const y = p.voeten - p.hoogte;
    const bFien = p.hoogte * FIEN_BREEDTE;
    const bJef = p.hoogte * JEF_BREEDTE;
    figuren.replaceChildren(
      // een schaduw onder de voeten, zoals op de prenten
      svg("ellipse", { cx: p.fien, cy: p.voeten - 2, rx: bFien * 0.55, ry: p.hoogte * 0.035, class: "beek-schaduw" }),
      svg("ellipse", { cx: p.jef, cy: p.voeten - 2, rx: bJef * 0.5, ry: p.hoogte * 0.035, class: "beek-schaduw" }),
      svg("image", { href: fienZwaai, x: p.fien - bFien / 2, y, height: p.hoogte, width: bFien, class: "beek-fien" }),
      svg("image", { href: jefZwaai, x: p.jef - bJef / 2, y, height: p.hoogte, width: bJef, class: "beek-jef" }),
    );
  }

  // eerst de stenen die verder liggen, dan die dichterbij: zo overlappen ze juist
  const volgorde = Array.from({ length: aantal }, (_, i) => i).sort((a, b) => plaatsVanSteen(a, aantal).y - plaatsVanSteen(b, aantal).y);

  function zetStenen(gelegd: number, metVolgende = true): void {
    const delen: SVGElement[] = [];
    for (const i of volgorde) {
      const { x, y, breedte } = plaatsVanSteen(i, aantal);
      const vorm = VORMEN[(i * 3) % VORMEN.length];
      const h = breedte * vorm.verhouding;
      const vak = { x: x - breedte / 2, y: y - h / 2, width: breedte, height: h };
      if (i < gelegd) {
        delen.push(svg("image", { href: vorm.steen, ...vak, class: "beek-steen" }));
      } else if (i === gelegd && metVolgende) {
        // de plek van de volgende steen: dezelfde vorm, wit met een donkere rand, nooit blauw
        delen.push(svg("image", { href: vorm.plek, ...vak, class: "beek-plek-nu" }));
      } else {
        // waar nog een steen komt: een kleine, lichte kring op het water
        delen.push(svg("ellipse", { cx: x, cy: y, rx: breedte * 0.2, ry: breedte * 0.075, class: "beek-plek-later" }));
      }
    }
    stenen.replaceChildren(...delen);
    element.setAttribute("aria-label", t("beek.strook", { gelegd: Math.min(gelegd, aantal), totaal: aantal }));
  }

  zetFiguren(START);
  zetStenen(0);

  return {
    element,
    zetStenen: (gelegd) => zetStenen(gelegd),
    toonThuis() {
      zetStenen(aantal, false);
      zetFiguren(THUIS);
      element.dataset.thuis = "ja";
      element.setAttribute("aria-label", t("beek.thuis"));
    },
  };
}
