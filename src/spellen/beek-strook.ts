// De strook van "Over de beek": de prent van het spel, die ook toont hoe ver
// je bent (docs/stijlgids.md, deel 11; docs/beslissingen.md, 35 en 40).
//
// Drie lagen prenten, van achter naar voor. De app tekent zelf bijna niets;
// ze zet de stukken op hun plaats:
//   1. het decor (src/beelden/spel/beek/decor.webp): de oever, de beek, het huis;
//   2. de stapstenen (vier vormen, stapsteen-1 tot stapsteen-4): een per goede toets;
//   3. Fien en Jef: eerst links op de oever, op het einde rechts, op het
//      paadje naar hun huis.
// De prenten komen uit scripts/maak-spelstroken.py (sinds 2 december 2026; de
// prenten van 1 december en scripts/maak-beekstrook.py zijn weg).
//
// Het decor is 3 op 1 (2172 x 724), met de veilige zone van de andere stroken
// (strook-basis.ts): de strook toont dezelfde band, en op een lager scherm
// valt er boven en onder decor weg. Het krimpende kader van punt 35 is niet
// meer nodig.
//
// Er beweegt niets: een steen ligt er of ligt er niet. Fien en Jef staan stil;
// ze wisselen een keer van oever, op het einde.

import { t } from "../content";
import { svg } from "../weergave/dom";
import fienZwaai from "../beelden/fien-zwaai.png";
import jefZwaai from "../beelden/jef-zwaai.png";
import decor from "../beelden/spel/beek/decor.webp";
import steen1 from "../beelden/spel/beek/stapsteen-1.webp";
import steen2 from "../beelden/spel/beek/stapsteen-2.webp";
import steen3 from "../beelden/spel/beek/stapsteen-3.webp";
import steen4 from "../beelden/spel/beek/stapsteen-4.webp";
import { BAND_BOVEN, BAND_HOOGTE, BREEDTE, DECOR, FIEN_BREEDTE, HOOGTE, JEF_BREEDTE, PLEK_NU } from "./strook-basis";

export { BREEDTE, HOOGTE };

/** de vier vormen: de steen en hoogte gedeeld door breedte (scripts/maak-spelstroken.py) */
const VORMEN = [
  { steen: steen1, verhouding: 0.554 },
  { steen: steen2, verhouding: 0.533 },
  { steen: steen3, verhouding: 0.512 },
  { steen: steen4, verhouding: 0.529 },
];

/** Het pad: van de linkeroever (bij Fien en Jef) dwars over het water naar de rechteroever. Gemeten op de prent. */
export const PAD = { vanX: 770, vanY: 488, totX: 1280, totY: 470 };
/** De stenen liggen om en om iets dichter en iets verder, zoals voetstappen. */
const UIT_HET_MIDDEN = 11;
const STEEN_BREEDTE = 46;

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

/** Waar Fien en Jef staan: x van het midden van elk, y van de voeten, hun hoogte. */
interface Figuren {
  fien: number;
  jef: number;
  voeten: number;
  hoogte: number;
}
// Op beide oevers even groot: de prent heeft geen diepte meer zoals die van 1 december.
const START: Figuren = { fien: 390, jef: 515, voeten: 500, hoogte: 270 };
const THUIS: Figuren = { fien: 1700, jef: 1825, voeten: 500, hoogte: 270 };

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
    { class: "strook beek-strook strook-veilig", viewBox: `0 ${BAND_BOVEN} ${DECOR.breedte} ${BAND_HOOGTE}`, preserveAspectRatio: "xMidYMid slice", role: "img" },
    svg("image", { class: "strook-decor", href: decor, x: 0, y: 0, width: DECOR.breedte, height: DECOR.hoogte, preserveAspectRatio: "none" }),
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
        // de plek van de volgende steen: een witte ovaal met een donkere rand, nooit blauw
        delen.push(svg("ellipse", { cx: x, cy: y, rx: breedte / 2, ry: h / 2, ...PLEK_NU, "stroke-width": 3, class: "beek-plek-nu" }));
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
