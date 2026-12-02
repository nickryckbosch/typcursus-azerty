// De spellen van les 14, 15 en 16 (projectdocument 67): het kind typt vaste
// regels in volgorde. Met elke regel die af is, zet de app die regel als tekst
// op de strook: een naam op een bord (les 14), een zin op het kaartje (les 15).
// In les 16 loopt de hond met elke zin een paaltje verder naar de brug.
//
// Beide stroken zijn de vaste placeholderstrook (projectdocument 07): een
// egaal vlak, tot de prent er is. De app schrijft de tekst zelf (geen knipsel):
// een prent heeft nooit tekst (projectdocument 37, T7). Komt de prent, dan
// blijven de plaatsen van de tekst en wordt alleen het decor een prent.
//
// De stap is een regel, zoals de slee van les 4 per woord een vlaggetje
// verder gaat. Het bord of de regel die nu aan de beurt is, heeft een witte
// rand: het enige teken van waar de tekst komt.

import { t } from "../content";
import type { BlokFunctie } from "../blokken/context";
import type { SpelBlok } from "../content/types";
import { svg } from "../weergave/dom";
import { LIJN, PLEK_NU, middenVan, strookBasis, type Staan } from "./strook-basis";
import { typSpel, type SpelStrook } from "./typspel";

const GROND = 500;
const START: Staan = { fien: 250, jef: 370, hond: 510, voeten: GROND, hoogte: 270 };
const EINDE: Staan = { fien: 1850, jef: 1965, hond: 1725, voeten: GROND, hoogte: 270 };
export const TEKST_FIGUREN = { start: middenVan(START), einde: middenVan(EINDE) };
/** Les 16: op het einde staan Fien, Jef en de hond voor de brug. */
const BRUG_EINDE: Staan = { fien: 1580, jef: 1690, hond: 1468, voeten: GROND, hoogte: 270 };
export const BRUG_FIGUREN = { start: middenVan(START), einde: middenVan(BRUG_EINDE) };
const LETTER = "Andika, system-ui, sans-serif";

/** Na hoeveel tekens is elke regel af? (zoals woordEinden in slee.ts) */
export function regelEinden(regels: string[]): number[] {
  let som = 0;
  return regels.map((r) => (som += r.length));
}

/** Een vak waar tekst op komt: het midden, de breedte en de hoogte, in de maat van het decor. */
export interface TekstVak {
  x: number;
  y: number;
  breedte: number;
  hoogte: number;
  /** de lettergrootte van de tekst */
  letter: number;
}

// ---------------------------------------------------------------- les 14: namen op de borden

/**
 * Zeven borden: zes in twee rijen van drie, en onderaan in het midden het
 * grote bord met de pijl (het laatste: Tokkelstad). Alles in de veilige zone.
 */
export function plaatsVanBord(nummer: number, aantal: number): TekstVak {
  if (nummer === aantal - 1) return { x: 1086, y: 452, breedte: 520, hoogte: 92, letter: 58 };
  const kolom = nummer % 3;
  const rij = Math.floor(nummer / 3);
  return { x: 746 + kolom * 340, y: 258 + rij * 88, breedte: 310, hoogte: 70, letter: 42 };
}

function bord(vak: TekstVak, tekst: string | null, nu: boolean, pijl: boolean): SVGElement {
  const links = vak.x - vak.breedte / 2;
  const boven = vak.y - vak.hoogte / 2;
  const punt = pijl ? vak.hoogte * 0.55 : 0;
  // het grote bord heeft rechts een punt: de pijl naar de stad
  const vorm = pijl
    ? svg("path", { d: `M ${links} ${boven} H ${links + vak.breedte - punt} L ${links + vak.breedte} ${vak.y} L ${links + vak.breedte - punt} ${boven + vak.hoogte} H ${links} Z` })
    : svg("rect", { x: links, y: boven, width: vak.breedte, height: vak.hoogte, rx: 10 });
  if (tekst !== null) {
    for (const [k, v] of Object.entries({ fill: "#f3d9a4", stroke: LIJN, "stroke-width": 3 })) vorm.setAttribute(k, String(v));
  } else if (nu) {
    for (const [k, v] of Object.entries(PLEK_NU)) vorm.setAttribute(k, String(v));
  } else {
    for (const [k, v] of Object.entries({ fill: "#eef1e6", stroke: "#9aa38b", "stroke-width": 2.5, "stroke-dasharray": "10 8" })) vorm.setAttribute(k, String(v));
  }
  const g = svg("g", { class: tekst !== null ? "tekst-bord is-vol" : nu ? "tekst-bord is-nu" : "tekst-bord" }, vorm);
  if (tekst !== null) {
    const letters = svg("text", { x: vak.x - punt / 2, y: vak.y, "text-anchor": "middle", "dominant-baseline": "central", "font-family": LETTER, "font-size": vak.letter, "font-weight": 700, fill: LIJN });
    letters.textContent = tekst;
    g.append(letters);
  }
  return g;
}

/** @param namen de namen in volgorde: een per bord @param einden na hoeveel tekens elke naam af is */
export function bordenStrook(namen: string[], einden: number[]): SpelStrook {
  const aantal = namen.length;
  const basis = strookBasis("borden-strook", "#e3e8d8");
  const laag = svg("g", {});
  basis.stukken.append(laag);

  function zet(gedaan: number, metVolgende = true): void {
    const af = einden.filter((e) => e <= gedaan).length;
    laag.replaceChildren(...namen.map((naam, i) => bord(plaatsVanBord(i, aantal), i < af ? naam : null, metVolgende && i === af, i === aantal - 1)));
    basis.element.dataset.stap = String(af);
    basis.zetLabel(t("borden.strook", { gedaan: af, totaal: aantal }));
  }
  basis.zetFiguren(START);
  zet(0);
  return {
    element: basis.element,
    zet: (gedaan) => zet(gedaan),
    toonEinde() {
      zet(einden[aantal - 1] ?? 0, false);
      basis.zetFiguren(EINDE);
      basis.element.dataset.einde = "ja";
      basis.zetLabel(t("borden.einde"));
    },
  };
}

// ---------------------------------------------------------------- les 15: het kaartje

const KAART = { x: 1086, boven: 222, breedte: 800, hoogte: 284, letter: 44, regel: 62 };

/** Waar regel `nummer` op het kaartje staat. */
export function plaatsVanRegel(nummer: number): TekstVak {
  return { x: KAART.x, y: KAART.boven + 50 + nummer * KAART.regel, breedte: KAART.breedte - 80, hoogte: KAART.regel, letter: KAART.letter };
}

/** @param regels de zinnen in volgorde: een per regel op het kaartje */
export function kaartjeStrook(regels: string[], einden: number[]): SpelStrook {
  const aantal = regels.length;
  const basis = strookBasis("kaartje-strook", "#e3e8d8");
  const laag = svg("g", {});
  basis.stukken.append(
    // het lege kaartje: een wit blad met een dunne rand, in de veilige zone
    svg("rect", { x: KAART.x - KAART.breedte / 2, y: KAART.boven, width: KAART.breedte, height: KAART.hoogte, rx: 14, fill: "#fffdf6", stroke: LIJN, "stroke-width": 3 }),
    laag,
  );

  function zet(gedaan: number, metVolgende = true): void {
    const af = einden.filter((e) => e <= gedaan).length;
    const delen: SVGElement[] = [];
    for (let i = 0; i < aantal; i++) {
      const vak = plaatsVanRegel(i);
      const links = vak.x - vak.breedte / 2;
      if (i < af) {
        const letters = svg("text", { class: "kaartje-regel", x: links, y: vak.y, "dominant-baseline": "central", "font-family": LETTER, "font-size": vak.letter, "font-weight": 400, fill: LIJN });
        letters.textContent = regels[i];
        delen.push(letters);
      } else {
        // een lege schrijflijn; de lijn die nu aan de beurt is, is donker en dik
        const nu = metVolgende && i === af;
        delen.push(svg("line", { class: nu ? "kaartje-lijn is-nu" : "kaartje-lijn", x1: links, x2: links + vak.breedte, y1: vak.y + 20, y2: vak.y + 20, stroke: nu ? PLEK_NU.stroke : "#c9c2b4", "stroke-width": nu ? 5 : 2.5, "stroke-linecap": "round" }));
      }
    }
    laag.replaceChildren(...delen);
    basis.element.dataset.stap = String(af);
    basis.zetLabel(t("kaartje.strook", { gedaan: af, totaal: aantal }));
  }
  basis.zetFiguren(START);
  zet(0);
  return {
    element: basis.element,
    zet: (gedaan) => zet(gedaan),
    toonEinde() {
      zet(einden[aantal - 1] ?? 0, false);
      basis.zetFiguren(EINDE);
      basis.element.dataset.einde = "ja";
      basis.zetLabel(t("kaartje.einde"));
    },
  };
}

// ---------------------------------------------------------------- les 16: naar de brug

/** Waar de hond staat voor de eerste zin: bij Fien en Jef. */
const HOND_START = START.hond ?? 510;
/** De brug, rechts in de strook: een boog over de volle hoogte van de veilige zone. */
const BRUG = { links: 1790, rechts: 2040, dek: GROND - 34, top: 296 };

/** Waar paaltje `nummer` staat (0 is het eerste): op een rij langs de zandweg, tussen Fien en Jef en de brug. */
export function plaatsVanPaal(nummer: number, aantal: number): number {
  const eerste = 690;
  const laatste = 1370;
  return aantal <= 1 ? laatste : eerste + (nummer * (laatste - eerste)) / (aantal - 1);
}

function paal(x: number, staat: "gedaan" | "nu" | "later"): SVGElement {
  const breedte = 30;
  const hoogte = 96;
  const vorm = svg("rect", { x: x - breedte / 2, y: GROND - hoogte, width: breedte, height: hoogte, rx: 8 });
  const stijl =
    staat === "gedaan"
      ? { fill: "#c9a36b", stroke: LIJN, "stroke-width": 3 }
      : staat === "nu"
        ? PLEK_NU
        : { fill: "#eef1e6", stroke: "#9aa38b", "stroke-width": 2.5, "stroke-dasharray": "10 8" };
  for (const [k, v] of Object.entries(stijl)) vorm.setAttribute(k, String(v));
  return svg("g", { class: `brug-paal is-${staat}` }, vorm);
}

/**
 * Vijf zinnen, vijf paaltjes langs de zandweg. Met elke zin die af is, loopt de
 * hond een paaltje verder; Fien en Jef blijven bij hun tekstballon staan tot
 * het einde. Dan staan ze met de hond bij de brug.
 * @param regels de zinnen in volgorde: een per paaltje
 */
export function brugStrook(regels: string[], einden: number[]): SpelStrook {
  const aantal = regels.length;
  const basis = strookBasis("brug-strook", "#e3e8d8");
  const laag = svg("g", {});
  const { links, rechts, dek, top } = BRUG;
  const midden = (links + rechts) / 2;
  basis.stukken.append(
    // de brug, als placeholder: een boog en een dek, zonder tekst. De prent komt later (docs/prentenlijst.md, P16).
    svg("path", { class: "brug-boog", d: `M ${links} ${dek} Q ${midden} ${2 * top - dek} ${rechts} ${dek}`, fill: "none", stroke: LIJN, "stroke-width": 5, "stroke-linecap": "round" }),
    ...[0.25, 0.5, 0.75].map((deel) => {
      const x = links + deel * (rechts - links);
      // de hoogte van de boog boven dit punt van het dek (een kwadratische kromme)
      const y = dek + 2 * deel * (1 - deel) * (2 * top - 2 * dek);
      return svg("line", { x1: x, x2: x, y1: y, y2: dek, stroke: LIJN, "stroke-width": 3 });
    }),
    svg("rect", { class: "brug-dek", x: links - 25, y: dek, width: rechts - links + 47, height: 34, rx: 6, fill: "#d7dccb", stroke: LIJN, "stroke-width": 3 }),
    laag,
  );

  function zet(gedaan: number, einde = false): void {
    const af = einden.filter((e) => e <= gedaan).length;
    laag.replaceChildren(...regels.map((_, i) => paal(plaatsVanPaal(i, aantal), i < af ? "gedaan" : !einde && i === af ? "nu" : "later")));
    basis.element.dataset.stap = String(af);
    if (einde) return;
    // De hond staat naast het laatste paaltje dat klaar is (iets ervoor, zodat het paaltje zichtbaar blijft).
    basis.zetFiguren({ ...START, hond: af === 0 ? HOND_START : plaatsVanPaal(af - 1, aantal) + 80 });
    basis.zetLabel(t("brug.strook", { gedaan: af, totaal: aantal }));
  }
  zet(0);
  return {
    element: basis.element,
    zet: (gedaan) => zet(gedaan),
    toonEinde() {
      zet(einden[aantal - 1] ?? 0, true);
      basis.zetFiguren(BRUG_EINDE);
      basis.element.dataset.einde = "ja";
      basis.zetLabel(t("brug.einde"));
    },
  };
}

// ---------------------------------------------------------------- de spellen

/** Vanaf zoveel tekens staat een regel niet meer in het midden, maar rechts van de tekstballon (les 16: hele zinnen). */
export const ZIN_REGEL = 25;

function tekstSpel(naam: string, strook: (regels: string[], einden: number[]) => SpelStrook, figuren = TEKST_FIGUREN): BlokFunctie<SpelBlok> {
  return (blok, ctx) => {
    const regels = blok.regels ?? [];
    const langste = Math.max(0, ...regels.map((r) => r.length));
    return typSpel(blok, ctx, regels, {
      doel: blok.doel,
      slot: blok.slot ?? t("spel.klaar"),
      strook: () => strook(regels, regelEinden(regels)),
      figuren,
      klasse: `spel-veilig spel-${naam} ${langste >= ZIN_REGEL ? "spel-zin-regel" : langste > 14 ? "spel-lange-regel" : ""}`,
    });
  };
}

/** Les 14: met elke naam die het kind typt, krijgt een bord van de wegwijzer zijn naam. */
export const borden = tekstSpel("borden", bordenStrook);
/** Les 15: elke zin die het kind typt, komt op het kaartje voor de stad. */
export const kaartje = tekstSpel("kaartje", kaartjeStrook);
/** Les 16: met elke zin die het kind typt, loopt de hond een paaltje verder naar de brug. */
export const brug = tekstSpel("brug", brugStrook, BRUG_FIGUREN);
