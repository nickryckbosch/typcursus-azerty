// De basis van een spelstrook met een veilige zone (docs/stijlgids.md, deel 7
// en 11; docs/beslissingen.md, 35 en 36). De stroken van les 6 tot 9 gebruiken
// ze; "Over de beek" heeft nog zijn eigen, oudere opbouw (beek-strook.ts).
//
// Drie lagen, van achter naar voor:
//   1. het decor: zolang de prent er niet is, een egaal vlak zonder tekst;
//   2. de stukken: wat erbij komt of weggaat, hier een eenvoudige vorm;
//   3. Fien en Jef (de prenten uit src/beelden/) en de hond (nog een
//      eenvoudige vorm: zijn knipsel staat in docs/prentenlijst.md).
//
// Alle plaatsen staan in de punten van een decor van 3 op 1 (2172 x 724), de
// maat waarin we een nieuw decor vragen. De strook toont er een liggende band
// uit over de volle breedte. Is het venster lager, dan wordt de strook lager
// en valt er boven en onder een stuk weg; de breedte blijft. Daarom staat
// alles wat telt in de veilige zone: tussen 212 en 512 van boven, en niet in
// de buitenste 110 punten links en rechts.
//
// Komt de prent er? Zet het bestand in de laag van het decor (in de plaats van
// het vlak), vervang de vormen door de knipsels, en laat de plaatsen staan.

import { svg } from "../weergave/dom";
import fienZwaai from "../beelden/fien-zwaai.png";
import jefZwaai from "../beelden/jef-zwaai.png";
import { BREEDTE, HOOGTE } from "./beek-strook";

/** De maat van een decor met een veilige zone: 3 op 1. */
export const DECOR = { breedte: 2172, hoogte: 724 };
/** De veilige zone: alles wat telt, staat tussen deze twee hoogtes (van boven gemeten). */
export const VEILIG = { boven: 212, onder: 512 };
/** Zoveel blijft links en rechts vrij van alles wat telt. */
export const ZIJKANT = 110;

/** De band die de strook toont op 1366 x 768: de volle breedte, in het midden van het decor. */
const BAND_HOOGTE = (DECOR.breedte * HOOGTE) / BREEDTE;
const BAND_BOVEN = (DECOR.hoogte - BAND_HOOGTE) / 2;

/** De lijn van het decor en de stukken, zoals op de prenten (stijlgids, deel 8). */
export const LIJN = "#1f1f1f";

// Breedte gedeeld door hoogte van de zwaaiprenten (scripts/maak-figuren.py).
const FIEN_BREEDTE = 297 / 720;
const JEF_BREEDTE = 277 / 720;
/** De hond is ongeveer zo hoog als de heup van Jef. */
const HOND_HOOGTE = 0.4;

/** Waar Fien, Jef en de hond staan: x van het midden van elk, y van de voeten, de hoogte van Fien en Jef. */
export interface Staan {
  fien: number;
  jef: number;
  /** zonder: de hond staat niet in de strook */
  hond?: number;
  voeten: number;
  hoogte: number;
}

/** Het midden tussen Fien en Jef, als deel van de breedte: daar wijst het staartje van de tekstballon naar (sjabloon.ts). */
export const middenVan = (p: Staan) => (p.fien + p.jef) / 2 / DECOR.breedte;

/**
 * De hond met de koperen stofbril, als eenvoudige vorm tot zijn knipsel er is
 * (docs/prentenlijst.md, K5): een lijf, een kop met een hangend oor, een
 * staart, en de bril als koperen ring. Hij kijkt naar rechts.
 */
function hondVorm(x: number, voeten: number, hoogte: number): SVGGElement {
  const h = hoogte;
  const b = h * 1.25;
  const links = x - b / 2;
  const lijn = { stroke: LIJN, "stroke-width": 3 };
  return svg(
    "g",
    { class: "strook-hond" },
    // de staart
    svg("path", { d: `M${links + b * 0.08},${voeten - h * 0.5} q${-b * 0.1},${-h * 0.2} ${-b * 0.02},${-h * 0.34}`, fill: "none", ...lijn, "stroke-linecap": "round" }),
    // de poten
    svg("rect", { x: links + b * 0.14, y: voeten - h * 0.3, width: b * 0.11, height: h * 0.3, rx: 4, fill: "#fbf6ee", ...lijn }),
    svg("rect", { x: links + b * 0.5, y: voeten - h * 0.3, width: b * 0.11, height: h * 0.3, rx: 4, fill: "#fbf6ee", ...lijn }),
    // het lijf
    svg("ellipse", { cx: links + b * 0.36, cy: voeten - h * 0.46, rx: b * 0.33, ry: h * 0.24, fill: "#fbf6ee", ...lijn }),
    // de kop
    svg("circle", { cx: links + b * 0.76, cy: voeten - h * 0.72, r: h * 0.26, fill: "#fbf6ee", ...lijn }),
    // het oor
    svg("ellipse", { cx: links + b * 0.63, cy: voeten - h * 0.66, rx: h * 0.11, ry: h * 0.24, fill: "#a8663a", ...lijn }),
    // de stofbril: een koperen ring
    svg("circle", { cx: links + b * 0.83, cy: voeten - h * 0.76, r: h * 0.11, fill: "#f3e3c4", stroke: "#b87333", "stroke-width": 5 }),
  );
}

export interface StrookBasis {
  element: SVGSVGElement;
  /** laag 2: hier zet het spel zijn stukken */
  stukken: SVGGElement;
  /** zet Fien, Jef en de hond op hun plaats (laag 3) */
  zetFiguren(p: Staan): void;
  /** wat een schermlezer over de strook zegt */
  zetLabel(tekst: string): void;
}

/**
 * @param klasse de klasse van dit spel op de strook (bv. "laken-strook")
 * @param decorKleur het egale vlak dat het decor is zolang de prent er niet is
 */
export function strookBasis(klasse: string, decorKleur: string): StrookBasis {
  const stukken = svg("g", { class: "strook-stukken" });
  const figuren = svg("g", { class: "strook-figuren" });
  const element = svg(
    "svg",
    // "slice": de strook is altijd zo breed als de kaart; op een lager scherm valt boven en onder decor weg.
    { class: `strook strook-veilig ${klasse}`, viewBox: `0 ${BAND_BOVEN} ${DECOR.breedte} ${BAND_HOOGTE}`, preserveAspectRatio: "xMidYMid slice", role: "img" },
    svg("rect", { class: "strook-decor", x: 0, y: 0, width: DECOR.breedte, height: DECOR.hoogte, fill: decorKleur }),
    stukken,
    figuren,
  );

  return {
    element,
    stukken,
    zetFiguren(p) {
      const y = p.voeten - p.hoogte;
      const bFien = p.hoogte * FIEN_BREEDTE;
      const bJef = p.hoogte * JEF_BREEDTE;
      const hondHoogte = p.hoogte * HOND_HOOGTE;
      figuren.replaceChildren(
        // een schaduw onder de voeten, zoals op de prenten
        svg("ellipse", { cx: p.fien, cy: p.voeten - 2, rx: bFien * 0.55, ry: p.hoogte * 0.035, class: "strook-schaduw" }),
        svg("ellipse", { cx: p.jef, cy: p.voeten - 2, rx: bJef * 0.55, ry: p.hoogte * 0.035, class: "strook-schaduw" }),
        ...(p.hond === undefined ? [] : [svg("ellipse", { cx: p.hond - hondHoogte * 0.1, cy: p.voeten - 2, rx: hondHoogte * 0.55, ry: p.hoogte * 0.03, class: "strook-schaduw" })]),
        svg("image", { href: fienZwaai, x: p.fien - bFien / 2, y, height: p.hoogte, width: bFien, class: "strook-fien" }),
        svg("image", { href: jefZwaai, x: p.jef - bJef / 2, y, height: p.hoogte, width: bJef, class: "strook-jef" }),
        ...(p.hond === undefined ? [] : [hondVorm(p.hond, p.voeten, hondHoogte)]),
      );
    },
    zetLabel(tekst) {
      element.setAttribute("aria-label", tekst);
    },
  };
}

/** Een plek voor een stuk: het midden en de straal, in de punten van het decor. */
export interface Plek {
  x: number;
  y: number;
  r: number;
}

/**
 * Stukken die erbij komen, een per juiste toets (appels, fruit, lichtjes):
 * - wat er al ligt: het stuk zelf;
 * - de plek die aan de beurt is: de vorm van het stuk, wit met een donkere
 *   rand, nooit blauw (stijlgids, deel 11, regel 5);
 * - de plekken die later komen: een kleine, dunne kring.
 * Er beweegt niets: een stuk ligt er of ligt er niet.
 *
 * @param vorm tekent het stuk op zijn plek; `soort` "plek" is de lege vorm die aan de beurt is
 */
export function stukkenLaag(
  laag: SVGGElement,
  aantal: number,
  plaats: (nummer: number, aantal: number) => Plek,
  vorm: (plek: Plek, nummer: number, soort: "stuk" | "plek") => SVGElement,
): (gelegd: number, metVolgende?: boolean) => void {
  return (gelegd, metVolgende = true) => {
    const delen: SVGElement[] = [];
    for (let i = 0; i < aantal; i++) {
      const plek = plaats(i, aantal);
      if (i < gelegd) {
        const stuk = vorm(plek, i, "stuk");
        stuk.classList.add("strook-stuk");
        delen.push(stuk);
      } else if (i === gelegd && metVolgende) {
        const nu = vorm(plek, i, "plek");
        nu.classList.add("strook-plek-nu");
        delen.push(nu);
      } else {
        delen.push(svg("circle", { cx: plek.x, cy: plek.y, r: plek.r * 0.32, class: "strook-plek-later" }));
      }
    }
    laag.replaceChildren(...delen);
  };
}

/** De vulling en de rand van een plek die aan de beurt is: wit met de donkere rand van de tekst. */
export const PLEK_NU = { fill: "#ffffff", stroke: "#1b2a4a", "stroke-width": 4 };
