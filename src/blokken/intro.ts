// Intro: Fien en Jef vertellen wat er komt. De nieuwe toetsen en vingers lichten op.
//
// Twee indelingen (K27; docs/beslissingen.md, 12j en 12p):
// - een tekst in een tekstballon naast Fien en Jef (met in les 0 het huis erbij);
// - een intro in stukken (les 1): bovenaan een of twee losse zinnen, Fien en
//   Jef groot in het midden met elk een eigen tekstballon, en onderaan een zin
//   boven de knop Verder. De lesdata kiest, voor elke les: heeft het blok de
//   velden "fien" en "jef" (met "tekstBoven" en "tekstOnder"), dan is het de
//   tweede indeling; anders de eerste.
// - de titelprent (projectdocument 39, V2): elke les zonder huis en zonder
//   eigen ballonnen krijgt links een vast vak van 3 op 2 met eronder de titel
//   van de les en de nieuwe toetsen, en rechts de tekstballon met de knop.
//   Zonder prent toont het vak lucht en gras met Fien en Jef erin.
// Met "rijnamen": true in de lesdata staan zolder, woonkamer en kelder in de
// randtoetsen van het schermtoetsenbord, zolang de intro in beeld is.

import type { IntroBlok, Les } from "../content/types";
import { SHIFT, shiftVoor, toetsVoorTeken } from "../logica/indeling";
import { el } from "../weergave/dom";
import { toetsChip } from "../weergave/chip";
import { samen } from "../weergave/figuren";
import { titelprent } from "../weergave/prenten";
import { lesNaam, t } from "../content";
import { maakHuis } from "../weergave/huis";
import type { BlokFunctie } from "./context";
import { oefenscherm } from "./oefenscherm";

/**
 * De titelprent met haar titelstrook (projectdocument 39, V2). Het vak, de
 * strook en de regel voor de openingszin hebben een vaste plek en maat, met en
 * zonder prent en met en zonder zin: er verspringt later niets.
 */
export function maakTitelprent(les: Les): HTMLElement {
  const prent = titelprent(les.titelprent, les.titel);
  return el(
    "div",
    { class: "titelprent" },
    el("div", { class: prent ? "titelprent-vak" : "titelprent-vak is-leeg" }, prent ?? samen("wijzen", 236)),
    el(
      "div",
      { class: "titelprent-strook" },
      el("span", { class: "titelprent-les" }, lesNaam(les.id)),
      el("span", { class: "titelprent-titel" }, les.titel),
      el("span", { class: "titelprent-toetsen" }, ...les.nieuweToetsen.map((x) => toetsChip(x))),
    ),
    el("p", { class: "titelprent-zin" }, les.openingszin?.trim() || "\u00A0"),
  );
}

export const intro: BlokFunctie<IntroBlok> = (blok, ctx) => {
  const toetsen = ctx.les.nieuweToetsen.map((teken) => toetsVoorTeken(teken)?.toets).filter((x) => x !== undefined);
  // Les 14: de nieuwe toetsen zijn de twee Shift-toetsen, voor de twee pinken.
  const metShift = ctx.les.nieuweToetsen.includes(SHIFT);
  // Een nieuw teken met Shift (de punt): ook de Shift van de andere hand licht op.
  const shiften = ctx.les.nieuweToetsen.map((teken) => shiftVoor(teken)).filter((x) => x !== undefined);
  ctx.toetsenbord.markeer([...toetsen.map((x) => x.code), ...shiften.map((x) => x.code), ...(metShift ? ["ShiftLeft", "ShiftRight"] : [])]);
  ctx.handen.toon([...toetsen.map((x) => x.vinger), ...shiften.map((x) => x.vinger), ...(metShift ? (["linkerpink", "rechterpink"] as const) : [])]);

  // Het eerste scherm van een les: op de knop staat "Tokkelen maar!", het
  // antwoord op "Klaar?" uit de startzin (projectdocument 25, N5). Overal
  // elders blijft de knop Verder of Start heten.
  // Begint de les met een strook van de strip (les 0), dan is de intro nog
  // altijd het scherm met "Tokkelen maar!": de eerste intro van de les.
  const soort = !ctx.extra && ctx.blokNummer() === ctx.indexVan("intro") ? "les" : "verder";

  const inStukken = blok.fien !== undefined && blok.jef !== undefined;
  const metHuis = blok.prent === "huis";
  let voorlezen = blok.tekst ?? "";

  if (inStukken) {
    // Alles in de middenkolom: de zinnen, Fien en Jef met elk hun tekstballon
    // er vlak naast (het staartje wijst naar wie spreekt), de zin over vandaag
    // en de knop Verder. Fien en Jef staan samen op een prent (projectdocument
    // 37, T13): Fien links, Jef rechts, zoals de F links en de J rechts op het
    // toetsenbord. Daarom staat de ballon van Fien links en die van Jef rechts.
    const scherm = oefenscherm(ctx, { opbouw: "midden", klasse: "blok-intro in-stukken" });
    const boven = blok.tekstBoven ?? [];
    scherm.veld.append(
      el("div", { class: "intro-boven" }, ...boven.map((zin) => el("p", {}, zin))),
      el(
        "div",
        { class: "intro-duo" },
        el("p", { class: "ballon staart-rechts" }, blok.fien),
        el("div", { class: "figuren" }, samen("wijzen", 210)),
        el("p", { class: "ballon" }, blok.jef),
      ),
      ...(blok.tekstOnder ? [el("p", { class: "intro-onder" }, blok.tekstOnder)] : []),
    );
    scherm.toonEnter(undefined, soort);
    voorlezen = [...boven, blok.fien, blok.jef, blok.tekstOnder].filter(Boolean).join(" ");
  } else {
    // Een witregel in de lestekst ("\n\n") wordt een nieuwe alinea: zo leest een
    // langere tekst rustiger (test van 28 november).
    const alineas = (blok.tekst ?? "").split(/\n\s*\n/).map((a) => a.trim()).filter((a) => a !== "");
    const ballon = el("div", { class: "ballon" }, ...alineas.map((a) => el("p", { class: "grote-tekst" }, a)));
    if (metHuis) {
      // Les 0: Fien en Jef met hun tekstballon vlak ernaast, als een groep in
      // het midden (K27), en het huis met negen ramen (alle ramen uit, het dak
      // leeg). Zo begon les 0 tot 1 december 2026; geen les gebruikt het nog
      // (docs/beslissingen.md, punt 31).
      const scherm = oefenscherm(ctx, { figuren: "zwaai", opbouw: "midden", klasse: "blok-intro met-huis", figuurHoogte: 200 });
      scherm.veld.append(ballon, maakHuis(t("intro.huis")).svg);
      scherm.toonEnter(undefined, soort);
    } else {
      // De titelprent links, de tekstballon met de knop rechts. Fien en Jef
      // staan in de prent, niet meer los ernaast (K27: er komt iets bij, er
      // gaat iets weg). De knop hoort bij de ballon en staat er vlak onder.
      const scherm = oefenscherm(ctx, { opbouw: "midden", klasse: "blok-intro met-titelprent" });
      scherm.veld.append(maakTitelprent(ctx.les), el("div", { class: "titelprent-rechts" }, ballon, scherm.enter));
      scherm.toonEnter(undefined, soort);
    }
  }
  // De woorden zolder, woonkamer en kelder in de lege randtoets links van elke
  // rij op het schermtoetsenbord: zo ziet het kind welke rij welke verdieping
  // is. De lesdata zet dit aan; er knippert niets (K16).
  if (blok.rijnamen) ctx.toetsenbord.toonRijnamen(true);
  ctx.zeg(voorlezen);

  return {
    opToets(e) {
      if (e.key === "Enter") ctx.volgende();
    },
    opruimen() {
      ctx.toetsenbord.toonRijnamen(false);
    },
  };
};
