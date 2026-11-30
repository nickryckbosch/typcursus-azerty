// Een strook van de strip (projectdocument 39, V8 en V11): twee of drie prenten
// naast elkaar, op albumpapier, zonder toetsenbord. De prenten hebben zelf geen
// tekst: het vertelkader en de tekstballonnen zet de app erbij (projectdocument
// 37, T7), zodat de tekst leesbaar, aanpasbaar en voor te lezen is.
// Er beweegt niets (K16). Verder gaan: de knop Verder of Enter.

import type { StripBlok, StripPrent } from "../content/types";
import { el } from "../weergave/dom";
import { stripprent } from "../weergave/prenten";
import type { BlokFunctie } from "./context";
import { oefenscherm } from "./oefenscherm";

function maakPrent(prent: StripPrent): HTMLElement {
  const beeld = stripprent(prent.prent, prent.beschrijving);
  const teksten = el(
    "div",
    { class: "strip-teksten" },
    prent.vertel ? el("p", { class: "strip-vertel" }, prent.vertel) : null,
    ...(prent.ballonnen ?? []).map((b) => el("p", { class: `strip-ballon strip-ballon-${b.wie}` }, b.tekst)),
  );
  return el("figure", { class: beeld ? "strip-prent" : "strip-prent is-leeg" }, beeld ?? null, teksten);
}

/** De tekst van een strook zoals hij voorgelezen wordt: prent per prent, eerst het vertelkader. */
export function voorleestekst(blok: StripBlok): string {
  return blok.prenten
    .flatMap((p) => [p.vertel, ...(p.ballonnen ?? []).map((b) => b.tekst)])
    .filter(Boolean)
    .join(" ");
}

export const strip: BlokFunctie<StripBlok> = (blok, ctx) => {
  // Er valt niets te typen: het toetsenbord is weg en de strook vult de kaart.
  ctx.toonToetsenbord(false);
  const scherm = oefenscherm(ctx, { opbouw: "midden", klasse: "blok-strip" });
  scherm.veld.append(el("div", { class: `stripstrook stripstrook-${blok.prenten.length}` }, ...blok.prenten.map(maakPrent)));
  scherm.toonEnter();
  ctx.zeg(voorleestekst(blok));
  return {
    opToets(e) {
      if (e.key === "Enter") ctx.volgende();
    },
  };
};
