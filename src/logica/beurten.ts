// Beurten extra oefenen: wat de app bewaart per beurt op de oefenpagina en per
// beurt "Extra" bij een les, en de drie bolletjes "Deze week extra geoefend"
// (projectdocument 36, L5; docs/beslissingen.md, punt 26).
//
// - Per beurt: de dag, de keuze (bron, soort, lessen, letters), de geplande en
//   de actieve tijd, en of de beurt af was. Geen getypte tekst.
// - Een bolletje per dag zonder nieuwe les waarop het kind minstens een beurt
//   tot het einde deed, hoogstens drie per week (maandag tot zondag).
// - Een lesdag is de dag waarop het kind een les voor het eerst opent
//   (LesVoortgang.eersteDag). Een gestopte beurt telt niet.
//
// Alles blijft op dit toestel.

import { OEFENEN } from "./instellingen";

/** Waar de beurt vandaan komt: de vier keuzes van de oefenpagina, of de knop "Extra" bij een les. */
export type BeurtBron = "vandaag" | "les" | "alles" | "moeilijk" | "extra";
export type BeurtSoort = "toetsen" | "woorden" | "zinnen" | "gemengd";

export interface LetterTelling {
  aantal: number;
  fouten: number;
}

export interface Beurt {
  /** het moment waarop de beurt begon (ms); uniek per beurt */
  id: number;
  /** de dag van de beurt, JJJJ-MM-DD */
  datum: string;
  bron: BeurtBron;
  soort: BeurtSoort;
  /** de nummers van de lessen waaruit de beurt put */
  lessen: number[];
  /** de moeilijke letters waarop de beurt gericht was; leeg: geen */
  letters: string[];
  geplandMin: number;
  actiefMs: number;
  /** tot het einde gedaan (de tijd was om, of de laatste regel van "Extra" was af) */
  af: boolean;
  /** per moeilijke letter: hoe vaak ze kwam en hoe vaak er een fout was (voor "ging al beter") */
  toetsen: Record<string, LetterTelling>;
}

export interface BeurtenOpslag {
  beurten: Beurt[];
}

/** Zoveel beurten bewaren we; daarna vallen de oudste weg. Ruim genoeg voor een schooljaar. */
export const MAX_BEURTEN = 300;

export function voegBeurtToe(v: BeurtenOpslag, beurt: Beurt): void {
  v.beurten.push(beurt);
  if (v.beurten.length > MAX_BEURTEN) v.beurten.splice(0, v.beurten.length - MAX_BEURTEN);
}

const DAG = /^\d{4}-\d{2}-\d{2}$/;

export function isDag(x: unknown): x is string {
  return typeof x === "string" && DAG.test(x);
}

function dagTekst(d: Date): string {
  const twee = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${twee(d.getMonth() + 1)}-${twee(d.getDate())}`;
}

/** De week van een dag: van maandag tot en met zondag, als JJJJ-MM-DD. */
export function weekVan(dag: Date): { van: string; tot: string } {
  // Op de middag rekenen: zo verschuift de dag niet bij het winteruur of zomeruur.
  const d = new Date(dag.getFullYear(), dag.getMonth(), dag.getDate(), 12);
  const sindsMaandag = (d.getDay() + 6) % 7;
  const maandag = new Date(d);
  maandag.setDate(d.getDate() - sindsMaandag);
  const zondag = new Date(maandag);
  zondag.setDate(maandag.getDate() + 6);
  return { van: dagTekst(maandag), tot: dagTekst(zondag) };
}

function inWeek(datum: string, week: { van: string; tot: string }): boolean {
  return datum >= week.van && datum <= week.tot;
}

/** De dagen waarop het kind een les voor het eerst deed. */
export function lesdagen(v: { lessen: Record<string, { eersteDag: string | null }> }): Set<string> {
  return new Set(Object.values(v.lessen).map((l) => l.eersteDag).filter(isDag));
}

/**
 * De bolletjes "Deze week extra geoefend": het aantal dagen van deze week,
 * zonder nieuwe les, met minstens een beurt die af is. Hoogstens drie.
 */
export function bolletjesDezeWeek(v: BeurtenOpslag & Parameters<typeof lesdagen>[0], nu: Date = new Date()): number {
  const week = weekVan(nu);
  const les = lesdagen(v);
  const dagen = new Set(v.beurten.filter((b) => b.af && inWeek(b.datum, week) && !les.has(b.datum)).map((b) => b.datum));
  return Math.min(OEFENEN.bolletjes, dagen.size);
}

/**
 * Welke moeilijke letters gingen in deze beurt beter dan de vorige keer dat ze
 * geteld werden? Beter: een kleiner aandeel fouten. Een letter telt alleen als
 * ze in beide beurten vaak genoeg kwam. Er is nooit een lijst van wat slechter ging.
 */
export function beterDanVorige(beurten: Beurt[], beurt: Beurt): string[] {
  const genoeg = (t: LetterTelling | undefined): t is LetterTelling => t !== undefined && t.aantal >= OEFENEN.minVoorBeter;
  const eerder = beurten.filter((b) => b !== beurt && b.id < beurt.id);
  return Object.entries(beurt.toetsen)
    .filter(([letter, nu]) => {
      if (!genoeg(nu)) return false;
      const vorige = [...eerder].reverse().find((b) => genoeg(b.toetsen[letter]));
      if (!vorige) return false;
      const toen = vorige.toetsen[letter];
      return nu.fouten / nu.aantal < toen.fouten / toen.aantal;
    })
    .map(([letter]) => letter);
}

export interface WeekTelling {
  /** beurten die af zijn */
  af: number;
  /** beurten waarmee het kind stopte */
  gestopt: number;
  actiefMs: number;
}

/** Voor het leerkrachtscherm: de beurten van deze week, voor de oefenpagina of voor "Extra" bij een les. */
export function weekTelling(v: BeurtenOpslag, extra: boolean, nu: Date = new Date()): WeekTelling {
  const week = weekVan(nu);
  const uit: WeekTelling = { af: 0, gestopt: 0, actiefMs: 0 };
  for (const b of v.beurten) {
    if (!inWeek(b.datum, week) || (b.bron === "extra") !== extra) continue;
    if (b.af) uit.af++;
    else uit.gestopt++;
    uit.actiefMs += b.actiefMs;
  }
  return uit;
}

function isObject(x: unknown): x is Record<string, unknown> {
  return typeof x === "object" && x !== null && !Array.isArray(x);
}

function getal(x: unknown): number {
  return typeof x === "number" && Number.isFinite(x) && x >= 0 ? x : 0;
}

const BRONNEN: BeurtBron[] = ["vandaag", "les", "alles", "moeilijk", "extra"];
const SOORTEN: BeurtSoort[] = ["toetsen", "woorden", "zinnen", "gemengd"];

/** Lees bewaarde beurten; een kapotte beurt valt weg, een kapot veld krijgt zijn standaardwaarde. */
export function leesBeurten(ruw: unknown): Beurt[] {
  if (!Array.isArray(ruw)) return [];
  const uit: Beurt[] = [];
  for (const x of ruw) {
    if (!isObject(x) || !isDag(x.datum) || !BRONNEN.includes(x.bron as BeurtBron)) continue;
    const toetsen: Beurt["toetsen"] = {};
    if (isObject(x.toetsen)) {
      for (const [letter, t] of Object.entries(x.toetsen)) {
        if (isObject(t)) toetsen[letter] = { aantal: getal(t.aantal), fouten: getal(t.fouten) };
      }
    }
    uit.push({
      id: getal(x.id),
      datum: x.datum,
      bron: x.bron as BeurtBron,
      soort: SOORTEN.includes(x.soort as BeurtSoort) ? (x.soort as BeurtSoort) : "gemengd",
      lessen: Array.isArray(x.lessen) ? x.lessen.filter((n): n is number => Number.isInteger(n)) : [],
      letters: Array.isArray(x.letters) ? x.letters.filter((l): l is string => typeof l === "string") : [],
      geplandMin: getal(x.geplandMin),
      actiefMs: getal(x.actiefMs),
      af: x.af === true,
      toetsen,
    });
  }
  return uit.slice(-MAX_BEURTEN);
}
