// Het toetsenbordhuis (les 0, stap 6; projectdocument 44). Vervangt "Welkom in
// het toetsenbordhuis" en het spel "Licht aan in het huis": in de test van
// 30 november begreep geen kind wat het huis was of hoe het licht aanging.
//
// Het toetsenbord zelf is het beeld: het staat groot onderaan, met de cijferrij
// erbij, en rechts ernaast de gevel van het huis. Elke verdieping staat op de
// hoogte van haar rij (weergave/gevel.ts).
//
// Het verloop (eerst tonen, dan doen):
// 1. Fien en Jef: "Het toetsenbord is zoals een huis. Kijk maar." Verder.
// 2. Per rij (zolder, woonkamer, kelder): de rij licht op, de verdieping krijgt
//    dezelfde rand en haar naam. Het kind drukt een letter van die rij: een raam
//    gaat aan. Elke toets van de rij is goed (toetscode, los van de indeling).
// 3. Dezelfde rijen door elkaar, zonder dat de rij vooraf oplicht. Na een fout
//    of na even wachten (ctx.hulpNaMs) licht de rij op.
// 4. Alle ramen branden. Fien en Jef: "In de woonkamer wonen je vingers." Verder.
//
// - Een toets van een andere rij: de juiste rij en verdieping lichten op, er
//   gaat niets verloren. Daarna telt even niets, zodat rammen niet helpt.
// - De melding na een fout staat in de hulpregel tussen de kaart en het
//   toetsenbord: daar kijkt het kind op dat moment.
// - Het scherm verspringt niet tussen de rondes (K20): de opdracht, de
//   tekstballon, de hulpregel en de gevel hebben een vaste plaats.
// - Geen tijd, geen punten. Er worden geen letters geleerd.

import type { HuisBlok, HuisRij } from "../content/types";
import { t, type TekstSleutel } from "../content";
import { toetsVoorCode } from "../logica/indeling";
import { maakGevel } from "../weergave/gevel";
import type { BlokFunctie } from "./context";
import { oefenscherm } from "./oefenscherm";

export const huis: BlokFunctie<HuisBlok> = (blok, ctx) => {
  const rondes: { rij: HuisRij; zegt: string; metHulp: boolean }[] = [
    ...blok.rijen.map((r) => ({ ...r, metHulp: true })),
    ...blok.doorElkaar.map((rij) => ({ rij, zegt: blok.weetJeNog, metHulp: false })),
  ];
  let ronde = -1; // -1: het eerste scherm ("Kijk maar")
  let wacht = false;
  let klaar = false;
  let hulpTimer: number | undefined;

  const gevel = maakGevel(blok.titel);
  ctx.toetsenbord.toonHuis(true);
  ctx.naastToetsenbord(gevel.element);

  const scherm = oefenscherm(ctx, { figuren: "blij", klasse: "blok-groep blok-huis", doel: blok.begin, figuurHoogte: 150, enterPlaats: "opdracht" });
  ctx.zeg(blok.begin);
  scherm.toonEnter();

  function toonHulp(aan: boolean): void {
    const rij = aan && ronde >= 0 ? rondes[ronde].rij : null;
    ctx.toetsenbord.toonRij(rij);
    gevel.wijsAan(rij);
  }

  function startRonde(): void {
    const { rij, zegt, metHulp } = rondes[ronde];
    clearTimeout(hulpTimer);
    ctx.toonHulpzin(null);
    scherm.voortgang.zetBalk(ronde, rondes.length);
    scherm.zetDoel(zegt, false);
    scherm.zetOpdracht(blok.opdracht.replace("{rij}", t(`rij.${rij}` as TekstSleutel)), false);
    ctx.zeg(`${zegt} ${blok.opdracht.replace("{rij}", t(`rij.${rij}` as TekstSleutel))}`);
    if (metHulp) {
      gevel.noem(rij);
      toonHulp(true);
    } else {
      toonHulp(false);
      hulpTimer = window.setTimeout(() => toonHulp(true), ctx.hulpNaMs);
    }
  }

  return {
    opToets(e) {
      if (ronde < 0) {
        if (e.key === "Enter" && !e.repeat) {
          scherm.verbergEnter();
          ronde = 0;
          startRonde();
        }
        return;
      }
      if (klaar) {
        if (e.key === "Enter" && !e.repeat) ctx.volgende();
        return;
      }
      if (wacht || e.repeat) return;
      const toets = toetsVoorCode(e.code);
      if (!toets) return; // Shift, Tab, Enter ... tellen niet mee
      const gevraagd = rondes[ronde].rij;
      if (toets.rij !== gevraagd) {
        // Nog niet: de rij en haar verdieping lichten op en blijven tot de juiste toets er is.
        clearTimeout(hulpTimer);
        toonHulp(true);
        ctx.toonHulpzin(blok.fout);
        wacht = true;
        ctx.later(() => (wacht = false), 900);
        return;
      }
      ctx.toetsenbord.lichtOp(e.code);
      gevel.lichtAan(gevraagd);
      ronde++;
      if (ronde < rondes.length) {
        startRonde();
        return;
      }
      klaar = true;
      clearTimeout(hulpTimer);
      toonHulp(false);
      ctx.toonHulpzin(null);
      gevel.allesAan();
      scherm.voortgang.zetBalk(rondes.length, rondes.length);
      scherm.zetFiguren("duim");
      scherm.zetDoel(blok.slot, false);
      scherm.verbergOpdracht();
      ctx.zeg(blok.slot);
      scherm.toonEnter();
    },
    opruimen() {
      clearTimeout(hulpTimer);
      ctx.toetsenbord.toonRij(null);
      ctx.toetsenbord.toonHuis(false);
      ctx.toonHulpzin(null);
    },
  };
};
