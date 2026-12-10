// Het verhaal (proef; projectdocument 39, V7): een scherm naast de lessen.
// Sinds 8 december 2026: variant 4, de kaart links en de omslagen rechts
// (gekozen door Nick: "Dat oogt meer als een stripreeks."; projectdocument 93,
// keuze 31 en 36; projectdocument 97, deel 4; docs/beslissingen.md, 62).
//
//   +----------------------+   De weg naar de stad      2 van de 7 gelezen
//   | prent                |   +------+ +------+ +------+ +------+
//   | [HOOFDSTUK 3]        |   |  1   | |  2   | |((3)) | |  4   |   een omslag per hoofdstuk,
//   +----------------------+   +------+ +------+ +------+ +------+   vier naast elkaar
//   | Iets op de weg       |   +------+ +------+ +------+
//   | In de boomgaard ...  |   |  5   | |  6   | |  7   |
//   | [Lees nog eens]      |   +------+ +------+ +------+
//   | . . . . . . . . . .  |   . . . . . . . . . . . . . . . . . .
//   | (o) De speurhond [Wek de speurhond]   Het lied van de stad
//   +----------------------+
//
// Regels:
// - Bovenaan dezelfde bovenbalk als Lessen en Oefenen (het logo, de tabbladen
//   met Verhaal geel, Oefenbord en het luidsprekertje), sinds 8 december 2026
//   (projectdocument 103, O1). Tot dan alleen een knop terug naar Lessen.
// - Geen buitenste kaart meer (kader in kader in kader; projectdocument 90, punt
//   2): twee kolommen op de achtergrond, zoals het startscherm. De grote kaart
//   en haar hoofdknop zijn de enige twee dikke lijnen; een omslag heeft een
//   lichte lijn, de gekozen omslag ook, met het etiket "GEKOZEN" op haar
//   bovenrand (beslissingen 77).
// - De omslag kiest wat de kaart toont, zoals de rij op het startscherm
//   (projectdocument 87). Een klik op een omslag start nooit iets: alleen een
//   knop op de kaart doet dat (K28). Het verhaal staat rond de lessen, nooit
//   erin (V1).
// - Een tandwiel in de hoek van een omslag: in dit hoofdstuk staat een machine
//   (donker als ze wakker is). Zo ziet een kind waar het tegen een machine kan
//   typen, nog voor het een hoofdstuk kiest. Het stond er tot pull request 75
//   en kwam terug op 8 december 2026 (projectdocument 102; beslissingen 67).
// - Onderaan de kaart, in de regel van de machine, staat een knop om de machine
//   meteen te wekken, met haar naam ("Wek de speurhond"), zonder de strip
//   opnieuw te lezen. Alleen bij een hoofdstuk met een machine dat het kind al
//   een keer las: eerst lezen, dan wekken (beslissingen 67 en 76).
// - Niets verspringt bij het kiezen: de prent, de titel, de zin, de knop en de
//   regel van de machine hebben elk hun vaste plaats en hoogte, ook leeg. Er
//   beweegt hier niets (docs/stijlgids.md, deel 1 en 13).
// - Een hoofdstuk gaat open na een les; een hoofdstuk zonder prenten staat er
//   als "komt later".

import type { App, Scherm } from "../app";
import { VERHAAL, t } from "../content";
import type { Hoofdstuk } from "../content/types";
import { aantalStukjes, blokkenVan, hoofdstukAanDeBeurt, machineVan, NOTEN_PER_STUKJE, NOTEN_VOORAF, staatVan, STUKJES, wakkerOp, type HoofdstukStaat } from "../logica/verhaal";
import { el } from "../weergave/dom";
import { gekozenEtiket, slotje, vinkje } from "../weergave/figuren";
import { machineprent, omslagprent } from "../weergave/prenten";
import { spreek } from "../weergave/spraak";
import { notenbalk, tandwiel } from "../weergave/verhaal";
import { startKop } from "./start";

export function verhaalScherm(app: App, wortel: HTMLElement, gekozenId?: number): Scherm {
  const v = app.voortgang;
  const hoofdstukken = VERHAAL.hoofdstukken;
  const staat = (h: Hoofdstuk): HoofdstukStaat => staatVan(h, v);
  // Bij openen: het eerste hoofdstuk dat nieuw is, anders het laatste dat open is (logica/verhaal.ts).
  let gekozen = hoofdstukken.find((h) => h.id === gekozenId) ?? hoofdstukAanDeBeurt(VERHAAL, v) ?? hoofdstukken[0];
  const isOpen = (h: Hoofdstuk) => staat(h) === "gelezen" || staat(h) === "nieuw";

  // ---------- rechts: een omslag per hoofdstuk ----------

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

  // De omslagen worden een keer getekend; kiezen verandert alleen aria-pressed (het etiket "GEKOZEN"). Zo verspringt er niets.
  const omslagKnoppen = new Map<Hoofdstuk, HTMLButtonElement>();
  const weg = el(
    "ol",
    { class: "weg" },
    ...hoofdstukken.map((h) => {
      // Een hoofdstuk dat dicht is of later komt, toont geen prent: een grijs vak, met een slotje als het op slot is.
      const prent = isOpen(h) ? omslagprent(h.omslag, "") : undefined;
      const knop = el(
        "button",
        {
          class: `weg-knop is-${staat(h)}`,
          type: "button",
          "aria-pressed": "false",
          onclick: () => kies(h, true),
        },
        el(
          "span",
          { class: prent ? "weg-omslag" : "weg-omslag is-leeg", "aria-hidden": "true" },
          prent ?? (staat(h) === "dicht" ? slotje(18) : null),
          // Het tandwiel: in dit hoofdstuk staat een machine. Donker als ze wakker is, grijs als ze nog slaapt.
          h.machine ? el("span", { class: `weg-machine ${wakkerOp(v, h.machine) > 0 ? "is-wakker" : ""}` }, tandwiel(18)) : null,
        ),
        el("span", { class: "weg-titel" }, t("verhaal.nummerTitel", { nummer: h.id, titel: h.titel })),
        etiket(h),
        // De omslag is een prent zonder tekst: wie een schermlezer gebruikt, hoort hier dat er een machine is.
        h.machine ? el("span", { class: "verborgen" }, t(wakkerOp(v, h.machine) > 0 ? "verhaal.omslagMachineWakker" : "verhaal.omslagMachineSlaapt")) : null,
        // Het etiket "GEKOZEN" op de bovenrand: alleen zichtbaar op de gekozen omslag (aria-pressed; projectdocument 104, deel 10).
        gekozenEtiket(t("etiket.gekozen")),
      );
      omslagKnoppen.set(h, knop);
      return el("li", { class: "weg-stap" }, knop);
    }),
  );

  // ---------- links: de grote kaart van het gekozen hoofdstuk ----------
  //
  // De kaart bestaat een keer; bij een andere keuze wisselt haar inhoud. De
  // titel blijft hetzelfde element, zodat een schermlezer het nieuwe hoofdstuk
  // meldt (aria-live alleen op de titel, zoals op het startscherm).

  const kaartEtiket = el("span", { class: "etiket verhaal-etiket" });
  let kaartPrent: HTMLElement = el("div", { class: "verhaal-prent" });
  const kaartTitel = el("h2", { class: "verhaal-titel", "aria-live": "polite" });
  const kaartZin = el("p", { class: "paneel-zin" });
  const knopRij = el("div", { class: "verhaal-knop-rij" });
  const machineRegel = el("div", { class: "verhaal-machine" });
  const kaart = el("section", { class: "kaart verhaal-kaart" }, kaartPrent, el("div", { class: "verhaal-tekst" }, kaartTitel, kaartZin, knopRij, machineRegel));

  /**
   * De regel van de machine: haar prent in een rondje, haar naam en haar drie
   * tandwielen, en rechts de knop om haar meteen te wekken. Zonder machine
   * blijft de regel leeg; haar hoogte blijft.
   */
  function tekenMachine(h: Hoofdstuk): void {
    const machine = isOpen(h) ? machineVan(VERHAAL, h.machine) : undefined;
    if (!machine) {
      machineRegel.className = "verhaal-machine is-leeg";
      machineRegel.replaceChildren();
      return;
    }
    const niveau = wakkerOp(v, machine.id);
    machineRegel.className = `verhaal-machine ${niveau > 0 ? "is-wakker" : "is-slaapt"}`;
    machineRegel.replaceChildren(
      el("span", { class: "machine-rond", "aria-hidden": "true" }, machineprent(machine.prent, "") ?? null),
      el(
        "div",
        { class: "verhaal-machine-tekst" },
        el("h3", {}, niveau > 0 ? machine.wakker : machine.slaapt),
        // Drie tandwielen: zo moeilijk wekte je ze al (zoals de stempels bij een les).
        el("span", { class: "verhaal-machine-wielen", role: "img", "aria-label": `${niveau} / 3` }, ...[1, 2, 3].map((n) => tandwiel(22, n <= niveau ? "is-vol" : "is-leeg"))),
        // De uitleg blijft voor wie een schermlezer gebruikt; op de kaart staat ze niet meer (minder vakjes en tekst).
        el("p", { class: "verborgen" }, t(niveau > 0 ? "verhaal.machineWakkerUitleg" : "verhaal.machineUitleg")),
      ),
      ...[wekKnop(h)].filter((knop): knop is HTMLElement => knop !== null),
    );
  }

  /**
   * De knop om de machine meteen te wekken, zonder de strip opnieuw te lezen
   * (Nick, 8 december 2026; projectdocument 102, deel 4). Alleen bij een
   * hoofdstuk met een machine dat het kind al las: eerst lezen, dan wekken.
   * Ze opent het hoofdstuk bij het blok van de machine ("Hoe moeilijk wil je
   * het?"); wat daarna komt (de slotstrook), blijft zoals in de strip.
   * Sinds 8 december 2026, avond (projectdocument 104, deel 9; beslissingen
   * 76): de knop staat onderaan de kaart, in de regel van de machine (bij haar
   * naam en haar tandwielen), en draagt haar naam: "Wek de speurhond", "Wek de
   * speurhond nog eens". "Lees nog eens" staat dan alleen, als hoofdknop. Tot
   * dan stond de knop naast "Lees nog eens", zonder naam ("Wek de machine").
   */
  function wekKnop(h: Hoofdstuk): HTMLElement | null {
    const machine = staat(h) === "gelezen" ? machineVan(VERHAAL, h.machine) : undefined;
    if (!machine) return null;
    const blok = blokkenVan(h, VERHAAL, app.lessen).findIndex((b) => b.type === "machine");
    if (blok < 0) return null;
    const wakker = wakkerOp(v, machine.id) > 0;
    // "De speurhond" wordt "de speurhond" midden in de zin.
    const naam = machine.naam.charAt(0).toLocaleLowerCase("nl-BE") + machine.naam.slice(1);
    return el(
      "button",
      { class: "knop knop-tweede knop-wek", type: "button", onclick: () => app.naarHoofdstuk(h, blok) },
      tandwiel(16),
      el("span", {}, t(wakker ? "verhaal.wekOpnieuw" : "verhaal.wek", { machine: naam })),
    );
  }

  function tekenKaart(): void {
    const h = gekozen;
    const s = staat(h);
    const open = isOpen(h);
    const prent = open ? omslagprent(h.omslag, "") : undefined;
    // Een eigen hoogte per hoofdstuk (projectdocument 115): op een laag venster blijft zo
    // het hoofd van de ridder of de vliegende verkenner in beeld. Zonder veld geldt de CSS (70%).
    if (prent && h.omslagHoogte !== undefined) prent.style.objectPosition = `50% ${h.omslagHoogte}%`;
    const nieuwePrent = el(
      "div",
      { class: prent ? "verhaal-prent" : "verhaal-prent is-leeg" },
      prent ?? (s === "dicht" ? slotje(34) : null),
      // Het etiket in typemachineletters, zonder nul voor het nummer: "HOOFDSTUK 3".
      kaartEtiket,
    );
    kaartEtiket.textContent = t("verhaal.hoofdstuk", { nummer: h.id });
    kaartPrent.replaceWith(nieuwePrent);
    kaartPrent = nieuwePrent;
    kaartTitel.textContent = h.titel;
    kaartZin.textContent = open ? (h.zin ?? "") : s === "dicht" ? t("verhaal.dichtUitleg", { nummer: h.naLes }) : t("verhaal.laterUitleg");
    // De knop staat er alleen bij een open hoofdstuk; haar rij houdt haar hoogte.
    knopRij.replaceChildren(
      ...(open
        ? [
            el(
              "button",
              { class: "knop knop-hoofd knop-verder knop-lees", type: "button", onclick: () => app.naarHoofdstuk(h) },
              el("span", {}, t(s === "gelezen" ? "verhaal.leesOpnieuw" : "verhaal.lees")),
              el("span", { class: "toets-in-tekst", "aria-hidden": "true" }, t("toets.enter")),
            ),
          ]
        : []),
    );
    tekenMachine(h);
    for (const [hoofdstuk, knop] of omslagKnoppen) knop.setAttribute("aria-pressed", String(hoofdstuk === h));
  }

  /** De focus gaat naar "Lees de strip": Enter leest het gekozen hoofdstuk. Is het dicht, dan naar zijn omslag. */
  function zetFocus(): void {
    (kaart.querySelector<HTMLButtonElement>(".knop-lees") ?? omslagKnoppen.get(gekozen))?.focus();
  }

  function kies(h: Hoofdstuk, zelfGekozen: boolean): void {
    gekozen = h;
    tekenKaart();
    if (!zelfGekozen) return;
    spreek(t("verhaal.voorlees", { titel: h.titel, zin: kaartZin.textContent ?? "" }));
    zetFocus();
  }

  // ---------- het lied van de stad ----------

  const stukjes = aantalStukjes(v);
  const lied = notenbalk(NOTEN_VOORAF + STUKJES * NOTEN_PER_STUKJE, NOTEN_VOORAF + stukjes * NOTEN_PER_STUKJE);
  const gelezen = hoofdstukken.filter((h) => staat(h) === "gelezen").length;

  wortel.append(
    el(
      "div",
      { class: "scherm scherm-start scherm-verhaal" },
      // Dezelfde bovenbalk als Lessen en Oefenen, met Verhaal geel (Nick, 8 december 2026; projectdocument 103, O1).
      startKop(app, "verhaal"),
      el(
        "main",
        { class: "verhaal-inhoud" },
        kaart,
        el(
          "div",
          { class: "verhaal-kolom" },
          el(
            "div",
            { class: "lessen-kop" },
            el("h2", { class: "verhaal-weg-titel" }, t("verhaal.weg")),
            el("span", { class: "lessen-totaal" }, t("verhaal.gelezenVan", { aantal: gelezen, totaal: hoofdstukken.length })),
          ),
          weg,
          // Onder een stippellijn, zonder kader.
          el(
            "section",
            { class: "lied" },
            el("div", { class: "lied-titel" }, el("h2", {}, t("verhaal.lied")), el("p", {}, t("verhaal.stukjes", { aantal: stukjes, totaal: STUKJES }))),
            el("div", { class: "lied-balk" }, lied.element),
            el("p", { class: "lied-uitleg" }, t("verhaal.liedUitleg")),
          ),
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
