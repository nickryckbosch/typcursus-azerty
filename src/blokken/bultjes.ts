// De bultjes (les 0, stap 7; projectdocument 44): het kind voelt met de
// wijsvingers de twee bultjes en drukt ze allebei in. Eerst een keer met open
// ogen (veld "eerst"): het schermtoetsenbord wijst de twee toetsen aan (eerst
// tonen, dan doen). Daarna drie keer met de ogen dicht; tussenin gaan de
// handen in de schoot.
//
// - De app kijkt naar de toetscodes KeyF en KeyJ: de twee toetsen met een
//   bultje, los van de indeling. De letters f en j worden hier niet genoemd:
//   dat doet les 1.
// - Twee kaartjes met een bultje (zonder letter) worden blauw, de kleur van de
//   wijsvinger, als de toets ingedrukt is. Op het schermtoetsenbord blijven de
//   twee toetsen branden tot ze allebei gevonden zijn.
// - Een andere toets: "Nog niet. Voel over de woonkamer.", en de twee toetsen
//   lichten op het schermtoetsenbord op. De app wacht.
// - Tussen twee beurten telt de app af (docs/beslissingen.md, 12y): een seconde
//   "Gevonden!", dan "Handen in je schoot." met eronder 3, 2, 1 (elk een
//   seconde), dan "Ogen dicht. Zoek de bultjes.". Die laatste zin blijft staan
//   tot het kind de twee bultjes gevonden heeft.
// - Tijdens "Gevonden!" en het aftellen is de opdracht bovenaan weg (haar
//   plaats blijft even groot); na het aftellen komt ze terug. Een scherm zegt
//   een ding tegelijk (projectdocument 71, N1; docs/beslissingen.md, 51).
// - Een toets tijdens "Gevonden!" of het aftellen telt niet en er verschijnt
//   niets: het aftellen blijft staan en loopt verder. (Vroeger stond er "Eerst je
//   handen in je schoot." onder "Handen in je schoot.": dezelfde zin twee keer.)
//   Dat is een bewuste uitzondering op "een aanslag gaat nooit verloren"
//   (12d): de handen moeten hier net even van het toetsenbord.
// - Na de laatste beurt, zonder slotzin in de lesdata (zo is het in Start):
//   een seconde "Gevonden!", en dan gaat het blok vanzelf naar de volgende
//   stap, "Vingers thuis" (blokken/thuis.ts; docs/beslissingen.md, punt 31).
//   De wijsvingers blijven zo op de bultjes liggen.
// - Met een slotzin in de lesdata sluit het blok zelf af (pull request 40):
//   Fien en Jef samen in het midden, alle vingers in kleur en alle
//   thuistoetsen in de kleur van hun vinger, met de knop Verder.

import type { BultjesBlok } from "../content/types";
import { t } from "../content";
import { thuistoets, type Vinger } from "../logica/indeling";
import { el } from "../weergave/dom";
import type { BlokFunctie } from "./context";
import { isAanslag, maakMelding } from "./melding";
import { oefenscherm, slotscherm, toon } from "./oefenscherm";

const BULTJES = ["KeyF", "KeyJ"];
/** zo lang blijft "Gevonden!" staan, en zo lang blijft elk cijfer van het aftellen staan */
export const STAP_MS = 1000;
/** thuis: de wijsvingers op de bultjes, de andere vingers ernaast, de duimen op de spatiebalk */
export const ALLE_VINGERS: Vinger[] = [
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
/** de toetsen waar de vingers thuis liggen: de woonkamer zonder g en h, en de spatiebalk */
export const THUISTOETSEN: string[] = [
  ...ALLE_VINGERS.flatMap((v) => (v === "duim" ? [] : [thuistoets(v)!.code])),
  "Space",
];

/** zoek: het kind zoekt de bultjes; rust: "Gevonden!" en het aftellen, toetsen tellen niet */
type Fase = "zoek" | "rust" | "klaar";

export const bultjes: BlokFunctie<BultjesBlok> = (blok, ctx) => {
  // Met "eerst": een beurt met open ogen voor de beurten met de ogen dicht.
  let open = blok.eerst !== undefined;
  const totaal = blok.aantal + (open ? 1 : 0);
  let beurt = 0;
  const gevonden = new Set<string>();
  let timer: number | undefined;
  let fase: Fase = "zoek";

  const scherm = oefenscherm(ctx, { figuren: "blij", klasse: "blok-groep blok-bultjes", doel: "", figuurHoogte: 150, enterPlaats: "opdracht" });
  const kaartjes = new Map(BULTJES.map((code) => [code, el("div", { class: "bult-kaart kleur-blauw", "aria-hidden": "true" })]));
  // De zin van de beurt ("Gevonden!", "Handen in je schoot.", "Ogen dicht. Zoek
  // de bultjes.") met het cijfer van het aftellen eronder. Allebei staan ze er
  // van bij het begin, met een vaste plek en een vaste maat: er verspringt
  // niets als de tekst wisselt (K20).
  const zin = el("p", { class: "bult-zin zacht onzichtbaar", "aria-live": "polite" }, " ");
  const cijfer = el("p", { class: "bult-cijfer zacht onzichtbaar", "aria-hidden": "true" }, " ");
  const melding = maakMelding();
  scherm.veld.append(el("div", { class: "bult-kaartjes" }, ...kaartjes.values()), el("div", { class: "bult-beurt" }, zin, cijfer), melding.element);
  scherm.zetOpdracht(blok.eerst?.tekst ?? blok.tekst ?? "");
  scherm.voortgang.zetBalk(0, totaal);
  // Met open ogen: het schermtoetsenbord wijst de twee toetsen met een bultje aan (eerst tonen, dan doen).
  if (open) ctx.toetsenbord.markeer(BULTJES);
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
      // Na de beurt met open ogen: de opdracht van de beurten met de ogen dicht.
      if (open) {
        open = false;
        scherm.zetOpdracht(blok.tekst ?? "", false);
      }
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
    scherm.toonOpdracht();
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
      // Tijdens "Gevonden!" en het aftellen telt een toets niet: het aftellen loopt gewoon verder.
      if (fase === "rust") return;
      if (!BULTJES.includes(e.code)) {
        ctx.toetsenbord.markeer(BULTJES.filter((c) => !gevonden.has(c)));
        if (open) ctx.toetsenbord.benadruk();
        melding.toon(open ? blok.eerst!.fout : blok.fout);
        return;
      }
      gevonden.add(e.code);
      kaartjes.get(e.code)!.classList.add("aan");
      // De bultjes blijven branden tot ze allebei gevonden zijn.
      ctx.toetsenbord.lichtOp(e.code, true);
      // Met open ogen blijft de andere toets aangewezen tot ze ook gevonden is.
      ctx.toetsenbord.markeer(open ? BULTJES.filter((c) => !gevonden.has(c)) : []);
      melding.verberg();
      if (gevonden.size < BULTJES.length) return;

      beurt++;
      scherm.voortgang.zetBalk(beurt, totaal);
      if (beurt < totaal) {
        fase = "rust";
        scherm.verbergOpdracht();
        zetZin(blok.gevonden);
        ctx.zeg(blok.gevonden);
        timer = window.setTimeout(() => telAf(0), STAP_MS);
        return;
      }
      // Het slot, zonder aftellen: Fien en Jef samen in het midden zeggen waar
      // "thuis" is, de getekende handen tonen alle vingers in kleur en alle
      // thuistoetsen branden in de kleur van hun vinger. Enter gaat verder
      // (hierboven); de knop krijgt geen focus, zodat een spatie hem niet kiest.
      if (blok.slot === undefined) {
        // Zonder slotzin: "Gevonden!", en dan vanzelf naar "Vingers thuis". De
        // wijsvingers blijven zo op de bultjes liggen.
        fase = "rust";
        scherm.verbergOpdracht();
        zetZin(blok.gevonden);
        ctx.zeg(blok.gevonden);
        ctx.later(() => ctx.volgende(), STAP_MS);
        return;
      }
      fase = "klaar";
      ctx.podium.replaceChildren();
      slotscherm(ctx, {
        figuren: "duim",
        zin: blok.slot,
        knoppen: [{ tekst: t("knop.verder"), actie: () => ctx.volgende(), enter: true }],
        toetsenbord: true,
        klasse: "blok-thuis",
      });
      ctx.handen.toon(ALLE_VINGERS);
      ctx.toetsenbord.markeer([]);
      for (const code of THUISTOETSEN) ctx.toetsenbord.lichtOp(code, true);
    },
    opruimen() {
      clearTimeout(timer);
      ctx.toetsenbord.doof();
    },
  };
};
