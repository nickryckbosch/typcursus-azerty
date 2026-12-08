// De kaart van een rustpunt (projectdocument 65): dezelfde vaste zones voor de
// letters, het dictee en het overtypen.
//
//   +-----------------------------------------------------+
//   |                    OPDRACHT                         |
//   | (ballon)                                  (ballon)  |
//   |  Fien             het werk                   Jef    |
//   |                   hulpzin                           |
//   |                [ Start / Verder ]                   |
//   |  ____________________________________    3 van 12   |
//   +-----------------------------------------------------+
//
// De kolommen van Fien en Jef zijn alleen van hen: wat bij het werk hoort (ook
// de knop "Nog eens horen" van het dictee), staat in het midden. Zo raakt een
// knop nooit een tekstballon (docs/beslissingen.md, 63).
//
// - Er is geen schermtoetsenbord en er zijn geen handen: een rustpunt kijkt wat
//   de vingers al kennen. De hulpzin heeft wel zijn vaste plek in de kaart, en
//   verschijnt pas na enkele missers (de thuisregel: een kind loopt nooit vast).
// - Wat later verschijnt (de hulpzin, de knop, een tekstballon), staat er van
//   bij het begin en houdt zijn plaats: er verspringt niets (K20).
// - Fien staat links en Jef rechts, zoals de F en de J op het toetsenbord.

import { t } from "../content";
import { kleurVanVinger, toetsVoorTeken } from "../logica/indeling";
import { el } from "../weergave/dom";
import { fien, jef } from "../weergave/figuren";
import { hulpzin } from "../weergave/hulpzin";
import { tekstMetToetsen } from "../weergave/tekst";
import type { BlokContext } from "./context";
import { maakVoortgang, toon, type Voortgangsbalk } from "./oefenscherm";

export interface RustpuntKaart {
  element: HTMLElement;
  /** het midden van de kaart: de letter, het typvak of de typregel */
  veld: HTMLElement;
  voortgang: Voortgangsbalk;
  /** zet de opdracht (opmaak: [toets], **vet**) en lees ze voor als voorlezen aan staat */
  zetOpdracht(tekst: string, voorlezen?: boolean): void;
  /** de hulpzin voor een teken ("Typ de m met je rechterpink."), met de stip in de kleur van de vinger; null: leeg */
  zetHulp(teken: string | null): void;
  /** een eigen zin op de plek van de hulpzin, zonder stip; null: leeg */
  zetMelding(tekst: string | null): void;
  /** wat Fien of Jef zegt, in een tekstballon boven het figuurtje; null: de ballon is onzichtbaar */
  zetBallon(wie: "fien" | "jef", tekst: string | null): void;
  /** toon de knop Start of Verder (met de Enter-toets erin getekend) */
  toonKnop(soort: "start" | "verder", actie: () => void): void;
  /** verberg de knop; hij houdt zijn plaats */
  verbergKnop(): void;
}

export function rustpuntKaart(ctx: BlokContext, klasse: string): RustpuntKaart {
  const opdracht = el("p", { class: "opdracht-tekst" });
  const veld = el("div", { class: "rustpunt-veld" });
  const stip = el("span", { class: "hulp-stip", "aria-hidden": "true" });
  const hulpTekst = el("span", {});
  const hulp = el("p", { class: "rustpunt-hulp leeg", "aria-live": "polite" }, stip, hulpTekst);
  let actie = (): void => {};
  const knopTekst = el("span", {});
  const knop = el(
    "button",
    {
      class: "knop knop-hoofd knop-verder",
      type: "button",
      tabindex: "-1",
      onclick: () => {
        // De focus blijft niet op de knop: de volgende Enter of spatie is voor de oefening.
        knop.blur();
        actie();
      },
    },
    knopTekst,
    el("span", { class: "toets-in-tekst", "aria-hidden": "true" }, t("toets.enter")),
  );
  const knopRij = el("div", { class: "rustpunt-knop onzichtbaar" }, knop);
  const ballonnen = { fien: el("p", { class: "ballon staart-onder onzichtbaar" }, " "), jef: el("p", { class: "ballon staart-onder onzichtbaar" }, " ") };
  const voortgang = maakVoortgang();
  const element = el(
    "section",
    { class: `blok rustpuntkaart ${klasse}` },
    el("div", { class: "rustpunt-opdracht" }, opdracht),
    el("aside", { class: "rustpunt-wie rustpunt-fien" }, ballonnen.fien, el("div", { class: "op-lijn" }, fien("blij", 130))),
    el("div", { class: "rustpunt-midden" }, veld, hulp, knopRij),
    el("aside", { class: "rustpunt-wie rustpunt-jef" }, ballonnen.jef, el("div", { class: "op-lijn" }, jef("blij", 130))),
    voortgang.element,
  );
  ctx.podium.append(element);

  return {
    element,
    veld,
    voortgang,
    zetOpdracht(tekst, voorlezen = true) {
      opdracht.replaceChildren(...tekstMetToetsen(tekst));
      if (voorlezen) ctx.zeg(tekst);
    },
    zetHulp(teken) {
      const gevonden = teken === null ? undefined : toetsVoorTeken(teken);
      if (!gevonden || teken === null) {
        hulpTekst.textContent = "";
        hulp.classList.add("leeg");
        return;
      }
      stip.className = `hulp-stip kleur-${kleurVanVinger(gevonden.toets.vinger)}`;
      stip.hidden = false;
      hulpTekst.textContent = hulpzin(teken);
      hulp.classList.remove("leeg");
    },
    zetMelding(tekst) {
      stip.hidden = true;
      hulpTekst.textContent = tekst ?? "";
      hulp.classList.toggle("leeg", !tekst);
    },
    zetBallon(wie, tekst) {
      ballonnen[wie].textContent = tekst ?? " ";
      toon(ballonnen[wie], tekst !== null);
    },
    toonKnop(soort, nieuweActie) {
      actie = nieuweActie;
      knopTekst.textContent = t(soort === "start" ? "knop.start" : "knop.verder");
      toon(knopRij);
    },
    verbergKnop() {
      actie = () => {};
      toon(knopRij, false);
    },
  };
}
