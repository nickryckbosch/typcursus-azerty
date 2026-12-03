// De reispas, na het slot van rustpunt 4 (projectdocument 67, mock-up scherm 5;
// docs/beslissingen.md, 49). Twee stappen in dezelfde kaart:
//
// 1. Het kind typt zijn naam, met een hoofdletter: het eerste echte gebruik van
//    Shift. Begint de naam met een kleine letter, dan zegt de app rustig "Je
//    naam begint met een hoofdletter." Er wordt niets rood (K16).
// 2. De reispas: de naam, drie regels, vier stempels, de datum en een lijn voor
//    de juf of meester. Met de knoppen "Naar de lessen" en "Naam verbeteren".
//
// - Geen cijfer, geen tempo, geen sterren: elk kind dat rustpunt 4 afwerkt,
//   krijgt de reispas.
// - De naam staat in een echt invoerveld: zo werken ook letters met een trema
//   of een accent (Zoë, André). De naam blijft op het toestel.
// - Heeft het kind al een reispas (het opent ze opnieuw vanaf het startscherm),
//   dan staat ze er meteen.
// - Afdrukken doet de juf of meester, op het leerkrachtscherm.
// - "Naar de lessen" kies je met de muis of een tik, zoals op een slotscherm:
//   een Enter na de naam slaat de reispas niet over (projectdocument 70).

import { t } from "../content";
import type { ReispasBlok } from "../content/types";
import { datumNu } from "../logica/metingen";
import { REISPAS, naamFout, netteNaam } from "../logica/reispas";
import { teltAlsTeken } from "../logica/typen";
import { el } from "../weergave/dom";
import { samen } from "../weergave/figuren";
import { reispasKaart } from "../weergave/reispas";
import type { BlokFunctie } from "./context";
import { alleenMuis } from "./oefenscherm";

export const reispas: BlokFunctie<ReispasBlok> = (_blok, ctx) => {
  const { app } = ctx;
  ctx.toonToetsenbord(false);

  const ballon = el("p", { class: "ballon staart-onder reispas-ballon" });
  const naast = el("div", { class: "reispas-naast" });
  const knoppen = el("div", { class: "knoppen even-breed reispas-knoppen" });
  const melding = el("p", { class: "reispas-melding", "aria-live": "polite" }, " ");
  ctx.podium.append(
    el(
      "section",
      { class: "blok blok-reispas" },
      ballon,
      el("div", { class: "reispas-rij" }, el("div", { class: "figuren op-lijn" }, samen("trots", 250)), naast),
      knoppen,
      melding,
    ),
  );

  const enter = () => el("span", { class: "toets-in-tekst", "aria-hidden": "true" }, t("toets.enter"));
  let invoer: HTMLInputElement | null = null;
  /** de Enter die het invoerveld al afhandelde */
  let verwerkt: KeyboardEvent | null = null;

  function vraagNaam(): void {
    const veld = el("input", {
      class: "reispas-invoer",
      type: "text",
      maxlength: String(REISPAS.maxNaam),
      autocomplete: "off",
      autocapitalize: "off",
      spellcheck: "false",
      "aria-label": t("reispas.naamLabel"),
    });
    veld.value = app.voortgang.reispas?.naam ?? "";
    // Enter in het veld: klaar. (Met de focus in een invoerveld laat de app de toetsen aan de browser.)
    veld.addEventListener("keydown", (e) => {
      if (e.key === "Enter" && !e.repeat) {
        e.preventDefault();
        // Dezelfde Enter komt daarna nog bij de app aan: ze mag de reispas niet meteen weer sluiten.
        verwerkt = e;
        dienIn();
      }
    });
    veld.addEventListener("input", () => (melding.textContent = t("reispas.wis")));
    invoer = veld;
    ballon.textContent = t("reispas.vraag");
    naast.replaceChildren(veld);
    knoppen.replaceChildren(el("button", { class: "knop knop-hoofd knop-verder", type: "button", onclick: dienIn }, el("span", {}, t("reispas.klaar")), enter()));
    melding.textContent = t("reispas.wis");
    ctx.zeg(t("reispas.vraag"));
    // De focus komt na een korte tijd: een Enter die nog bij het vorige scherm hoorde, dient zo geen lege naam in.
    ctx.later(() => veld.focus(), 300);
  }

  function dienIn(): void {
    if (!invoer) return;
    const fout = naamFout(invoer.value);
    if (fout !== null) {
      melding.textContent = t(fout === "leeg" ? "reispas.leeg" : "reispas.hoofdletter");
      invoer.focus();
      return;
    }
    // De datum is die van de eerste keer; wie zijn naam verbetert, houdt ze.
    app.voortgang.reispas = { naam: netteNaam(invoer.value), datum: app.voortgang.reispas?.datum || datumNu() };
    app.bewaar();
    toonReispas();
  }

  function toonReispas(): void {
    const pas = app.voortgang.reispas;
    if (!pas) return vraagNaam();
    invoer = null;
    ballon.textContent = t("reispas.zin");
    naast.replaceChildren(reispasKaart(pas));
    const naarLessen = el("button", { class: "knop knop-hoofd", type: "button", onclick: alleenMuis(() => app.naarStart()) }, t("reispas.naarLessen"));
    knoppen.replaceChildren(naarLessen, el("button", { class: "knop knop-tweede", type: "button", onclick: alleenMuis(vraagNaam) }, t("reispas.naamVerbeteren")));
    melding.textContent = t("reispas.afdrukken");
    ctx.zeg(t("reispas.zin"));
  }

  if (app.voortgang.reispas) toonReispas();
  else vraagNaam();

  return {
    opToets(e) {
      if (e === verwerkt) return;
      // Het invoerveld heeft de focus niet (het kind klikte ernaast): de toets komt er toch in.
      if (invoer) {
        if (e.key === "Enter" && !e.repeat) return dienIn();
        if (teltAlsTeken(e) && invoer.value.length < REISPAS.maxNaam) {
          invoer.value += e.key;
          melding.textContent = t("reispas.wis");
        } else if (e.key === "Backspace") invoer.value = invoer.value.slice(0, -1);
        invoer.focus();
        return;
      }
      // Op de reispas zelf doet een toets niets: kiezen is klikken.
    },
  };
};
