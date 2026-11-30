// Het verhaal (proef; projectdocument 39, V7): een scherm naast de lessen.
//
//   +---------------------------------------------------------------+
//   |  De weg naar de stad                                          |
//   |  [1]....[2]....[3]....[4]....[5]....[6]....[7]                |  een omslag per hoofdstuk
//   |  +-----------------------------------------+---------------+  |
//   |  | prent | HOOFDSTUK 3 · NIEUW             | de machine    |  |  het gekozen hoofdstuk
//   |  |       | Iets op de weg  [Lees de strip] | van dit stuk  |  |
//   |  +-----------------------------------------+---------------+  |
//   |  Het lied van de stad   [ notenbalk ]                         |  een stukje per machine
//   +---------------------------------------------------------------+
//
// Regels: het verhaal staat rond de lessen, nooit erin (V1). Er beweegt niets
// en er start niets vanzelf (K16, K28): het kind kiest een hoofdstuk en drukt
// zelf op "Lees de strip". Een hoofdstuk gaat open na een les; een hoofdstuk
// zonder prenten staat er als "komt later".

import type { App, Scherm } from "../app";
import { VERHAAL, t } from "../content";
import type { Hoofdstuk } from "../content/types";
import { aantalStukjes, hoofdstukAanDeBeurt, machineVan, staatVan, STUKJES, wakkerOp, type HoofdstukStaat } from "../logica/verhaal";
import { el } from "../weergave/dom";
import { slotje, vinkje } from "../weergave/figuren";
import { kop, voorleesKnop } from "../weergave/kop";
import { machineprent, omslagprent } from "../weergave/prenten";
import { spreek } from "../weergave/spraak";
import { notenbalk, tandwiel } from "../weergave/verhaal";

/** Zoveel noten kent het kind al voor de eerste machine, en zoveel geeft elke machine erbij. */
const NOTEN_VOORAF = 3;
const NOTEN_PER_STUKJE = 4;

export function verhaalScherm(app: App, wortel: HTMLElement, gekozenId?: number): Scherm {
  const v = app.voortgang;
  const hoofdstukken = VERHAAL.hoofdstukken;
  const staat = (h: Hoofdstuk): HoofdstukStaat => staatVan(h, v);
  let gekozen = hoofdstukken.find((h) => h.id === gekozenId) ?? hoofdstukAanDeBeurt(VERHAAL, v) ?? hoofdstukken[0];

  // ---------- de weg: een omslag per hoofdstuk ----------

  function etiket(h: Hoofdstuk): HTMLElement {
    switch (staat(h)) {
      case "gelezen":
        return el("span", { class: "weg-staat is-gelezen" }, vinkje(14), t("verhaal.gelezen"));
      case "nieuw":
        return el("span", { class: "weg-staat" }, el("span", { class: "merkje-nieuw" }, t("verhaal.nieuw")));
      case "dicht":
        return el("span", { class: "weg-staat" }, slotje(13), t("verhaal.naLes", { nummer: h.naLes }));
      default:
        return el("span", { class: "weg-staat" }, t("verhaal.later"));
    }
  }

  const weg = el("ol", { class: "weg" });
  const paneel = el("section", { class: "hoofdstuk-paneel", "aria-live": "polite" });

  function tekenWeg(): void {
    weg.replaceChildren(
      ...hoofdstukken.map((h) => {
        const prent = staat(h) === "later" || staat(h) === "dicht" ? undefined : omslagprent(h.omslag, "");
        return el(
          "li",
          { class: "weg-stap" },
          el(
            "button",
            {
              class: `weg-knop is-${staat(h)}`,
              type: "button",
              "aria-pressed": String(h === gekozen),
              onclick: () => kies(h, true),
            },
            el(
              "span",
              { class: prent ? "weg-omslag" : "weg-omslag is-leeg" },
              prent ?? null,
              // Het tandwiel: in dit hoofdstuk staat een machine. Vol als ze wakker is.
              h.machine ? el("span", { class: `weg-machine ${wakkerOp(v, h.machine) > 0 ? "is-wakker" : ""}` }, tandwiel(22)) : null,
            ),
            el("span", { class: "weg-titel" }, t("verhaal.nummerTitel", { nummer: h.id, titel: h.titel })),
            etiket(h),
          ),
        );
      }),
    );
  }

  // ---------- het gekozen hoofdstuk ----------

  function machineKaart(h: Hoofdstuk): HTMLElement | null {
    const machine = machineVan(VERHAAL, h.machine);
    if (!machine) return null;
    const niveau = wakkerOp(v, machine.id);
    const prent = machineprent(machine.prent, "");
    return el(
      "aside",
      { class: `machine-kaart ${niveau > 0 ? "is-wakker" : "is-slaapt"}` },
      el("div", { class: "machine-kaart-boven" }, el("span", { class: "machine-rond" }, prent ?? null), el(
        "div",
        {},
        el("h3", {}, niveau > 0 ? machine.wakker : machine.slaapt),
        el("p", {}, t(niveau > 0 ? "verhaal.machineWakkerUitleg" : "verhaal.machineUitleg")),
      )),
      // Drie tandwielen: zo moeilijk wekte je ze al (zoals de sterren bij een les).
      el(
        "div",
        { class: "machine-kaart-onder", role: "img", "aria-label": `${niveau} / 3` },
        ...[1, 2, 3].map((n) => tandwiel(20, n <= niveau ? "is-vol" : "is-leeg")),
      ),
    );
  }

  function tekenPaneel(): void {
    const h = gekozen;
    const s = staat(h);
    const open = s === "gelezen" || s === "nieuw";
    const prent = open ? omslagprent(h.omslag, "") : undefined;
    const label = s === "nieuw" ? `${t("verhaal.hoofdstuk", { nummer: h.id })} · ${t("verhaal.nieuw")}` : t("verhaal.hoofdstuk", { nummer: h.id });
    const zin = open ? (h.zin ?? "") : s === "dicht" ? t("verhaal.dichtUitleg", { nummer: h.naLes }) : t("verhaal.laterUitleg");
    const kaart = open ? machineKaart(h) : null;
    paneel.replaceChildren(
      el("div", { class: prent ? "paneel-prent" : "paneel-prent is-leeg" }, prent ?? (s === "dicht" ? slotje(34) : null)),
      el(
        "div",
        { class: "paneel-tekst" },
        el("p", { class: "paneel-label" }, label),
        el("h2", {}, h.titel),
        el("p", { class: "paneel-zin" }, zin),
        open
          ? el(
              "button",
              { class: "knop knop-hoofd knop-verder knop-lees", type: "button", onclick: () => app.naarHoofdstuk(h) },
              el("span", {}, t(s === "gelezen" ? "verhaal.leesOpnieuw" : "verhaal.lees")),
              el("span", { class: "toets-in-tekst", "aria-hidden": "true" }, t("toets.enter")),
            )
          : null,
      ),
      ...(kaart ? [kaart] : []),
    );
  }

  /** De focus gaat naar "Lees de strip": Enter leest het gekozen hoofdstuk. Is het dicht, dan naar zijn omslag. */
  function zetFocus(): void {
    (paneel.querySelector<HTMLButtonElement>(".knop-lees") ?? weg.querySelector<HTMLButtonElement>('[aria-pressed="true"]'))?.focus();
  }

  function kies(h: Hoofdstuk, zelfGekozen: boolean): void {
    gekozen = h;
    tekenWeg();
    tekenPaneel();
    if (!zelfGekozen) return;
    spreek(t("verhaal.voorlees", { titel: h.titel, zin: paneel.querySelector(".paneel-zin")?.textContent ?? "" }));
    zetFocus();
  }

  // ---------- het lied van de stad ----------

  const stukjes = aantalStukjes(v);
  const lied = notenbalk(NOTEN_VOORAF + STUKJES * NOTEN_PER_STUKJE, NOTEN_VOORAF + stukjes * NOTEN_PER_STUKJE);

  wortel.append(
    el(
      "div",
      { class: "scherm scherm-verhaal" },
      kop(app, t("verhaal.titel"), voorleesKnop(app)),
      el(
        "main",
        { class: "kaart verhaal-kaart" },
        el("h2", { class: "verhaal-weg-titel" }, t("verhaal.weg")),
        weg,
        paneel,
        el(
          "section",
          { class: "lied" },
          el("div", { class: "lied-titel" }, el("h2", {}, t("verhaal.lied")), el("p", {}, t("verhaal.stukjes", { aantal: stukjes, totaal: STUKJES }))),
          el("div", { class: "lied-balk" }, lied.element),
          el("p", { class: "lied-uitleg" }, t("verhaal.liedUitleg")),
        ),
      ),
    ),
  );
  kies(gekozen, false);
  // De focus komt pas na een korte tijd (zoals op een slotscherm): een Enter die
  // nog bij het vorige scherm hoorde, start zo geen hoofdstuk voor het kind het zag.
  const focusTimer = window.setTimeout(zetFocus, 700);

  return {
    opruimen() {
      clearTimeout(focusTimer);
    },
    opToets(e) {
      const i = hoofdstukken.indexOf(gekozen);
      if (e.key === "ArrowRight" && i < hoofdstukken.length - 1) {
        e.preventDefault();
        kies(hoofdstukken[i + 1], true);
      } else if (e.key === "ArrowLeft" && i > 0) {
        e.preventDefault();
        kies(hoofdstukken[i - 1], true);
      }
      // Enter: de knop "Lees de strip" heeft de focus, de browser kiest hem zelf.
    },
  };
}
