// Voel de bultjes (les 0, stap 6): het kind sluit de ogen, voelt met de
// wijsvingers de twee bultjes en drukt ze allebei in. Drie keer; tussenin
// gaan de handen in de schoot.
//
// - De app kijkt naar de toetscodes KeyF en KeyJ: de twee toetsen met een
//   bultje, los van de indeling. De letters f en j worden hier niet genoemd:
//   dat doet les 1.
// - Twee kaartjes met een bultje (zonder letter) worden blauw, de kleur van de
//   wijsvinger, als de toets ingedrukt is. Op het schermtoetsenbord blijven de
//   twee toetsen branden tot ze allebei gevonden zijn.
// - Een andere toets: "Nog niet. Voel verder over de woonkamer.", en de twee
//   toetsen lichten op het schermtoetsenbord op. De app wacht.
// - Tussen twee beurten telt de app af (docs/beslissingen.md, 12y): een seconde
//   "Gevonden!", dan "Handen in je schoot" met eronder 3, 2, 1 (elk een
//   seconde), dan "Ogen dicht. Zoek de bultjes.". Die laatste zin blijft staan
//   tot het kind de twee bultjes gevonden heeft.
// - Een toets tijdens "Gevonden!" of het aftellen telt niet: er komt "Eerst je
//   handen in je schoot.", het aftellen loopt verder en begint niet opnieuw.
//   Dat is een bewuste uitzondering op "een aanslag gaat nooit verloren"
//   (12d): de handen moeten hier net even van het toetsenbord.
// - Na de laatste beurt komt meteen het slot, zonder aftellen. De getekende
//   handen tonen dan alle vingers in kleur: zo liggen je vingers thuis.

import type { BultjesBlok } from "../content/types";
import type { Vinger } from "../logica/indeling";
import { el } from "../weergave/dom";
import type { BlokFunctie } from "./context";
import { isAanslag, maakMelding } from "./melding";
import { oefenscherm, toon } from "./oefenscherm";

const BULTJES = ["KeyF", "KeyJ"];
/** zo lang blijft "Gevonden!" staan, en zo lang blijft elk cijfer van het aftellen staan */
export const STAP_MS = 1000;
/** thuis: de wijsvingers op de bultjes, de andere vingers ernaast, de duimen op de spatiebalk */
const ALLE_VINGERS: Vinger[] = [
  "linkerpink",
  "linkerring",
  "linkermiddel",
  "linkerwijs",
  "rechterwijs",
  "rechtermiddel",
  "rechterring",
  "rechterpink",
  "duim",
];

/** zoek: het kind zoekt de bultjes; rust: "Gevonden!" en het aftellen, toetsen tellen niet */
type Fase = "zoek" | "rust" | "klaar";

export const bultjes: BlokFunctie<BultjesBlok> = (blok, ctx) => {
  let beurt = 0;
  const gevonden = new Set<string>();
  let timer: number | undefined;
  let fase: Fase = "zoek";

  const scherm = oefenscherm(ctx, { figuren: "blij", klasse: "blok-groep blok-bultjes", doel: "", figuurHoogte: 150, enterPlaats: "opdracht" });
  const kaartjes = new Map(BULTJES.map((code) => [code, el("div", { class: "bult-kaart kleur-blauw", "aria-hidden": "true" })]));
  // De zin van de beurt ("Gevonden!", "Handen in je schoot", "Ogen dicht. Zoek
  // de bultjes.") met het cijfer van het aftellen eronder. Allebei staan ze er
  // van bij het begin, met een vaste plek en een vaste maat: er verspringt
  // niets als de tekst wisselt (K20).
  const zin = el("p", { class: "bult-zin zacht onzichtbaar", "aria-live": "polite" }, " ");
  const cijfer = el("p", { class: "bult-cijfer zacht onzichtbaar", "aria-hidden": "true" }, " ");
  const melding = maakMelding();
  scherm.veld.append(el("div", { class: "bult-kaartjes" }, ...kaartjes.values()), el("div", { class: "bult-beurt" }, zin, cijfer), melding.element);
  scherm.zetOpdracht(blok.tekst ?? "");
  scherm.voortgang.zetBalk(0, blok.aantal);
  // De getekende handen tonen de twee wijsvingers in kleur.
  ctx.handen.toon(["linkerwijs", "rechterwijs"]);

  function zetZin(tekst: string): void {
    zin.textContent = tekst;
    toon(zin);
  }

  /** Het aftellen: elk cijfer een seconde, op dezelfde plek. Daarna de volgende beurt. */
  function telAf(i: number): void {
    if (i >= blok.aftellen.length) {
      nieuweBeurt();
      return;
    }
    if (i === 0) {
      // De handen gaan weg: de kaartjes en de toetsen doven.
      gevonden.clear();
      for (const k of kaartjes.values()) k.classList.remove("aan");
      ctx.toetsenbord.doof();
      zetZin(blok.handenWeg);
      ctx.zeg(blok.handenWeg);
    }
    cijfer.textContent = blok.aftellen[i];
    toon(cijfer);
    ctx.zeg(blok.aftellen[i], true);
    timer = window.setTimeout(() => telAf(i + 1), STAP_MS);
  }

  function nieuweBeurt(): void {
    fase = "zoek";
    toon(cijfer, false);
    melding.verberg();
    ctx.toetsenbord.markeer([]);
    zetZin(blok.opnieuw);
    ctx.zeg(blok.opnieuw, true);
  }

  return {
    opToets(e) {
      if (fase === "klaar") {
        if (e.key === "Enter" && !e.repeat) ctx.volgende();
        return;
      }
      if (!isAanslag(e)) return;
      if (fase === "rust") {
        // De toets telt niet, en het aftellen loopt gewoon verder.
        melding.toon(blok.teVroeg);
        return;
      }
      if (!BULTJES.includes(e.code)) {
        ctx.toetsenbord.markeer(BULTJES.filter((c) => !gevonden.has(c)));
        melding.toon(blok.fout);
        return;
      }
      gevonden.add(e.code);
      kaartjes.get(e.code)!.classList.add("aan");
      // De bultjes blijven branden tot ze allebei gevonden zijn.
      ctx.toetsenbord.lichtOp(e.code, true);
      ctx.toetsenbord.markeer([]);
      melding.verberg();
      if (gevonden.size < BULTJES.length) return;

      beurt++;
      scherm.voortgang.zetBalk(beurt, blok.aantal);
      if (beurt < blok.aantal) {
        fase = "rust";
        zetZin(blok.gevonden);
        ctx.zeg(blok.gevonden);
        timer = window.setTimeout(() => telAf(0), STAP_MS);
        return;
      }
      // Het slot, zonder aftellen: de bultjes blijven blauw, Fien en Jef zeggen
      // waar "thuis" is, en de getekende handen tonen alle vingers in kleur.
      fase = "klaar";
      toon(zin, false);
      ctx.handen.toon(ALLE_VINGERS);
      scherm.zetFiguren("duim");
      scherm.zetDoel(blok.slot, false);
      scherm.verbergOpdracht();
      ctx.zeg(blok.slot);
      scherm.toonEnter();
    },
    opruimen() {
      clearTimeout(timer);
      ctx.toetsenbord.doof();
    },
  };
};
