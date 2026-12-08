// Extra oefenen bij een les (K15): een beurt van 4 nieuw samengestelde
// oefenregels van ongeveer 15 tot 25 tekens. In les 3 tot 13 staat er een regel
// reeksjes van de les voor (regelsVanExtraBeurt; projectdocument 100).
//
// - De regels komen uit de lijsten van de les: groepjes (les 1 en 2), woorden
//   (les 3 tot 5) en zinnen (vanaf les 4).
// - Ongeveer drie kwart van de items komt uit de huidige les, de rest uit
//   vroegere lessen. In les 1 is er nog niets vroeger: dan komt alles uit les 1.
// - Nooit twee keer hetzelfde item na elkaar (ook niet over twee regels heen).
// - Elke regel voldoet aan de regels van regelcheck.ts. Zo niet: opnieuw
//   samenstellen. Lukt het na een aantal pogingen niet, dan nemen we een vaste
//   oefenregel van de les, zodat het scherm nooit vastloopt.
//
// De oefenpagina (30 november 2026) gebruikt dezelfde generator, met meer
// keuze (maakOefenRegels): de lessen waaruit de items komen, de soort regels
// (gemengd, alleen woorden of groepjes, alleen zinnen) en de letters waarop de
// beurt gericht is ("Mijn moeilijke letters": ongeveer een derde van de items
// bevat zo'n letter). Er is een generator, niet twee.
//
// Zelf geschreven, geen code van Keybr of een ander project. De toevalsfunctie
// wordt meegegeven, zodat de tests voorspelbaar zijn.

import type { Les, ReeksBlok } from "../content/types";
import { controleerRegel } from "./regelcheck";
import type { Toeval } from "./reeksen";

export const EXTRA = {
  aantalRegels: 4,
  minLengte: 15,
  maxLengte: 25,
  /** aandeel van de items dat uit de huidige les komt */
  aandeelHuidig: 0.75,
  /** aandeel van de regels dat met een zin begint, in een les met zinnen */
  aandeelZinRegels: 0.5,
  /** zo vaak proberen we een regel opnieuw samen te stellen */
  pogingen: 50,
  /** aandeel van de items dat een moeilijke letter bevat, als de beurt daarop gericht is (projectdocument 30, regel 2) */
  aandeelGericht: 1 / 3,
  /**
   * In deze lessen begint een beurt "Extra" met een regel reeksjes van de les (projectdocument 100).
   * Les 1 en 2 niet: daar bestaat een beurt al helemaal uit groepjes. Les 14 tot 16 niet: geen nieuwe letters.
   */
  reeksjesLessen: { van: 3, tot: 13 },
} as const;

export type Herkomst = "huidig" | "vroeger";

export interface ExtraItem {
  tekst: string;
  uit: Herkomst;
  /** gekozen uit de items met een letter waarop de beurt gericht is */
  gericht?: boolean;
}

/** "gemengd": woorden of groepjes, en in een les met zinnen begint de helft van de regels met een zin. */
export type RegelSoort = "gemengd" | "woorden" | "zinnen";

/** Waaruit een beurt haar regels samenstelt. */
export interface RegelBron {
  /** de lessen die het zwaarst wegen (drie kwart van de items, als er ook vroegere zijn) */
  huidig: Les[];
  /** vroegere lessen: ongeveer een kwart. Leeg: alle items hebben even veel kans. */
  vroeger: Les[];
  /** alle toetsen die in een regel mogen staan (voor de regelcontrole) */
  geleerd: string[];
  soort: RegelSoort;
  /** ook groepjes (zoals "fj jf"), of alleen echte woorden? */
  groepjes: boolean;
  /** de letters waarop de beurt gericht is; leeg: geen */
  gericht: string[];
  /** de les die een vaste oefenregel levert als samenstellen niet lukt */
  vast: Les;
}

export interface ExtraBeurt {
  regels: string[];
  /** per regel de items waaruit ze is samengesteld (voor de tests) */
  items: ExtraItem[][];
}

/** Heeft deze les lijsten om extra mee te oefenen? Les 0 heeft er geen. */
export function heeftExtraOefenen(les: Les): boolean {
  return les.groepjes.length + les.woorden.length + les.zinnen.length > 0;
}

function kies<T>(lijst: T[], rnd: Toeval): T {
  return lijst[Math.floor(rnd() * lijst.length) % lijst.length];
}

interface Bronnen {
  /** groepjes en woorden */
  kort: Record<Herkomst, string[]>;
  zinnen: Record<Herkomst, string[]>;
}

function bronnen(bron: RegelBron): Bronnen {
  const past = (x: string) => x.length <= EXTRA.maxLengte;
  const kort = (l: Les) => (bron.groepjes ? [...l.groepjes, ...l.woorden] : l.woorden);
  return {
    kort: {
      huidig: bron.huidig.flatMap(kort).filter(past),
      vroeger: bron.vroeger.flatMap(kort).filter(past),
    },
    zinnen: {
      huidig: bron.huidig.flatMap((l) => l.zinnen).filter(past),
      vroeger: bron.vroeger.flatMap((l) => l.zinnen).filter(past),
    },
  };
}

/**
 * Kies een item: ongeveer drie kwart uit de huidige les, de rest uit vroegere lessen.
 * Met `gericht`: ongeveer een derde van de items komt uit de items met zo'n letter
 * (als die er zijn); de rest is gemengd.
 */
function kiesItem(lijsten: Record<Herkomst, string[]>, rnd: Toeval, gericht: string[] = []): ExtraItem | null {
  const uit: Herkomst = lijsten.vroeger.length > 0 && (lijsten.huidig.length === 0 || rnd() >= EXTRA.aandeelHuidig) ? "vroeger" : "huidig";
  if (lijsten[uit].length === 0) return null;
  if (gericht.length > 0 && rnd() < EXTRA.aandeelGericht) {
    const metLetter = lijsten[uit].filter((x) => gericht.some((letter) => x.includes(letter)));
    if (metLetter.length > 0) return { tekst: kies(metLetter, rnd), uit, gericht: true };
  }
  return { tekst: kies(lijsten[uit], rnd), uit };
}

/**
 * Stel een regel samen. Geeft null als het niet lukt (bv. te weinig items);
 * de aanroeper probeert dan opnieuw.
 */
function stelRegelSamen(b: Bronnen, bron: RegelBron, vorige: string | null, rnd: Toeval): ExtraItem[] | null {
  const items: ExtraItem[] = [];
  let lengte = 0;
  let laatste = vorige;
  const voegToe = (item: ExtraItem | null): boolean => {
    if (!item || item.tekst === laatste) return false;
    const nieuw = lengte + item.tekst.length + (items.length > 0 ? 1 : 0);
    if (nieuw > EXTRA.maxLengte) return false;
    items.push(item);
    lengte = nieuw;
    laatste = item.tekst;
    return true;
  };

  // Alleen zinnen: een regel is een zin. Een zin is een geheel, dus ze mag korter zijn dan 15 tekens.
  if (bron.soort === "zinnen") return voegToe(kiesItem(b.zinnen, rnd, bron.gericht)) ? items : null;

  // In een les met zinnen begint ongeveer de helft van de regels met een zin.
  const heeftZinnen = b.zinnen.huidig.length + b.zinnen.vroeger.length > 0;
  if (bron.soort === "gemengd" && heeftZinnen && rnd() < EXTRA.aandeelZinRegels) voegToe(kiesItem(b.zinnen, rnd, bron.gericht));
  // Een zin met een punt (vanaf les 15) is af: er komen geen losse woorden meer achter.
  // Anders zou er na de punt een woord met een kleine letter staan.
  if (items.length === 1 && /[.,]$/.test(items[0].tekst)) return items;

  // Vul aan met groepjes of woorden tot de regel lang genoeg is.
  for (let i = 0; i < 40 && lengte < EXTRA.minLengte; i++) voegToe(kiesItem(b.kort, rnd, bron.gericht));
  if (lengte < EXTRA.minLengte) return null;
  // Soms nog een item erbij, zodat niet elke regel even lang is.
  if (rnd() < 0.5) voegToe(kiesItem(b.kort, rnd, bron.gericht));
  return items;
}

/** Een vaste oefenregel van de les, als samenstellen niet lukt. Bij "zinnen": een zin uit de lijsten. */
function vasteRegel(bron: RegelBron, b: Bronnen, nummer: number): ExtraItem[] {
  const zinnen = [...b.zinnen.huidig, ...b.zinnen.vroeger];
  if (bron.soort === "zinnen" && zinnen.length > 0) return [{ tekst: zinnen[nummer % zinnen.length], uit: "huidig" }];
  const les = bron.vast;
  const regels = les.online.flatMap((blok) => (blok.type === "reeks" ? blok.regels : []));
  const alles = regels.length > 0 ? regels : [...les.groepjes, ...les.woorden, ...les.zinnen];
  return [{ tekst: alles[nummer % alles.length] ?? "", uit: "huidig" }];
}

/**
 * Stel `aantal` oefenregels samen uit een bron (extra oefenen bij een les en de
 * oefenpagina).
 * @param vorige het laatste item van de vorige regels (nooit twee keer hetzelfde na elkaar)
 * @param nummer het volgnummer van de eerste regel (voor de vaste oefenregel)
 */
export function maakOefenRegels(bron: RegelBron, aantal: number, rnd: Toeval = Math.random, vorige: string | null = null, nummer = 0): ExtraBeurt {
  const b = bronnen(bron);
  const minLengte = bron.soort === "zinnen" ? 1 : EXTRA.minLengte;
  const beurt: ExtraBeurt = { regels: [], items: [] };
  for (let r = 0; r < aantal; r++) {
    let gekozen: ExtraItem[] | null = null;
    for (let poging = 0; poging < EXTRA.pogingen && !gekozen; poging++) {
      const items = stelRegelSamen(b, bron, vorige, rnd);
      if (!items) continue;
      const regel = items.map((i) => i.tekst).join(" ");
      if (regel.length >= minLengte && regel.length <= EXTRA.maxLengte && controleerRegel(regel, bron.geleerd).ok) gekozen = items;
    }
    gekozen ??= vasteRegel(bron, b, nummer + r);
    beurt.items.push(gekozen);
    beurt.regels.push(gekozen.map((i) => i.tekst).join(" "));
    vorige = gekozen[gekozen.length - 1].tekst;
  }
  return beurt;
}

/** De bron van "Extra" bij een les: drie kwart uit de les, de rest uit vroegere lessen. */
export function bronVanLes(les: Les, vroegere: Les[], soort: RegelSoort = "gemengd"): RegelBron {
  return { huidig: [les], vroeger: vroegere, geleerd: les.geleerdeToetsen, soort, groepjes: true, gericht: [], vast: les };
}

/**
 * Maak een beurt extra oefenen voor deze les.
 * @param vroegere de lessen voor deze les (hun lijsten vullen ongeveer een kwart)
 */
export function maakExtraBeurt(les: Les, vroegere: Les[], rnd: Toeval = Math.random): ExtraBeurt {
  return maakOefenRegels(bronVanLes(les, vroegere), EXTRA.aantalRegels, rnd);
}

export function maakExtraRegels(les: Les, vroegere: Les[], rnd: Toeval = Math.random): string[] {
  return maakExtraBeurt(les, vroegere, rnd).regels;
}

/**
 * De regels reeksjes van een les: alle regels van het eerste blok "reeks"
 * (Oefenregels 1) behalve de laatste, want die heeft woorden. In les 7:
 * "jnj fbf jnj fbf", "jnj jnj fbf fbf", "jn fb nj bf jn fb" en "nb bn nbn bnb nb bn".
 * Leeg voor een les buiten EXTRA.reeksjesLessen.
 */
export function reeksjesRegels(les: Les): string[] {
  if (les.id < EXTRA.reeksjesLessen.van || les.id > EXTRA.reeksjesLessen.tot) return [];
  const eerste = les.online.find((blok): blok is ReeksBlok => blok.type === "reeks");
  return eerste ? eerste.regels.slice(0, -1) : [];
}

/**
 * De regels van een beurt "Extra" bij een les (projectdocument 100, wijziging 2):
 * in les 3 tot 13 eerst een regel reeksjes van die les, bij toeval gekozen, en
 * daarna de 4 samengestelde regels van maakExtraRegels. Samen 5. In de andere
 * lessen alleen de 4 samengestelde regels.
 *
 * Waarom: de woorden van een les kwamen in "Extra" terug, maar de beweging van
 * de nieuwe letters (thuis, nieuw, thuis: "jnj fbf") kwam na de les nergens
 * meer terug. Een regel per beurt spreidt die oefening over de dagen.
 *
 * maakExtraBeurt en maakOefenRegels zijn niet veranderd: de oefenpagina krijgt
 * geen regel reeksjes.
 */
export function regelsVanExtraBeurt(les: Les, vroegere: Les[], rnd: Toeval = Math.random): string[] {
  const reeksjes = reeksjesRegels(les);
  const eerst = reeksjes.length > 0 ? [kies(reeksjes, rnd)] : [];
  return [...eerst, ...maakExtraRegels(les, vroegere, rnd)];
}
