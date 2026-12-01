// Het verhaal (projectdocument 39, V7 tot V9): de hoofdstukken van de strip en
// de machines die het kind wakker typt. Hier staat alleen de logica: welke
// hoofdstukken open zijn, welke woorden een machine vraagt en hoe de vellen papier werken.
// De schermen staan in schermen/verhaal.ts en blokken/machine.ts.

import type { Blok, Hoofdstuk, Les, StripBlok, Verhaal, VerhaalMachine } from "../content/types";
import { isExtraOpen, type Voortgang } from "./voortgang";

export type Niveau = 1 | 2 | 3;

export interface NiveauRegels {
  /** zoveel woorden typt het kind: elk juist woord is een noot van het stukje */
  woorden: number;
  /**
   * zoveel vellen papier zitten er in de typemachine: elke fout kost er een, bij
   * nul slaapt de machine verder. Eerst was dat een veer met tandjes; de veer is
   * nu van de machine, die het kind met juiste woorden opwindt (projectdocument 47, R17).
   */
  vellen: number;
  /** de woorden hebben minstens en hoogstens zoveel letters */
  minLengte: number;
  maxLengte: number;
  /** staat het schermtoetsenbord erbij? */
  toetsenbord: boolean;
}

/**
 * Drie niveaus (projectdocument 31, R11): het kind kiest zelf. Er is nooit een
 * klok: wat telt, is juist typen. Makkelijk heeft korte woorden en veel
 * papier; moeilijk heeft lange woorden, weinig papier en geen schermtoetsenbord.
 * De getallen zijn een eerste voorstel voor de proef en staan hier op een plaats,
 * zodat ze na het uitproberen makkelijk bij te sturen zijn.
 */
export const NIVEAUS: Record<Niveau, NiveauRegels> = {
  1: { woorden: 8, vellen: 6, minLengte: 2, maxLengte: 4, toetsenbord: true },
  2: { woorden: 8, vellen: 4, minLengte: 3, maxLengte: 5, toetsenbord: true },
  3: { woorden: 8, vellen: 3, minLengte: 4, maxLengte: 7, toetsenbord: false },
};

/** Het lied van de stad heeft zoveel stukjes: een per machine (projectdocument 31, R4). */
export const STUKJES = 4;
/**
 * Zoveel noten kent het kind al voor de eerste machine: de drie noten die de
 * wind meebrengt in hoofdstuk 1 (projectdocument 49, R19).
 */
export const NOTEN_VOORAF = 3;
/** Zoveel noten geeft elke machine erbij. */
export const NOTEN_PER_STUKJE = 4;

export type HoofdstukStaat = "gelezen" | "nieuw" | "dicht" | "later";

/** Heeft dit hoofdstuk al stroken om te lezen? Zo niet, dan staat het er als "komt later". */
export function heeftInhoud(h: Hoofdstuk): boolean {
  return h.uitLes !== undefined || (h.stroken?.length ?? 0) > 0;
}

/**
 * gelezen: het kind las het tot het einde. nieuw: open en nog niet gelezen.
 * dicht: het gaat open na een les. later: de prenten zijn er nog niet.
 */
export function staatVan(h: Hoofdstuk, v: Voortgang): HoofdstukStaat {
  if (!heeftInhoud(h)) return "later";
  // isExtraOpen: de les is een keer tot het einde gedaan (zelfde regel als "Extra oefenen").
  if (!v.allesOpen && !isExtraOpen(v, h.naLes)) return "dicht";
  return v.verhaal.gelezen.includes(h.id) ? "gelezen" : "nieuw";
}

/** Het hoofdstuk dat het kind nu best leest: het eerste nieuwe, anders het laatste dat open is. */
export function hoofdstukAanDeBeurt(verhaal: Verhaal, v: Voortgang): Hoofdstuk | undefined {
  const open = verhaal.hoofdstukken.filter((h) => ["gelezen", "nieuw"].includes(staatVan(h, v)));
  return open.find((h) => staatVan(h, v) === "nieuw") ?? open[open.length - 1];
}

export function machineVan(verhaal: Verhaal, id: string | undefined): VerhaalMachine | undefined {
  return id === undefined ? undefined : verhaal.machines.find((m) => m.id === id);
}

/** Het hoogste niveau waarop het kind deze machine wekte; 0: ze slaapt nog. */
export function wakkerOp(v: Voortgang, machine: string): number {
  return v.verhaal.machines[machine] ?? 0;
}

/** Zoveel stukjes van het lied heeft het kind: een per machine die wakker is. */
export function aantalStukjes(v: Voortgang): number {
  return Math.min(STUKJES, Object.keys(v.verhaal.machines).length);
}

/** Onthoud dat de machine wakker is. Een lager niveau wist een hoger niet uit. */
export function markeerWakker(v: Voortgang, machine: string, niveau: Niveau): void {
  v.verhaal.machines[machine] = Math.max(wakkerOp(v, machine), niveau);
}

export function markeerGelezen(v: Voortgang, hoofdstuk: number): void {
  if (!v.verhaal.gelezen.includes(hoofdstuk)) v.verhaal.gelezen.push(hoofdstuk);
}

/**
 * De blokken van een hoofdstuk, in dezelfde vorm als de blokken van een les:
 * een strip-blok per strook, dan de machine als er een is, en daarna de
 * slotstrook (naWekken): wat er gebeurt als de machine wakker is. Zo tekent
 * dezelfde code de strook in les 0 en in het verhaal.
 */
export function blokkenVan(h: Hoofdstuk, verhaal: Verhaal, lessen: Les[]): Blok[] {
  const stroken: StripBlok[] =
    h.uitLes !== undefined
      ? (lessen.find((l) => l.id === h.uitLes)?.online.filter((b): b is StripBlok => b.type === "strip") ?? [])
      : (h.stroken ?? []).map((s) => ({ type: "strip", titel: h.titel, duurMinuten: 0.5, prenten: s.prenten, schets: true }));
  const machine = machineVan(verhaal, h.machine);
  if (!machine) return stroken;
  const slot: StripBlok[] = (h.naWekken ?? []).map((s) => ({ type: "strip", titel: h.titel, duurMinuten: 0.5, prenten: s.prenten, schets: true }));
  return [...stroken, { type: "machine", titel: machine.naam, duurMinuten: 2, machine: machine.id }, ...slot];
}

/** De les waarvan het hoofdstuk de letters gebruikt: de les waarna het opengaat, of de laatste die er al is. */
export function lesVan(h: Hoofdstuk, lessen: Les[]): Les {
  return [...lessen].reverse().find((l) => l.id <= h.naLes) ?? lessen[0];
}

function schud<T>(lijst: T[], toeval: () => number): T[] {
  const kopie = [...lijst];
  for (let i = kopie.length - 1; i > 0; i--) {
    const j = Math.floor(toeval() * (i + 1));
    [kopie[i], kopie[j]] = [kopie[j], kopie[i]];
  }
  return kopie;
}

/**
 * De woorden die een machine vraagt: echte woorden uit de lessen tot en met
 * "totLes", alleen met letters die het kind al leerde, en met de lengte van het
 * niveau. Zijn er te weinig woorden van die lengte, dan komen de woorden erbij
 * die het dichtst bij die lengte liggen. Nooit twee keer hetzelfde woord na
 * elkaar; een woord komt pas terug als alle andere geweest zijn.
 */
export function woordenVoor(niveau: Niveau, lessen: Les[], totLes: number, toeval: () => number = Math.random): string[] {
  const regels = NIVEAUS[niveau];
  const les = [...lessen].reverse().find((l) => l.id <= totLes);
  const geleerd = new Set(les?.geleerdeToetsen ?? []);
  const alle = [...new Set(lessen.filter((l) => l.id <= totLes).flatMap((l) => l.woorden ?? []))].filter((w) => [...w].every((c) => geleerd.has(c)));
  if (alle.length === 0) return [];
  const afstand = (w: string) => (w.length < regels.minLengte ? regels.minLengte - w.length : w.length > regels.maxLengte ? w.length - regels.maxLengte : 0);
  // Eerst de woorden van de juiste lengte (door elkaar), dan de rest, van dichtbij naar ver.
  const gesorteerd = schud(alle, toeval).sort((a, b) => afstand(a) - afstand(b));
  const passend = gesorteerd.filter((w) => afstand(w) === 0);
  const bron = passend.length >= Math.min(regels.woorden, 4) ? passend : gesorteerd.slice(0, Math.max(passend.length, Math.min(regels.woorden, gesorteerd.length)));
  const gekozen: string[] = [];
  let ronde: string[] = [];
  while (gekozen.length < regels.woorden) {
    if (ronde.length === 0) {
      ronde = schud(bron, toeval);
      // geen twee keer hetzelfde woord na elkaar op de naad tussen twee rondes
      if (ronde.length > 1 && ronde[0] === gekozen[gekozen.length - 1]) ronde.push(ronde.shift()!);
    }
    gekozen.push(ronde.shift()!);
  }
  return gekozen;
}

/** De stand van een beurt wekken. */
export interface Wekbeurt {
  niveau: Niveau;
  woorden: string[];
  /** het woord dat aan de beurt is (vanaf 0) */
  woord: number;
  /** zoveel vellen papier zijn er nog */
  vellen: number;
}

export function nieuweBeurt(niveau: Niveau, woorden: string[]): Wekbeurt {
  return { niveau, woorden, woord: 0, vellen: NIVEAUS[niveau].vellen };
}

/** Een fout kost een vel papier. Geeft terug of het papier nu op is. */
export function kostVel(beurt: Wekbeurt): boolean {
  beurt.vellen = Math.max(0, beurt.vellen - 1);
  return beurt.vellen === 0;
}

/** Een woord is juist getypt. Geeft terug of de machine nu wakker is. */
export function woordKlaar(beurt: Wekbeurt): boolean {
  beurt.woord++;
  return beurt.woord >= beurt.woorden.length;
}
