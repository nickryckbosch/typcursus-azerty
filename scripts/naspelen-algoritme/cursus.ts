// Een nagespeeld kind typt de hele cursus, met de echte code van de app.
//
// Uit de app komen: de lesteksten (LESSEN, RUSTPUNTEN), de kaarten (zoekReeks),
// de spelregels (beekStenen, overgooiRegels, woordRegels), de regels van
// "Extra" (regelsVanExtraBeurt), de beurt van de oefenpagina (maakPlan,
// volgendStuk), het typen zelf (typ), de samenvatting van een poging
// (vatSamen, voegPogingToe, meetLesVan), de eindoefening
// (registreerEindoefening, moetKortZijn), en de regel en de kaart
// (moeilijkeLetters, werkKaartBij, kaartLetters).
//
// Nagebouwd is alleen wat in de app in een scherm zit (src/schermen/les.ts en
// de blokken): welk nummer een poging krijgt, en dat een beurt een samenvatting
// is. Dat staat hier in `nummers`; gelijk-aan-app.naspeel.ts toont dat de echte
// app dezelfde nummers bewaart.

import { LESSEN, RUSTPUNTEN } from "../../src/content";
import type { EindoefeningBlok, Les, ZoekToetsBlok } from "../../src/content/types";
import { regelsVanExtraBeurt } from "../../src/logica/extraoefenen";
import { OEFENEN } from "../../src/logica/instellingen";
import { foutenVan, meetLesVan, nauwkeurigheidVan, vatSamen, voegPogingToe, type GerichtMeting, type PogingMeting } from "../../src/logica/metingen";
import { kaartLetters, moeilijkeLetters, werkKaartBij } from "../../src/logica/moeilijk";
import { geldigeKeuze, geleerdeLetters, maakPlan, oefenLessen, volgendStuk, type OefenKeuze } from "../../src/logica/oefenen";
import { beekStenen, woordRegels, zoekReeks, type Toeval } from "../../src/logica/reeksen";
import { nieuweOefening, typ, woordenPerMinuut, type TypOefening } from "../../src/logica/typen";
import { DOEL_NAUWKEURIGHEID, isExtraOpen, lesVoortgang, markeerAfgewerkt, markeerEindeBereikt, moetKortZijn, nieuweVoortgang, registreerEindoefening, type Voortgang } from "../../src/logica/voortgang";
import { overgooiRegels } from "../../src/spellen/overgooien";
import { SLEE } from "../../src/spellen/slee";
import { WOORDSPEL } from "../../src/spellen/woordspel";
import { AANNAMES, toeval, Vingers, type Kind, type Leren } from "./kinderen";

/** De lessen met oefeningen (les 1 tot 16). */
export const CURSUS: Les[] = LESSEN.filter((l) => l.id >= 1);
/** Zoveel kaarten heeft de opwarming van "Extra" (EXTRA_KAARTEN in src/schermen/les.ts). */
const EXTRA_KAARTEN = 10;

export type Soort = "les" | "opnieuw" | "extra" | "rustpunt" | "oefenen";

/**
 * Welke nummers een poging krijgt (nagebouwd uit `bewaarPoging` en
 * `bewaarOefenPoging` in src/schermen/les.ts).
 * @param eersteKeer bij "les": bepaald bij het openen van de les (!isExtraOpen)
 */
export function nummers(v: Voortgang, les: Les, soort: Soort, blokType: string, eersteKeer: boolean): { les: number; meetLes: number; blok: string } {
  const laatste = oefenLessen(v, LESSEN).at(-1)?.id;
  if (soort === "oefenen") {
    const nummer = laatste ?? les.id;
    return { les: nummer, meetLes: meetLesVan(nummer, laatste), blok: "oefenen" };
  }
  const lesNummer = soort === "extra" ? (laatste ?? les.id) : les.id;
  const eerste = (soort === "les" || soort === "opnieuw") && eersteKeer;
  return { les: lesNummer, meetLes: meetLesVan(les.id, laatste, eerste), blok: soort === "rustpunt" ? "rustpunt" : soort === "extra" ? "extra" : blokType };
}

/** De regels van het spel van een les, zoals het spel zelf ze maakt (src/spellen). */
export function spelRegels(les: Les, rnd: Toeval): string[] {
  const blok = les.online.find((b) => b.type === "spel");
  if (!blok || blok.type !== "spel") return [];
  if (blok.spel === "beek") {
    const letters = blok.tekens.filter((x) => x !== " ");
    return Array.from({ length: 3 }, () => beekStenen(letters, 12, rnd).join(""));
  }
  if (blok.spel === "overgooien") return overgooiRegels(blok.tekens, les.nieuweToetsen, rnd);
  if (blok.spel === "slee") return woordRegels(blok.woorden ?? [], SLEE.woorden, 1, rnd);
  if (blok.regels && blok.regels.length > 0) return blok.regels;
  return woordRegels(blok.woorden ?? [], WOORDSPEL.regels, WOORDSPEL.woordenPerRegel, rnd);
}

export interface Opties {
  kind: Kind;
  /** foutkans van een zwakke letter in het begin (0,20 of 0,12) */
  niveau: number;
  leren: Leren;
  /** true: zoals de app nu; false: "niet richten" (de app bewaart wat ze gekozen zou hebben) */
  richten: boolean;
  zaad: number;
  /** false: een les opnieuw doen telt met haar eigen nummer, zoals voor deel 1 (alleen om te vergelijken) */
  opnieuwTelt?: boolean;
}

/** Een beurt "Mijn oefening van vandaag". */
export interface Beurt {
  naLes: number;
  gekozen: GerichtMeting;
  /** hoe vaak elke letter gevraagd werd in deze beurt */
  aantal: Record<string, number>;
  posities: number;
}

/** De stand na een les (en na het extra oefenen dat erop volgt). */
export interface Stand {
  les: number;
  /** de kaart zoals de app ze toont (bijgewerkt bij de oefenpagina) */
  kaart: string[];
  /** wat de regel nu zou zeggen, zonder de kaart te veranderen */
  regel: string[];
  /** de echte foutkans van elke zwakke letter, nu */
  foutkans: Record<string, number>;
}

export interface Verloop {
  v: Voortgang;
  beurten: Beurt[];
  standen: Stand[];
  /** telkens als de kaart bijgewerkt werd: na welke les, de letters, en de echte foutkans van de zwakke letters op dat moment */
  kaartMomenten: { naLes: number; letters: string[]; foutkans: Record<string, number> }[];
  /** hoe vaak elke letter gevraagd werd, in de hele cursus */
  gevraagd: Record<string, number>;
  /** hoe vaak het kind de eindoefening van een les niet haalde */
  nietGehaald: number;
}

/** Speel een kind door de hele cursus. Hetzelfde zaad geeft hetzelfde kind en hetzelfde schema. */
export function speelCursus(o: Opties): Verloop {
  // Drie soorten toeval, elk met een eigen reeks: wat het kind doet (schema), welke
  // tekst de app maakt, en hoe de vingers gaan. Zo hebben de twee groepen hetzelfde schema.
  const rndSchema = toeval(o.zaad * 3 + 1);
  const rndTekst = toeval(o.zaad * 3 + 2);
  const vingers = new Vingers(
    o.kind,
    o.niveau,
    o.leren,
    toeval(o.zaad * 3 + 3),
    CURSUS.map((l) => ({ les: l.id, letters: l.nieuweToetsen.filter((x) => x.length === 1) })),
  );
  const v = nieuweVoortgang();
  markeerAfgewerkt(v, 0);
  const uit: Verloop = { v, beurten: [], standen: [], kaartMomenten: [], gevraagd: {}, nietGehaald: 0 };
  let klok = 0;
  let dag = 0;
  const datum = () => `2027-01-${String(1 + (dag % 28)).padStart(2, "0")}T09:00:00`;

  /** Het kind typt regels; geeft de oefeningen terug. `tot`: stop na de regel waarin deze tijd om is. */
  function typRegels(regels: string[], geleerd: string[], tot?: number): TypOefening[] {
    const oefeningen: TypOefening[] = [];
    for (const regel of regels) {
      if (tot !== undefined && klok >= tot) break;
      const oef = nieuweOefening(regel);
      for (const teken of regel) {
        const verkeerd = vingers.fout(teken, geleerd);
        if (verkeerd !== null) {
          klok += vingers.tijd(teken.toLowerCase());
          typ(oef, verkeerd, klok);
        }
        klok += vingers.tijd(teken.toLowerCase());
        typ(oef, teken, klok);
        uit.gevraagd[teken] = (uit.gevraagd[teken] ?? 0) + 1;
      }
      oefeningen.push(oef);
      klok += AANNAMES.tussenRegelsMs;
    }
    return oefeningen;
  }

  /** Kaarten "druk op de toets die je ziet": een oefening; met `tot` stopt ze na de kaart waarop de tijd om is. */
  function typKaarten(kaarten: string[], geleerd: string[], tot?: number): TypOefening[] {
    const oef = nieuweOefening(kaarten.join(""));
    for (const teken of kaarten) {
      const verkeerd = vingers.fout(teken, geleerd);
      if (verkeerd !== null) {
        klok += vingers.tijd(teken.toLowerCase());
        typ(oef, verkeerd, klok);
      }
      klok += vingers.tijd(teken.toLowerCase());
      typ(oef, teken, klok);
      uit.gevraagd[teken] = (uit.gevraagd[teken] ?? 0) + 1;
      if (tot !== undefined && klok >= tot) break;
    }
    return [oef];
  }

  function bewaar(les: Les, soort: Soort, blokType: string, eersteKeer: boolean, regels: TypOefening[]): PogingMeting {
    const n = nummers(v, les, soort, blokType, eersteKeer);
    const poging = vatSamen(regels, { les: n.les, meetLes: n.meetLes, blok: n.blok, datum: datum(), openen: v.instellingen.lessenOpenen });
    // Alleen om te vergelijken met voor deel 1: een les opnieuw doen telde toen met haar eigen nummer.
    if (soort === "opnieuw" && o.opnieuwTelt === false) delete poging.meetLes;
    voegPogingToe(v, poging);
    return poging;
  }

  /** De blokken van een les, in volgorde. `opnieuw`: het kind doet een oude les opnieuw. */
  function doeLes(les: Les, opnieuw: boolean): void {
    const soort: Soort = opnieuw ? "opnieuw" : "les";
    const eersteKeer = !isExtraOpen(v, les.id);
    const geleerd = les.geleerdeToetsen;
    lesVoortgang(v, les.id).geopend = true;
    for (const blok of les.online) {
      if (blok.type === "zoek-toets") {
        bewaar(les, soort, blok.type, eersteKeer, typKaarten(zoekReeks(blok.toetsen, blok.nadruk, blok.aantal, rndTekst, blok.begin), geleerd));
      } else if (blok.type === "reeks") {
        bewaar(les, soort, blok.type, eersteKeer, typRegels(blok.regels, geleerd));
      } else if (blok.type === "spel") {
        bewaar(les, soort, blok.type, eersteKeer, typRegels(spelRegels(les, rndTekst), geleerd));
      } else if (blok.type === "eindoefening") {
        // Een oude les opnieuw: een keer. Een nieuwe les: tot ze gehaald is, hoogstens drie keer.
        const keren = opnieuw ? 1 : AANNAMES.pogingenEindoefening;
        for (let keer = 0; keer < keren; keer++) {
          if (doeEindoefening(les, blok, soort, eersteKeer)) break;
          if (!opnieuw) uit.nietGehaald++;
        }
      }
    }
    markeerEindeBereikt(v, les.id);
  }

  /** De eindoefening, zoals src/blokken/eindoefening.ts: de korte versie na twee mislukte pogingen. */
  function doeEindoefening(les: Les, blok: EindoefeningBlok, soort: Soort, eersteKeer: boolean): boolean {
    const kort = moetKortZijn(v, les.id) && (blok.regelsKort?.length ?? 0) > 0;
    const regels = kort ? blok.regelsKort! : blok.regels;
    const oefeningen = typRegels(regels, les.geleerdeToetsen);
    const poging = bewaar(les, soort, blok.type, eersteKeer, oefeningen);
    const nauwk = nauwkeurigheidVan(poging);
    const tekens = oefeningen.reduce((som, x) => som + x.doel.length, 0);
    const duur = oefeningen.reduce((som, x) => som + ((x.eindTijd ?? 0) - (x.startTijd ?? 0)), 0);
    const doel = blok.doelNauwkeurigheid ?? DOEL_NAUWKEURIGHEID;
    const fouten = kort ? undefined : foutenVan(poging);
    return registreerEindoefening(v, les.id, nauwk, woordenPerMinuut(tekens, duur), kort ? Math.min(doel, (tekens - 2) / tekens) : doel, fouten).gehaald;
  }

  /** Een rustpunt: de lettercheck en het overtypen worden bewaard (het dictee niet). */
  function doeRustpunt(les: Les): void {
    const rustpunt = RUSTPUNTEN.find((r) => r.naLes === les.id);
    if (!rustpunt) return;
    bewaar(les, "rustpunt", "lettercheck", false, typKaarten(rustpunt.letters, les.geleerdeToetsen));
    bewaar(les, "rustpunt", "overtypen", false, typRegels(rustpunt.overtypen, les.geleerdeToetsen));
  }

  /** "Extra" bij een les: tien kaarten en de regels van regelsVanExtraBeurt. */
  function doeExtra(les: Les): void {
    // Zoals de app (extraBlokken): eerst worden de regels gemaakt, dan de kaarten; het kind typt eerst de kaarten.
    const vroegere = LESSEN.filter((l) => l.id < les.id);
    const regels = regelsVanExtraBeurt(les, vroegere, rndTekst);
    const zoek = les.online.find((b): b is ZoekToetsBlok => b.type === "zoek-toets");
    if (zoek) bewaar(les, "extra", "zoek-toets", false, typKaarten(zoekReeks(zoek.toetsen, zoek.nadruk, EXTRA_KAARTEN, rndTekst), les.geleerdeToetsen));
    bewaar(les, "extra", "reeks", false, typRegels(regels, les.geleerdeToetsen));
  }

  const echt = (): Record<string, number> => Object.fromEntries(o.kind.zwak.map((z) => [z.letter, vingers.echteFoutkans(z.letter)]));

  function werkKaart(naLes: number): void {
    const open = oefenLessen(v, LESSEN);
    werkKaartBij(v, LESSEN, geleerdeLetters(open), new Date(2027, 0, 1 + dag, 9, 0, 0));
    uit.kaartMomenten.push({ naLes, letters: kaartLetters(v), foutkans: echt() });
  }

  /** "Mijn oefening van vandaag", tien minuten (zoals App.naarOefenbeurt en het lesscherm). */
  function doeOefenbeurt(naLes: number): void {
    const open = oefenLessen(v, LESSEN);
    if (open.length === 0) return;
    // De oefenpagina openen en de beurt starten werken allebei de kaart bij; twee keer geeft hetzelfde.
    werkKaart(naLes);
    const moeilijk = kaartLetters(v);
    const gevraagd: OefenKeuze = { bron: "vandaag", les: null, soort: "woorden", minuten: OEFENEN.standaardMinuten };
    const keuze = geldigeKeuze(gevraagd, open, LESSEN, moeilijk);
    const plan = maakPlan(keuze, open, LESSEN, moeilijk, { richten: o.richten });
    if (!plan) return;
    const einde = klok + keuze.minuten * 60_000;
    const geleerd = plan.les.geleerdeToetsen;
    const alles: TypOefening[] = [];
    let laatsteItem: string | null = null;
    vingers.gerichtNu = plan.gericht;
    for (let nummer = 0; klok < einde; nummer++) {
      const stuk = volgendStuk(plan, nummer, rndTekst, laatsteItem);
      if (stuk.soort === "kaarten") {
        laatsteItem = stuk.toetsen[stuk.toetsen.length - 1] ?? null;
        alles.push(...typKaarten(stuk.toetsen, geleerd, einde));
      } else {
        laatsteItem = stuk.items[stuk.items.length - 1]?.at(-1)?.tekst ?? null;
        alles.push(...typRegels(stuk.regels, geleerd, einde));
      }
      klok += AANNAMES.tussenStukkenMs;
    }
    vingers.gerichtNu = [];
    // Een samenvatting voor de hele beurt, met wat het algoritme koos (bewaarOefenPoging).
    const n = nummers(v, plan.les, "oefenen", "oefenen", false);
    const poging = vatSamen(alles, { les: n.les, meetLes: n.meetLes, blok: n.blok, datum: datum(), openen: v.instellingen.lessenOpenen, gericht: plan.gekozen });
    voegPogingToe(v, poging);
    const aantal: Record<string, number> = {};
    for (const [toets, m] of Object.entries(poging.toetsen)) aantal[toets] = m.aantal;
    uit.beurten.push({ naLes, gekozen: poging.gericht!, aantal, posities: poging.posities });
  }

  /** Kind J: welke oude les doet het opnieuw? De les met de minste stempels; bij gelijk: bij toeval. */
  function lesVoorStempels(totLes: number): Les {
    const gedaan = CURSUS.filter((l) => l.id <= totLes);
    const minst = Math.min(...gedaan.map((l) => lesVoortgang(v, l.id).sterren));
    const kandidaten = gedaan.filter((l) => lesVoortgang(v, l.id).sterren === minst);
    return kandidaten[Math.floor(rndSchema() * kandidaten.length)];
  }

  for (const les of CURSUS) {
    vingers.beginLes(les.id);
    dag += 3;
    doeLes(les, false);
    if (les.rustpunt) doeRustpunt(les);
    // Extra oefenen: een of twee keer, even vaak (gemiddeld anderhalve keer).
    const keren = 1 + (rndSchema() < AANNAMES.extraPerLes - 1 ? 1 : 0);
    for (let k = 0; k < keren; k++) {
      dag += 1;
      const worp = rndSchema();
      if (o.kind.gedrag === "opnieuw") {
        if (worp < AANNAMES.aandeelOefenpaginaJ) doeOefenbeurt(les.id);
        else doeLes(lesVoorStempels(les.id), true);
      } else if (worp < AANNAMES.aandeelExtraBijLes) doeExtra(les);
      else doeOefenbeurt(les.id);
    }
    const open = oefenLessen(v, LESSEN);
    const eigen = v.moeilijkeKaart.filter((k) => !k.spiegel).map((k) => k.letter);
    uit.standen.push({ les: les.id, kaart: kaartLetters(v), regel: moeilijkeLetters(v, LESSEN, geleerdeLetters(open), eigen), foutkans: echt() });
  }
  return uit;
}
