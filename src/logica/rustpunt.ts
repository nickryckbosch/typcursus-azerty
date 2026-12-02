// De rustpunten (projectdocumenten 62, 65, 67 en 68; docs/beslissingen.md, 47).
// Na les 6, 9, 13 en 16 komt een rustpunt: geen les en geen
// toets, maar een meting van wat de vingers al kennen. Drie delen: letters
// (elke geleerde letter een keer, zonder schermtoetsenbord), luisteren en typen
// (een dictee, door de stem van de app of door de juf of meester) en overtypen
// (drie zinnen, zonder schermtoetsenbord).
//
// De regels (beslist door Nick, 2 december 2026):
// - Een rustpunt blokkeert niet (RP1): de volgende les gaat open zoals anders.
// - Het kind krijgt geen punten, geen sterren en geen cijfer. Het slotscherm
//   toont alleen letters: wat de vingers kennen, en hoogstens drie letters om
//   nog even te oefenen.
// - De leerkracht ziet de cijfers op het leerkrachtscherm, per toestel.
//
// Dit bestand bevat alleen rekenwerk en gegevens, geen scherm. De inhoud van
// elk rustpunt staat in src/content/nl-BE/rustpunten.json.

import type { Blok, DicteeItem, Les, Rustpunt } from "../content/types";
import type { Voortgang } from "./voortgang";

/** Wie zegt het dictee: de stem van de app (standaard, zo werkt het thuis) of de juf of meester. */
export type DicteeDoor = "app" | "juf";

export function leesDicteeDoor(x: unknown): DicteeDoor | undefined {
  return x === "app" || x === "juf" ? x : undefined;
}

export const RUSTPUNT = {
  /** de hulpzin komt na zoveel missers op dezelfde letter (lettercheck) */
  hulpNaLetters: 2,
  /** de hulpzin komt na zoveel missers op hetzelfde teken (overtypen) */
  hulpNaOvertypen: 3,
  /** hoogstens zoveel letters bij "Dit oefenen we nog even" */
  maxOefenen: 3,
  /** hoeveel tekens het kind hoogstens typt bij een item van het dictee */
  maxDicteeTekens: 40,
} as const;

// ---------------------------------------------------------------- waar komt een rustpunt

/** Komt er na deze les een rustpunt? */
export function rustpuntNa(les: Les): boolean {
  return les.rustpunt === true;
}

/** De nummers van de lessen waarna een rustpunt komt, in volgorde. */
export function rustpuntLessen(lessen: Les[]): number[] {
  return lessen.filter(rustpuntNa).map((l) => l.id);
}

/** Het rustpunt dat na deze les komt, als het er is. */
export function rustpuntVan(les: Les, rustpunten: Rustpunt[]): Rustpunt | undefined {
  return rustpuntNa(les) ? rustpunten.find((r) => r.naLes === les.id) : undefined;
}

// ---------------------------------------------------------------- wat de app bewaart

/** De lettercheck: een letter, hoe vaak het kind eerst iets anders drukte, en hoe lang het zocht. */
export interface LetterMeting {
  teken: string;
  /** verkeerde toetsen voor de juiste kwam; 0: meteen juist */
  missers: number;
  /**
   * Reactietijd in ms: van het moment dat de kaart verscheen tot de juiste
   * toets (RP3). null bij de eerste kaart: daar las het kind eerst de opdracht.
   * Alleen bewaard, nergens getoond.
   */
  tijdMs: number | null;
}

/** Het dictee: wat gevraagd werd naast wat het kind typte. */
export interface DicteeAntwoord {
  soort: DicteeItem["soort"];
  gevraagd: string;
  getypt: string;
  juist: boolean;
  /** hoe vaak het kind op "Nog eens horen" drukte (alleen als de app spreekt) */
  nogEens: number;
}

/** Het overtypen zonder hulp. */
export interface OvertypMeting {
  /** posities meteen juist / posities */
  nauwkeurigheid: number;
  /** woorden per minuut (5 tekens = 1 woord); alleen voor de leerkracht */
  wpm: number;
  /** per teken: op hoeveel posities het kind eerst iets anders typte */
  fouten: Record<string, number>;
}

export interface RustpuntResultaat {
  nummer: number;
  /** lokale datum en tijd van de laatste keer */
  datum: string;
  /** hoe vaak het kind dit rustpunt tot het einde deed; de leerkracht ziet de laatste keer */
  keer: number;
  letters: LetterMeting[];
  dictee: DicteeAntwoord[];
  dicteeDoor: DicteeDoor;
  overtypen: OvertypMeting | null;
  /** de letters van "Dit oefenen we nog even", de zwakste eerst */
  oefenen: string[];
}

/** Waar de rustpunten bewaard worden (een deel van de voortgang). */
export interface RustpuntenOpslag {
  /** per rustpunt (het nummer als tekst): de laatste keer */
  rustpunten: Record<string, RustpuntResultaat>;
}

/** Wat de delen van een rustpunt aan elkaar doorgeven, tot het slot alles bewaart. */
export interface RustpuntSessie {
  letters?: LetterMeting[];
  dictee?: DicteeAntwoord[];
  dicteeDoor?: DicteeDoor;
  overtypen?: OvertypMeting;
}

// ---------------------------------------------------------------- open, gedaan, aan de beurt

/**
 * Is het rustpunt open? Zodra het kind de les ervoor tot het einde deed, ook
 * zonder 90% (RP1: het rustpunt is een meting, geen beloning).
 */
export function isRustpuntOpen(v: Voortgang, rustpunt: Rustpunt): boolean {
  if (v.allesOpen) return true;
  const lv = v.lessen[String(rustpunt.naLes)];
  return lv?.eindeBereikt === true || lv?.afgewerkt === true;
}

export function isRustpuntGedaan(v: RustpuntenOpslag, rustpunt: Rustpunt): boolean {
  return v.rustpunten[String(rustpunt.nummer)] !== undefined;
}

/**
 * Het rustpunt dat nu aan de beurt is, voor de kaart "Verder waar je was": de
 * les ervoor is tot het einde gedaan, het rustpunt nog niet, en het kind is nog
 * niet aan de volgende les begonnen. Zodra het kind verder gaat met de lessen,
 * staat het rustpunt alleen nog als rij in de lijst: het blokkeert niets (RP1).
 * @param volgorde de nummers van de lessen, in volgorde
 */
export function rustpuntAanDeBeurt(v: Voortgang, rustpunten: Rustpunt[], volgorde: number[]): Rustpunt | null {
  for (const rustpunt of rustpunten) {
    const lv = v.lessen[String(rustpunt.naLes)];
    if (!(lv?.eindeBereikt === true || lv?.afgewerkt === true)) continue;
    if (isRustpuntGedaan(v, rustpunt)) continue;
    const volgende = volgorde[volgorde.indexOf(rustpunt.naLes) + 1];
    if (volgende !== undefined && v.lessen[String(volgende)] !== undefined) continue;
    return rustpunt;
  }
  return null;
}

// ---------------------------------------------------------------- het dictee

/** Wat het kind typte, zonder spaties vooraan, achteraan of dubbel. */
export function netjes(getypt: string): string {
  return getypt.trim().replace(/\s+/g, " ");
}

/** Is het item juist getypt? Precies zoals gevraagd: een hoofdletter of een punt telt mee (rustpunt 4). */
export function dicteeJuist(item: DicteeItem, getypt: string): boolean {
  return netjes(getypt) === item.tekst;
}

// ---------------------------------------------------------------- wat kent het kind, wat oefent het nog

/**
 * De letters die nog oefening vragen, de zwakste eerst, hoogstens drie.
 * - lettercheck: een misser weegt 2, en nog 1 erbij als de hulpzin nodig was;
 * - dictee: een losse letter die fout was, weegt 2;
 * - overtypen: elke positie waar het kind eerst iets anders typte, weegt 1 (hoogstens 2 per letter).
 * Bij een gelijke stand komt de letter eerst die eerst in de lettercheck stond.
 * De reactietijd telt niet mee: ze wordt alleen bewaard (RP3).
 */
export function zwakkeLetters(letters: string[], sessie: RustpuntSessie): { teken: string; gewicht: number }[] {
  const gewicht = new Map<string, number>(letters.map((l) => [l, 0]));
  const bij = (teken: string, n: number) => {
    if (gewicht.has(teken)) gewicht.set(teken, gewicht.get(teken)! + n);
  };
  for (const m of sessie.letters ?? []) {
    if (m.missers > 0) bij(m.teken, 2);
    if (m.missers >= RUSTPUNT.hulpNaLetters) bij(m.teken, 1);
  }
  for (const a of sessie.dictee ?? []) {
    if (a.soort === "letter" && !a.juist) bij(a.gevraagd, 2);
  }
  for (const [teken, n] of Object.entries(sessie.overtypen?.fouten ?? {})) bij(teken, Math.min(n, 2));
  return letters
    .map((teken, plaats) => ({ teken, gewicht: gewicht.get(teken)!, plaats }))
    .filter((x) => x.gewicht > 0)
    .sort((a, b) => b.gewicht - a.gewicht || a.plaats - b.plaats)
    .map(({ teken, gewicht }) => ({ teken, gewicht }));
}

export interface Uitslag {
  /** "Dit kennen je vingers": de letters zonder een enkele misser */
  kent: string[];
  /** "Dit oefenen we nog even": hoogstens drie */
  oefenen: string[];
}

/** Wat het slotscherm toont. Letters met een misser die niet bij de drie zwakste horen, staan nergens. */
export function uitslag(letters: string[], sessie: RustpuntSessie): Uitslag {
  const zwak = zwakkeLetters(letters, sessie);
  const zwakTekens = new Set(zwak.map((z) => z.teken));
  return {
    kent: letters.filter((l) => !zwakTekens.has(l)),
    oefenen: zwak.slice(0, RUSTPUNT.maxOefenen).map((z) => z.teken),
  };
}

/** Bewaar een rustpunt dat tot het einde gedaan is. De laatste keer vervangt de vorige. */
export function bewaarRustpunt(v: RustpuntenOpslag, nummer: number, letters: string[], sessie: RustpuntSessie, datum: string): RustpuntResultaat {
  const vorige = v.rustpunten[String(nummer)];
  const resultaat: RustpuntResultaat = {
    nummer,
    datum,
    keer: (vorige?.keer ?? 0) + 1,
    letters: sessie.letters ?? [],
    dictee: sessie.dictee ?? [],
    dicteeDoor: sessie.dicteeDoor ?? "app",
    overtypen: sessie.overtypen ?? null,
    oefenen: uitslag(letters, sessie).oefenen,
  };
  v.rustpunten[String(nummer)] = resultaat;
  return resultaat;
}

// ---------------------------------------------------------------- lezen uit de opslag

function isObject(x: unknown): x is Record<string, unknown> {
  return typeof x === "object" && x !== null && !Array.isArray(x);
}

const getal = (x: unknown, standaard = 0): number => (typeof x === "number" && Number.isFinite(x) ? x : standaard);
const tekst = (x: unknown): string => (typeof x === "string" ? x : "");

/** Lees de bewaarde rustpunten. Kapotte of onbekende gegevens vallen weg. */
export function leesRustpunten(ruw: unknown): Record<string, RustpuntResultaat> {
  const uit: Record<string, RustpuntResultaat> = {};
  if (!isObject(ruw)) return uit;
  for (const [sleutel, x] of Object.entries(ruw)) {
    if (!isObject(x) || !Number.isInteger(x.nummer) || String(x.nummer) !== sleutel) continue;
    const overtypen = isObject(x.overtypen)
      ? {
          nauwkeurigheid: getal(x.overtypen.nauwkeurigheid, 1),
          wpm: getal(x.overtypen.wpm),
          fouten: Object.fromEntries(Object.entries(isObject(x.overtypen.fouten) ? x.overtypen.fouten : {}).filter(([, n]) => typeof n === "number" && n > 0)) as Record<string, number>,
        }
      : null;
    uit[sleutel] = {
      nummer: x.nummer as number,
      datum: tekst(x.datum),
      keer: Math.max(1, getal(x.keer, 1)),
      letters: (Array.isArray(x.letters) ? x.letters : []).filter(isObject).map((m) => ({
        teken: tekst(m.teken),
        missers: getal(m.missers),
        tijdMs: typeof m.tijdMs === "number" && Number.isFinite(m.tijdMs) ? m.tijdMs : null,
      })),
      dictee: (Array.isArray(x.dictee) ? x.dictee : []).filter(isObject).map((a) => ({
        soort: a.soort === "letter" || a.soort === "zin" ? a.soort : "woord",
        gevraagd: tekst(a.gevraagd),
        getypt: tekst(a.getypt),
        juist: a.juist === true,
        nogEens: getal(a.nogEens),
      })),
      dicteeDoor: leesDicteeDoor(x.dicteeDoor) ?? "app",
      overtypen,
      oefenen: (Array.isArray(x.oefenen) ? x.oefenen : []).filter((l): l is string => typeof l === "string").slice(0, RUSTPUNT.maxOefenen),
    };
  }
  return uit;
}

// ---------------------------------------------------------------- de stappen van een rustpunt

/** De titels van de vijf stappen; ze komen uit teksten.json (het scherm geeft ze mee). */
export interface RustpuntTitels {
  start: string;
  letters: string;
  dictee: string;
  overtypen: string;
  slot: string;
  /** alleen voor het rustpunt met de reispas */
  reispas?: string;
}

/** In welke stap staat de reispas (rustpunt 4)? De zesde, na het slot. */
export const REISPAS_STAP = 5;

/** De vijf stappen van een rustpunt, als blokken voor het lesscherm. Het laatste rustpunt heeft er een zesde bij: de reispas. */
export function rustpuntBlokken(rustpunt: Rustpunt, titels: RustpuntTitels): Blok[] {
  const reispas = rustpunt.reispas === true;
  return [
    { type: "rustpunt-start", titel: titels.start, duurMinuten: 0.5, fien: rustpunt.fien, jef: rustpunt.jef, minuten: rustpunt.minuten, ...(rustpunt.dictee.some((i) => i.soort === "letter") ? {} : { zonderLetters: true }) },
    { type: "lettercheck", titel: titels.letters, duurMinuten: 1.5, letters: rustpunt.letters },
    { type: "dictee", titel: titels.dictee, duurMinuten: 2, items: rustpunt.dictee },
    { type: "overtypen", titel: titels.overtypen, duurMinuten: 1.5, zinnen: rustpunt.overtypen },
    { type: "rustpunt-slot", titel: titels.slot, duurMinuten: 0.5, nummer: rustpunt.nummer, letters: rustpunt.letters, ...(reispas ? { reispas: true } : {}) },
    ...(reispas ? [{ type: "reispas" as const, titel: titels.reispas ?? "", duurMinuten: 1 }] : []),
  ];
}
