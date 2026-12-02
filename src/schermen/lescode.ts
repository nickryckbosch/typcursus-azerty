// Het scherm om de lescode te typen (projectdocument 34): in de stand "woord"
// gaat een les open met het woord van de leerkracht. Het kind typt het woord
// en drukt op Enter.
//
// - Geen klok, geen punten, niets telt mee voor de metingen: het is geen oefening.
// - Een verkeerd woord: rustig "Dat is niet het woord. Kijk nog eens op het
//   bord." Niets wordt rood, niets schudt (K16). Het woord blijft staan; de
//   volgende letter begint een nieuw woord.
// - Het woord van een latere les: "Die les komt later." De volgorde blijft.
// - Het schermtoetsenbord blijft in beeld en toont de toets die het kind drukt:
//   het mag kijken. Het wijst niets aan: het woord komt van de leerkracht.
// - Alles heeft een vaste plaats: het vak, de melding en de knop staan er van
//   bij het begin (K20).

import type { App, Scherm } from "../app";
import { lesNaam, t } from "../content";
import type { Les } from "../content/types";
import { toetsVoorCode } from "../logica/indeling";
import { openMetLescode } from "../logica/voortgang";
import { el } from "../weergave/dom";
import { samen } from "../weergave/figuren";
import { maakHanden } from "../weergave/handen";
import { kop } from "../weergave/kop";
import { tekstMetToetsen } from "../weergave/tekst";
import { maakToetsenbord } from "../weergave/toetsenbord";

export function lescodeScherm(app: App, les: Les, wortel: HTMLElement): Scherm {
  const vorige = app.lessen[app.lessen.indexOf(les) - 1];
  const toetsenbord = maakToetsenbord(vorige?.geleerdeToetsen ?? []);
  const handen = maakHanden(t("hand.links"), t("hand.rechts"));
  const naam = lesNaam(les.id);
  const klein = lesNaam(les.id, true);
  let getypt = "";
  let nieuwWoord = false;
  let open = false;

  const letters = el("span", { class: "lescode-letters" });
  const vak = el("div", { class: "lescode-vak", "aria-live": "polite" }, letters, el("span", { class: "lescode-streep", "aria-hidden": "true" }));
  const opdracht = el("p", { class: "lescode-opdracht" }, ...tekstMetToetsen(t("lescode.opdracht")));
  const melding = el("p", { class: "lescode-melding onzichtbaar", "aria-live": "polite" }, " ");
  const ballon = el("p", { class: "ballon staart-links lescode-ballon" }, t("lescode.vraag", { les: klein }));
  const start = el(
    "button",
    { class: "knop knop-hoofd knop-verder onzichtbaar", type: "button", tabindex: "-1", onclick: () => app.naarLes(les) },
    el("span", {}, t("lescode.start")),
    el("span", { class: "toets-in-tekst", "aria-hidden": "true" }, t("toets.enter")),
  );

  wortel.append(
    el(
      "div",
      { class: "scherm scherm-les scherm-lescode" },
      kop(app, t("lescode.kop", { les: naam })),
      el(
        "main",
        { class: "podium" },
        el(
          "section",
          { class: "blok blok-lescode" },
          el("div", { class: "lescode-wie" }, el("div", { class: "figuren" }, samen("zwaaien", 190)), ballon),
          el("div", { class: "lescode-typ" }, opdracht, vak, melding, start),
        ),
      ),
      el("p", { class: "hulpregel leeg" }),
      el("footer", { class: "typzone" }, el("div", { class: "typzone-rij" }, handen.links, toetsenbord.element, handen.rechts)),
    ),
  );

  function toon(): void {
    letters.textContent = getypt;
    vak.classList.toggle("is-leeg", getypt === "");
  }
  function zeg(tekst: string | null): void {
    melding.textContent = tekst ?? " ";
    melding.classList.toggle("onzichtbaar", tekst === null);
  }
  toon();

  return {
    opToets(e) {
      if (e.repeat || e.ctrlKey || e.altKey || e.metaKey) return;
      if (open) {
        if (e.key === "Enter") app.naarLes(les);
        return;
      }
      if (e.key === "Enter") {
        if (getypt === "") return;
        // Vanaf de les na Shift kan het woord een hoofdletter hebben ("Fien", les 15):
        // dan telt de hoofdletter mee. Een woord in kleine letters blijft zoals het was.
        const metHoofdletter = les.lescode !== undefined && les.lescode !== les.lescode.toLowerCase();
        const woord = metHoofdletter ? getypt.trim() : getypt.trim().toLowerCase();
        if (woord === les.lescode) {
          open = true;
          openMetLescode(app.voortgang, les.id);
          app.bewaar();
          vak.classList.add("is-juist");
          opdracht.classList.add("onzichtbaar");
          zeg(null);
          ballon.textContent = t("lescode.juist", { les: naam });
          start.classList.remove("onzichtbaar");
          toetsenbord.toonEnter(true);
          return;
        }
        // Het woord van een latere les opent niets: de volgorde blijft.
        const later = app.lessen.some((l) => l.id > les.id && l.lescode === woord);
        // Het juiste woord, maar zonder de hoofdletter: "Met een hoofdletter."
        const zonderHoofdletter = metHoofdletter && woord.toLowerCase() === les.lescode!.toLowerCase();
        zeg(t(zonderHoofdletter ? "lescode.hoofdletter" : later ? "lescode.later" : "lescode.fout"));
        nieuwWoord = true;
        return;
      }
      if (e.key === "Backspace") {
        getypt = nieuwWoord ? "" : getypt.slice(0, -1);
        nieuwWoord = false;
        zeg(null);
        toon();
        return;
      }
      const toets = toetsVoorCode(e.code);
      if (!toets || e.key.length !== 1 || e.key === " ") return;
      if (nieuwWoord) {
        getypt = "";
        nieuwWoord = false;
        zeg(null);
      }
      if (getypt.length >= 12) return;
      getypt += e.key;
      toetsenbord.lichtOp(e.code);
      toon();
    },
  };
}
