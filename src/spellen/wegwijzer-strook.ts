// De strook van "De wegwijzer herstellen" (les 13; docs/beslissingen.md, 43):
// op het kruispunt staat een kale paal (het decor). Met de goede letters komt
// er telkens een bord bij aan de paal, van onder naar boven, om en om naar
// links en naar rechts. Het laatste bord is de grote pijl bovenaan, en die wijst
// naar links: naar het dorp, naar het huis van Fien en Jef. Dat is de verkeerde
// kant, en daar begint hoofdstuk 5 ("De wegwijzer wijst de verkeerde kant op").
//
// Hetzelfde mechanisme als in les 3 en 5 tot 12 (prentstrook.ts): de borden
// hangen op vaste plekken, en er komt er een bij om de paar tekens.

import decor from "../beelden/spel/wegwijzer/decor.webp";
import bordLinks from "../beelden/spel/wegwijzer/bord-links.webp";
import bordRechts from "../beelden/spel/wegwijzer/bord-rechts.webp";
import bordVoren from "../beelden/spel/wegwijzer/bord-voren.webp";
import { svg } from "../weergave/dom";
import { prentStrook } from "./prentstrook";
import { PLEK_NU, type Knipsel, type Plek, type Staan } from "./strook-basis";

const GROND = 500;
/** De paal in het decor: het midden, gemeten op de prent (de top staat op 230, de voet op 525). */
const PAAL = 1105;
/** Zo ver hangt een bord over de paal: de kant aan de paal zit vast. */
const OVER = 12;

type Soort = "links" | "rechts" | "voren";
const KNIPSEL: Record<Soort, Knipsel> = {
  links: { href: bordLinks, verhouding: 0.429 },
  rechts: { href: bordRechts, verhouding: 0.425 },
  voren: { href: bordVoren, verhouding: 1.833 },
};

/** De borden in de volgorde waarin ze komen: de soort, de breedte en de onderkant. */
const BORDEN: { soort: Soort; breedte: number; onder: number }[] = [
  { soort: "rechts", breedte: 150, onder: 480 },
  { soort: "links", breedte: 150, onder: 480 },
  { soort: "rechts", breedte: 140, onder: 420 },
  { soort: "links", breedte: 140, onder: 420 },
  { soort: "voren", breedte: 38, onder: 372 },
  { soort: "rechts", breedte: 130, onder: 358 },
  // de grote pijl bovenaan, als laatste: naar links, naar het dorp
  { soort: "links", breedte: 210, onder: 303 },
];

/** De hoogte van bord `nummer`, uit de verhouding van zijn knipsel. */
const hoogteVan = (nummer: number) => BORDEN[nummer].breedte * KNIPSEL[BORDEN[nummer].soort].verhouding;

/**
 * Waar bord `nummer` hangt: het midden van het bord en de halve breedte. Het
 * midden, niet een cirkel rond het bord: zo staat ook de kleine kring van een
 * bord dat later komt op de plaats van het bord, niet in de lucht boven de paal.
 */
function plek(nummer: number): Plek {
  const b = BORDEN[nummer];
  const r = b.breedte / 2;
  const x = b.soort === "links" ? PAAL + OVER - r : b.soort === "rechts" ? PAAL - OVER + r : PAAL;
  return { x, y: b.onder - hoogteVan(nummer) / 2, r };
}

/** De bovenkant en de onderkant van bord `nummer`. */
export function hoogteVanBord(nummer: number): { boven: number; onder: number } {
  return { boven: BORDEN[nummer].onder - hoogteVan(nummer), onder: BORDEN[nummer].onder };
}
const PLEKKEN = BORDEN.map((_, i) => plek(i));
export const WEGWIJZER_PLEKKEN = PLEKKEN.length;

export function plaatsVanBord(nummer: number): Plek {
  return PLEKKEN[nummer];
}

/** Welke kant bord `nummer` op wijst. */
export function soortVanBord(nummer: number): Soort {
  return BORDEN[nummer].soort;
}

/** Een bord: het knipsel van zijn soort, met de onderkant op zijn plaats. De plek die aan de beurt is: een witte ovaal met een donkere rand. */
function bord(p: Plek, nummer: number, soort: "stuk" | "plek"): SVGElement {
  const b = BORDEN[nummer];
  const h = hoogteVan(nummer);
  if (soort === "plek") return svg("ellipse", { cx: p.x, cy: p.y, rx: Math.min(p.r * 0.6, 40), ry: Math.min(h * 0.4, 22), ...PLEK_NU, "stroke-width": 3 });
  return svg("image", { href: KNIPSEL[b.soort].href, x: p.x - p.r, y: b.onder - h, width: b.breedte, height: h, class: `wegwijzer-bord bord-${b.soort}` });
}

// Fien en Jef staan eerst links; op het einde rechts, voorbij de wegwijzer. De hond gaat mee.
const START: Staan = { fien: 330, jef: 450, hond: 590, voeten: GROND, hoogte: 270 };
const EINDE: Staan = { fien: 1800, jef: 1915, hond: 1680, voeten: GROND, hoogte: 270 };

const spel = prentStrook({ naam: "wegwijzer", decor, plekken: PLEKKEN.length, plaats: plaatsVanBord, vorm: bord, start: START, einde: EINDE });
export const wegwijzerStrook = spel.strook;
export const WEGWIJZER_FIGUREN = spel.figuren;
