// Zoek de toets: een letter verschijnt groot, het kind drukt de toets.
// Hier is de hulp altijd zichtbaar: toets en vinger lichten op.
//
// Bestaat het blok alleen uit de spatie ("Duim op de spatiebalk"; sinds de
// ombouw van les 0 gebruikt geen les dit nog, zie docs/beslissingen.md 12u), dan
// staat er een getekende lamp. Ze staat van bij het begin (uit) in beeld, op
// een vaste plek, en gaat zichtbaar aan: dan mag het kind drukken. Een doel,
// een voorwerp, een signaal: er komt geen kaart "spatie" meer bij. Drukt het
// kind te vroeg, dan verschijnt onder de lamp "Wacht op de lamp." (geen fout).
//
// Bij de spatie staat in de kaart een getekende spatiebalk in plaats van het
// woord "spatie": de spatie is geen letter.
//
// Met `metStart` (de eerste kaarten van een beurt op de oefenpagina, K28): de
// knop Start staat in het midden, op de plaats van de kaart, tot het kind op
// Start drukt; dan verschijnt de kaart op die plaats en loopt de tijd van de
// beurt. Tot 8 december 2026 stond er een lege kaart met de knop ernaast: een
// kaart zonder toets oogde vreemd (Nick: "Misschien startknop in het midden?";
// projectdocument 103, O7). De kaart en de knop staan op elkaar (.stapel): de
// zone heeft van bij het begin haar hoogte, er verspringt niets. Een toets voor
// de start geeft in de hulpregel "Druk eerst op Start."
//
// Een aanslag gaat nooit verloren: de volgende letter is geldig vanaf het
// moment dat de vorige juist getypt is, en op het einde gaat het blok meteen
// verder (geen wachttijd waarin toetsen genegeerd worden).

import type { ZoekToetsBlok } from "../content/types";
import { zoekReeks } from "../logica/reeksen";
import { nieuweOefening, teltAlsTeken, typ, volgendTeken } from "../logica/typen";
import { el } from "../weergave/dom";
import { t } from "../content";
import { lampMetWachtzin, lampTekening } from "../weergave/lamp";
import { tekenTonen } from "../weergave/tekens";
import type { BlokFunctie } from "./context";
import { oefenscherm, toon } from "./oefenscherm";

export const zoekToets: BlokFunctie<ZoekToetsBlok> = (blok, ctx) => {
  const reeks = zoekReeks(blok.toetsen, blok.nadruk, blok.aantal, Math.random, blok.begin);
  const oef = nieuweOefening(reeks.join(""));
  const metLamp = blok.toetsen.every((x) => x === " ");
  const metStart = blok.metStart === true;
  let lampAan = !metLamp;

  const scherm = oefenscherm(ctx, { klasse: "blok-zoek" });
  const letter = el("span", {});
  // De spatie is geen letter: in de kaart staat dan een getekende spatiebalk (zelfde kaartmaat).
  const spatiebalk = el("span", { class: "spatiebalk-tekening", role: "img", "aria-label": t("teken.spatie"), hidden: true });
  // De komma en de punt zijn klein: hun naam staat eronder in de kaart (les 15).
  const tekenNaam = el("small", { class: "grote-toets-naam" });
  const kaart = el("div", { class: "grote-toets" }, letter, spatiebalk, tekenNaam);
  const lamp = lampMetWachtzin(t("lamp.wacht"), () => scherm.element, metLamp ? scherm.enter : undefined);
  // Met Start (en zonder lamp): de knop Start staat in het midden, op de plaats van de kaart (projectdocument 103, O7).
  const startInHetMidden = metStart && !metLamp;
  if (startInHetMidden) {
    scherm.veld.append(el("div", { class: "stapel zoek-start" }, kaart, scherm.enter));
    toon(kaart, false);
  } else scherm.veld.append(metLamp ? lamp.element : kaart);
  // In de opdracht staat naast het woord "lamp" een klein beeldje van dezelfde lamp.
  scherm.zetOpdracht(blok.tekst ?? "", true, metLamp ? { lamp: () => lampTekening(true) } : {});

  function toonHuidig(): void {
    const teken = volgendTeken(oef);
    scherm.voortgang.zetBalk(oef.positie, reeks.length);
    if (teken === null) return;
    if (!gestart && metStart) {
      // Voor de start: de kaart staat er, leeg en onzichtbaar (de knop Start staat op haar plaats). Er licht nog niets op.
      letter.textContent = "";
      ctx.toonHulp(null);
      return;
    }
    const isSpatie = teken === " ";
    letter.textContent = isSpatie ? "" : tekenTonen(teken);
    tekenNaam.textContent = teken === "," ? t("teken.komma") : teken === "." ? t("teken.punt") : "";
    letter.hidden = isSpatie;
    spatiebalk.hidden = !isSpatie;
    if (metLamp) lamp.zetAan(lampAan);
    ctx.toonHulp(lampAan ? teken : null);
  }

  function zetLampAan(): void {
    lampAan = true;
    toonHuidig();
  }

  // Eerst lezen, dan starten (K28): de lamp gaat pas aan nadat het kind op
  // Start drukt (Enter of de knop). Zo kan het de opdracht eerst rustig lezen.
  let gestart = !metLamp && !metStart;
  function start(): void {
    if (gestart) return;
    gestart = true;
    scherm.verbergEnter();
    // De kaart verschijnt op de plaats van de knop.
    if (startInHetMidden) toon(kaart);
    ctx.opStart?.();
    if (!metLamp) {
      ctx.toonHulpzin(null);
      toonHuidig();
      return;
    }
    // Na Start wacht de lamp twee seconden: tijd om de duimen klaar te leggen
    // (test van 28 november: 0,9 seconde was te kort).
    ctx.later(zetLampAan, 1900);
  }
  if (metLamp || metStart) scherm.toonEnter(start, "start");
  toonHuidig();

  return {
    opToets(e) {
      if (!gestart) {
        // Een ingehouden Enter (nog van het vorige scherm) start een beurt met een tijd niet.
        if (e.key === "Enter") {
          if (!(metStart && e.repeat)) start();
        }
        // De spatiebalk voor de start: wel een reactie, maar de lamp komt pas na Start.
        else if (teltAlsTeken(e)) {
          if (metLamp) lamp.teVroeg(t("lamp.eerstStart"));
          else ctx.toonHulpzin(t("oefenen.eerstStart"));
        }
        return;
      }
      if (!teltAlsTeken(e)) return;
      if (!lampAan) {
        // Te vroeg: geen fout, maar wel een reactie, anders voelt de toets kapot.
        lamp.teVroeg();
        return;
      }
      // Streng (S6): in "Zoek de hoofdletter" telt alleen de Shift van de andere hand.
      const verwacht = volgendTeken(oef);
      if (blok.strengeShift && verwacht !== null && e.key === verwacht && ctx.andereShift?.(verwacht)) return;
      const { juist, klaar } = typ(oef, e.key, performance.now());
      if (!juist) {
        // Niets schudt: alleen de juiste toets en vinger lichten sterker op.
        ctx.toonFout(volgendTeken(oef), e.key);
        return;
      }
      // Een beurt met een tijd: is de tijd om, dan was dit de laatste kaart.
      if (klaar || ctx.tijdOm?.()) {
        ctx.bewaarPoging([oef]);
        ctx.volgende();
        return;
      }
      if (metLamp) {
        // De lamp gaat uit en na een korte, wisselende tijd weer aan.
        lampAan = false;
        toonHuidig();
        ctx.later(zetLampAan, 700 + Math.random() * 800);
      } else {
        toonHuidig();
        if (verwacht !== null && !blok.strengeShift) ctx.naJuist?.(verwacht);
        // Een nieuwe kaart: de letter verschijnt kort opnieuw. Zo zie je ook bij twee
        // keer dezelfde letter dat de vorige toets telde. Alleen visueel, er beweegt niets.
        letter.classList.remove("verschijnt");
        void letter.offsetWidth;
        letter.classList.add("verschijnt");
      }
    },
  };
};
