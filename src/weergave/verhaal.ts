// Kleine tekeningen voor het verhaal (projectdocument 39, V7 en V9): het
// tandwiel, de notenbalk van het lied van de stad en de vellen papier in de typemachine.
// Alles is SVG of HTML in de kleuren van de stijlgids; er beweegt niets.

import { el, svg } from "./dom";

/**
 * Een tandwiel: het merkteken van de stad en van een machine (projectdocument
 * 31, R2). Ook de maat voor hoe moeilijk: een, twee of drie tandwielen
 * (Nick, 30 november 2026), zoals de stempels bij een les.
 */
export function tandwiel(grootte = 24, klasse = ""): SVGSVGElement {
  return svg(
    "svg",
    { class: `tandwiel ${klasse}`, viewBox: "0 0 24 24", width: grootte, height: grootte, "aria-hidden": "true" },
    svg(
      "g",
      { class: "tandwiel-rad" },
      ...Array.from({ length: 8 }, (_, i) => svg("rect", { x: 10.4, y: 0.8, width: 3.2, height: 5.2, rx: 0.9, transform: `rotate(${i * 45} 12 12)` })),
      svg("circle", { cx: 12, cy: 12, r: 8 }),
    ),
    svg("circle", { class: "tandwiel-as", cx: 12, cy: 12, r: 3.1 }),
  );
}

/** Een, twee of drie tandwielen naast elkaar: hoe moeilijk. */
export function tandwielen(aantal: number, grootte = 24): HTMLElement {
  return el("span", { class: "tandwielen", "aria-hidden": "true" }, ...Array.from({ length: aantal }, () => tandwiel(grootte)));
}

/** Hoe hoog de noten staan (0 = bovenste lijn, 8 = onderste lijn). Een vast golfje: het is een tekening, geen muziek. */
const HOOGTES = [6, 4, 5, 3, 5, 7, 4, 6, 3, 5, 4, 6, 2, 5, 7, 4, 3, 6, 5, 4];

export interface Notenbalk {
  element: SVGSVGElement;
  /** kleur de eerste noten in; de volgende blijven een stippellijntje */
  zet(gevuld: number): void;
}

/**
 * Een notenbalk met een vaste plaats voor elke noot. Een noot die het kind nog
 * niet heeft, is een stippellijntje: zo is van bij het begin te zien hoeveel er
 * komen, en verspringt er niets (K20).
 */
export function notenbalk(aantal: number, gevuld = 0, begin = 0, tussen = 44): Notenbalk {
  // tussen: de afstand tussen twee noten. Kies ze zo dat de balk zijn vak vult.
  const breedte = tussen * aantal;
  const noten = Array.from({ length: aantal }, (_, i) => {
    const hoogte = HOOGTES[(begin + i) % HOOGTES.length];
    const x = tussen / 2 + i * tussen;
    return svg("ellipse", { class: "noot", cx: x, cy: 12 + hoogte * 5, rx: 10, ry: 7, transform: `rotate(-18 ${x} ${12 + hoogte * 5})` });
  });
  const element = svg(
    "svg",
    { class: "notenbalk", viewBox: `0 0 ${breedte} 64`, preserveAspectRatio: "xMidYMid meet", "aria-hidden": "true" },
    ...Array.from({ length: 5 }, (_, i) => svg("line", { class: "notenlijn", x1: 0, x2: breedte, y1: 12 + i * 10, y2: 12 + i * 10 })),
    ...noten,
  );
  const balk: Notenbalk = {
    element,
    zet(n) {
      noten.forEach((noot, i) => noot.classList.toggle("is-gevuld", i < n));
    },
  };
  balk.zet(gevuld);
  return balk;
}

export interface Papier {
  element: HTMLElement;
  zet(over: number): void;
}

/**
 * De vellen papier in de typemachine: de kansen van het kind (projectdocument 47,
 * R17). Een vel dat weg is, blijft als stippellijn staan, zodat er niets verspringt.
 * Eerst was dit een veer met tandjes; de veer is nu van de machine.
 */
export function papier(vellen: number): Papier {
  const blokjes = Array.from({ length: vellen }, () => el("span", { class: "vel" }));
  const element = el("div", { class: "papier", "aria-hidden": "true" }, ...blokjes);
  return {
    element,
    zet(over) {
      blokjes.forEach((b, i) => b.classList.toggle("is-weg", i >= over));
    },
  };
}
