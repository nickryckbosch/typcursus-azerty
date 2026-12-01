// De tekening van het toetsenbordhuis (keuze K21, projectdocument 14;
// docs/stijlgids.md, deel 8). Tot 1 december 2026 hoorde ze bij het spel
// "Licht aan in het huis" van les 0. Dat spel is vervangen door de stap "Het
// toetsenbordhuis" (blokken/huis.ts), met een smalle gevel naast het
// toetsenbord (weergave/gevel.ts; docs/beslissingen.md, punt 31). Deze
// tekening blijft voor een intro met het huis (blokken/intro.ts) en voor later
// (de wandplaat, het spelsjabloon).
//
// - vier even hoge lagen van 66: het dak, de zolder, de woonkamer en de kelder
//   (onder de grondlijn). Het dak is de cijferrij van het toetsenbord, een
//   vierde rij boven de zolder: de zolder zit dus niet in het dak. In les 0
//   tot 5 blijft het dak leeg;
// - negen gelijke ramen, omdat de rijen op het toetsenbord ook gelijk zijn;
// - de woorden staan in een eigen kolom links, nooit over de tekening;
// - er knippert niets (K16): het vakje van het woord dat aan de beurt is,
//   wordt geel (de kleur van een raam dat brandt) en blijft stil staan;
// - de raamkleuren zijn nagemeten tegen de vingerkleuren: verander ze niet
//   zonder nieuwe meting.

import { t, type TekstSleutel } from "../content";
import type { Rij } from "../logica/indeling";
import { svg } from "./dom";

const VERDIEPINGEN: Rij[] = ["zolder", "woonkamer", "kelder"];
const LIJN = "#1F1F1F";
const RAAM_X = [291, 351, 411];

// De plaats van de ramen en het midden van het woord, per laag. Het dak staat
// er al in, zodat er later een vierde rij ramen en het woord "dak" bij kan
// zonder de tekening te veranderen: zet "dak" dan bij in VERDIEPINGEN.
const LAAG: Record<string, { ramen: number; midden: number }> = {
  dak: { ramen: 64, midden: 83 },
  zolder: { ramen: 130, midden: 149 },
  woonkamer: { ramen: 196, midden: 215 },
  kelder: { ramen: 262, midden: 281 },
};

// De woordvakjes zijn groter dan in de referentie van K21 (150 x 40 in plaats
// van 100 x 28), zodat de woorden ook op een kleine Chromebook leesbaar zijn.
// Ze staan op dezelfde hoogte (het midden van hun laag) en eindigen op dezelfde
// plaats rechts (x = 170), dus nooit over de tekening.
const VAK = { breedte: 150, hoogte: 40, rechts: 170 };

/** Het huis zonder ramen: de referentietekening van K21 (viewBox 0 0 680 350). */
function huisVorm(): SVGGElement {
  return svg(
    "g",
    { stroke: LIJN, "stroke-width": 1.8, "stroke-linejoin": "round" },
    // de grond met de kelder erin, het gras en de struiken
    svg("rect", { x: 200, y: 252, width: 340, height: 72, rx: 8, fill: "#D9C3A0" }),
    svg("rect", { x: 200, y: 244, width: 340, height: 12, rx: 6, fill: "#A9BF6B" }),
    svg("circle", { cx: 220, cy: 241, r: 10, fill: "#7FA04A" }),
    svg("circle", { cx: 236, cy: 235, r: 14, fill: "#7FA04A" }),
    svg("circle", { cx: 520, cy: 238, r: 12, fill: "#7FA04A" }),
    // de schoorsteen en het dak (leeg in les 0 tot 5)
    svg("rect", { x: 440, y: 26, width: 22, height: 34, fill: "#C9824F" }),
    svg("rect", { x: 436, y: 20, width: 30, height: 9, rx: 3, fill: "#C9824F" }),
    svg("polygon", { points: "232,116 266,50 474,50 508,116", fill: "#D8693B" }),
    // de zolder, de woonkamer en de kelder
    svg("rect", { x: 250, y: 116, width: 240, height: 66, fill: "#FBE8D3" }),
    svg("rect", { x: 250, y: 182, width: 240, height: 66, fill: "#FBE8D3" }),
    svg("rect", { x: 250, y: 248, width: 240, height: 66, fill: "#BDB8AE" }),
  );
}

/** Een raam van 38 x 38 met een kruis. De klasse "aan" doet het licht aan (stijl.css). */
function raam(x: number, y: number): SVGGElement {
  return svg(
    "g",
    { class: "raam" },
    svg("rect", { class: "raam-glas", x, y, width: 38, height: 38, rx: 5, stroke: LIJN, "stroke-width": 1.8 }),
    svg("path", { d: `M${x + 19} ${y}V${y + 38}M${x} ${y + 19}H${x + 38}`, stroke: LIJN, "stroke-width": 1.5, fill: "none" }),
  );
}

/** Het woord van een verdieping in een afgerond vakje, links van de tekening. */
function woord(rij: Rij): SVGGElement {
  const midden = LAAG[rij].midden;
  const x = VAK.rechts - VAK.breedte;
  return svg(
    "g",
    { class: "huis-woord" },
    // de rand van de hulp: dezelfde rand als de rij op het toetsenbord (stijl.css)
    svg("rect", { class: "woord-hulp-rand", x: x - 7, y: midden - VAK.hoogte / 2 - 7, width: VAK.breedte + 14, height: VAK.hoogte + 14, rx: VAK.hoogte / 2 + 7 }),
    svg("rect", { x, y: midden - VAK.hoogte / 2, width: VAK.breedte, height: VAK.hoogte, rx: VAK.hoogte / 2, stroke: LIJN, "stroke-width": 1.5 }),
    svg("text", { x: x + VAK.breedte / 2, y: midden, "text-anchor": "middle", "dominant-baseline": "central" }, t(`rij.${rij}` as TekstSleutel)),
  );
}

export interface HuisTekening {
  svg: SVGSVGElement;
  ramen: Map<Rij, SVGGElement[]>;
  woorden: Map<Rij, SVGGElement>;
}

/**
 * Het huis met de ramen (alle lichten uit) en de woorden links, voor een
 * intro met `prent: "huis"`.
 */
export function maakHuis(label: string): HuisTekening {
  const ramen = new Map<Rij, SVGGElement[]>();
  const woorden = new Map<Rij, SVGGElement>();
  // De viewBox is het deel van de referentie waar iets staat, zodat de tekening
  // zo groot mogelijk in haar zone past. De verhoudingen blijven die van K21.
  // Links begint ze op 8: de hulprand rond een woordvakje (tot x = 11) valt er
  // volledig binnen en wordt nergens afgekapt (test van 28 november).
  const huis = svg("svg", { class: "huis", viewBox: "8 14 538 316", role: "img", "aria-label": label }, huisVorm());
  for (const rij of VERDIEPINGEN) {
    const lijst = RAAM_X.map((x) => raam(x, LAAG[rij].ramen));
    ramen.set(rij, lijst);
    const w = woord(rij);
    woorden.set(rij, w);
    huis.append(...lijst, w);
  }
  return { svg: huis, ramen, woorden };
}
