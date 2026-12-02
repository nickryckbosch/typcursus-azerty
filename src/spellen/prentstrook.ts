// Een spelstrook met een prent (projectdocument 57; docs/beslissingen.md, 40):
// het decor, de knipsels op vaste plekken in het decor, en Fien, Jef en de hond.
// Bijna elk spel werkt zo; een spel is dan een decor, een of meer knipsels en
// een lijst plekken, een keer gemeten op de echte prent.
//
// De stukken liggen op vaste plekken (stappenLaag in strook-basis.ts): de prent
// heeft er zoveel als er passen, en er komt een stuk bij telkens als het kind
// een even groot deel van de tekens juist typte.

import { t, type TekstSleutel } from "../content";
import type { SpelStrook } from "./typspel";
import { knipselVorm, middenVan, stappenLaag, stukkenVoor, strookBasis, type Knipsel, type Plek, type Staan } from "./strook-basis";
import { svg } from "../weergave/dom";

export interface PrentStrookOpties {
  /** de klasse van de strook en de sleutel van haar teksten: "<naam>.strook" en "<naam>.einde" */
  naam: string;
  decor: string;
  /** zoveel plekken zijn er in het decor */
  plekken: number;
  plaats: (nummer: number, plekken: number) => Plek;
  /** de knipsels, om en om; of een eigen vorm per stuk */
  knipsels?: Knipsel[];
  vorm?: (plek: Plek, nummer: number, soort: "stuk" | "plek") => SVGElement;
  start: Staan;
  einde: Staan;
  /** zoveel ligt de band lager in het decor (strookBasis); zonder: in het midden */
  zakken?: number;
}

export interface PrentStrookSpel {
  strook: (aantal: number) => SpelStrook;
  figuren: { start: number; einde: number };
}

export function prentStrook(o: PrentStrookOpties): PrentStrookSpel {
  const vorm = o.vorm ?? knipselVorm(o.knipsels ?? []);
  return {
    figuren: { start: middenVan(o.start), einde: middenVan(o.einde) },
    strook(aantal) {
      const basis = strookBasis(`${o.naam}-strook`, o.decor, o.zakken);
      const laag = svg("g", {});
      basis.stukken.append(laag);
      const leg = stappenLaag(laag, aantal, o.plekken, o.plaats, vorm);
      const zet = (gedaan: number, metVolgende = true) => {
        leg(gedaan, metVolgende);
        basis.element.dataset.stap = String(Math.min(gedaan, aantal));
        basis.zetLabel(t(`${o.naam}.strook` as TekstSleutel, { gedaan: stukkenVoor(gedaan, aantal, o.plekken), totaal: o.plekken }));
      };
      basis.zetFiguren(o.start);
      zet(0);
      return {
        element: basis.element,
        zet: (gedaan) => zet(gedaan),
        toonEinde() {
          zet(aantal, false);
          basis.zetFiguren(o.einde);
          basis.element.dataset.einde = "ja";
          basis.zetLabel(t(`${o.naam}.einde` as TekstSleutel));
        },
      };
    },
  };
}

/** Plekken in rijen: per rij het aantal, de linker- en rechterrand (midden van het eerste en laatste stuk), de onderkant en de halve breedte. */
export function plekkenInRijen(rijen: { aantal: number; van: number; tot: number; onder: number; r: number }[]): Plek[] {
  return rijen.flatMap((rij) =>
    Array.from({ length: rij.aantal }, (_, i) => ({
      x: rij.aantal > 1 ? rij.van + ((rij.tot - rij.van) * i) / (rij.aantal - 1) : (rij.van + rij.tot) / 2,
      y: rij.onder - rij.r,
      r: rij.r,
    })),
  );
}
