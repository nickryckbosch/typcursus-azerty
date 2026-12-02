// Het slot van een rustpunt (projectdocument 65, scherm 5). Fien en Jef samen,
// hun zin in een tekstballon erboven. Links "Dit kennen je vingers" met de
// letters als toetsjes, rechts "Dit oefenen we nog even" met hoogstens drie
// letters. De hoofdknop gaat meteen oefenen met die letters.
//
// Geen sterren, geen cijfer, geen percent, geen "geslaagd": het kind ziet
// alleen letters. Een rustpunt blokkeert niet (RP1). Hier wordt het rustpunt
// bewaard: de leerkracht ziet de cijfers op het leerkrachtscherm.

import { t } from "../content";
import type { RustpuntSlotBlok } from "../content/types";
import { datumNu } from "../logica/metingen";
import { oefenLessen } from "../logica/oefenen";
import { bewaarRustpunt, uitslag } from "../logica/rustpunt";
import { el } from "../weergave/dom";
import { toetsChip } from "../weergave/chip";
import type { BlokFunctie } from "./context";
import { slotscherm } from "./oefenscherm";

/** "de q", "de q en de m", "de q, de m en de k" */
export function lettersInZin(letters: string[]): string {
  const delen = letters.map((l) => t("rustpunt.deLetter", { letter: l }));
  if (delen.length <= 1) return delen[0] ?? "";
  return `${delen.slice(0, -1).join(", ")} ${t("rustpunt.en")} ${delen[delen.length - 1]}`;
}

/** Een getal als woord ("twaalf"), zoals in de zinnen voor het kind. Buiten de lijst: het cijfer. */
export function getalWoord(n: number): string {
  return t("getal.woorden").split(",")[n] ?? String(n);
}

export const rustpuntSlot: BlokFunctie<RustpuntSlotBlok> = (blok, ctx) => {
  const { app } = ctx;
  const sessie = ctx.sessie.rustpunt ?? {};
  const { kent, oefenen } = uitslag(blok.letters, sessie);
  // Alleen een rustpunt waarin iets gedaan is, wordt bewaard.
  if (sessie.letters || sessie.dictee || sessie.overtypen) {
    bewaarRustpunt(app.voortgang, blok.nummer, blok.letters, sessie, datumNu());
    app.bewaar();
  }

  const zin =
    oefenen.length === 0
      ? t("rustpunt.slotAlles")
      : kent.length >= 2
        ? t("rustpunt.slot", { aantal: getalWoord(kent.length).replace(/^./, (c) => c.toUpperCase()) })
        : t("rustpunt.slotKort");

  // Veel letters (rustpunt 3: zesentwintig): kleinere toetsjes, zodat ze in het vak passen.
  const veel = kent.length > 18;
  const vak = (klasse: string, titel: string, letters: string[], leeg: string, onder?: string) =>
    el(
      "div",
      { class: `rustpunt-vak ${klasse}` },
      el("h3", {}, titel),
      letters.length > 0 ? el("div", { class: veel ? "rustpunt-letters is-veel" : "rustpunt-letters" }, ...letters.map((l) => toetsChip(l, veel ? "" : "chip-groot"))) : el("p", {}, leeg),
      onder && letters.length > 0 ? el("p", {}, onder) : null,
    );

  // De hoofdknop oefent meteen de letters, als de oefenpagina open is; anders is er een knop.
  const kanOefenen = oefenen.length > 0 && oefenLessen(app.voortgang, app.lessen).length > 0;
  const scherm = slotscherm(ctx, {
    figuren: "duim",
    zin,
    klasse: "blok-rustpunt-slot",
    naast: vak("vak-oefenen", t("rustpunt.oefenen"), oefenen, t("rustpunt.oefenenNiets"), t("rustpunt.oefenenGewoon")),
    knoppen: [
      ...(kanOefenen ? [{ tekst: t("rustpunt.oefenKnop", { letters: lettersInZin(oefenen) }), actie: () => app.naarOefenLetters(oefenen) }] : []),
      { tekst: t("knop.naarBegin"), actie: () => app.naarStart() },
    ],
  });
  // Links van Fien en Jef: wat de vingers kennen. Rechts (optie "naast"): wat nog oefening vraagt.
  scherm.element.querySelector(".slot-rij")?.prepend(vak("vak-kent", t("rustpunt.kent"), kent, t("rustpunt.kentNiets")));

  return {};
};
