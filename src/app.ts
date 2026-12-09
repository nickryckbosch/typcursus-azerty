// De app: houdt de voortgang bij, wisselt tussen schermen en verdeelt de
// toetsaanslagen. Er is altijd precies een scherm actief.

import { LESSEN, RUSTPUNTEN, VERHAAL, t } from "./content";
import type { Hoofdstuk, Les, Rustpunt } from "./content/types";
import { bewaarVoortgang, leesVoortgang } from "./logica/opslag";
import { verraadtVerkeerdeIndeling } from "./logica/toetsenbordcheck";
import { teltAlsTeken } from "./logica/typen";
import { blokkenVan, lesVan, markeerGelezen, staatVan } from "./logica/verhaal";
import { geldigeKeuze, geleerdeLetters, maakPlan, oefenLessen, type OefenKeuze } from "./logica/oefenen";
import { kaartLetters, werkKaartBij } from "./logica/moeilijk";
import { OEFENEN } from "./logica/instellingen";
import { REISPAS_STAP, rustpuntBlokken } from "./logica/rustpunt";
import { vergeetShift, volgShift } from "./logica/shift";
import type { Voortgang } from "./logica/voortgang";
import { el } from "./weergave/dom";
import { stopVoorlezen, zetVoorlezen } from "./weergave/spraak";
import { startScherm } from "./schermen/start";
import { lesScherm } from "./schermen/les";
import { lescodeScherm } from "./schermen/lescode";
import { oefenbordScherm } from "./schermen/oefenbord";
import { leerkrachtScherm } from "./schermen/leerkracht";
import { verhaalScherm } from "./schermen/verhaal";
import { keuzeTitel, oefenScherm } from "./schermen/oefenen";

export interface Scherm {
  opToets?(e: KeyboardEvent): void;
  opruimen?(): void;
}

// "hoofdstuk": een hoofdstuk van het verhaal, in het lesscherm (de strip en de machine).
// "oefenen": de oefenpagina (kiezen); "oefenbeurt": een beurt van de oefenpagina, in het lesscherm.
// "rustpunt": een rustpunt, in het lesscherm (logica/rustpunt.ts).
type SchermNaam = "start" | "les" | "lescode" | "oefenbord" | "leerkracht" | "verhaal" | "hoofdstuk" | "oefenen" | "oefenbeurt" | "rustpunt";

/** Op deze schermen typt het kind: een spatie of Enter is daar een getypt teken. */
const TYPSCHERMEN: SchermNaam[] = ["les", "lescode", "oefenbord", "hoofdstuk", "oefenbeurt", "rustpunt"];

export class App {
  voortgang: Voortgang = leesVoortgang();
  readonly lessen: Les[] = LESSEN;

  private readonly inhoud: HTMLElement;
  private readonly hoofdletterMelding: HTMLElement;
  private scherm: Scherm | null = null;
  private schermNaam: SchermNaam = "start";
  /** het hoofdstuk dat open is (voor Esc: terug naar het verhaal, bij dat hoofdstuk) */
  private hoofdstukNu: number | undefined;

  constructor(wortel: HTMLElement) {
    this.hoofdletterMelding = el("div", { class: "melding melding-hoofdletters", role: "alert", hidden: true }, t("melding.hoofdletters"));
    this.inhoud = el("div", { class: "inhoud" });
    wortel.replaceChildren(this.hoofdletterMelding, this.inhoud);
    zetVoorlezen(this.voortgang.instellingen.voorlezen);
    window.addEventListener("keydown", (e) => this.opToets(e));
    window.addEventListener("keyup", (e) => {
      volgShift(e);
      this.werkHoofdlettersBij(e);
    });
    // Verliest het venster de focus, dan mist de app het loslaten van een Shift.
    window.addEventListener("blur", vergeetShift);
  }

  bewaar(): void {
    bewaarVoortgang(this.voortgang);
  }

  zetVoorlezen(aan: boolean): void {
    this.voortgang.instellingen.voorlezen = aan;
    zetVoorlezen(aan);
    this.bewaar();
  }

  naarStart(): void {
    this.toon("start", (w) => startScherm(this, w));
  }

  /** Open een les. Zonder blok: verdergaan waar het kind gestopt is (de les vraagt het eerst). */
  naarLes(les: Les, blok?: number): void {
    this.toon("les", (w) => lesScherm(this, les, w, { startBlok: blok }));
  }

  /** Extra oefenen bij een les (K15): 4 nieuwe oefenregels (in les 3 tot 13 met een regel reeksjes ervoor), telt niet mee voor de voortgang. */
  naarExtra(les: Les): void {
    this.toon("les", (w) => lesScherm(this, les, w, { extra: true }));
  }

  /** De oefenpagina (tabblad Oefenen). Is extra oefenen nog nergens open, dan is er geen oefenpagina: naar de lessen. */
  naarOefenen(): void {
    if (oefenLessen(this.voortgang, this.lessen).length === 0) return this.naarStart();
    this.toon("oefenen", (w) => oefenScherm(this, w));
  }

  /**
   * Een beurt van de oefenpagina: een lus van kaarten en oefenregels tot de
   * gekozen tijd om is. Het lesscherm tekent ze, met de tijdbalk bovenaan.
   * Er telt niets mee voor de lessen.
   */
  naarOefenbeurt(gevraagd: OefenKeuze, gericht?: string[]): void {
    const open = oefenLessen(this.voortgang, this.lessen);
    // "Mijn oefening van vandaag" werkt de kaart "Mijn moeilijke letters" bij (zoals het openen van de
    // oefenpagina); de andere keuzes lezen de kaart zoals ze is (docs/beslissingen.md, punt 53).
    if (!gericht && gevraagd.bron === "vandaag" && werkKaartBij(this.voortgang, this.lessen, geleerdeLetters(open))) this.bewaar();
    // Met `gericht` (na een rustpunt): de letters van "Dit oefenen we nog even", in plaats van wat de metingen zeggen.
    const moeilijk = gericht ?? kaartLetters(this.voortgang);
    const keuze = geldigeKeuze(gevraagd, open, this.lessen, moeilijk);
    const plan = maakPlan(keuze, open, this.lessen, moeilijk, { naRustpunt: gericht !== undefined });
    if (!plan) return this.naarStart();
    this.toon("oefenbeurt", (w) =>
      lesScherm(this, plan.les, w, {
        oefenen: {
          plan,
          moeilijk,
          titel: keuzeTitel(keuze),
          terug: () => this.naarOefenen(),
          nogEens: () => this.naarOefenbeurt({ ...keuze, minuten: OEFENEN.nogMinuten }, gericht),
        },
      }),
    );
  }

  /**
   * Na een rustpunt: een korte beurt van de oefenpagina, gericht op de letters
   * van "Dit oefenen we nog even" (projectdocument 65). Is de oefenpagina nog
   * nergens open, dan gaat het kind naar de lessen (naarOefenbeurt).
   */
  naarOefenLetters(letters: string[]): void {
    this.naarOefenbeurt({ bron: "moeilijk", les: null, soort: "woorden", minuten: OEFENEN.nogMinuten }, letters);
  }

  /**
   * Een rustpunt (docs/beslissingen.md, 47): de vijf stappen, in het lesscherm,
   * met de letters van de les waarna het komt. Er telt niets mee voor de lessen.
   */
  naarRustpunt(rustpunt: Rustpunt, blok = 0): void {
    const les = this.lessen.find((l) => l.id === rustpunt.naLes);
    if (!les) return this.naarStart();
    const blokken = rustpuntBlokken(rustpunt, {
      start: t("rustpunt.stap.start"),
      letters: t("rustpunt.stap.letters"),
      dictee: t("rustpunt.stap.dictee"),
      overtypen: t("rustpunt.stap.overtypen"),
      slot: t("rustpunt.stap.slot"),
      reispas: t("rustpunt.stap.reispas"),
    });
    // De opdracht van elk deel komt uit teksten.json, niet uit rustpunten.json: ze is voor elk rustpunt dezelfde.
    for (const b of blokken) {
      if (b.type === "lettercheck") b.tekst = t("lettercheck.opdracht");
      if (b.type === "overtypen") b.tekst = t("overtypen.uitleg");
    }
    this.toon("rustpunt", (w) => lesScherm(this, les, w, { startBlok: blok, rustpunt: { nummer: rustpunt.nummer, blokken } }));
  }

  /**
   * De reispas (docs/beslissingen.md, 49): de laatste stap van het rustpunt met
   * de reispas, voor een kind dat dat rustpunt al deed. Anders: naar de lessen.
   */
  naarReispas(): void {
    const rustpunt = RUSTPUNTEN.find((r) => r.reispas === true);
    if (!rustpunt || this.voortgang.rustpunten[String(rustpunt.nummer)] === undefined) return this.naarStart();
    this.naarRustpunt(rustpunt, REISPAS_STAP);
  }

  /** Het scherm om het woord van de leerkracht te typen (stand "woord", projectdocument 34). */
  naarLescode(les: Les): void {
    this.toon("lescode", (w) => lescodeScherm(this, les, w));
  }

  naarOefenbord(): void {
    this.toon("oefenbord", (w) => oefenbordScherm(this, w));
  }

  naarLeerkracht(): void {
    this.toon("leerkracht", (w) => leerkrachtScherm(this, w));
  }

  /** Het verhaaloverzicht (proef, projectdocument 39, V7). Met een nummer: dat hoofdstuk is gekozen. */
  naarVerhaal(hoofdstuk?: number): void {
    this.toon("verhaal", (w) => verhaalScherm(this, w, hoofdstuk));
  }

  /**
   * Lees een hoofdstuk: de stroken van de strip en, als er een is, de machine.
   * Het lesscherm tekent het, met de letters van de les waarna het hoofdstuk
   * opengaat. Er telt niets mee voor de lessen.
   */
  naarHoofdstuk(hoofdstuk: Hoofdstuk, blok = 0): void {
    const blokken = blokkenVan(hoofdstuk, VERHAAL, this.lessen);
    if (blokken.length === 0) return this.naarVerhaal(hoofdstuk.id);
    this.hoofdstukNu = hoofdstuk.id;
    this.toon("hoofdstuk", (w) =>
      lesScherm(this, lesVan(hoofdstuk, this.lessen), w, {
        startBlok: blok,
        verhaal: {
          hoofdstuk,
          blokken,
          opGelezen: () => {
            markeerGelezen(this.voortgang, hoofdstuk.id);
            this.bewaar();
          },
          terug: () => this.naarVerhaal(hoofdstuk.id),
          // Is er nog een nieuw hoofdstuk, dan staat dat klaar; anders het hoofdstuk dat het kind net las.
          einde: () => this.naarVerhaal(VERHAAL.hoofdstukken.some((h) => staatVan(h, this.voortgang) === "nieuw") ? undefined : hoofdstuk.id),
        },
      }),
    );
  }

  private toon(naam: SchermNaam, maak: (wortel: HTMLElement) => Scherm): void {
    this.scherm?.opruimen?.();
    stopVoorlezen();
    this.inhoud.replaceChildren();
    this.schermNaam = naam;
    this.scherm = maak(this.inhoud);
    window.scrollTo(0, 0);
    // Schaalt het scherm als een dia, dan scrolt een lang scherm binnen de dia.
    this.inhoud.parentElement?.scrollTo?.(0, 0);
  }

  private werkHoofdlettersBij(e: KeyboardEvent): void {
    // Een knop reageert op de spatie bij het loslaten: ook dan niet op een slotscherm.
    if (e.type === "keyup" && e.key === " " && document.activeElement?.closest?.(".blok-slot")) e.preventDefault();
    const aan = e.getModifierState?.("CapsLock") ?? false;
    this.hoofdletterMelding.hidden = !aan || this.schermNaam === "start" || this.schermNaam === "oefenen" || this.schermNaam === "leerkracht";
  }

  private opToets(e: KeyboardEvent): void {
    // Welke Shift houdt het kind vast (logica/shift.ts)? Voor de hulp en voor "Zoek de hoofdletter".
    volgShift(e);
    this.werkHoofdlettersBij(e);

    // Verborgen ingang voor de leerkracht.
    if (e.ctrlKey && e.shiftKey && e.code === "KeyL") {
      e.preventDefault();
      this.naarLeerkracht();
      return;
    }
    if (e.key === "Escape" && this.schermNaam !== "start") {
      e.preventDefault();
      // Uit een hoofdstuk ga je terug naar het verhaal, niet naar de lessen.
      if (this.schermNaam === "hoofdstuk") this.naarVerhaal(this.hoofdstukNu);
      // Uit een beurt van de oefenpagina ga je terug naar de oefenpagina (zoals de knop Stoppen).
      else if (this.schermNaam === "oefenbeurt") this.naarOefenen();
      else this.naarStart();
      return;
    }

    // Een knop of invoerveld met focus: laat de browser zijn werk doen.
    const actief = document.activeElement;
    if (actief instanceof HTMLInputElement || actief instanceof HTMLTextAreaElement || actief instanceof HTMLSelectElement) return;
    if (actief instanceof HTMLButtonElement && (e.key === "Enter" || e.key === " ")) {
      // Op een slotscherm (einde van een les, "Je was al bezig") kies je met de
      // muis: een toets op een knop doet niets (projectdocument 70). Alleen de
      // knop Verder met de Enter-toets erin (Start) laat Enter door naar het blok.
      if (actief.closest(".blok-slot") && (e.key === " " || e.repeat || !actief.classList.contains("knop-verder"))) {
        e.preventDefault();
        return;
      }
      // Uitzondering tijdens het typen: een knop in de bovenbalk (bv. "Voorlezen",
      // aangeklikt met de muis) mag geen spatie of Enter opslokken. Een spatie is
      // dan een getypt teken; een Enter ook, tenzij het kind bewust met Tab naar
      // die knop ging.
      const typscherm = TYPSCHERMEN.includes(this.schermNaam);
      const kopKnop = actief.closest(".kop") !== null;
      const bewustGekozen = e.key === "Enter" && actief.matches(":focus-visible");
      if (!typscherm || !kopKnop || bewustGekozen) return;
      actief.blur();
    }

    if (verraadtVerkeerdeIndeling(e.code, e.key) && this.voortgang.toetsenbord !== "fout") {
      this.voortgang.toetsenbord = "fout";
      this.bewaar();
    }

    // Tijdens het typen: geen scrollen bij spatie, geen snelzoeken van Chrome.
    if (TYPSCHERMEN.includes(this.schermNaam) && (teltAlsTeken(e) || e.key === "Enter")) {
      e.preventDefault();
    }
    this.scherm?.opToets?.(e);
  }
}
