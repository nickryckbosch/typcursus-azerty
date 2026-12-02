// Spel "Met de slee naar beneden" (les 4; projectdocumenten 10 en 19;
// docs/beslissingen.md, 41).
//
// Dit spel werkt anders dan de andere: de stap is een woord, geen letter, en
// Jef staat niet naast Fien. Jef zit op de slee, bovenaan de helling; Fien
// wacht beneden. Langs de baan staan tien vlaggetjes, eerst bleek. Het kind
// typt tien woorden, een per regel. Is een woord af (met zijn spatie: een
// woord, een duim), dan staat de slee bij het volgende vlaggetje en krijgt dat
// vlaggetje zijn volle kleur. Na tien woorden is Jef beneden, bij Fien.
//
// Er beweegt niets (K16): de slee verspringt per woord, zonder overgang. Bij
// een foute letter verandert de strook niet: de slee kantelt nooit.

import { t } from "../content";
import type { BlokFunctie } from "../blokken/context";
import type { SpelBlok } from "../content/types";
import { woordRegels } from "../logica/reeksen";
import { svg } from "../weergave/dom";
import decor from "../beelden/spel/sneeuw/decor.webp";
import jefOpSlee from "../beelden/spel/sneeuw/jef-op-slee.webp";
import vlagBlauw from "../beelden/spel/sneeuw/vlag-blauw.webp";
import vlagGeel from "../beelden/spel/sneeuw/vlag-geel.webp";
import vlagGroen from "../beelden/spel/sneeuw/vlag-groen.webp";
import vlagRood from "../beelden/spel/sneeuw/vlag-rood.webp";
import { DECOR, PLEK_NU, strookBasis, type Staan } from "./strook-basis";
import { typSpel, type SpelStrook } from "./typspel";

export const SLEE = { woorden: 10 };

const GROND = 500;
/** De baan van de slee: het bovenste spoor in de sneeuw, gemeten op de prent (x, y). */
const BAAN: [number, number][] = [
  [400, 285],
  [500, 305],
  [600, 340],
  [700, 372],
  [800, 400],
  [900, 420],
  [1000, 437],
  [1100, 450],
  [1200, 458],
  [1300, 463],
  [1400, 467],
  [1500, 470],
  [1900, 474],
];
/** De hoogte van de baan op x: rechte stukken tussen de gemeten punten. */
export function baan(x: number): number {
  for (let i = 1; i < BAAN.length; i++) {
    const [x0, y0] = BAAN[i - 1];
    const [x1, y1] = BAAN[i];
    if (x <= x1) return y0 + ((y1 - y0) * (Math.max(x, x0) - x0)) / (x1 - x0);
  }
  return BAAN[BAAN.length - 1][1];
}

/**
 * De slee: waar ze begint en eindigt (het midden), en haar maat. Ze glijdt
 * tussen de twee sporen. Bovenaan de helling is ze verder weg en dus kleiner;
 * beneden is ze zo groot als bij Fien past (Fien is 270 hoog).
 */
const SLEE_PRENT = { vanX: 520, totX: 1640, hoogteBoven: 116, hoogteBeneden: 170, verhouding: 0.854, onderBaan: 16 };
/**
 * Een vlaggetje staat net voorbij de plek waar de slee stopt, aan de overkant van de baan; ook het vlaggetje is beneden groter.
 * Bovenaan is het niet zo klein als de afstand zou vragen, zodat het op een dof scherm zichtbaar blijft (docs/beslissingen.md, 44).
 */
const VLAG = { naSlee: 18, hoogteBoven: 92, hoogteBeneden: 106, bovenBaan: 6 };
/** Hoe ver beneden is x? 0 bovenaan (waar de slee begint), 1 beneden (waar ze eindigt). */
const beneden = (x: number) => Math.max(0, Math.min(1, (x - SLEE_PRENT.vanX) / (SLEE_PRENT.totX - SLEE_PRENT.vanX)));
/** De hoogte van de slee met Jef op x. */
export const sleeHoogte = (x: number) => SLEE_PRENT.hoogteBoven + (SLEE_PRENT.hoogteBeneden - SLEE_PRENT.hoogteBoven) * beneden(x);
/** De hoogte van een vlaggetje op x. */
export const vlagHoogte = (x: number) => VLAG.hoogteBoven + (VLAG.hoogteBeneden - VLAG.hoogteBoven) * beneden(x);
const VLAGGEN = [
  { href: vlagRood, verhouding: 1.634 },
  { href: vlagBlauw, verhouding: 1.628 },
  { href: vlagGeel, verhouding: 1.644 },
  { href: vlagGroen, verhouding: 1.624 },
];

// Fien wacht beneden, rechts; Jef zit op de slee en staat dus niet in de laag van de figuren.
const FIEN: Staan = { fien: 1900, jef: 0, zonderJef: true, voeten: GROND, hoogte: 270 };
export const SLEE_FIGUREN = { start: SLEE_PRENT.vanX / DECOR.breedte, einde: (SLEE_PRENT.totX + FIEN.fien) / 2 / DECOR.breedte };

/** Waar de slee staat na `woorden` woorden (0 tot `aantal`): het midden, en de onderkant van de glijders. */
export function plaatsVanSlee(woorden: number, aantal: number): { x: number; onder: number } {
  const x = SLEE_PRENT.vanX + ((SLEE_PRENT.totX - SLEE_PRENT.vanX) * Math.min(woorden, aantal)) / Math.max(1, aantal);
  return { x, onder: baan(x) + SLEE_PRENT.onderBaan };
}

/** Waar vlaggetje `nummer` (vanaf 0) staat: de voet van de stok. */
export function plaatsVanVlag(nummer: number, aantal: number): { x: number; voet: number } {
  const slee = plaatsVanSlee(nummer + 1, aantal).x;
  const x = slee + sleeHoogte(slee) / SLEE_PRENT.verhouding / 2 + VLAG.naSlee;
  return { x, voet: baan(x) - VLAG.bovenBaan };
}

/**
 * @param einden na zoveel tekens is woord 1, 2, 3 ... af (met zijn spatie), oplopend
 */
export function sleeStrook(einden: number[]): SpelStrook {
  const aantal = einden.length;
  const totaal = einden[aantal - 1] ?? 0;
  const basis = strookBasis("slee-strook", decor);
  const vlaggen = svg("g", { class: "slee-vlaggen" });
  const sleeLaag = svg("g", {});
  basis.stukken.append(vlaggen, sleeLaag);

  function zet(gedaan: number, metVolgende = true): void {
    const woorden = einden.filter((e) => e <= gedaan).length;
    const delen: SVGElement[] = [];
    for (let i = 0; i < aantal; i++) {
      const { x, voet } = plaatsVanVlag(i, aantal);
      const v = VLAGGEN[i % VLAGGEN.length];
      const h = vlagHoogte(x);
      const b = h / v.verhouding;
      // het vlaggetje waar de slee naartoe gaat: een witte ovaal met een donkere rand aan zijn voet, nooit blauw
      if (i === woorden && metVolgende) delen.push(svg("ellipse", { cx: x, cy: voet + 2, rx: 20, ry: 8, ...PLEK_NU, "stroke-width": 3, class: "strook-plek-nu" }));
      // de stok staat links in het knipsel: de voet van de stok op x
      delen.push(svg("image", { href: v.href, x: x - b * 0.06, y: voet - h, width: b, height: h, class: i < woorden ? "slee-vlag is-gekleurd" : "slee-vlag is-bleek" }));
    }
    vlaggen.replaceChildren(...delen);
    const { x, onder } = plaatsVanSlee(woorden, aantal);
    const h = sleeHoogte(x);
    const b = h / SLEE_PRENT.verhouding;
    sleeLaag.replaceChildren(
      svg("ellipse", { cx: x, cy: onder - 2, rx: b * 0.42, ry: 6, class: "strook-schaduw" }),
      svg("image", { href: jefOpSlee, x: x - b / 2, y: onder - h, width: b, height: h, class: "slee-prent" }),
    );
    basis.element.dataset.stap = String(Math.min(gedaan, totaal));
    basis.element.dataset.woorden = String(woorden);
    basis.zetLabel(t("slee.strook", { gedaan: woorden, totaal: aantal }));
  }

  basis.zetFiguren(FIEN);
  zet(0);

  return {
    element: basis.element,
    zet: (gedaan) => zet(gedaan),
    toonEinde() {
      zet(totaal, false);
      basis.element.dataset.einde = "ja";
      basis.zetLabel(t("slee.einde"));
    },
  };
}

/** Na zoveel tekens is elk woord af: de som van de regels tot en met die regel. */
export function woordEinden(regels: string[]): number[] {
  let som = 0;
  return regels.map((r) => (som += r.length));
}

export const slee: BlokFunctie<SpelBlok> = (blok, ctx) => {
  // een woord per regel: het woord staat alleen in het midden (projectdocument 19)
  const regels = woordRegels(blok.woorden ?? [], SLEE.woorden, 1);
  return typSpel(blok, ctx, regels, {
    doel: blok.doel,
    slot: blok.slot ?? t("spel.klaar"),
    strook: () => sleeStrook(woordEinden(regels)),
    figuren: SLEE_FIGUREN,
    klasse: "spel-veilig spel-slee",
  });
};
