// Spel "Overgooien" (les 2; projectdocument 19; docs/beslissingen.md, 41).
//
// Dit spel werkt anders dan de andere: er komt geen stuk bij, de bal wisselt
// van kant. Fien staat links en Jef rechts, ver uit elkaar, allebei stil. De
// bal ligt bij wie aan de beurt is: bij Fien voor een letter van de linkerhand
// (d of f), bij Jef voor een letter van de rechterhand (k of j). Na een juiste
// toets ligt de bal aan de andere kant, zonder vlucht (K16). De wissel van
// kant is de inhoud van het spel: ze zegt welke hand (spiegelfouten, K14).
//
// Het kind typt drie regels van tien letters, om en om links en rechts: dertig
// worpen. De eerste regel heeft alleen de nieuwe letters (d en k), daarna alle
// vier. Tussen Fien en Jef liggen drie rijen van tien kleine ballen: een per
// worp die gevangen is.
//
// Op het einde staat Fien bij Jef, rechts, met de bal: zo hangt de slotzin
// aan de rechterrand en valt hij niet over de knop Verder.

import { t } from "../content";
import type { BlokFunctie } from "../blokken/context";
import type { SpelBlok } from "../content/types";
import { handVanVinger, toetsVoorTeken } from "../logica/indeling";
import type { Toeval } from "../logica/reeksen";
import { svg } from "../weergave/dom";
import decor from "../beelden/spel/wei/decor.webp";
import balGroot from "../beelden/spel/wei/bal-groot.webp";
import balKlein from "../beelden/spel/wei/bal-klein.webp";
import { knipselVorm, strookBasis, stukkenLaag, DECOR, type Plek, type Staan } from "./strook-basis";
import { typSpel, type SpelStrook } from "./typspel";

export const OVERGOOIEN = { regels: 3, perRegel: 10 };

const GROND = 500;
const START: Staan = { fien: 330, jef: 1840, voeten: GROND, hoogte: 270 };
const EINDE: Staan = { fien: 1725, jef: 1840, voeten: GROND, hoogte: 270 };
/** De bal ligt op het gras voor wie aan de beurt is, aan de kant van de ander. Het midden, en de halve breedte. */
export const BAL = { bijFien: 452, bijJef: 1722, einde: 1612, r: 30 };
/** De teller: drie rijen van tien kleine ballen, op het gras voor de haag (het gras begint op 440). De onderkant van elke rij. */
const TELLER = { vanX: 760, totX: 1400, rijen: [464, 487, 510], r: 10 };

export const OVERGOOIEN_FIGUREN = { start: (START.fien + 60) / DECOR.breedte, einde: (EINDE.fien + EINDE.jef) / 2 / DECOR.breedte };

/** Typt de linkerhand dit teken? */
export const isLinks = (teken: string) => {
  const gevonden = toetsVoorTeken(teken);
  return gevonden !== undefined && handVanVinger(gevonden.toets.vinger) === "links";
};

/**
 * De regels van het spel: telkens een letter voor de linkerhand en een voor de
 * rechterhand, te beginnen bij Fien (links). De eerste regel gebruikt alleen de
 * nieuwe letters; daarna alle letters van het spel, nooit drie keer dezelfde
 * letter na elkaar aan een kant.
 */
export function overgooiRegels(tekens: string[], nieuw: string[], rnd: Toeval = Math.random): string[] {
  const letters = tekens.filter((x) => x !== " ");
  const kant = (lijst: string[], links: boolean) => lijst.filter((x) => isLinks(x) === links);
  const regels: string[] = [];
  const vorige: Record<string, string[]> = { links: [], rechts: [] };
  for (let r = 0; r < OVERGOOIEN.regels; r++) {
    const bron = r === 0 && kant(nieuw, true).length > 0 && kant(nieuw, false).length > 0 ? letters.filter((x) => nieuw.includes(x)) : letters;
    let regel = "";
    for (let i = 0; i < OVERGOOIEN.perRegel; i++) {
      const links = i % 2 === 0;
      const al = vorige[links ? "links" : "rechts"];
      let keuze = kant(bron, links);
      if (keuze.length === 0) keuze = kant(letters, links);
      // nooit drie keer dezelfde letter na elkaar aan dezelfde kant, als er een andere is
      if (keuze.length > 1 && al.length >= 2 && al[al.length - 1] === al[al.length - 2]) keuze = keuze.filter((x) => x !== al[al.length - 1]);
      const letter = keuze[Math.floor(rnd() * keuze.length)];
      al.push(letter);
      regel += letter;
    }
    regels.push(regel);
  }
  return regels;
}

/** Waar kleine bal `nummer` (vanaf 0) van de teller ligt: rij per rij, van links naar rechts. */
export function plaatsInTeller(nummer: number, aantal: number): Plek {
  const perRij = Math.max(1, Math.ceil(aantal / TELLER.rijen.length));
  const rij = Math.min(TELLER.rijen.length - 1, Math.floor(nummer / perRij));
  const inRij = nummer - rij * perRij;
  const stap = perRij > 1 ? (TELLER.totX - TELLER.vanX) / (perRij - 1) : 0;
  // de middelste rij ligt een halve stap verder: zo blijven de drie rijen uit elkaar
  const x = perRij > 1 ? TELLER.vanX + stap * inRij + (rij === 1 ? stap / 2 : 0) : (TELLER.vanX + TELLER.totX) / 2;
  return { x, y: TELLER.rijen[rij] - TELLER.r, r: TELLER.r };
}

/** @param tekst alles wat het kind typt, achter elkaar: de strook leest eruit bij wie de bal ligt */
export function overgooienStrook(tekst: string): SpelStrook {
  const aantal = tekst.length;
  const basis = strookBasis("overgooien-strook", decor);
  const teller = svg("g", { class: "overgooien-teller" });
  const balLaag = svg("g", {});
  basis.stukken.append(teller, balLaag);
  const tel = stukkenLaag(teller, aantal, plaatsInTeller, knipselVorm([{ href: balKlein, verhouding: 1.057 }]));

  function legBal(x: number, kant: "fien" | "jef" | "einde"): void {
    const b = BAL.r * 2;
    balLaag.replaceChildren(
      svg("ellipse", { cx: x, cy: GROND + 2, rx: BAL.r * 0.9, ry: 6, class: "strook-schaduw" }),
      svg("image", { href: balGroot, x: x - BAL.r, y: GROND + 4 - b * 1.027, width: b, height: b * 1.027, class: "overgooien-bal" }),
    );
    basis.element.dataset.bal = kant;
  }

  function zet(gedaan: number): void {
    const n = Math.min(gedaan, aantal);
    // De teller toont wat gevangen is; wie aan de beurt is, toont de bal: een signaal tegelijk (K20).
    tel(n, false);
    if (n < aantal) {
      const links = isLinks(tekst[n]);
      legBal(links ? BAL.bijFien : BAL.bijJef, links ? "fien" : "jef");
      basis.zetLabel(t(links ? "overgooien.strookFien" : "overgooien.strookJef", { gedaan: n, totaal: aantal }));
    }
    basis.element.dataset.stap = String(n);
  }

  basis.zetFiguren(START);
  zet(0);

  return {
    element: basis.element,
    zet,
    toonEinde() {
      tel(aantal, false);
      basis.zetFiguren(EINDE);
      legBal(BAL.einde, "einde");
      basis.element.dataset.stap = String(aantal);
      basis.element.dataset.einde = "ja";
      basis.zetLabel(t("overgooien.einde", { totaal: aantal }));
    },
  };
}

export const overgooien: BlokFunctie<SpelBlok> = (blok, ctx) => {
  const regels = overgooiRegels(blok.tekens, ctx.les.nieuweToetsen);
  return typSpel(blok, ctx, regels, {
    doel: blok.doel,
    slot: blok.slot ?? t("spel.klaar"),
    strook: () => overgooienStrook(regels.join("")),
    figuren: OVERGOOIEN_FIGUREN,
    klasse: "spel-veilig spel-overgooien",
  });
};
