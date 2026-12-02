// Het eerste scherm van een rustpunt (projectdocument 65, scherm 1): Fien links
// en Jef rechts met elk een tekstballon, in het midden wat er komt (drie
// vakjes: letters, luisteren, overtypen), hoe lang het duurt, en de knop Start.
// Er staat uitdrukkelijk dat er geen punten en geen sterren zijn: een rustpunt
// mag niet als een examen voelen.

import { t, type TekstSleutel } from "../content";
import type { RustpuntStartBlok } from "../content/types";
import { el } from "../weergave/dom";
import { fien, jef } from "../weergave/figuren";
import type { BlokFunctie } from "./context";

const DELEN = ["letters", "dictee", "overtypen"] as const;

export const rustpuntStart: BlokFunctie<RustpuntStartBlok> = (blok, ctx) => {
  // Zonder losse letters in het dictee (rustpunt 4): "Je hoort een woord of een zin."
  const deelTekst = (deel: (typeof DELEN)[number]) => t(deel === "dictee" && blok.zonderLetters ? "rustpunt.deel.dicteeZin" : (`rustpunt.deel.${deel}` as TekstSleutel));
  const duur = t("rustpunt.duur", { minuten: blok.minuten });
  const knop = el(
    "button",
    { class: "knop knop-hoofd knop-verder", type: "button", onclick: () => ctx.volgende() },
    el("span", {}, t("knop.start")),
    el("span", { class: "toets-in-tekst", "aria-hidden": "true" }, t("toets.enter")),
  );
  ctx.podium.append(
    el(
      "section",
      { class: "blok rustpuntkaart blok-rustpunt-start" },
      el("aside", { class: "rustpunt-wie rustpunt-fien" }, el("p", { class: "ballon staart-onder" }, blok.fien), el("div", { class: "figuren" }, fien("zwaai", 230))),
      el(
        "div",
        { class: "rustpunt-midden" },
        el("h2", { class: "rustpunt-titel" }, t("rustpunt.tijdVoor")),
        el("p", { class: "rustpunt-uitleg" }, t("rustpunt.samen")),
        el(
          "ol",
          { class: "rustpunt-delen" },
          ...DELEN.map((deel, i) =>
            el(
              "li",
              { class: "rustpunt-deel" },
              el("span", { class: "rustpunt-deel-nummer", "aria-hidden": "true" }, String(i + 1)),
              el("strong", {}, t(`rustpunt.stap.${deel}` as TekstSleutel)),
              el("span", {}, deelTekst(deel)),
            ),
          ),
        ),
        el("p", { class: "rustpunt-duur" }, el("span", {}, duur), " ", el("span", {}, t("rustpunt.geenPunten"))),
        knop,
      ),
      el("aside", { class: "rustpunt-wie rustpunt-jef" }, el("p", { class: "ballon staart-onder" }, blok.jef), el("div", { class: "figuren" }, jef("zwaai", 230))),
    ),
  );
  ctx.zeg(
    [blok.fien, blok.jef, t("rustpunt.tijdVoor"), t("rustpunt.samen"), ...DELEN.map(deelTekst), duur, t("rustpunt.geenPunten")].join(" "),
  );

  return {
    opToets(e) {
      // Een ingehouden Enter (nog van het startscherm) start het rustpunt niet.
      if (e.key === "Enter" && !e.repeat) ctx.volgende();
    },
  };
};
