// Een strook van de strip (projectdocument 39, V8 en V11): twee of drie prenten
// naast elkaar, op albumpapier, zonder toetsenbord. De prenten hebben zelf geen
// tekst: het vertelkader en de tekstballonnen zet de app erbij (projectdocument
// 37, T7), zodat de tekst leesbaar, aanpasbaar en voor te lezen is.
// Er beweegt niets (K16). Verder gaan: de knop Verder of Enter.
//
// Het wek-vak (V9): een prent van de strook kan een machine tonen. Zolang ze
// slaapt, is ze grijs en staat de knop "Wek de machine" in de prent: Enter gaat
// dan naar het spel. Is ze wakker, dan staat ze in kleur en gaat Enter gewoon
// verder; "Wek nog eens" blijft een tweede knop.
//
// Een vak zonder prent: in het verhaal staat daar de beschrijving van wat er
// moet komen, zodat het verhaal al te lezen is voor de prenten er zijn
// (projectdocument 47). In een les blijft zo'n vak leeg (projectdocument 07).
//
// Wat de app nog op een prent zet (projectdocument 50): een opschrift (tekst op
// een kaartje of een strookje in het verhaal, op een stukje papier), en de drie
// noten in de wind van hoofdstuk 1 (projectdocument 49, R19).

import { VERHAAL, t } from "../content";
import type { StripBlok, StripPrent } from "../content/types";
import { machineVan, wakkerOp } from "../logica/verhaal";
import { el, svg } from "../weergave/dom";
import { machineprent, stripprent } from "../weergave/prenten";
import type { BlokContext, BlokFunctie } from "./context";
import { oefenscherm } from "./oefenscherm";

/** Hoe hoog de drie noten in de wind staan: zoals de eerste drie noten van het lied (weergave/verhaal.ts). */
const WINDNOTEN = [
  { x: 14, y: 30 },
  { x: 50, y: 12 },
  { x: 86, y: 22 },
];

/**
 * De drie noten in de wind (projectdocument 49, R19): klein, in de lucht van de
 * prent. Ze staan stil: er beweegt niets (K16).
 */
function maakWindnoten(plek: NonNullable<StripPrent["noten"]>): SVGSVGElement {
  return svg(
    "svg",
    { class: "strip-noten", viewBox: "0 0 100 50", style: `left:${plek.x}%;top:${plek.y}%;width:${plek.breedte}%`, "aria-hidden": "true" },
    ...WINDNOTEN.map(({ x, y }) =>
      svg(
        "g",
        { class: "windnoot" },
        svg("ellipse", { cx: x, cy: y + 14, rx: 5.6, ry: 4, transform: `rotate(-18 ${x} ${y + 14})` }),
        svg("path", { d: `M${x + 5} ${y + 13}V${y - 6}` }),
      ),
    ),
  );
}

function maakPrent(prent: StripPrent, schets: boolean): HTMLElement {
  const beeld = stripprent(prent.prent, prent.beschrijving);
  const beschrijving = !beeld && schets ? el("p", { class: "strip-schets" }, prent.beschrijving) : null;
  // Tekst op een voorwerp (een kaartje, een strookje): de app zet ze op een stukje papier.
  const opschrift = prent.opschrift ? el("p", { class: "strip-opschrift" }, prent.opschrift) : null;
  const noten = prent.noten ? maakWindnoten(prent.noten) : null;
  const teksten = el(
    "div",
    { class: "strip-teksten" },
    prent.vertel ? el("p", { class: "strip-vertel" }, prent.vertel) : null,
    ...(prent.ballonnen ?? []).map((b) => el("p", { class: `strip-ballon strip-ballon-${b.wie}` }, b.tekst)),
  );
  return el("figure", { class: beeld ? "strip-prent" : "strip-prent is-leeg" }, beeld ?? beschrijving, noten, opschrift, teksten);
}

/**
 * Het wek-vak: de machine, grijs of in kleur, met eronder wat er aan de hand is
 * en de knop. Zonder prent staat in het verhaal de beschrijving in het vak.
 */
function maakWekvak(prent: StripPrent, ctx: BlokContext, schets: boolean): HTMLElement | null {
  const machine = machineVan(VERHAAL, prent.machine);
  if (!machine) return null;
  const wakker = wakkerOp(ctx.app.voortgang, machine.id) > 0;
  const beeld = machineprent(machine.prent, prent.beschrijving);
  const knop = wakker
    ? el("button", { class: "knop knop-tweede", type: "button", onclick: () => ctx.volgende() }, t("machine.wekOpnieuw"))
    : el(
        "button",
        { class: "knop knop-hoofd knop-verder", type: "button", onclick: () => ctx.volgende() },
        el("span", {}, t("machine.wek")),
        el("span", { class: "toets-in-tekst", "aria-hidden": "true" }, t("toets.enter")),
      );
  return el(
    "figure",
    { class: `strip-prent wek-vak ${wakker ? "is-wakker" : "is-slaapt"}` },
    el("div", { class: "wek-beeld" }, beeld ?? (schets ? el("p", { class: "strip-schets wek-schets" }, prent.beschrijving) : null)),
    el(
      "figcaption",
      { class: "wek-balk" },
      el("div", { class: "wek-tekst" }, el("strong", {}, wakker ? machine.wakker : machine.stil), wakker ? null : el("span", {}, machine.vraag)),
      knop,
    ),
  );
}

/** De tekst van een strook zoals hij voorgelezen wordt: prent per prent, eerst het vertelkader. */
export function voorleestekst(blok: StripBlok): string {
  return blok.prenten
    .flatMap((p) => {
      const machine = machineVan(VERHAAL, p.machine);
      return [p.vertel, ...(p.ballonnen ?? []).map((b) => b.tekst), p.opschrift, machine?.stil, machine?.vraag];
    })
    .filter(Boolean)
    .join(" ");
}

export const strip: BlokFunctie<StripBlok> = (blok, ctx) => {
  // Er valt niets te typen: het toetsenbord is weg en de strook vult de kaart.
  ctx.toonToetsenbord(false);
  const scherm = oefenscherm(ctx, { opbouw: "midden", klasse: "blok-strip" });
  scherm.veld.append(
    el("div", { class: `stripstrook stripstrook-${blok.prenten.length}` }, ...blok.prenten.map((p) => (p.machine ? maakWekvak(p, ctx, blok.schets === true) : null) ?? maakPrent(p, blok.schets === true))),
  );
  // Slaapt de machine van deze strook nog, dan is "Wek de machine" de enige knop:
  // Enter gaat naar het spel. Anders: de gewone knop Verder, die het spel overslaat
  // en naar de slotstrook gaat (naWekken), of naar het einde als er geen is.
  const machines = blok.prenten.map((p) => machineVan(VERHAAL, p.machine)).filter((m) => m !== undefined);
  const slaapt = machines.some((m) => wakkerOp(ctx.app.voortgang, m.id) === 0);
  const naMachine = () => {
    const spel = ctx.indexVan("machine");
    if (machines.length > 0 && spel > ctx.blokNummer()) ctx.gaNaar(spel + 1);
    else ctx.volgende();
  };
  if (slaapt) ctx.toetsenbord.toonEnter(true);
  else scherm.toonEnter(naMachine);
  ctx.zeg(voorleestekst(blok));
  return {
    opToets(e) {
      if (e.key !== "Enter" || e.repeat) return;
      if (slaapt) ctx.volgende();
      else naMachine();
    },
  };
};
