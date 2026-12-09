// Het lesscherm: bovenaan de balk met "Les 2 · Oefenregels 1" en een balkje
// per blok, in het midden het blok, daaronder de hulpzin "Typ de k met je ..."
// en onderaan het schermtoetsenbord tussen de twee getekende handen.

import type { App, Scherm } from "../app";
import { lesNaam, t } from "../content";
import type { Blok, Hoofdstuk, Les, ZoekToetsBlok } from "../content/types";
import { blokFunctie, titelVan } from "../blokken";
import { slotscherm } from "../blokken/oefenscherm";
import { oefenSlot } from "../blokken/oefenslot";
import { beterDanVorige, bolletjesDezeWeek, voegBeurtToe, type Beurt } from "../logica/beurten";
import { regelsVanExtraBeurt } from "../logica/extraoefenen";
import { OEFENEN } from "../logica/instellingen";
import { geleerdeLetters, oefenLessen, volgendStuk, type OefenPlan } from "../logica/oefenen";
import { werkKaartBij } from "../logica/moeilijk";
import { isExtraOpen, markeerLesdag, verderBij, zetBezigBij } from "../logica/voortgang";
import { ActieveTijd, bewaarTijd, dagVan, Tijdmeter, type LesTijd } from "../logica/tijden";
import type { BlokContext, BlokInstantie } from "../blokken/context";
import { kleurVanVinger, shiftVoor, toetsVoorTeken } from "../logica/indeling";
import { isVerkeerdeShift, opShift, shiftBijTeken, shiftNu } from "../logica/shift";
import { meetLesVan, nauwkeurigheidVan, vatSamen, voegPogingToe, type PogingMeting } from "../logica/metingen";
import type { TypOefening } from "../logica/typen";
import { vraagIndelingOp } from "../logica/toetsenbordcheck";
import { el } from "../weergave/dom";
import { maakHanden } from "../weergave/handen";
import { andereShiftZin, gerichteTip, hulpzin, shiftStappen, volgendeKeerZin } from "../weergave/hulpzin";
import { vinkje } from "../weergave/figuren";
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
  /**
   * Een beurt van de oefenpagina (docs/beslissingen.md, punt 26) in plaats van
   * de les: een lus van kaarten en oefenregels tot de gekozen tijd om is, met
   * bovenaan de tijdbalk in plaats van de balkjes. Er telt niets mee voor de
   * les; de metingen per toets worden wel bewaard.
   */
  oefenen?: {
    /** wat de beurt typt en hoe lang (plan.keuze.minuten) */
    plan: OefenPlan;
    /** de moeilijke letters van het kind nu: hun fouten worden per beurt geteld, voor "ging al beter" */
    moeilijk: string[];
    /** de titel van de keuze, voor in de bovenbalk */
    titel: string;
    /** de knop Stoppen en "Terug naar oefenen": naar de oefenpagina */
    terug(): void;
    /** "Nog 5 minuten": een nieuwe, korte beurt met dezelfde keuze */
    nogEens(): void;
  };
  /**
   * Een rustpunt in plaats van de les (docs/beslissingen.md, 47): de vijf
   * stappen van logica/rustpunt.ts, met het nummer van het rustpunt in de
   * bovenbalk. Er is geen schermtoetsenbord. Er telt niets mee voor de les;
   * de metingen per toets worden wel bewaard (blok "rustpunt").
   */
  rustpunt?: {
    nummer: number;
    blokken: Blok[];
  };
}

/** Zoveel kaarten "druk op de toets die je ziet" aan het begin van een beurt extra oefenen. */
const EXTRA_KAARTEN = 10;

/**
 * De blokken van een beurt extra oefenen: een tiental kaarten als opwarming,
 * 4 nieuw samengestelde oefenregels en een korte afsluiter van Fien en Jef. Ze gebruiken dezelfde blokken als
 * een gewone les, maar er telt niets mee voor de voortgang.
 * In les 3 tot 13 begint het blok met de regels met een regel reeksjes van de les (projectdocument 100):
 * samen 5 regels. Ze staat in hetzelfde blok, dus haar metingen tellen mee zoals die van de andere regels.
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
      regels: regelsVanExtraBeurt(les, vroegere),
    },
    { type: "afsluiter", titel: t("extra.eindeTitel"), duurMinuten: 1, tekst: t("extra.klaar") },
  ];
}

export function lesScherm(app: App, les: Les, wortel: HTMLElement, opties: LesOpties = {}): Scherm {
  const { startBlok } = opties;
  const extra = opties.extra === true;
  const verhaal = opties.verhaal;
  const oefenen = opties.oefenen;
  const rustpunt = opties.rustpunt;
  // Doet het kind deze les voor het eerst (nog nooit tot het einde gedaan of afgewerkt)? Bepaald bij het
  // openen van de les, zodat het voor de hele doorloop geldt, ook na de eindoefening. Dan tellen haar
  // pogingen voor de moeilijke letters met hun eigen lesnummer (meetLesVan; docs/beslissingen.md, punt 80).
  const eersteKeer = !extra && !verhaal && !oefenen && !rustpunt && !isExtraOpen(app.voortgang, les.id);
  // Bij een beurt van de oefenpagina komen de blokken er een voor een bij (zie oefenBlok).
  const blokken: Blok[] = rustpunt ? rustpunt.blokken : verhaal ? verhaal.blokken : oefenen ? [] : extra ? extraBlokken(app, les) : les.online;
  /** Telt dit scherm mee voor de les zelf? Niet bij extra oefenen, het verhaal, de oefenpagina of een rustpunt. */
  const teltVoorLes = !extra && !verhaal && !oefenen && !rustpunt;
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

  // Een rustpunt heeft geen schermtoetsenbord: de kaart vult het scherm, bij elke stap.
  const scherm = el("div", { class: rustpunt ? "scherm scherm-les scherm-rustpunt zonder-toetsenbord" : "scherm scherm-les" });
  wortel.append(scherm);
  // De oefenpagina: geen balkjes, maar een smalle balk die volloopt, met eronder
  // "Nog ongeveer 6 minuten". Geen seconden en geen klok (zie werkTijdBij).
  const tijdVulling = el("div", { class: "tijdbalk-vulling" });
  const tijdBalk = el("div", { class: "tijdbalk", role: "progressbar", "aria-label": t("oefenen.tijdbalk"), "aria-valuemin": 0, "aria-valuemax": 100, "aria-valuenow": 0 }, tijdVulling);
  const tijdTekst = el("p", { class: "tijdbalk-tekst" });
  const kopMidden = oefenen ? el("div", { class: "kop-les kop-oefenen" }, titel, tijdBalk, tijdTekst) : el("div", { class: "kop-les" }, titel, stapjes);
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
      : oefenen
        ? kopMetTerug({ tekst: t("oefenen.stoppen"), titel: t("oefenen.stoppenTitel"), actie: () => oefenen.terug() }, kopMidden, ...kopRechts)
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
  /** wat een blok naast het toetsenbord zette (ctx.naastToetsenbord) */
  let naast: Element | null = null;
  let timers: number[] = [];
  const sessie: BlokContext["sessie"] = {};
  const huidigType = () => blokken[index]?.type;

  // Tijd per les (alleen voor de leerkracht, src/logica/tijden.ts). De meter start bij
  // de eerste stap die het kind echt doet, dus pas na de vraag "verdergaan of opnieuw".
  const meter = new Tijdmeter(les.id, extra);

  // ---------- een beurt van de oefenpagina: de tijd, de beurt en de metingen ----------

  // De tijd van de beurt telt alleen actieve tijd en loopt pas na Start. Er
  // loopt geen klok: de balk groeit bij een toets of een klik, in stapjes van
  // een honderdste, zonder animatie. Zo tikt er niets en springt er niets terug.
  const tijd = new ActieveTijd();
  const geplandMs = (oefenen?.plan.keuze.minuten ?? 0) * 60_000;
  const tijdOm = () => oefenen !== undefined && tijd.actiefMs >= geplandMs;
  function werkTijdBij(): void {
    if (!oefenen) return;
    const procent = Math.min(100, Math.floor((100 * tijd.actiefMs) / geplandMs));
    tijdVulling.style.width = `${procent}%`;
    tijdBalk.setAttribute("aria-valuenow", String(procent));
    const restMs = geplandMs - tijd.actiefMs;
    // Afgerond naar boven op hele minuten; in de laatste minuut: "Nog even".
    tijdTekst.textContent = restMs <= 60_000 ? t("oefenen.nogEven") : t("oefenen.nog", { minuten: Math.ceil(restMs / 60_000) });
  }
  werkTijdBij();

  /** Wat de app van deze beurt bewaart (oefenpagina of "Extra"); null: nog niet begonnen. */
  let beurt: Beurt | null = null;
  function beginBeurt(): Beurt {
    const id = Date.now();
    const nieuw: Beurt = oefenen
      ? {
          id,
          datum: dagVan(id),
          bron: oefenen.plan.keuze.bron,
          soort: oefenen.plan.keuze.bron === "vandaag" ? "gemengd" : oefenen.plan.keuze.soort,
          lessen: oefenen.plan.lessen,
          // Zoals voordien alleen de moeilijke letters (of die van een rustpunt), niet de nieuwste:
          // die staan bij de poging (plan.gekozen; projectdocument 110).
          letters: oefenen.plan.gekozen.bron === "nieuwst" ? [] : oefenen.plan.gericht,
          geplandMin: oefenen.plan.keuze.minuten,
          actiefMs: 0,
          af: false,
          toetsen: {},
        }
      : {
          id,
          datum: dagVan(id),
          bron: "extra",
          soort: "gemengd",
          lessen: [les.id],
          letters: [],
          geplandMin: blokken.filter((b) => b.type !== "afsluiter").reduce((som, b) => som + b.duurMinuten, 0),
          actiefMs: 0,
          af: false,
          toetsen: {},
        };
    voegBeurtToe(app.voortgang, nieuw);
    return nieuw;
  }

  // De metingen van een beurt op de oefenpagina: een samenvatting voor de hele
  // beurt, niet een per kaartenreeks. Anders duwt een kwartier oefenen de
  // metingen van de lessen uit de lijst (METING.maxPogingen). Na elk stuk
  // vervangt de nieuwe samenvatting de vorige: stopt het kind of sluit het
  // het tabblad, dan is alles tot het laatste stuk bewaard.
  let oefenRegels: TypOefening[] = [];
  let oefenPoging: PogingMeting | null = null;
  function bewaarOefenPoging(regels: TypOefening[]): void {
    if (!oefenen) return;
    const plaats = oefenPoging ? app.voortgang.metingen.indexOf(oefenPoging) : -1;
    if (oefenPoging && plaats < 0) oefenRegels = [];
    oefenRegels.push(...regels);
    // Een beurt hoort bij de laatste les die het kind deed, niet bij de gekozen les: de regel voor de
    // moeilijke letters telt een letter pas mee vanaf twee lessen na haar eigen les (logica/moeilijk.ts).
    // Het meetnummer (`meetLes`) is hier hetzelfde nummer. Bij de poging staat ook welke letters
    // gericht waren en waarom (projectdocument 110).
    const gedaan = oefenLessen(app.voortgang, app.lessen);
    const lesNummer = gedaan[gedaan.length - 1]?.id ?? les.id;
    const poging = vatSamen(oefenRegels, {
      les: lesNummer,
      meetLes: meetLesVan(lesNummer, gedaan[gedaan.length - 1]?.id),
      blok: "oefenen",
      datum: oefenPoging?.datum,
      openen: app.voortgang.instellingen.lessenOpenen,
      gericht: oefenen.plan.gekozen,
    });
    if (plaats >= 0) app.voortgang.metingen[plaats] = poging;
    else voegPogingToe(app.voortgang, poging);
    oefenPoging = poging;
    if (beurt) {
      beurt.actiefMs = tijd.actiefMs;
      // Telkens opnieuw, in de volgorde van de moeilijke letters (de moeilijkste eerst).
      beurt.toetsen = {};
      for (const letter of oefenen.moeilijk) {
        const m = poging.toetsen[letter];
        if (m) beurt.toetsen[letter] = { aantal: m.aantal, fouten: m.fouten };
      }
    }
  }

  /** Het laatste item of de laatste kaart van het vorige stuk: het volgende begint er niet mee. */
  let laatsteItem: string | null = null;
  /** Het volgende blok van de lus: 5 kaarten, 2 oefenregels, 5 kaarten ... (dezelfde blokken als in een les). */
  function oefenBlok(nummer: number): Blok {
    const stuk = volgendStuk(oefenen!.plan, nummer, Math.random, laatsteItem);
    if (stuk.soort === "kaarten") {
      laatsteItem = stuk.toetsen[stuk.toetsen.length - 1] ?? null;
      return {
        type: "zoek-toets",
        titel: t("oefenen.kaartenTitel"),
        duurMinuten: 1,
        tekst: t("oefenen.kaarten"),
        toetsen: oefenen!.plan.kaartToetsen,
        begin: stuk.toetsen,
        aantal: stuk.toetsen.length,
        // Eerst lezen, dan starten (K28): de beurt wacht op Start; de tijd loopt pas daarna.
        metStart: nummer === 0,
      };
    }
    laatsteItem = stuk.items[stuk.items.length - 1]?.at(-1)?.tekst ?? null;
    return { type: "reeks", titel: t("oefenen.regelsTitel"), duurMinuten: 1, tekst: t("oefenen.regels"), tip: t("oefenen.tip"), regels: stuk.regels };
  }

  /**
   * Het slotscherm van een les, een beurt "Extra", een rustpunt of een machine in het verhaal komt, en
   * wat het kind typte is bewaard: werk de kaart "Mijn moeilijke letters" bij, met de letters van de open
   * lessen (zoals de oefenpagina), en bewaar als ze veranderde (docs/beslissingen.md, punt 81). Op het
   * scherm verandert niets: het kind ziet de kaart pas op de oefenpagina. Een beurt van de oefenpagina
   * zelf doet dit niet: de oefenpagina werkt de kaart bij als het kind ernaar teruggaat.
   */
  function werkKaartBijOpSlot(): void {
    if (oefenen) return;
    if (werkKaartBij(app.voortgang, app.lessen, geleerdeLetters(oefenLessen(app.voortgang, app.lessen)))) app.bewaar();
  }

  /** De tijd is om en de regel of kaart is af: het slotscherm. */
  function toonOefenSlot(): void {
    if (!oefenen) return;
    beurt ??= beginBeurt();
    beurt.af = true;
    beurt.actiefMs = tijd.actiefMs;
    app.bewaar();
    instantie = null;
    tijdVulling.style.width = "100%";
    tijdBalk.setAttribute("aria-valuenow", "100");
    // De regel houdt haar hoogte: er verspringt niets in de bovenbalk.
    tijdTekst.textContent = "\u00A0";
    oefenSlot(ctx, {
      minuten: Math.max(1, Math.round(beurt.actiefMs / 60_000)),
      beter: beterDanVorige(app.voortgang.beurten, beurt),
      bolletjes: bolletjesDezeWeek(app.voortgang),
      nogMinuten: OEFENEN.nogMinuten,
      opNog: () => oefenen.nogEens(),
      opTerug: () => oefenen.terug(),
    });
  }

  const opActiviteit = () => {
    meter.activiteit();
    tijd.moment();
    if (!tijdOm()) werkTijdBij();
  };
  const opZichtbaarheid = () => {
    meter.zichtbaarheid(document.hidden);
    tijd.zichtbaarheid(document.hidden);
  };
  scherm.addEventListener("pointerdown", opActiviteit);
  document.addEventListener("visibilitychange", opZichtbaarheid);

  // Controleer de indeling bij de start van elke les (stil, zonder het kind te storen).
  void vraagIndelingOp().then((indeling) => {
    if (indeling === null) return;
    app.voortgang.toetsenbord = indeling === "belgisch" ? "ok" : "fout";
    app.bewaar();
    werkToetsenbordMeldingBij();
  });

  // ---------- Shift (projectdocument 67, S3 tot S6; docs/beslissingen.md, 48) ----------
  /** de Shift die nu in de hulp getoond wordt; null: het teken vraagt geen Shift */
  let hulpShift: { code: "ShiftLeft" | "ShiftRight"; kant: "links" | "rechts" } | null = null;
  let hulpStap1: HTMLElement | null = null;
  /** Houdt het kind de juiste Shift vast, dan kleurt die toets vol en krijgt stap 1 een vinkje (S4). */
  function werkShiftBij(): void {
    if (!hulpShift) return;
    const nu = shiftNu();
    const vast = nu === hulpShift.kant || nu === "beide" || nu === "onbekend";
    toetsenbord.zetVast(vast ? hulpShift.code : null);
    hulpStap1?.classList.toggle("gedaan", vast);
  }
  const stopShift = opShift(werkShiftBij);
  /** Een zin over Shift op de plek van de hulpzin, zonder stip; ze blijft tot de volgende toets. */
  function zetShiftZin(tekst: string): void {
    hulpregel.classList.remove("leeg", "met-stappen");
    hulpregel.classList.add("zonder-stip");
    hulpTekst.textContent = tekst;
  }
  /** Tel voor de leerkracht (S10): een teken met Shift, en of het de Shift van dezelfde hand was. */
  function telShift(zelfdeHand: boolean): void {
    app.voortgang.shift.metShift++;
    if (zelfdeHand) app.voortgang.shift.zelfdeHand++;
  }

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
        hulpShift = null;
        toetsenbord.zetVast(null);
        hulpTekst.textContent = "";
        hulpregel.classList.add("leeg");
        hulpregel.classList.remove("met-stappen");
        return;
      }
      // Een teken met Shift (S3): twee toetsen lichten op, de handen tonen twee
      // vingers, en de hulpzin heeft twee genummerde stappen.
      const shift = shiftVoor(teken);
      const stappen = shiftStappen(teken);
      toetsenbord.markeer(shift ? [shift.code, gevonden.toets.code] : [gevonden.toets.code]);
      handen.toon(shift ? [shift.vinger, gevonden.toets.vinger] : [gevonden.toets.vinger]);
      hulpStip.className = `hulp-stip kleur-${kleurVanVinger(gevonden.toets.vinger)}`;
      hulpregel.classList.remove("leeg", "zonder-stip");
      hulpregel.classList.toggle("met-stappen", stappen !== undefined);
      if (shift && stappen) {
        const stap = (nummer: number, tekst: string, kleur: string) =>
          el("span", { class: "hulp-stap" }, el("span", { class: `hulp-nummer kleur-${kleur}` }, String(nummer)), tekst, nummer === 1 ? vinkje(18) : null);
        hulpStap1 = stap(1, stappen[0], "paars");
        hulpTekst.replaceChildren(hulpStap1, stap(2, stappen[1], kleurVanVinger(gevonden.toets.vinger)));
        hulpShift = shift;
        werkShiftBij();
      } else {
        hulpShift = null;
        toetsenbord.zetVast(null);
        hulpTekst.textContent = hulpzin(teken);
      }
    },
    toonHulpzin(tekst, vinger) {
      hulpregel.classList.remove("met-stappen");
      hulpTekst.textContent = tekst ?? "";
      hulpregel.classList.toggle("leeg", !tekst);
      if (tekst && vinger) hulpStip.className = `hulp-stip kleur-${kleurVanVinger(vinger)}`;
    },
    toonFout(teken, getypt) {
      ctx.toonHulp(teken);
      // Een eigen zin voor deze misser (S7: Shift vergeten, de puntkomma; of de l en de i).
      // De toetsen en de vingers blijven oplichten; alleen de zin verandert.
      const tip = teken !== null && getypt !== undefined && toetsVoorTeken(teken) ? gerichteTip(teken, getypt) : null;
      if (tip) zetShiftZin(tip);
      toetsenbord.benadruk();
      handen.benadruk();
    },
    andereShift(teken) {
      const shift = shiftVoor(teken);
      if (!shift || !isVerkeerdeShift(shift.kant)) return false;
      telShift(true);
      zetShiftZin(andereShiftZin(teken));
      toetsenbord.benadruk();
      handen.benadruk();
      return true;
    },
    naJuist(teken) {
      const shift = shiftVoor(teken);
      if (!shift) return;
      // Mild (S6): de hoofdletter telt, maar de zin zegt welke pink de volgende keer.
      const verkeerd = isVerkeerdeShift(shift.kant);
      if (shiftBijTeken() !== "onbekend") telShift(verkeerd);
      if (verkeerd) zetShiftZin(volgendeKeerZin(teken));
    },
    // Ook op de oefenpagina en in een rustpunt telt niets mee voor de voortgang.
    extra: extra || oefenen !== undefined || rustpunt !== undefined,
    opStart() {
      if (!oefenen) return;
      tijd.start();
      beurt ??= beginBeurt();
      app.bewaar();
    },
    tijdOm,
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
      if (oefenen) {
        bewaarOefenPoging(regels);
        app.bewaar();
        return nauwkeurigheidVan(vatSamen(regels, { les: les.id, blok: "oefenen" }));
      }
      // Extra oefenen bewaart ook (blok "extra"), maar verandert niets aan sterren of slot.
      // Het verhaal bewaart ook (blok "machine"): de metingen per toets tellen mee, de les verandert niet.
      // Elke bewaarde poging krijgt de stand erbij (woord of 90%; projectdocument 34).
      // Een rustpunt bewaart ook (blok "rustpunt"): de lettercheck en het overtypen tellen mee voor de moeilijke letters.
      // "Extra" hoort, net als een beurt op de oefenpagina, bij de laatste les die het kind deed: zo telt
      // "Extra" bij een oudere les mee voor de letters van die les (docs/beslissingen.md, punt 54). Een les
      // opnieuw doen, een rustpunt en het verhaal houden het nummer van hun eigen les in `les`: het slot,
      // de stempels en het leerkrachtscherm lezen dat. Voor de moeilijke letters krijgt elke poging een
      // tweede nummer, `meetLes`: de hoogste van de eigen les en de laatste afgewerkte les. Zo telt een
      // oude les opnieuw doen (of een machine wekken) mee voor de letters van die les (projectdocument 110).
      // Een les die het kind voor het eerst doet (bv. een gemiste les inhalen) telt met haar eigen nummer.
      const laatste = oefenLessen(app.voortgang, app.lessen).at(-1)?.id;
      const lesNummer = extra && !rustpunt ? (laatste ?? les.id) : les.id;
      const poging = vatSamen(regels, { les: lesNummer, meetLes: meetLesVan(les.id, laatste, eersteKeer), blok: rustpunt ? "rustpunt" : extra ? "extra" : (blokken[index]?.type ?? ""), openen: app.voortgang.instellingen.lessenOpenen });
      voegPogingToe(app.voortgang, poging);
      app.bewaar();
      // In het verhaal bewaart alleen de machine, een keer, net voor haar slot: dan de kaart bijwerken.
      if (verhaal) werkKaartBijOpSlot();
      return nauwkeurigheidVan(poging);
    },
    toonToetsenbord(aan) {
      scherm.classList.toggle("zonder-toetsenbord", !aan || rustpunt !== undefined);
    },
    naastToetsenbord(node) {
      naast?.remove();
      naast = node;
      // De handen zijn weg en het toetsenbord is wat groter: toetsenbord en gevel
      // staan samen in het midden (stijl.css, "Het toetsenbordhuis").
      toetsenbord.element.parentElement?.classList.toggle("met-naast", node !== null);
      if (node) toetsenbord.element.after(node);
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
    ctx.naastToetsenbord(null);
    podium.replaceChildren();
    (document.activeElement as HTMLElement | null)?.blur?.();
    // In een hoofdstuk: de stroken zijn gelezen zodra het kind bij de machine is of op het einde.
    if (verhaal && (i >= blokken.length || blokken[i].type === "machine")) verhaal.opGelezen();
    // De oefenpagina: is de tijd om, dan komt het slotscherm; anders het volgende stuk van de lus.
    if (oefenen && i >= blokken.length) {
      if (tijdOm()) {
        index = i;
        toonOefenSlot();
        return;
      }
      blokken.push(oefenBlok(i));
    }
    if (i >= blokken.length) {
      if (verhaal) verhaal.einde();
      else app.naarStart();
      return;
    }
    index = i;
    // De lesdag (voor de bolletjes "extra geoefend"): de dag waarop het kind de les voor het eerst opent.
    if (teltVoorLes) markeerLesdag(app.voortgang, les.id, dagVan(Date.now()));
    if (oefenen || rustpunt) {
      // De oefenpagina meet haar eigen tijd (ActieveTijd), niet de tijd per stap van een les.
      // Een rustpunt meet geen tijd per stap: het is geen les.
    } else if (meter.isGestart) meter.naarBlok(i);
    else meter.start(blokken.map((b) => ({ type: b.type, titel: titelVan(b), geplandMin: b.duurMinuten })), i);
    // Bij de afsluiter is de les doorlopen: bewaar de tijd. Komt het kind er na een
    // nieuwe poging op de eindoefening opnieuw, dan vervangt de nieuwe stand de oude.
    if (blokken[i].type === "afsluiter") {
      const stand: LesTijd = { ...meter.stand(), openen: app.voortgang.instellingen.lessenOpenen };
      bewaarTijd(app.voortgang, stand);
      // "Extra" bij een les: de beurt is af (ze telt voor de bolletjes "extra geoefend").
      if (extra) {
        beurt ??= beginBeurt();
        beurt.af = true;
        beurt.actiefMs = stand.actiefMs;
      }
      app.bewaar();
    }
    // Extra oefenen, het verhaal en de oefenpagina veranderen niets aan waar het kind in de les zelf zat.
    if (teltVoorLes) {
      zetBezigBij(app.voortgang, les.id, i, blokken.length);
      app.bewaar();
    }
    if (!oefenen) werkStapjesBij();
    werkToetsenbordMeldingBij();
    const blok = blokken[i];
    titel.textContent = rustpunt
      ? t("rustpunt.kop", { nummer: rustpunt.nummer, titel: titelVan(blok) })
      : oefenen
      ? oefenen.titel
      : verhaal
      ? blok.type === "machine"
        ? titelVan(blok)
        : t("verhaal.kop", { nummer: verhaal.hoofdstuk.id, titel: verhaal.hoofdstuk.titel })
      : t("les.kop", { les: lesNaam(les.id), titel: kopTitel(blok) });
    const functie = blokFunctie(blok);
    instantie = functie ? functie(blok, ctx) : null;
    // Het slotscherm van een les, "Extra" of een rustpunt: pas nu de kaart bijwerken, want het blok zelf
    // bewaart nog (de afsluiter werkt de les af, het slot van een rustpunt bewaart het rustpunt).
    if (blok.type === "afsluiter" || blok.type === "rustpunt-slot") werkKaartBijOpSlot();
  }

  /**
   * De titel in de kop. Op het slotscherm van de les zelf hangt hij af van het resultaat van de
   * eindoefening: niet gehaald is "Nog eens proberen", zoals de ballon en de knop "Opnieuw".
   * Gehaald, of een les zonder meting: de titel van het blok ("Goed gedaan"). Het resultaat staat
   * al vast als het slotscherm verschijnt, dus de kop wordt een keer gezet en verspringt niet
   * (beslissingen 46).
   */
  function kopTitel(blok: Blok): string {
    if (teltVoorLes && blok.type === "afsluiter" && sessie.resultaat?.gehaald === false) return t("eind.titelNietGehaald");
    return titelVan(blok);
  }

  // Was het kind al bezig met deze les? Dan eerst vragen: verdergaan of opnieuw beginnen.
  const bezig = startBlok === undefined && teltVoorLes ? verderBij(app.voortgang, les.id) : null;
  if (bezig !== null && bezig < blokken.length) {
    toonVerderVraag(bezig);
  } else {
    toonBlok(startBlok ?? 0);
  }

  function toonVerderVraag(blok: number): void {
    index = blok;
    werkStapjesBij();
    const blokTitel = titelVan(blokken[blok]);
    titel.textContent = t("les.kop", { les: lesNaam(les.id), titel: blokTitel });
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
      tijd.moment();
      // "Extra" bij een les: de beurt begint bij de eerste toets.
      if (extra && !beurt) beurt = beginBeurt();
      instantie?.opToets?.(e);
      // De balk groeit alleen terwijl het kind oefent; op het slotscherm blijft hij vol.
      if (instantie) werkTijdBij();
      werkToetsenbordMeldingBij();
    },
    opruimen() {
      instantie?.opruimen?.();
      // Stoppen kan altijd, zonder dat er iets verloren gaat: wat het kind al
      // oefende, blijft bewaard. Een gestopte beurt telt niet als "af".
      if (beurt && !beurt.af) {
        if (oefenen) tijd.moment();
        beurt.actiefMs = oefenen ? tijd.actiefMs : meter.stand().actiefMs;
        app.bewaar();
      }
      timers.forEach((id) => clearTimeout(id));
      stopShift();
      scherm.removeEventListener("pointerdown", opActiviteit);
      document.removeEventListener("visibilitychange", opZichtbaarheid);
    },
  };
}
