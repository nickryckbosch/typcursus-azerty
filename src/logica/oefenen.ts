// De oefenpagina (tabblad Oefenen; docs/beslissingen.md, punt 26): wat er te
// kiezen is, en wat een beurt dan typt.
//
// - Vier keuzes: "Mijn oefening van vandaag" (Fien en Jef kiezen), een les,
//   alle letters door elkaar, en mijn moeilijke letters.
// - Wat typ je: losse toetsen, woorden (bij les 1 en 2: groepjes) of zinnen.
// - Hoe lang: 5, 10 of 15 minuten.
// - Een beurt is een lus van korte stukken: 5 kaarten "druk op de toets die
//   je ziet", dan 2 oefenregels, dan weer kaarten. Bij "losse toetsen" alleen kaarten.
//
// De regels komen van de generator van extra oefenen (extraoefenen.ts); de
// kaarten van zoekReeks (reeksen.ts). Hier staat alleen de keuze. De
// toevalsfunctie wordt meegegeven, zodat de tests voorspelbaar zijn.

import type { Les, ZoekToetsBlok } from "../content/types";
import { EXTRA, heeftExtraOefenen, maakOefenRegels, type ExtraItem, type RegelBron, type RegelSoort } from "./extraoefenen";
import { soortFout } from "./foutsoort";
import { OEFENEN } from "./instellingen";
import { mediaan, meestVerkeerd, type MetingenOpslag } from "./metingen";
import { SHIFT } from "./indeling";
import { zoekReeks, type Toeval } from "./reeksen";
import { isExtraOpen, type Voortgang } from "./voortgang";

export type Bron = "vandaag" | "les" | "alles" | "moeilijk";
export type Soort = "toetsen" | "woorden" | "zinnen";

export interface OefenKeuze {
  bron: Bron;
  /** het nummer van de gekozen les (alleen bij bron "les") */
  les: number | null;
  /** wat het kind typt; bij "vandaag" kiezen Fien en Jef ("van alles een beetje") */
  soort: Soort;
  minuten: number;
}

const BRONNEN: Bron[] = ["vandaag", "les", "alles", "moeilijk"];
const SOORTEN: Soort[] = ["toetsen", "woorden", "zinnen"];

/** De lessen waar extra oefenen open is (K15): daaruit put de oefenpagina. Geen enkele: er is geen tabblad Oefenen. */
export function oefenLessen(v: Voortgang, lessen: Les[]): Les[] {
  return lessen.filter((les) => heeftExtraOefenen(les) && isExtraOpen(v, les.id));
}

/**
 * De letters en tekens die het kind in deze lessen leerde, in de volgorde van
 * de lessen. Zonder de spatie en zonder "Shift": dat is geen teken dat je typt.
 */
export function geleerdeLetters(lessen: Les[]): string[] {
  return [...new Set(lessen.flatMap((les) => les.geleerdeToetsen))].filter((x) => x !== " " && x !== SHIFT);
}

/** Wat de laatste oefeningen zeggen over een toets (projectdocument 12, hoofdstuk 5). */
interface ToetsVenster {
  aantal: number;
  fouten: number;
  verkeerd: Record<string, number>;
  /** mediaan van de tijdmedianen van die oefeningen */
  tijdMediaanMs: number | null;
  tijdMetingen: number;
}

/** Tel een toets op over de laatste oefeningen waarin hij voorkomt (de nieuwste eerst). */
function venster(metingen: MetingenOpslag, toets: string): ToetsVenster {
  const uit: ToetsVenster = { aantal: 0, fouten: 0, verkeerd: {}, tijdMediaanMs: null, tijdMetingen: 0 };
  const medianen: number[] = [];
  let oefeningen = 0;
  for (let i = metingen.metingen.length - 1; i >= 0 && oefeningen < OEFENEN.laatsteOefeningen; i--) {
    const m = metingen.metingen[i].toetsen[toets];
    if (!m || m.aantal === 0) continue;
    oefeningen++;
    uit.aantal += m.aantal;
    uit.fouten += m.fouten;
    uit.tijdMetingen += m.tijdMetingen;
    for (const [k, n] of Object.entries(m.verkeerd)) uit.verkeerd[k] = (uit.verkeerd[k] ?? 0) + n;
    if (m.tijdMediaanMs !== null) medianen.push(m.tijdMediaanMs);
  }
  uit.tijdMediaanMs = mediaan(medianen);
  return uit;
}

/**
 * De moeilijke letters van dit kind: hoogstens twee.
 *
 * De regel voor probleemtoetsen van projectdocument 12 (hoofdstuk 5),
 * berekend over de laatste 5 oefeningen waarin de letter voorkomt:
 * 1. de letter moest daarin minstens 20 keer getypt worden;
 * 2. ze is geen nieuwe letter van de huidige les (`nieuw`): die zijn vanzelf
 *    trager en krijgen al de meeste oefening;
 * 3. en een van deze twee: het foutpercentage is minstens dubbel zo hoog als
 *    het eigen gemiddelde over alle geleerde letters, met minstens 3 fouten;
 *    of de tijdmediaan is minstens anderhalve keer de eigen mediaan, met
 *    minstens 10 tijdmetingen.
 * De letter met het grootste foutpercentage komt eerst. Is haar meest
 * getypte verkeerde toets haar spiegelbeeld (zelfde vinger, andere hand,
 * zoals s en l), dan is die de tweede letter: spiegelfouten oefen je samen.
 * Anders is de tweede letter de volgende moeilijke letter.
 *
 * Te weinig metingen of geen moeilijke letter: een lege lijst (de kaart "Mijn
 * moeilijke letters" staat er dan niet).
 */
export function moeilijkeLetters(metingen: MetingenOpslag, geleerd: string[], nieuw: string[] = []): string[] {
  const v = new Map(geleerd.map((letter) => [letter, venster(metingen, letter)]));
  const gemeten = [...v.values()].filter((x) => x.aantal > 0);
  const totaal = gemeten.reduce((s, x) => s + x.aantal, 0);
  if (totaal === 0) return [];
  const gemFout = gemeten.reduce((s, x) => s + x.fouten, 0) / totaal;
  const eigenTijd = mediaan(gemeten.map((x) => x.tijdMediaanMs).filter((x): x is number => x !== null));
  const pct = (x: ToetsVenster) => x.fouten / x.aantal;
  const kandidaten = geleerd
    .filter((letter) => {
      const x = v.get(letter)!;
      if (x.aantal < OEFENEN.minAantal || nieuw.includes(letter)) return false;
      const fout = x.fouten >= OEFENEN.minFouten && pct(x) >= OEFENEN.foutFactor * gemFout;
      const traag =
        eigenTijd !== null && x.tijdMediaanMs !== null && x.tijdMetingen >= OEFENEN.minTijdMetingen && x.tijdMediaanMs >= OEFENEN.tijdFactor * eigenTijd;
      return fout || traag;
    })
    .sort((a, b) => pct(v.get(b)!) - pct(v.get(a)!) || (v.get(b)!.tijdMediaanMs ?? 0) - (v.get(a)!.tijdMediaanMs ?? 0));
  if (kandidaten.length === 0) return [];
  const eerste = kandidaten[0];
  const vaakst = meestVerkeerd(v.get(eerste)!.verkeerd)?.toets.toLowerCase();
  const soort = vaakst ? soortFout(eerste, vaakst) : "ander";
  const spiegel = vaakst && vaakst !== eerste && geleerd.includes(vaakst) && (soort === "spiegel" || soort === "spiegel-en-buur") ? vaakst : undefined;
  return [eerste, spiegel ?? kandidaten[1]].filter((x): x is string => x !== undefined).slice(0, OEFENEN.maxMoeilijk);
}

/** De lessen van een keuze: de lessen die het zwaarst wegen, en de vroegere (alleen bij een les). */
export function lessenVan(keuze: Pick<OefenKeuze, "bron" | "les">, open: Les[], alle: Les[]): { huidig: Les[]; vroeger: Les[] } {
  if (keuze.bron !== "les") return { huidig: open, vroeger: [] };
  const les = open.find((l) => l.id === keuze.les) ?? open[open.length - 1];
  return { huidig: les ? [les] : [], vroeger: les ? alle.filter((l) => l.id < les.id && heeftExtraOefenen(l)) : [] };
}

export interface SoortKnop {
  soort: Soort;
  /** de knop "Woorden" heet "Groepjes" zolang de gekozen lessen nog geen woorden hebben (les 1 en 2, K5) */
  groepjes: boolean;
  /** kan het kind dit kiezen? Zo niet: de knop is grijs. */
  kan: boolean;
}

const past = (x: string) => x.length <= EXTRA.maxLengte;

/** De drie knoppen "Wat typ je?" voor een keuze. Zinnen kan pas als de gekozen lessen zinnen hebben (vanaf les 4). */
export function soortKnoppen(keuze: Pick<OefenKeuze, "bron" | "les">, open: Les[], alle: Les[]): SoortKnop[] {
  const { huidig, vroeger } = lessenVan(keuze, open, alle);
  const heeftWoorden = huidig.some((l) => l.woorden.length > 0);
  const heeftKort = [...huidig, ...vroeger].some((l) => l.groepjes.length + l.woorden.length > 0);
  const heeftZinnen = [...huidig, ...vroeger].some((l) => l.zinnen.some(past));
  return [
    { soort: "toetsen", groepjes: false, kan: true },
    { soort: "woorden", groepjes: !heeftWoorden, kan: heeftKort },
    { soort: "zinnen", groepjes: false, kan: heeftZinnen },
  ];
}

/** De keuze waarmee de pagina opent als er nog niets onthouden is. */
export function standaardKeuze(): OefenKeuze {
  return { bron: "vandaag", les: null, soort: "woorden", minuten: OEFENEN.standaardMinuten };
}

/**
 * Maak van een onthouden keuze een keuze die nu kan: een les die niet (meer)
 * open is wordt de laatste open les, "moeilijke letters" zonder moeilijke
 * letters wordt "vandaag", een soort die niet kan wordt "woorden".
 */
export function geldigeKeuze(keuze: OefenKeuze | null, open: Les[], alle: Les[], moeilijk: string[]): OefenKeuze {
  const k: OefenKeuze = { ...standaardKeuze(), ...(keuze ?? {}) };
  if (!BRONNEN.includes(k.bron)) k.bron = "vandaag";
  if (k.bron === "moeilijk" && moeilijk.length === 0) k.bron = "vandaag";
  if (k.bron === "les" && open.length === 0) k.bron = "vandaag";
  k.les = k.bron === "les" ? (open.find((l) => l.id === k.les) ?? open[open.length - 1]).id : null;
  if (!(OEFENEN.minuten as readonly number[]).includes(k.minuten)) k.minuten = OEFENEN.standaardMinuten;
  const knop = soortKnoppen(k, open, alle).find((s) => s.soort === k.soort);
  if (!knop?.kan) k.soort = "woorden";
  return k;
}

/** Lees een bewaarde keuze; kapot of onbekend: null (de pagina opent dan met de standaardkeuze). */
export function leesKeuze(ruw: unknown): OefenKeuze | null {
  if (typeof ruw !== "object" || ruw === null) return null;
  const x = ruw as Record<string, unknown>;
  if (!BRONNEN.includes(x.bron as Bron) || !SOORTEN.includes(x.soort as Soort)) return null;
  return {
    bron: x.bron as Bron,
    les: typeof x.les === "number" && Number.isInteger(x.les) ? x.les : null,
    soort: x.soort as Soort,
    minuten: typeof x.minuten === "number" ? x.minuten : OEFENEN.standaardMinuten,
  };
}

/** Alles wat een beurt nodig heeft om haar stukken te maken. */
export interface OefenPlan {
  keuze: OefenKeuze;
  /** de hoogste les van de keuze: haar toetsen staan op het schermtoetsenbord */
  les: Les;
  /** de nummers van de lessen waaruit de beurt put */
  lessen: number[];
  /** de moeilijke letters waarop de beurt gericht is; leeg: geen */
  gericht: string[];
  /** de bron van de oefenregels; null: alleen kaarten ("losse toetsen") */
  regels: RegelBron | null;
  /** de toetsen op de kaarten, en welke daarvan vaker komen */
  kaartToetsen: string[];
  kaartNadruk: string[] | undefined;
  /** het aandeel van de kaarten uit kaartNadruk */
  aandeelNadruk: number;
}

/**
 * Het plan van een beurt.
 * - "vandaag": alle geleerde letters, kaarten en gemengde regels (woorden, en
 *   zinnen als die er zijn). Heeft het kind moeilijke letters, dan is een
 *   derde daarop gericht. Het adaptieve algoritme (projectdocument 30) komt later.
 * - "les": zoals "Extra" bij die les: drie kwart uit de les, de rest uit vroegere lessen.
 * - "alles": alle items van alle open lessen; geen les krijgt voorrang.
 * - "moeilijk": zoals "alles", met een derde van de items en de kaarten gericht op de moeilijke letters.
 *
 * Zodra een van de lessen echte woorden heeft, vallen de groepjes ("fj jf") weg
 * bij "vandaag", "alles" en "moeilijk": dan oefent het kind met woorden.
 */
export function maakPlan(keuze: OefenKeuze, open: Les[], alle: Les[], moeilijk: string[]): OefenPlan | null {
  const { huidig, vroeger } = lessenVan(keuze, open, alle);
  if (huidig.length === 0) return null;
  const les = huidig[huidig.length - 1];
  const lessen = [...vroeger, ...huidig];
  const geleerd = [...new Set(lessen.flatMap((l) => l.geleerdeToetsen))];
  const letters = geleerdeLetters(lessen);
  const gericht = keuze.bron === "moeilijk" || keuze.bron === "vandaag" ? moeilijk.filter((l) => letters.includes(l)) : [];
  const soort: RegelSoort | null = keuze.bron === "vandaag" ? "gemengd" : keuze.soort === "toetsen" ? null : keuze.soort;

  // De kaarten. Bij een les: de toetsen van "Zoek de toets" in die les, vooral de nieuwe (zoals "Extra").
  const zoek = keuze.bron === "les" ? les.online.find((b): b is ZoekToetsBlok => b.type === "zoek-toets") : undefined;
  let kaartToetsen = zoek ? zoek.toetsen : letters;
  // Met minder dan drie letters (alleen les 1) komt de spatiebalk erbij, zoals in les 1 zelf.
  if (kaartToetsen.length < 3 && geleerd.includes(" ") && !kaartToetsen.includes(" ")) kaartToetsen = [...kaartToetsen, " "];
  const kaartNadruk = zoek ? zoek.nadruk : gericht.length > 0 ? gericht : undefined;

  return {
    keuze,
    les,
    lessen: lessen.map((l) => l.id),
    gericht,
    regels:
      soort === null
        ? null
        : { huidig, vroeger, geleerd, soort, groepjes: keuze.bron === "les" || !huidig.some((l) => l.woorden.length > 0), gericht, vast: les },
    kaartToetsen,
    kaartNadruk,
    aandeelNadruk: zoek ? 2 / 3 : EXTRA.aandeelGericht,
  };
}

/** Een stuk van een beurt: kaarten of oefenregels. */
export type OefenStuk = { soort: "kaarten"; toetsen: string[] } | { soort: "regels"; regels: string[]; items: ExtraItem[][] };

/**
 * Het volgende stuk van de lus: kaarten, regels, kaarten, regels ... Bij
 * "losse toetsen" alleen kaarten.
 * @param nummer het hoeveelste stuk van de beurt (vanaf 0)
 * @param vorige het laatste item of de laatste kaart van het vorige stuk (nooit twee keer hetzelfde na elkaar)
 */
export function volgendStuk(plan: OefenPlan, nummer: number, rnd: Toeval = Math.random, vorige: string | null = null): OefenStuk {
  if (plan.regels === null || nummer % 2 === 0) {
    // De eerste kaart is nooit de laatste kaart van het vorige stuk.
    const begin = vorige !== null && plan.kaartToetsen.includes(vorige) ? [vorige] : [];
    const reeks = zoekReeks(plan.kaartToetsen, plan.kaartNadruk, OEFENEN.kaarten + begin.length, rnd, begin, plan.aandeelNadruk);
    return { soort: "kaarten", toetsen: reeks.slice(begin.length) };
  }
  const beurt = maakOefenRegels(plan.regels, OEFENEN.regels, rnd, vorige, Math.floor(nummer / 2) * OEFENEN.regels);
  return { soort: "regels", regels: beurt.regels, items: beurt.items };
}
