// Wat elk blok van een les krijgt om mee te werken.

import type { App } from "../app";
import type { Blok, Les } from "../content/types";
import type { Vinger } from "../logica/indeling";
import type { RustpuntSessie } from "../logica/rustpunt";
import type { TypOefening } from "../logica/typen";
import type { HandenWeergave } from "../weergave/handen";
import type { ToetsenbordWeergave } from "../weergave/toetsenbord";

export interface EindResultaat {
  nauwkeurigheid: number;
  gehaald: boolean;
  sterren: number;
  kort: boolean;
}

export interface BlokContext {
  app: App;
  les: Les;
  /** het grote vlak in het midden, waar het blok zich tekent */
  podium: HTMLElement;
  toetsenbord: ToetsenbordWeergave;
  handen: HandenWeergave;
  /** toon op toetsenbord en hand welke toets en vinger nodig zijn (null: niets tonen) */
  toonHulp(teken: string | null): void;
  /**
   * na een fout: toon de juiste toets en vinger, en laat ze even sterker oplichten.
   * `getypt`: de toets die het kind drukte. Bij letters die op elkaar lijken
   * (i en l) krijgt de hulpzin dan een gerichte tip (projectdocument 41).
   */
  toonFout(teken: string | null, getypt?: string): void;
  /**
   * Streng (S6, in "Zoek de hoofdletter"): typte het kind dit teken met de
   * Shift van dezelfde hand? Dan telt de toets niet: de zin "Dat is de Shift
   * van dezelfde hand ..." staat er, en het blok wacht op de andere Shift.
   * Geeft false als de Shift juist was, of als de app het niet kan zien.
   */
  andereShift?(teken: string): boolean;
  /**
   * Na een juist getypt teken, en na toonHulp voor het volgende teken. Mild
   * (S6, bij het typen): was het een teken met de Shift van dezelfde hand, dan
   * telt het, en zegt de hulpzin welke pink de volgende keer. Telt mee voor de leerkracht.
   */
  naJuist?(teken: string): void;
  /**
   * Is de hulp altijd zichtbaar (K17, standaard), of pas na een fout of na
   * HULP_NA_MS wachten (instelling op het leerkrachtscherm)?
   */
  hulpAltijd: boolean;
  /** extra oefenen (K15): niets telt mee voor de voortgang, alleen de metingen per toets */
  extra: boolean;
  /** het nummer van dit blok in de les (vanaf 0) */
  blokNummer(): number;
  /**
   * Zet een eigen zin in de hulpregel tussen de kaart en het toetsenbord, met
   * de stip in de kleur van de vinger ("linkerwijsvinger, op het bultje").
   * Voor een stap die geen letter noemt (les 0). null: de regel is leeg; hij
   * houdt zijn plaats en hoogte.
   */
  toonHulpzin(tekst: string | null, vinger?: Vinger): void;
  /**
   * Lees voor (als voorlezen aan staat) en onthoud voor "lees nog eens".
   * Met erbij = true breekt de zin de vorige niet af, maar komt hij erachter.
   */
  zeg(tekst: string, erbij?: boolean): void;
  /** naar het volgende blok */
  volgende(): void;
  /** naar een bepaald blok (bv. eindoefening opnieuw) */
  gaNaar(index: number): void;
  indexVan(type: Blok["type"]): number;
  /**
   * Bewaar de metingen van deze poging: een samenvatting per toets, geen losse
   * aanslagen (zie logica/metingen.ts). Elke oefening in de lijst is een regel.
   * Geeft de nauwkeurigheid terug: posities meteen juist / posities.
   */
  bewaarPoging(regels: TypOefening[]): number;
  /** toon of verberg het schermtoetsenbord en de handen (bv. verbergen bij de afsluiter) */
  toonToetsenbord(aan: boolean): void;
  /**
   * Zet iets rechts naast het schermtoetsenbord, op de plaats van de getekende
   * rechterhand (de gevel van het toetsenbordhuis). De handen zijn dan weg en
   * het toetsenbord is wat groter. null: de handen staan er weer. Bij elk nieuw blok gaat dit vanzelf terug.
   */
  naastToetsenbord(node: Element | null): void;
  /** setTimeout die vanzelf stopt als het blok wisselt */
  later(fn: () => void, ms: number): void;
  /** wacht zo lang voor de hulp verschijnt, als de hulp niet altijd zichtbaar is */
  hulpNaMs: number;
  /** gegevens die blokken binnen deze les doorgeven (eindoefening naar afsluiter; de delen van een rustpunt naar het slot) */
  sessie: { resultaat?: EindResultaat; rustpunt?: RustpuntSessie };
  /**
   * Een beurt met een tijd (de oefenpagina): het kind drukte op Start. Vanaf nu
   * loopt de tijd. Alleen een blok met `metStart` roept dit aan.
   */
  opStart?(): void;
  /**
   * Een beurt met een tijd: is de tijd om? Een blok vraagt het na elke kaart en
   * na elke regel. Is het zo, dan rondt het blok meteen af (het bewaart wat
   * getypt is en gaat verder): het kind maakt zijn kaart of regel af, maar
   * begint niet aan een nieuwe.
   */
  tijdOm?(): boolean;
}

export interface BlokInstantie {
  opToets?(e: KeyboardEvent): void;
  opruimen?(): void;
}

export type BlokFunctie<B extends Blok = Blok> = (blok: B, ctx: BlokContext) => BlokInstantie;
