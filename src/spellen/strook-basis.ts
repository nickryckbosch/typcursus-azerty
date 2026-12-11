// De basis van een spelstrook met een veilige zone (docs/stijlgids.md, deel 7
// en 11; docs/beslissingen.md, 35 en 36). De stroken van les 6 tot 9 gebruiken
// ze, en sinds 2 december 2026 ook die van les 3, 5, 10, 11 en 12 (prentstrook.ts);
// "Over de beek" heeft zijn eigen stenen, met dezelfde band (beek-strook.ts).
//
// Drie lagen, van achter naar voor:
//   1. het decor: de prent uit src/beelden/spel/<plek>/ (projectdocument 57), of
//      een egaal vlak zonder tekst zolang er geen prent is (plek-strook.ts);
//   2. de stukken: wat erbij komt of weggaat, als knipsel;
//   3. Fien en Jef (de prenten uit src/beelden/) en de hond (K5, in drie houdingen).
//
// Alle plaatsen staan in de punten van een decor van 3 op 1 (2172 x 724), de
// maat waarin we een nieuw decor vragen. De strook toont er een liggende band
// uit over de volle breedte. Is het venster lager, dan wordt de strook lager
// en valt er boven en onder een stuk weg; de breedte blijft. Daarom staat
// alles wat telt in de veilige zone: tussen 212 en 512 van boven, en niet in
// de buitenste 110 punten links en rechts.
//
// Een nieuw decor? Meet de plaatsen op de echte prent (de rasters in
// docs/beelden/prenten-2-december/raster/ helpen), niet op een placeholder.

import { svg } from "../weergave/dom";
// De spelstroken houden voorlopig de oude zwaaifiguren (fien-strook.png en
// jef-strook.png, in de oude kleren), tot de tekenronde van de spelstroken
// (projectdocument 120). De losse figuren elders in de app dragen sinds
// 11 december 2026 de nieuwe kleren.
import fienZwaai from "../beelden/fien-strook.png";
import jefZwaai from "../beelden/jef-strook.png";
import hondStaand from "../beelden/spel/hond-staand.webp";
import hondZittend from "../beelden/spel/hond-zittend.webp";
import hondSnuffelend from "../beelden/spel/hond-snuffelend.webp";

/** De maat van een spelstrook (stijlgids, deel 11): dezelfde als in src/stijl.css. */
export const BREEDTE = 1270;
export const HOOGTE = 230;

/** De maat van een decor met een veilige zone: 3 op 1. */
export const DECOR = { breedte: 2172, hoogte: 724 };
/** De veilige zone: alles wat telt, staat tussen deze twee hoogtes (van boven gemeten). */
export const VEILIG = { boven: 212, onder: 512 };
/** Zoveel blijft links en rechts vrij van alles wat telt. */
export const ZIJKANT = 110;
/**
 * Waar Fien, Jef en de hond met hun voeten staan in een strook met grond tot
 * onderaan: vooraan op de grond, vlak boven de onderrand van de band (559),
 * zodat de schaduw onder de voeten nog te zien is (projectdocument 71, N6;
 * docs/beslissingen.md, 51). Met de voeten op 500 stond er een lege strook
 * gras onder hen en leken ze te zweven. Dit ligt onder de veilige zone (512):
 * dat mag, want de strook toont altijd de hele band (de app schaalt als
 * geheel, beslissing 12p).
 */
export const VOORAAN = 548;

/** De band die de strook toont op 1366 x 768: de volle breedte, in het midden van het decor. */
export const BAND_HOOGTE = (DECOR.breedte * HOOGTE) / BREEDTE;
export const BAND_BOVEN = (DECOR.hoogte - BAND_HOOGTE) / 2;

/** De lijn van het decor en de stukken, zoals op de prenten (stijlgids, deel 8). */
export const LIJN = "#1f1f1f";

// Breedte gedeeld door hoogte van de oude zwaaiprenten (fien-strook.png en jef-strook.png).
export const FIEN_BREEDTE = 297 / 720;
export const JEF_BREEDTE = 277 / 720;
/** De hond is ongeveer zo hoog als de heup van Jef. */
const HOND_HOOGTE = 0.4;

/** Waar Fien, Jef en de hond staan: x van het midden van elk, y van de voeten, de hoogte van Fien en Jef. */
export interface Staan {
  fien: number;
  jef: number;
  /** zonder: de hond staat niet in de strook */
  hond?: number;
  /** true: Jef staat niet in de strook (hij zit op de slee, les 4) */
  zonderJef?: boolean;
  /** hoe de hond staat; zonder: staand */
  hondHouding?: HondHouding;
  voeten: number;
  hoogte: number;
}

/** Het midden tussen Fien en Jef, als deel van de breedte: daar wijst het staartje van de tekstballon naar (sjabloon.ts). */
export const middenVan = (p: Staan) => (p.fien + p.jef) / 2 / DECOR.breedte;

/** De hond met de koperen stofbril (K5, projectdocument 57): drie houdingen, op dezelfde schaal geknipt (scripts/maak-spelstroken.py). */
export type HondHouding = "staand" | "zittend" | "snuffelend";
const HOND: Record<HondHouding, { href: string; breedte: number; hoogte: number }> = {
  staand: { href: hondStaand, breedte: 390, hoogte: 312 },
  zittend: { href: hondZittend, breedte: 322, hoogte: 339 },
  snuffelend: { href: hondSnuffelend, breedte: 409, hoogte: 273 },
};

/** De hond op zijn plek: x is het midden, de poten op de voeten van Fien en Jef. Staand is hij `hoogte` hoog. */
function hondPrent(houding: HondHouding, x: number, voeten: number, hoogte: number): SVGElement {
  const h = HOND[houding];
  const schaal = hoogte / HOND.staand.hoogte;
  const b = h.breedte * schaal;
  const hh = h.hoogte * schaal;
  return svg("image", { href: h.href, x: x - b / 2, y: voeten - hh, width: b, height: hh, class: "strook-hond" });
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
 * @param decor de prent van het decor (een bestand uit src/beelden/spel/), of
 *   een kleur: het egale vlak zolang de prent er niet is (de vaste placeholderstrook)
 * @param zakken zoveel ligt de band lager in het decor dan in het midden. Voor een
 *   decor waar onderaan iets telt dat op een laag venster anders wegvalt (les 11);
 *   bovenaan valt dan evenveel lucht weg.
 */
export function strookBasis(klasse: string, decor: string, zakken = 0): StrookBasis {
  const metPrent = !decor.startsWith("#");
  const stukken = svg("g", { class: "strook-stukken" });
  const figuren = svg("g", { class: "strook-figuren" });
  const element = svg(
    "svg",
    // "slice": de strook is altijd zo breed als de kaart; op een lager scherm valt boven en onder decor weg.
    { class: `strook strook-veilig ${klasse}`, viewBox: `0 ${BAND_BOVEN + zakken} ${DECOR.breedte} ${BAND_HOOGTE}`, preserveAspectRatio: "xMidYMid slice", role: "img" },
    metPrent
      ? svg("image", { class: "strook-decor", href: decor, x: 0, y: 0, width: DECOR.breedte, height: DECOR.hoogte, preserveAspectRatio: "none" })
      : svg("rect", { class: "strook-decor", x: 0, y: 0, width: DECOR.breedte, height: DECOR.hoogte, fill: decor }),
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
        ...(p.zonderJef ? [] : [svg("ellipse", { cx: p.jef, cy: p.voeten - 2, rx: bJef * 0.55, ry: p.hoogte * 0.035, class: "strook-schaduw" })]),
        ...(p.hond === undefined ? [] : [svg("ellipse", { cx: p.hond - hondHoogte * 0.1, cy: p.voeten - 2, rx: hondHoogte * 0.55, ry: p.hoogte * 0.03, class: "strook-schaduw" })]),
        svg("image", { href: fienZwaai, x: p.fien - bFien / 2, y, height: p.hoogte, width: bFien, class: "strook-fien" }),
        ...(p.zonderJef ? [] : [svg("image", { href: jefZwaai, x: p.jef - bJef / 2, y, height: p.hoogte, width: bJef, class: "strook-jef" })]),
        ...(p.hond === undefined ? [] : [hondPrent(p.hondHouding ?? "staand", p.hond, p.voeten, hondHoogte)]),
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
 * Stukken die erbij komen (appels, fruit, lichtjes):
 * - wat er al ligt: het stuk zelf;
 * - elke plek die nog komt: een kleine, lichte kring, voor alle plekken
 *   dezelfde. De plek die aan de beurt is, krijgt geen eigen vorm: een witte
 *   vlek trok de blik weg van de letters (projectdocument 71, N3).
 * Er beweegt niets: een stuk ligt er of ligt er niet.
 *
 * @param vorm tekent het stuk op zijn plek
 */
export function stukkenLaag(
  laag: SVGGElement,
  aantal: number,
  plaats: (nummer: number, aantal: number) => Plek,
  vorm: (plek: Plek, nummer: number) => SVGElement,
  /** true: wat verder ligt (hoger in het decor) wordt eerst getekend, zodat wat vooraan ligt het bedekt */
  opDiepte = false,
): (gelegd: number) => void {
  const volgorde = Array.from({ length: aantal }, (_, i) => i);
  if (opDiepte) volgorde.sort((a, b) => plaats(a, aantal).y + plaats(a, aantal).r - (plaats(b, aantal).y + plaats(b, aantal).r));
  return (gelegd) => {
    const delen: SVGElement[] = [];
    for (const i of volgorde) {
      const plek = plaats(i, aantal);
      if (i < gelegd) {
        const stuk = vorm(plek, i);
        stuk.classList.add("strook-stuk");
        delen.push(stuk);
      } else {
        delen.push(svg("circle", { cx: plek.x, cy: plek.y, r: plek.r * 0.32, class: "strook-plek-later" }));
      }
    }
    laag.replaceChildren(...delen);
  };
}

/**
 * Stukken op vaste plekken in het decor (projectdocument 57): de prent heeft er
 * zoveel als er passen (tien lampjes, zeven bladeren, een kar vol zakken). Er
 * komt een stuk bij telkens als het kind een even groot deel van het spel af
 * heeft: bij `aantal` stappen en `plekken` plekken liggen er na `gedaan`
 * stappen floor(gedaan x plekken / aantal). In de woordspelletjes is een stap
 * een woord met zijn spatie (typspel.ts, perWoord; projectdocument 71, N4).
 * Op het einde liggen ze er allemaal.
 */
export function stappenLaag(
  laag: SVGGElement,
  aantal: number,
  plekken: number,
  plaats: (nummer: number, plekken: number) => Plek,
  vorm: (plek: Plek, nummer: number) => SVGElement,
  opDiepte = true,
): (gedaan: number) => void {
  const leg = stukkenLaag(laag, plekken, plaats, vorm, opDiepte);
  return (gedaan) => leg(stukkenVoor(gedaan, aantal, plekken));
}

/** Zoveel stukken liggen er na `gedaan` van `aantal` stappen (tekens of woorden), bij `plekken` plekken. */
export function stukkenVoor(gedaan: number, aantal: number, plekken: number): number {
  if (aantal <= 0) return plekken;
  return Math.min(plekken, Math.floor((Math.min(gedaan, aantal) * plekken) / aantal));
}

/** Een knipsel: het bestand en de verhouding hoogte op breedte (scripts/maak-spelstroken.py). */
export interface Knipsel {
  href: string;
  verhouding: number;
}

/**
 * Tekent een knipsel als stuk: zo breed als de plek (2r), met het midden van de
 * onderkant op (x, y + r): een plek is het midden en de halve breedte.
 */
export function knipselVorm(knipsels: Knipsel[]): (plek: Plek, nummer: number) => SVGElement {
  return (plek, nummer) => {
    const k = knipsels[nummer % knipsels.length];
    const b = plek.r * 2;
    const h = b * k.verhouding;
    return svg("image", { href: k.href, x: plek.x - plek.r, y: plek.y + plek.r - h, width: b, height: h });
  };
}
