// Het slot van een rustpunt (projectdocument 65, scherm 5). Fien en Jef samen,
// hun zin in een tekstballon erboven. Links "Dit kennen je vingers" met de
// letters als toetsjes, rechts "Dit oefenen we nog even" met hoogstens drie
// letters. De hoofdknop gaat meteen oefenen met die letters; de tweede knop
// gaat naar de volgende les ("Naar les 7"), zodat het kind ziet hoe het
// verdergaat (projectdocument 71, N2). Kiezen is klikken (projectdocument 70).
//
// Geen sterren, geen cijfer, geen percent, geen "geslaagd": het kind ziet
// alleen letters. Een rustpunt blokkeert niet (RP1). Hier wordt het rustpunt
// bewaard: de leerkracht ziet de cijfers op het leerkrachtscherm.

import { t } from "../content";
import type { RustpuntSlotBlok } from "../content/types";
import { datumNu } from "../logica/metingen";
import { oefenLessen } from "../logica/oefenen";
import { bewaarRustpunt, uitslag } from "../logica/rustpunt";
import { isLesOpen, vraagtLescode } from "../logica/voortgang";
import { lesNaam } from "../content";
import { el } from "../weergave/dom";
import { toetsChip } from "../weergave/chip";
import { tekenInZin } from "../weergave/hulpzin";
import type { BlokFunctie } from "./context";
import { slotscherm } from "./oefenscherm";

/** "de q", "de komma", "de hoofdletter A": een teken van een rustpunt, in een zin. */
export function tekenInRustpunt(teken: string): string {
  if (teken !== teken.toLowerCase()) return t("rustpunt.deHoofdletter", { letter: teken });
  return t("rustpunt.deLetter", { letter: tekenInZin(teken) });
}

/** "de q", "de q en de m", "de q, de m en de k" */
export function lettersInZin(letters: string[]): string {
  const delen = letters.map(tekenInRustpunt);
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

  // Het laatste rustpunt: na dit scherm komt de reispas, voor elk kind (docs/beslissingen.md, 49).
  const metReispas = blok.reispas === true;
  const zin = metReispas
    ? t("rustpunt.slotReispas")
    : oefenen.length === 0
      ? t("rustpunt.slotAlles")
      : kent.length >= 2
        ? t("rustpunt.slot", { aantal: getalWoord(kent.length).replace(/^./, (c) => c.toUpperCase()) })
        : t("rustpunt.slotKort");

  // Veel letters (rustpunt 3: zesentwintig, rustpunt 4: tweeëndertig): kleinere toetsjes, zodat ze in het vak passen.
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
  // Bij het laatste rustpunt gaat de hoofdknop naar de reispas; oefenen kan daarna, vanaf de oefenpagina.
  const kanOefenen = !metReispas && oefenen.length > 0 && oefenLessen(app.voortgang, app.lessen).length > 0;
  // De les na het rustpunt: een knop als ze open is; in de stand "woord" een noot, zoals op het slot van een les.
  // (Niet via isBeschikbaar uit ./index: dat bestand laadt dit bestand, en een kring geeft een leeg blok.)
  const volgendeLes = app.lessen.find((l) => l.id > ctx.les.id);
  const volgendeOpen = volgendeLes !== undefined && isLesOpen(app.voortgang, volgendeLes.id, app.lessen.map((l) => l.id));
  const woordNodig = !metReispas && !volgendeOpen && volgendeLes !== undefined && vraagtLescode(app.voortgang, volgendeLes.id);
  const scherm = slotscherm(ctx, {
    figuren: "duim",
    zin,
    klasse: "blok-rustpunt-slot",
    naast: vak("vak-oefenen", t("rustpunt.oefenen"), oefenen, t("rustpunt.oefenenNiets"), t("rustpunt.oefenenGewoon")),
    knoppen: metReispas
      ? [{ tekst: t("rustpunt.naarReispas"), actie: () => ctx.volgende() }]
      : [
          ...(kanOefenen ? [{ tekst: t("rustpunt.oefenKnop", { letters: lettersInZin(oefenen) }), actie: () => app.naarOefenLetters(oefenen) }] : []),
          ...(volgendeOpen ? [{ tekst: t("knop.volgendeLes", { nummer: volgendeLes.id }), actie: () => app.naarLes(volgendeLes) }] : []),
        ],
  });
  if (woordNodig) {
    scherm.voet.classList.add("met-noot");
    scherm.voet.append(el("p", { class: "slot-noot" }, t("eind.woordNodig", { les: lesNaam(volgendeLes.id, true) })));
  }
  // Links van Fien en Jef: wat de vingers kennen. Rechts (optie "naast"): wat nog oefening vraagt.
  scherm.element.querySelector(".slot-rij")?.prepend(vak("vak-kent", t("rustpunt.kent"), kent, t("rustpunt.kentNiets")));

  return {};
};
