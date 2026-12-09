// De nagespeelde kinderen en de aannames (projectdocument 110, deel 2).
//
// Alles in dit bestand is een AANNAME, geen meting. Na de klastest kunnen de
// getallen hier vervangen worden door wat de database toont.

import type { Toeval } from "../../src/logica/reeksen";

/** De aannames die voor elk kind gelden (dezelfde als in december, plus het leren). */
export const AANNAMES = {
  /** gewone kans op een fout per teken */
  basis: 0.04,
  /** een nieuwe letter: zoveel meer fouten in de les waarin ze komt; dat halveert elke les */
  nieuwFout: 0.08,
  /** een nieuwe letter: zoveel keer trager in de les waarin ze komt; het stuk boven 1 halveert elke les */
  nieuwTraag: 1.5,
  /** tijd per aanslag: de mediaan in ms, en hoe scheef de verdeling is (lognormaal) */
  tijdMediaanMs: 650,
  tijdSpreiding: 0.45,
  /** naar de volgende oefenregel: zoveel ms */
  tussenRegelsMs: 1500,
  /** tussen twee stukken van een beurt op de oefenpagina (kaarten, regels): zoveel ms om te lezen */
  tussenStukkenMs: 3000,
  /** gemiddeld zoveel keer extra oefenen na elke les (een of twee keer, even vaak) */
  extraPerLes: 1.5,
  /** een gewoon kind kiest zo vaak "Extra" bij de les in plaats van de oefenpagina */
  aandeelExtraBijLes: 0.15,
  /** kind J kiest zo vaak toch de oefenpagina in plaats van een oude les opnieuw */
  aandeelOefenpaginaJ: 0.1,
  /** hoogstens zoveel keer de eindoefening als ze niet gehaald is; daarna gaat de klas verder (stand "woord") */
  pogingenEindoefening: 3,
  /** bij een fout op een zwakke letter typt het kind zo vaak haar vaste verkeerde toets */
  aandeelVasteFout: 0.7,
} as const;

/** Een zwakke letter van een kind. */
export interface Zwak {
  letter: string;
  /** vanaf deze les is de letter zwak */
  vanLes: number;
  /** tot en met deze les; daarna gaat ze vanzelf goed (kind G) */
  totLes?: number;
  /** wat het kind dan meestal typt */
  typt: string;
}

export interface Kind {
  code: string;
  naam: string;
  /** gewone kans op een fout per teken */
  basis: number;
  zwak: Zwak[];
  /** een letter die traag maar juist gaat (kind I) */
  traag?: { letter: string; vanLes: number; factor: number };
  /** "gewoon": de oefenpagina en af en toe Extra; "opnieuw": na elke les een oude les opnieuw (kind J) */
  gedrag: "gewoon" | "opnieuw";
}

export const KINDEREN: Kind[] = [
  { code: "A", naam: "typt alles goed (2%)", basis: 0.02, zwak: [], gedrag: "gewoon" },
  { code: "B", naam: "gewoon kind, geen zwakke letter (4%)", basis: 0.04, zwak: [], gedrag: "gewoon" },
  { code: "C", naam: "verwisselt f en j, vanaf les 1", basis: 0.04, zwak: [{ letter: "f", vanLes: 1, typt: "j" }, { letter: "j", vanLes: 1, typt: "f" }], gedrag: "gewoon" },
  { code: "D", naam: "zwakke s (typt vaak d), vanaf les 4", basis: 0.04, zwak: [{ letter: "s", vanLes: 4, typt: "d" }], gedrag: "gewoon" },
  { code: "E", naam: "zwakke q, vanaf les 6", basis: 0.04, zwak: [{ letter: "q", vanLes: 6, typt: "s" }], gedrag: "gewoon" },
  { code: "F", naam: "overal veel fouten (15%)", basis: 0.15, zwak: [], gedrag: "gewoon" },
  { code: "G", naam: "de d is zwak in les 2 tot 6, daarna goed", basis: 0.04, zwak: [{ letter: "d", vanLes: 2, totLes: 6, typt: "f" }], gedrag: "gewoon" },
  { code: "H", naam: "de k zakt weg vanaf les 10", basis: 0.04, zwak: [{ letter: "k", vanLes: 10, typt: "j" }], gedrag: "gewoon" },
  { code: "I", naam: "traag maar juist op de l, vanaf les 4", basis: 0.04, zwak: [], traag: { letter: "l", vanLes: 4, factor: 2 }, gedrag: "gewoon" },
  { code: "J", naam: "doet oude lessen opnieuw voor de stempels; zwakke s vanaf les 4", basis: 0.04, zwak: [{ letter: "s", vanLes: 4, typt: "d" }], gedrag: "opnieuw" },
  // Alleen voor "kijk ook na": een zwakke x, de letter die het minst voorkomt.
  { code: "X", naam: "zwakke x, vanaf les 13 (alleen om de x na te kijken)", basis: 0.04, zwak: [{ letter: "x", vanLes: 13, typt: "c" }], gedrag: "gewoon" },
];

/**
 * Beter worden (de nieuwe aanname). Het extra foutpercentage van een zwakke
 * letter halveert telkens als het kind de letter `halfwaarde` keer getypt
 * heeft, waar ook: in een les, in Extra of op de oefenpagina. Elke aanslag telt
 * even zwaar: richten helpt dus alleen doordat de letter vaker komt. `null`:
 * het kind wordt niet beter van oefenen (zoals in december, "open lus").
 */
export interface Leren {
  naam: string;
  halfwaarde: number | null;
  /**
   * Alleen voor de gevoeligheid: zoveel keer zwaarder telt een aanslag op de
   * letter in een beurt die op die letter gericht is (standaard 1: even zwaar).
   * Zonder richten zijn er geen gerichte aanslagen: die groep is dan dezelfde
   * als bij de snelheid zonder dit getal, en wordt niet opnieuw gespeeld.
   */
  gerichtTelt?: number;
}

export const SNELHEDEN: Leren[] = [
  { naam: "niet", halfwaarde: null },
  { naam: "traag", halfwaarde: 600 },
  { naam: "middel", halfwaarde: 300 },
  { naam: "snel", halfwaarde: 150 },
  { naam: "middel, gericht telt dubbel", halfwaarde: 300, gerichtTelt: 2 },
];

/** Hoe zwak een zwakke letter in het begin is: 20% fouten, en ook gespeeld met 12%. */
export const NIVEAUS = [0.2, 0.12];

/** Een voorspelbare toevalsfunctie (mulberry32): hetzelfde zaad geeft altijd hetzelfde. */
export function toeval(zaad: number): Toeval {
  let a = zaad;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * De vingers van een nagespeeld kind in een keer spelen: hoe vaak het een
 * letter fout typt, wat het dan typt, hoe lang een aanslag duurt, en hoe de
 * zwakke letter beter wordt.
 */
export class Vingers {
  /** het extra foutpercentage van elke zwakke letter, nu */
  private extra = new Map<string, number>();
  /** per les waarin ze nieuw is: de letters (kleine letter) */
  private nieuwIn = new Map<string, number>();
  private reserve: number | null = null;
  /** de les waar het kind nu is (de hoogste les die het begon) */
  lesNu = 0;
  /** de letters waarop de beurt van nu gericht is (leeg buiten een gerichte beurt) */
  gerichtNu: string[] = [];

  constructor(
    readonly kind: Kind,
    /** foutkans van een zwakke letter in het begin */
    readonly niveau: number,
    readonly leren: Leren,
    private rnd: Toeval,
    nieuwPerLes: { les: number; letters: string[] }[],
  ) {
    for (const { les, letters } of nieuwPerLes) for (const l of letters) if (!this.nieuwIn.has(l)) this.nieuwIn.set(l, les);
  }

  /** Het kind begint aan een nieuwe les: een zwakte kan beginnen of ophouden. */
  beginLes(les: number): void {
    this.lesNu = Math.max(this.lesNu, les);
    for (const z of this.kind.zwak) {
      if (z.vanLes === les && !this.extra.has(z.letter)) this.extra.set(z.letter, Math.max(0, this.niveau - this.kind.basis));
      if (z.totLes !== undefined && this.lesNu > z.totLes) this.extra.set(z.letter, 0);
    }
  }

  /** De echte kans op een fout bij deze letter, nu (zonder het stuk van "nieuwe letter"). */
  echteFoutkans(letter: string): number {
    return this.kind.basis + (this.extra.get(letter) ?? 0);
  }

  private sindsNieuw(letter: string): number | null {
    const les = this.nieuwIn.get(letter);
    return les === undefined ? null : this.lesNu - les;
  }

  private foutkans(letter: string): number {
    const sinds = this.sindsNieuw(letter);
    const nieuw = sinds === null || sinds < 0 ? 0 : AANNAMES.nieuwFout * 0.5 ** sinds;
    return Math.min(0.95, this.kind.basis + nieuw + (this.extra.get(letter) ?? 0));
  }

  private normaal(): number {
    if (this.reserve !== null) {
      const r = this.reserve;
      this.reserve = null;
      return r;
    }
    const u = Math.max(1e-12, this.rnd());
    const v = this.rnd();
    const straal = Math.sqrt(-2 * Math.log(u));
    this.reserve = straal * Math.sin(2 * Math.PI * v);
    return straal * Math.cos(2 * Math.PI * v);
  }

  /** De tijd van een aanslag op deze letter, in ms. */
  tijd(letter: string): number {
    const sinds = this.sindsNieuw(letter);
    let factor = sinds === null || sinds < 0 ? 1 : 1 + (AANNAMES.nieuwTraag - 1) * 0.5 ** sinds;
    const traag = this.kind.traag;
    if (traag && traag.letter === letter && this.lesNu >= traag.vanLes) factor *= traag.factor;
    return AANNAMES.tijdMediaanMs * factor * Math.exp(AANNAMES.tijdSpreiding * this.normaal());
  }

  /**
   * Het kind moet `teken` typen. Geeft terug wat het eerst verkeerd typt (of
   * null: meteen juist). De zwakke letter wordt hier ook een beetje beter.
   * Een hoofdletter gaat zoals haar kleine letter (zelfde vinger).
   */
  fout(teken: string, geleerd: string[]): string | null {
    const letter = teken.toLowerCase();
    const mis = this.rnd() < this.foutkans(letter);
    const extra = this.extra.get(letter);
    if (extra !== undefined && extra > 0 && this.leren.halfwaarde !== null) {
      const gewicht = this.gerichtNu.includes(letter) ? (this.leren.gerichtTelt ?? 1) : 1;
      this.extra.set(letter, extra * 0.5 ** (gewicht / this.leren.halfwaarde));
    }
    if (!mis) return null;
    const zwak = this.kind.zwak.find((z) => z.letter === letter);
    if (zwak && extra !== undefined && extra > 0 && this.rnd() < AANNAMES.aandeelVasteFout) return teken === letter ? zwak.typt : zwak.typt.toUpperCase();
    const andere = geleerd.filter((x) => x !== teken && x !== " " && x.length === 1);
    return andere[Math.floor(this.rnd() * andere.length)] ?? (teken === "x" ? "y" : "x");
  }
}
