// Het typen in een spel van het spelsjabloon (sjabloon.ts): het kind typt een
// paar regels, en elke goede toets zet de strook een stap verder. Elk spel
// gebruikt deze ene functie; een spel is dus een strook, de regels die het kind
// typt, en een slotzin (docs/stijlgids.md, deel 11).
//
// Wat de stap is, beslist de strook: er komt een steen bij (Over de beek), een
// appel, een lichtje, of het laken ligt een stukje verder weg (les 6). Met
// "perWoord" telt de strook woorden in plaats van toetsen: een stuk komt pas
// als het woord af is, met zijn spatie (projectdocument 71, N4). Hier staat
// alleen wat voor elk spel hetzelfde is:
// - een aanslag gaat nooit verloren: de volgende letter telt meteen, ook over
//   de grens van een regel (docs/beslissingen.md, 12d);
// - bij een fout krijgt de letter een stippelrand en lichten de juiste toets en
//   vinger op; de strook verandert niet;
// - er beweegt niets tijdens het typen. Geen tijd, geen punten.

import type { BlokContext, BlokInstantie } from "../blokken/context";
import type { SpelBlok } from "../content/types";
import { nieuweOefening, teltAlsTeken, typ, volgendTeken, type TypOefening } from "../logica/typen";
import { spelscherm } from "./sjabloon";

/** De strook van een spel: de prent onderaan, die ook toont hoe ver het kind is. */
export interface SpelStrook {
  element: SVGSVGElement;
  /** zoveel juiste toetsen zijn er al */
  zet(gedaan: number): void;
  /** het einde: het resultaat staat er, Fien en Jef staan waar ze dan horen */
  toonEinde(): void;
}

export interface TypSpelOpties {
  /** de doelzin (K26), het hele spel in de tekstballon */
  doel: string;
  /** wat Fien en Jef op het einde zeggen */
  slot: string;
  /** maakt de strook voor zoveel stappen: een per juiste toets, of met perWoord een per woord */
  strook(totaal: number): SpelStrook;
  /**
   * true: de strook telt woorden. Ze krijgt het aantal woorden, en gaat pas een
   * stap verder na de spatie na een woord (elke regel eindigt met een spatie,
   * reeksen.ts). Nooit iets midden in een woord.
   */
  perWoord?: boolean;
  /** waar Fien en Jef in de strook staan, als deel van de breedte (sjabloon.ts) */
  figuren: { start: number; einde: number };
  /** extra klasse op de kaart */
  klasse?: string;
}

/** Hoeveel woorden een regel telt. */
export function woordenIn(regel: string): number {
  return regel.split(" ").filter((w) => w !== "").length;
}

/**
 * Hoeveel woorden af zijn: de woorden van de rijen die af zijn, en in de rij
 * van nu elk woord waarvan de spatie erna al getypt is. Een woord zonder spatie
 * erna (het laatste van een regel zonder spatie op het einde) is af als de rij af is.
 */
export function woordenAf(regels: string[], rij: number, positie: number): number {
  let af = 0;
  for (let i = 0; i < rij && i < regels.length; i++) af += woordenIn(regels[i]);
  if (rij < regels.length) af += [...regels[rij].slice(0, positie)].filter((c) => c === " ").length;
  return af;
}

/** @param regels de regels die het kind typt, in volgorde */
export function typSpel(blok: SpelBlok, ctx: BlokContext, regels: string[], opties: TypSpelOpties): BlokInstantie {
  const totaal = regels.reduce((som, r) => som + r.length, 0);
  const woorden = regels.reduce((som, r) => som + woordenIn(r), 0);
  let rij = 0;
  let gedaanTekens = 0;
  let oef: TypOefening = nieuweOefening("");
  let klaar = false;
  let hulpTimer: number | undefined;
  /** de afgewerkte rijen: samen een poging voor de metingen per toets */
  const gedaan: TypOefening[] = [];

  const strook = opties.strook(opties.perWoord ? woorden : totaal);
  const scherm = spelscherm(ctx, {
    opdracht: blok.tekst ?? blok.titel,
    doel: opties.doel,
    strook: strook.element,
    figuren: opties.figuren,
    klasse: opties.klasse,
  });

  /** Hulp altijd zichtbaar (standaard), of pas na een tijdje wachten (instelling). */
  function toonOfWacht(): void {
    clearTimeout(hulpTimer);
    if (ctx.hulpAltijd) {
      ctx.toonHulp(volgendTeken(oef));
    } else {
      ctx.toonHulp(null);
      hulpTimer = window.setTimeout(() => ctx.toonHulp(volgendTeken(oef)), ctx.hulpNaMs);
    }
  }

  function teken(): void {
    scherm.toonRegel(oef);
    strook.zet(opties.perWoord ? woordenAf(regels, rij, oef.positie) : gedaanTekens + oef.positie);
  }

  function nieuweRij(): void {
    oef = nieuweOefening(regels[rij]);
    teken();
    toonOfWacht();
  }

  nieuweRij();

  return {
    opToets(e: KeyboardEvent) {
      if (klaar) {
        if (e.key === "Enter" && !e.repeat) ctx.volgende();
        return;
      }
      if (!teltAlsTeken(e)) return;
      const verwacht = volgendTeken(oef);
      const { juist, klaar: rijKlaar } = typ(oef, e.key, performance.now());
      if (!juist) {
        clearTimeout(hulpTimer);
        scherm.toonFout();
        ctx.toonFout(volgendTeken(oef), e.key);
        return;
      }
      if (!rijKlaar) {
        teken();
        toonOfWacht();
        if (verwacht !== null) ctx.naJuist?.(verwacht);
        return;
      }

      clearTimeout(hulpTimer);
      ctx.toonHulp(null);
      gedaan.push(oef);
      gedaanTekens += oef.doel.length;
      rij++;
      if (rij < regels.length) {
        // Meteen een nieuwe rij: de volgende toets telt al voor de volgende stap.
        nieuweRij();
        if (verwacht !== null) ctx.naJuist?.(verwacht);
      } else {
        // Het einde: de strook toont het resultaat, de slotzin staat boven Fien en Jef.
        klaar = true;
        ctx.bewaarPoging(gedaan);
        strook.toonEinde();
        scherm.toonSlot(opties.slot, () => klaar && ctx.volgende());
      }
    },
    opruimen() {
      clearTimeout(hulpTimer);
    },
  };
}
