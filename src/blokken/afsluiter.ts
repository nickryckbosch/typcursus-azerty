// Afsluiter: "Goed gedaan!" met stempels (in de code en de bewaarde gegevens heten ze nog "sterren"). Is het doel niet gehaald, dan kan
// het kind de eindoefening meteen opnieuw doen. Het is een slotscherm: Fien en
// Jef groot in het midden, hun zin in een tekstballon, de knoppen eronder.
// De kaart en de hoofdknop zijn de twee dikke lijnen van het scherm; de stempels
// staan in een eigen vak met een lichte lijn, de andere knoppen hebben de dunne
// inktlijn (docs/beslissingen.md, 60 en 63).
//
// De knoppen (projectdocument 71, N2; docs/beslissingen.md, 50): hoogstens drie,
// de eerste is de hoofdknop en zegt wat Fien en Jef zeggen. "Naar de lessen"
// staat er niet: dat doet "Lessen" in de kopbalk, op elk scherm.
//   gehaald, minder dan drie sterren: Nog eens, voor meer sterren · Extra oefenen · Naar les X
//   gehaald, drie sterren:            Extra oefenen · Naar les X
//   niet gehaald:                     Probeer de eindoefening opnieuw · Extra oefenen
//   stand "woord":                    zonder "Naar les X", met een noot eronder
// Kiezen is klikken: Enter of spatie kiest geen knop (slotscherm(), projectdocument 70).

import { t, lesNaam } from "../content";
import type { AfsluiterBlok } from "../content/types";
import { heeftExtraOefenen } from "../logica/extraoefenen";
import { isLesOpen, markeerAfgewerkt, markeerEindeBereikt, vraagtLescode } from "../logica/voortgang";
import { el } from "../weergave/dom";
import { stempels } from "../weergave/figuren";
import { slotscherm } from "./oefenscherm";
import { isBeschikbaar } from ".";
import type { BlokFunctie } from "./context";

export const afsluiter: BlokFunctie<AfsluiterBlok> = (blok, ctx) => {
  const { app, les } = ctx;
  // Extra oefenen (K15): een korte afsluiter. Er telt niets mee voor de voortgang.
  // Een knop: nog een keer. Stoppen doet het kind met "Lessen" in de kopbalk.
  if (ctx.extra) {
    slotscherm(ctx, {
      figuren: "duim",
      zin: blok.tekst ?? "",
      klasse: "blok-extra-einde",
      knoppen: [{ tekst: t("extra.nogEens"), actie: () => app.naarExtra(les) }],
    });
    return {};
  }

  // Een les zonder meting (les 0, de oriëntatieles): ze is af zodra het kind het
  // einde bereikt, en de volgende les gaat open. Iedereen krijgt drie sterren,
  // als aanmoediging (vraag van een kind, 28 november 2026: "waarom krijg ik
  // geen sterren?").
  const heeftMeting = les.online.some((b) => b.type === "eindoefening" && b.doelNauwkeurigheid !== null);
  if (!heeftMeting) {
    markeerAfgewerkt(app.voortgang, les.id);
    ctx.sessie.resultaat ??= { nauwkeurigheid: 1, gehaald: true, sterren: 3, kort: false };
  }
  const resultaat = ctx.sessie.resultaat;

  // Het kind is tot het einde van de les geraakt: vanaf nu is "Extra oefenen" open,
  // ook als de 90% niet gehaald is.
  markeerEindeBereikt(app.voortgang, les.id);
  app.bewaar();

  const volgorde = app.lessen.map((l) => l.id);
  const volgendeLes = app.lessen.find((l) => l.id > les.id);
  const volgendeOpen =
    volgendeLes !== undefined && isBeschikbaar(volgendeLes) && isLesOpen(app.voortgang, volgendeLes.id, volgorde);

  // De knoppen, in volgorde: de eerste is de hoofdknop (vol blauw), de andere
  // zijn lichte tweede knoppen (K27).
  const keuzes: { tekst: string; actie: () => void }[] = [];
  const knop = (tekst: string, actie: () => void) => keuzes.push({ tekst, actie });
  const naarEind = () => ctx.gaNaar(ctx.indexVan("eindoefening"));
  const extraKnop = () => {
    if (heeftExtraOefenen(les)) knop(t("knop.extra"), () => app.naarExtra(les));
  };
  /** "Naar les X" staat altijd achteraan: wie sneller klaar is, oefent eerst extra (Nick, 28 november 2026). */
  const volgendeKnop = () => {
    if (volgendeOpen) knop(t("knop.volgendeLes", { nummer: volgendeLes.id }), () => app.naarLes(volgendeLes));
  };

  // De houding op het einde: duim omhoog, of aanmoedigen als het doel niet gehaald is.
  const nietGehaald = resultaat !== null && resultaat !== undefined && !resultaat.gehaald;
  // Wat Fien en Jef zeggen: het staat in hun tekstballon (K27 fase 2).
  let zin = blok.tekst ?? "";
  /** stand "woord": een rustige regel onder de knoppen, op de plaats waar anders "Naar les 3" stond */
  let woordNodig: string | null = null;
  const boven: Node[] = [];

  if (resultaat) {
    // De stempels staan in een eigen vak (wit, een lichte lijn), met erboven het etiket
    // "REISPAS · LES 4" in typemachineletters en eronder "2 van de 3 stempels"
    // (Nick, 5 december 2026, keuze 30; docs/beslissingen.md, 63).
    boven.push(
      el(
        "div",
        { class: "stempel-vak" },
        el("span", { class: "etiket" }, t("eind.reispas", { les: lesNaam(les.id) })),
        el(
          "div",
          { class: "stempels", role: "img", "aria-label": t("les.sterren", { aantal: resultaat.sterren }) },
          ...stempels(resultaat.sterren, 72),
        ),
        el("p", { class: "stempels-tekst" }, t("les.sterren", { aantal: resultaat.sterren })),
      ),
    );
    if (resultaat.gehaald) {
      // Minder dan drie sterren: Fien en Jef nodigen uit om het nog eens te proberen,
      // en de hoofdknop zegt hetzelfde (idee van Nick, 2 december 2026).
      if (resultaat.sterren < 3) {
        zin = `${zin} ${t("eind.nietAlleSterren")}`.trim();
        knop(t("knop.meerSterren"), naarEind);
      }
      extraKnop();
      volgendeKnop();
      // Stand "woord": de volgende les gaat open met het woord van de leerkracht.
      // Geen knop naar die les, wel een zin die zegt hoe het verdergaat.
      if (!volgendeOpen && volgendeLes !== undefined && isBeschikbaar(volgendeLes) && vraagtLescode(app.voortgang, volgendeLes.id))
        woordNodig = t("eind.woordNodig", { les: lesNaam(volgendeLes.id, true) });
    } else {
      zin = t("eind.nietGehaald");
      knop(t("knop.opnieuw"), naarEind);
      extraKnop();
    }
  } else {
    extraKnop();
    volgendeKnop();
  }

  // Fien en Jef groot in het midden, hun zin erboven, de knoppen even breed eronder.
  const voet = slotscherm(ctx, {
    figuren: nietGehaald ? "aanmoedigend" : "duim",
    zin,
    boven,
    // met-stempels: Fien en Jef staan iets kleiner, zodat het vak van de stempels erboven past
    klasse: resultaat ? "blok-afsluiter met-stempels" : "blok-afsluiter",
    knoppen: keuzes,
  }).voet;
  if (woordNodig) {
    voet.classList.add("met-noot");
    voet.append(el("p", { class: "slot-noot" }, woordNodig));
  }

  return {};
};
