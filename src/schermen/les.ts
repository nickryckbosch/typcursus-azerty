// Het lesscherm: bovenaan de balk met "Les 2 · Oefenregels 1" en een balkje
// per blok, in het midden het blok, daaronder de hulpzin "Typ de k met je ..."
// en onderaan het schermtoetsenbord tussen de twee getekende handen.

import type { App, Scherm } from "../app";
import { t } from "../content";
import type { Blok, Hoofdstuk, Les, ZoekToetsBlok } from "../content/types";
import { blokFunctie, titelVan } from "../blokken";
import { slotscherm } from "../blokken/oefenscherm";
import { maakExtraRegels } from "../logica/extraoefenen";
import { verderBij, zetBezigBij } from "../logica/voortgang";
import { bewaarTijd, Tijdmeter } from "../logica/tijden";
import type { BlokContext, BlokInstantie } from "../blokken/context";
import { kleurVanVinger, toetsVoorTeken } from "../logica/indeling";
import { nauwkeurigheidVan, vatSamen, voegPogingToe } from "../logica/metingen";
import { vraagIndelingOp } from "../logica/toetsenbordcheck";
import { el } from "../weergave/dom";
import { maakHanden } from "../weergave/handen";
import { hulpzin, hulpzinNaFout } from "../weergave/hulpzin";
import { kop, kopMetTerug, voorleesKnop } from "../weergave/kop";
import { spreek } from "../weergave/spraak";
import { zonderOpmaak } from "../weergave/tekst";
import { maakToetsenbord } from "../weergave/toetsenbord";

export interface LesOpties {
  /** begin bij dit blok, zonder te vragen of het kind wil verdergaan */
  startBlok?: number;
  /** extra oefenen (K15) in plaats van de les zelf */
  extra?: boolean;
  /**
   * Een hoofdstuk van het verhaal in plaats van de les (projectdocument 39): het
   * lesscherm tekent dan de stroken en de machine, met het toetsenbord van deze
   * les. Er telt niets mee voor de les: geen "bezig bij", geen sterren, geen tijd.
   */
  verhaal?: {
    hoofdstuk: Hoofdstuk;
    blokken: Blok[];
    /** de stroken zijn gelezen (het kind is bij de machine, of op het einde) */
    opGelezen(): void;
    /** terug naar het verhaaloverzicht, bij dit hoofdstuk: de knop links */
    terug(): void;
    /** het hoofdstuk is uit: naar het verhaaloverzicht, bij het hoofdstuk dat nu aan de beurt is */
    einde(): void;
  };
}

/** Zoveel kaarten "druk op de toets die je ziet" aan het begin van een beurt extra oefenen. */
const EXTRA_KAARTEN = 10;

/**
 * De blokken van een beurt extra oefenen: een tiental kaarten als opwarming,
 * 4 nieuw samengestelde oefenregels en een korte afsluiter van Fien en Jef. Ze gebruiken dezelfde blokken als
 * een gewone les, maar er telt niets mee voor de voortgang.
 */
function extraBlokken(app: App, les: Les): Blok[] {
  const vroegere = app.lessen.filter((l) => l.id < les.id);
  // Afwisseling (28 november 2026): een beurt begint met een tiental kaarten
  // "druk op de toets die je ziet", met dezelfde toetsen als in de les (vooral
  // de nieuwe), en gaat dan naar de regels. Twaalf regels na elkaar zonder
  // iets anders was eentonig. De regels blijven de hoofdzaak.
  const zoek = les.online.find((b): b is ZoekToetsBlok => b.type === "zoek-toets");
  const opwarming: Blok[] = zoek
    ? [{ type: "zoek-toets", titel: t("extra.titel"), duurMinuten: 1, tekst: t("extra.zoek"), toetsen: zoek.toetsen, nadruk: zoek.nadruk, aantal: EXTRA_KAARTEN }]
    : [];
  return [
    ...opwarming,
    {
      type: "reeks",
      titel: t("extra.titel"),
      duurMinuten: 3,
      tekst: t("extra.opdracht"),
      tip: t("extra.tip"),
      regels: maakExtraRegels(les, vroegere),
    },
    { type: "afsluiter", titel: t("extra.eindeTitel"), duurMinuten: 1, tekst: t("extra.klaar") },
  ];
}

export function lesScherm(app: App, les: Les, wortel: HTMLElement, opties: LesOpties = {}): Scherm {
  const { startBlok } = opties;
  const extra = opties.extra === true;
  const verhaal = opties.verhaal;
  const blokken: Blok[] = verhaal ? verhaal.blokken : extra ? extraBlokken(app, les) : les.online;
  const toetsenbord = maakToetsenbord(les.geleerdeToetsen);
  const handen = maakHanden(t("hand.links"), t("hand.rechts"));
  const podium = el("main", { class: "podium", "aria-live": "polite" });
  const hulpStip = el("span", { class: "hulp-stip", "aria-hidden": "true" });
  const hulpTekst = el("span", {});
  const hulpregel = el("p", { class: "hulpregel leeg", "aria-live": "polite" }, hulpStip, hulpTekst);
  const titel = el("h1", { class: "kop-titel" });
  const stapjes = el("ol", { class: "balkjes", "aria-label": t("les.stapjes") });
  let laatsteTekst = "";
  const leesNogEens = el(
    "button",
    { class: "knop knop-klein", type: "button", onclick: () => spreek(laatsteTekst) },
    t("knop.leesVoor"),
  );
  const werkLeesKnopBij = () => (leesNogEens.hidden = !app.voortgang.instellingen.voorlezen);
  werkLeesKnopBij();

  const toetsenbordMelding = el(
    "div",
    { class: "melding melding-toetsenbord", role: "alert", hidden: true },
    el("span", {}, t("melding.toetsenbord")),
    el("button", { class: "knop knop-klein", type: "button", onclick: () => app.naarLeerkracht() }, t("knop.uitlegLeerkracht")),
  );
  const werkToetsenbordMeldingBij = () => {
    toetsenbordMelding.hidden = app.voortgang.toetsenbord !== "fout" || huidigType() === "toetsenbordcheck";
  };

  const scherm = el("div", { class: "scherm scherm-les" });
  wortel.append(scherm);
  const kopMidden = el("div", { class: "kop-les" }, titel, stapjes);
  const kopRechts = [
    leesNogEens,
    voorleesKnop(app, () => {
      werkLeesKnopBij();
      spreek(laatsteTekst);
    }),
  ];
  scherm.append(
    verhaal
      ? kopMetTerug({ tekst: t("knop.verhaal"), titel: t("knop.verhaalTitel"), actie: () => verhaal.terug() }, kopMidden, ...kopRechts)
      : kop(app, kopMidden, ...kopRechts),
    toetsenbordMelding,
    podium,
    // De hulpzin staat tussen de kaart en het toetsenbord, op een vaste plek:
    // ook leeg houdt hij zijn ruimte, zodat niets verspringt (K20).
    hulpregel,
    el("footer", { class: "typzone" }, el("div", { class: "typzone-rij" }, handen.links, toetsenbord.element, handen.rechts)),
  );

  let index = startBlok ?? 0;
  let instantie: BlokInstantie | null = null;
  let timers: number[] = [];
  const sessie: BlokContext["sessie"] = {};
  const huidigType = () => blokken[index]?.type;

  // Tijd per les (alleen voor de leerkracht, src/logica/tijden.ts). De meter start bij
  // de eerste stap die het kind echt doet, dus pas na de vraag "verdergaan of opnieuw".
  const meter = new Tijdmeter(les.id, extra);
  const opActiviteit = () => meter.activiteit();
  const opZichtbaarheid = () => meter.zichtbaarheid(document.hidden);
  scherm.addEventListener("pointerdown", opActiviteit);
  document.addEventListener("visibilitychange", opZichtbaarheid);

  // Controleer de indeling bij de start van elke les (stil, zonder het kind te storen).
  void vraagIndelingOp().then((indeling) => {
    if (indeling === null) return;
    app.voortgang.toetsenbord = indeling === "belgisch" ? "ok" : "fout";
    app.bewaar();
    werkToetsenbordMeldingBij();
  });

  const ctx: BlokContext = {
    app,
    les,
    podium,
    toetsenbord,
    handen,
    sessie,
    toonHulp(teken) {
      const gevonden = teken === null ? undefined : toetsVoorTeken(teken);
      if (!gevonden || teken === null) {
        toetsenbord.markeer([]);
        handen.toon([]);
        hulpTekst.textContent = "";
        hulpregel.classList.add("leeg");
        return;
      }
      toetsenbord.markeer([gevonden.toets.code]);
      handen.toon([gevonden.toets.vinger]);
      hulpStip.className = `hulp-stip kleur-${kleurVanVinger(gevonden.toets.vinger)}`;
      hulpregel.classList.remove("leeg");
      hulpTekst.textContent = hulpzin(teken);
    },
    toonHulpzin(tekst, vinger) {
      hulpTekst.textContent = tekst ?? "";
      hulpregel.classList.toggle("leeg", !tekst);
      if (tekst && vinger) hulpStip.className = `hulp-stip kleur-${kleurVanVinger(vinger)}`;
    },
    toonFout(teken, getypt) {
      ctx.toonHulp(teken);
      if (teken !== null && getypt !== undefined && toetsVoorTeken(teken)) hulpTekst.textContent = hulpzinNaFout(teken, getypt);
      toetsenbord.benadruk();
      handen.benadruk();
    },
    extra,
    hulpAltijd: !app.voortgang.instellingen.hulpPasNaFout,
    hulpNaMs: 3000,
    blokNummer() {
      return index;
    },
    zeg(tekst, erbij = false) {
      laatsteTekst = zonderOpmaak(tekst);
      spreek(laatsteTekst, erbij);
    },
    volgende() {
      toonBlok(index + 1);
    },
    gaNaar(i) {
      toonBlok(i);
    },
    indexVan(type) {
      return blokken.findIndex((b) => b.type === type);
    },
    bewaarPoging(regels) {
      // Extra oefenen bewaart ook (blok "extra"), maar verandert niets aan sterren of slot.
      // Het verhaal bewaart ook (blok "machine"): de metingen per toets tellen mee, de les verandert niet.
      const poging = vatSamen(regels, { les: les.id, blok: extra ? "extra" : (blokken[index]?.type ?? "") });
      voegPogingToe(app.voortgang, poging);
      app.bewaar();
      return nauwkeurigheidVan(poging);
    },
    toonToetsenbord(aan) {
      scherm.classList.toggle("zonder-toetsenbord", !aan);
    },
    later(fn, ms) {
      timers.push(window.setTimeout(fn, ms));
    },
  };

  function werkStapjesBij(): void {
    stapjes.replaceChildren(
      ...blokken.map((blok, i) =>
        el(
          "li",
          {
            class: i < index ? "balkje klaar" : i === index ? "balkje huidig" : "balkje",
            "aria-current": i === index ? "step" : undefined,
            title: titelVan(blok),
          },
          el("span", { class: "verborgen" }, t("les.stap", { nummer: i + 1, totaal: blokken.length, titel: titelVan(blok) })),
        ),
      ),
    );
  }

  function toonBlok(i: number): void {
    instantie?.opruimen?.();
    timers.forEach((id) => clearTimeout(id));
    timers = [];
    ctx.toonHulp(null);
    toetsenbord.toonEnter(false);
    ctx.toonToetsenbord(true);
    podium.replaceChildren();
    (document.activeElement as HTMLElement | null)?.blur?.();
    // In een hoofdstuk: de stroken zijn gelezen zodra het kind bij de machine is of op het einde.
    if (verhaal && (i >= blokken.length || blokken[i].type === "machine")) verhaal.opGelezen();
    if (i >= blokken.length) {
      if (verhaal) verhaal.einde();
      else app.naarStart();
      return;
    }
    index = i;
    if (meter.isGestart) meter.naarBlok(i);
    else meter.start(blokken.map((b) => ({ type: b.type, titel: titelVan(b), geplandMin: b.duurMinuten })), i);
    // Bij de afsluiter is de les doorlopen: bewaar de tijd. Komt het kind er na een
    // nieuwe poging op de eindoefening opnieuw, dan vervangt de nieuwe stand de oude.
    if (blokken[i].type === "afsluiter") {
      bewaarTijd(app.voortgang, meter.stand());
      app.bewaar();
    }
    // Extra oefenen en het verhaal veranderen niets aan waar het kind in de les zelf zat.
    if (!extra && !verhaal) {
      zetBezigBij(app.voortgang, les.id, i, blokken.length);
      app.bewaar();
    }
    werkStapjesBij();
    werkToetsenbordMeldingBij();
    const blok = blokken[i];
    titel.textContent = verhaal
      ? blok.type === "machine"
        ? titelVan(blok)
        : t("verhaal.kop", { nummer: verhaal.hoofdstuk.id, titel: verhaal.hoofdstuk.titel })
      : t("les.kop", { nummer: les.id, titel: titelVan(blok) });
    const functie = blokFunctie(blok);
    instantie = functie ? functie(blok, ctx) : null;
  }

  // Was het kind al bezig met deze les? Dan eerst vragen: verdergaan of opnieuw beginnen.
  const bezig = startBlok === undefined && !extra && !verhaal ? verderBij(app.voortgang, les.id) : null;
  if (bezig !== null && bezig < blokken.length) {
    toonVerderVraag(bezig);
  } else {
    toonBlok(startBlok ?? 0);
  }

  function toonVerderVraag(blok: number): void {
    index = blok;
    werkStapjesBij();
    const blokTitel = titelVan(blokken[blok]);
    titel.textContent = t("les.kop", { nummer: les.id, titel: blokTitel });
    const tekst = t("verder.vraag", { nummer: blok + 1, titel: blokTitel });
    // Een slotscherm (K27 fase 2): Fien en Jef stellen de vraag in hun tekstballon.
    // Enter kiest "verdergaan" (de eerste knop heeft de focus); met Tab kies je "opnieuw beginnen".
    slotscherm(ctx, {
      figuren: "zwaai",
      zin: tekst,
      klasse: "blok-verder",
      knoppen: [
        { tekst: t("verder.knop", { nummer: blok + 1, titel: blokTitel }), actie: () => toonBlok(blok) },
        { tekst: t("verder.opnieuw"), actie: () => toonBlok(0) },
      ],
    });
  }

  return {
    opToets(e) {
      meter.activiteit();
      instantie?.opToets?.(e);
      werkToetsenbordMeldingBij();
    },
    opruimen() {
      instantie?.opruimen?.();
      timers.forEach((id) => clearTimeout(id));
      scherm.removeEventListener("pointerdown", opActiviteit);
      document.removeEventListener("visibilitychange", opZichtbaarheid);
    },
  };
}
