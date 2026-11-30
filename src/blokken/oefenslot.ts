// Het slotscherm van een beurt op de oefenpagina (docs/beslissingen.md, punt 26;
// docs/stijlgids.md, deel 14): links Fien en Jef samen (trots), rechts "Goed
// geoefend!", hoe lang het kind oefende, de drie bolletjes "Deze week extra
// geoefend" en twee knoppen.
//
// Er staat nooit iets over wat slechter ging: alleen, als het zo is, welke
// moeilijke letter beter ging dan de vorige keer. Geen sterren en geen
// snelheid: extra oefenen telt niet mee voor de les.

import { t } from "../content";
import { OEFENEN } from "../logica/instellingen";
import { el } from "../weergave/dom";
import { samen } from "../weergave/figuren";
import { opsomming } from "../weergave/tekst";
import type { BlokContext } from "./context";

export interface OefenSlotOpties {
  /** hoe lang het kind actief oefende, in hele minuten */
  minuten: number;
  /** de moeilijke letters die beter gingen dan de vorige keer; leeg: geen zin */
  beter: string[];
  /** hoeveel bolletjes van deze week vol zijn (0 tot 3) */
  bolletjes: number;
  /** "Nog 5 minuten" */
  nogMinuten: number;
  opNog(): void;
  opTerug(): void;
}

export function oefenSlot(ctx: BlokContext, opties: OefenSlotOpties): void {
  ctx.toonToetsenbord(false);
  const zin = t("oefenen.slotTijd", { minuten: opties.minuten });
  const beter =
    opties.beter.length === 0 ? null : t(opties.beter.length === 1 ? "oefenen.beter1" : "oefenen.beter2", { letters: opsomming(opties.beter) });
  const nog = el("button", { class: "knop knop-hoofd", type: "button", onclick: () => opties.opNog() }, t("oefenen.nog5", { minuten: opties.nogMinuten }));
  const terug = el("button", { class: "knop knop-tweede", type: "button", onclick: () => opties.opTerug() }, t("oefenen.terug"));
  ctx.podium.append(
    el(
      "section",
      // "blok-slot": een spatie of een ingehouden Enter van de laatste regel kiest hier geen knop (app.ts).
      { class: "blok blok-slot oefenslot" },
      el("div", { class: "oefenslot-prent" }, samen("trots", 400)),
      el(
        "div",
        { class: "oefenslot-tekst" },
        el("h2", { class: "oefenslot-titel" }, t("oefenen.slotTitel")),
        el("p", { class: "oefenslot-zin" }, zin),
        beter ? el("p", { class: "oefenslot-zin oefenslot-beter" }, beter) : null,
        el(
          "div",
          { class: "oefenslot-week" },
          el("p", { class: "oefen-label" }, t("oefenen.week")),
          el(
            "div",
            { class: "week-bolletjes", role: "img", "aria-label": t("oefenen.weekTeller", { aantal: opties.bolletjes, totaal: OEFENEN.bolletjes }) },
            ...Array.from({ length: OEFENEN.bolletjes }, (_, i) => el("span", { class: i < opties.bolletjes ? "week-bolletje vol" : "week-bolletje" })),
          ),
        ),
        el("div", { class: "knoppen even-breed oefenslot-knoppen" }, nog, terug),
      ),
    ),
  );
  ctx.zeg([t("oefenen.slotTitel"), zin, beter].filter(Boolean).join(" "));
  // De focus komt pas na een korte tijd, zoals op elk slotscherm: een Enter die
  // nog bij de laatste regel hoorde, kiest zo geen knop voor het kind het scherm zag.
  ctx.later(() => nog.focus(), 700);
}
