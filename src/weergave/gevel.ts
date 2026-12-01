// De gevel van het toetsenbordhuis (les 0, "Het toetsenbordhuis";
// projectdocument 44, stap 6 en K4): een smal huis rechts naast het
// schermtoetsenbord. Elke verdieping staat op de hoogte van haar rij toetsen:
// het dak naast de cijferrij, de zolder naast de bovenste rij letters, de
// woonkamer naast de middelste, de kelder (onder de grond) naast de onderste.
//
// De app tekent de gevel zelf, zodat hij op elke schermgrootte precies naast de
// rijen past. De tekening gebruikt de eenheden van het toetsenbord: een toets
// is 48 hoog, tussen twee rijen zit 8. De gevel is dus even hoog als het
// toetsenbord met de cijferrij erbij (5 rijen: 272), plus de schoorsteen
// erboven. Geen tuin, geen pad, geen decor (K27).
//
// Later vervangt een prent met ramen op vaste plekken deze tekening (K4): de
// plaats van de ramen en de woorden staat daarom in een tabel (LAAG).
//
// Kleuren: die van het huis van K21 (weergave/huis.ts). De raamkleuren zijn
// nagemeten tegen de vingerkleuren: verander ze niet zonder nieuwe meting.

import { t, type TekstSleutel } from "../content";
import type { HuisRij } from "../content/types";
import { svg } from "./dom";

const LIJN = "#1F1F1F";
/** de muur van het huis: van x = 22 tot x = 194 */
const MUUR = { x: 22, breedte: 172 };
/** een verdieping is 56 hoog: haar rij (48) en aan elke kant de helft van de ruimte tussen twee rijen */
const LAAG: Record<HuisRij, { y: number; kleur: string }> = {
  zolder: { y: 52, kleur: "#FBE8D3" },
  woonkamer: { y: 108, kleur: "#FBE8D3" },
  kelder: { y: 164, kleur: "#BDB8AE" },
};
const RAAM = { x: [127, 160], maat: 28 };

export interface Gevel {
  element: SVGSVGElement;
  /** toon het woord van een verdieping (ze is voorgesteld); het blijft daarna staan */
  noem(rij: HuisRij): void;
  /** de verdieping die aan de beurt is, krijgt dezelfde rand als haar rij op het toetsenbord; null: geen */
  wijsAan(rij: HuisRij | null): void;
  /** doe het volgende raam van deze verdieping aan */
  lichtAan(rij: HuisRij): void;
  /** doe alle ramen aan */
  allesAan(): void;
}

export function maakGevel(label: string): Gevel {
  const lagen = new Map<HuisRij, { groep: SVGGElement; ramen: SVGGElement[] }>();
  const element = svg(
    "svg",
    { class: "gevel", viewBox: "0 -14 216 286", role: "img", "aria-label": label },
    // de grond met de kelder erin
    svg("rect", { x: 5, y: 166, width: 206, height: 68, rx: 9, fill: "#D9C3A0", stroke: LIJN, "stroke-width": 1.6 }),
    // de schoorsteen en het dak (leeg: de cijferrij komt pas veel later)
    svg("rect", { x: 150, y: -8, width: 17, height: 26, fill: "#C9824F", stroke: LIJN, "stroke-width": 1.6 }),
    svg("rect", { x: 147, y: -12, width: 23, height: 7, rx: 2.5, fill: "#C9824F", stroke: LIJN, "stroke-width": 1.6 }),
    svg("polygon", { points: "8,52 36,8 180,8 208,52", fill: "#D8693B", stroke: LIJN, "stroke-width": 1.6, "stroke-linejoin": "round" }),
  );
  for (const rij of ["zolder", "woonkamer", "kelder"] as HuisRij[]) {
    const { y, kleur } = LAAG[rij];
    const midden = y + 28;
    const ramen = RAAM.x.map((x) =>
      svg(
        "g",
        { class: "raam" },
        svg("rect", { class: "raam-glas", x, y: midden - RAAM.maat / 2, width: RAAM.maat, height: RAAM.maat, rx: 4, stroke: LIJN, "stroke-width": 1.6 }),
        svg("path", {
          d: `M${x + RAAM.maat / 2} ${midden - RAAM.maat / 2}V${midden + RAAM.maat / 2}M${x} ${midden}H${x + RAAM.maat}`,
          stroke: LIJN,
          "stroke-width": 1.3,
          fill: "none",
        }),
      ),
    );
    const groep = svg(
      "g",
      { class: `gevel-laag gevel-${rij}` },
      svg("rect", { class: "gevel-muur", x: MUUR.x, y, width: MUUR.breedte, height: 56, fill: kleur, stroke: LIJN, "stroke-width": 1.6 }),
      // de rand van de verdieping die aan de beurt is: dezelfde als rond de rij op het toetsenbord
      svg("rect", { class: "gevel-rand", x: MUUR.x - 5, y: y + 3, width: MUUR.breedte + 10, height: 50, rx: 9 }),
      ...ramen,
      svg(
        "g",
        { class: "gevel-woord" },
        svg("rect", { x: 27, y: midden - 13, width: 95, height: 26, rx: 13, stroke: LIJN, "stroke-width": 1.3 }),
        svg("text", { x: 74.5, y: midden + 0.5, "text-anchor": "middle", "dominant-baseline": "central" }, t(`rij.${rij}` as TekstSleutel)),
      ),
    );
    lagen.set(rij, { groep, ramen });
    element.append(groep);
  }
  // het gras, voor de muur: de kelder ligt onder de grond
  element.append(svg("rect", { x: 3, y: 160, width: 210, height: 9, rx: 4.5, fill: "#A9BF6B", stroke: LIJN, "stroke-width": 1.6 }));

  return {
    element,
    noem(rij) {
      lagen.get(rij)?.groep.classList.add("genoemd");
    },
    wijsAan(rij) {
      for (const [r, laag] of lagen) laag.groep.classList.toggle("aan-de-beurt", r === rij);
    },
    lichtAan(rij) {
      lagen.get(rij)?.ramen.find((r) => !r.classList.contains("aan"))?.classList.add("aan");
    },
    allesAan() {
      for (const laag of lagen.values()) for (const r of laag.ramen) r.classList.add("aan");
    },
  };
}
