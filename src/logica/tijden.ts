// Tijd per les: hoe lang een kind over een les en over elke stap doet.
// Alleen voor de leerkracht (leerkrachtscherm): het kind ziet dit nooit, en
// alles blijft op dit toestel.
//
// Waarom (vraag van Nick, 28 november 2026): de lessen zijn ontworpen voor
// ongeveer 15 minuten online, met oefenregels afgemeten op een rustig tempo
// (projectdocument 10). Dat is een schatting die nog nooit gemeten is. De
// meting toetst het ontwerp, niet het kind: duurt een stap veel langer dan
// gepland, dan is die stap te lang of te moeilijk.
//
// Actief en stil: een kind dat even naar het toilet gaat of in een ander
// tabblad zit, mag de meting niet vertekenen. Een tussenpoos van meer dan
// PAUZE_MS zonder toets of klik, en de tijd dat het tabblad verborgen is,
// tellen als "stil". De rest telt als "actief".

export const PAUZE_MS = 60_000;

/** Zoveel metingen bewaren we; daarna vallen de oudste weg. */
export const MAX_TIJDEN = 60;

export interface BlokTijd {
  type: string;
  titel: string;
  /** geschatte duur uit de lesdata (duurMinuten) */
  geplandMin: number;
  actiefMs: number;
  totaalMs: number;
}

import { leesLessenOpenen, type LessenOpenen } from "./instellingen";

export interface LesTijd {
  /** uniek per doorloop: het moment waarop de meting begon */
  id: number;
  les: number;
  extra: boolean;
  /** dag van de meting, JJJJ-MM-DD */
  datum: string;
  /** de stap waarmee het kind begon (0: van in het begin; meer: na "verdergaan") */
  vanafBlok: number;
  totaalMs: number;
  actiefMs: number;
  stilMs: number;
  /** alle stappen van de les, ook de stappen voor vanafBlok (die blijven 0) */
  blokken: BlokTijd[];
  /**
   * Hoe de lessen op het toestel opengingen toen de tijd bewaard werd
   * (projectdocument 34). Ontbreekt bij metingen van voor de standen bestonden.
   */
  openen?: LessenOpenen;
}

export interface BlokInfo {
  type: string;
  titel: string;
  geplandMin: number;
}

/** De afsluiter (het slotscherm) telt niet mee: daar oefent het kind niet meer. */
function teltMee(b: BlokTijd): boolean {
  return b.type !== "afsluiter";
}

/** De dag van een moment, in de tijd van het toestel: JJJJ-MM-DD. */
export function dagVan(ms: number): string {
  return vandaag(ms);
}

function vandaag(ms: number): string {
  const d = new Date(ms);
  const tweecijferig = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${tweecijferig(d.getMonth() + 1)}-${tweecijferig(d.getDate())}`;
}

/**
 * Meet een doorloop van een les. Elke toets, klik, stapwissel of wissel van
 * zichtbaarheid is een "moment": de tijd sinds het vorige moment gaat naar de
 * stap die toen bezig was, als actief of als stil.
 */
export class Tijdmeter {
  private gestart = false;
  private id = 0;
  private vanaf = 0;
  private huidig = 0;
  private laatste = 0;
  private verborgenNu = false;
  private actief = 0;
  private stil = 0;
  private blokken: BlokTijd[] = [];

  constructor(
    private readonly les: number,
    private readonly extra: boolean,
    private readonly nu: () => number = () => Date.now(),
  ) {}

  get isGestart(): boolean {
    return this.gestart;
  }

  start(blokken: BlokInfo[], vanafBlok: number): void {
    const t = this.nu();
    this.gestart = true;
    this.id = t;
    this.vanaf = vanafBlok;
    this.huidig = vanafBlok;
    this.laatste = t;
    this.blokken = blokken.map((b) => ({ ...b, actiefMs: 0, totaalMs: 0 }));
  }

  private tik(): void {
    if (!this.gestart) return;
    const t = this.nu();
    const tussen = Math.max(0, t - this.laatste);
    this.laatste = t;
    const blok = this.blokken[this.huidig];
    if (!blok) return;
    blok.totaalMs += tussen;
    if (this.verborgenNu || tussen > PAUZE_MS) {
      if (teltMee(blok)) this.stil += tussen;
    } else {
      blok.actiefMs += tussen;
      if (teltMee(blok)) this.actief += tussen;
    }
  }

  /** Een toets of een klik. */
  activiteit(): void {
    this.tik();
  }

  /** Het kind gaat naar een andere stap. */
  naarBlok(i: number): void {
    this.tik();
    this.huidig = i;
  }

  /** Het tabblad wordt verborgen (true) of weer zichtbaar (false). */
  zichtbaarheid(verborgen: boolean): void {
    this.tik();
    this.verborgenNu = verborgen;
  }

  /** De meting tot nu toe, om te bewaren. De meter loopt daarna gewoon verder. */
  stand(): LesTijd {
    this.tik();
    return {
      id: this.id,
      les: this.les,
      extra: this.extra,
      datum: vandaag(this.id),
      vanafBlok: this.vanaf,
      totaalMs: this.actief + this.stil,
      actiefMs: this.actief,
      stilMs: this.stil,
      blokken: this.blokken.map((b) => ({ ...b })),
    };
  }
}

/**
 * De actieve tijd van een beurt op de oefenpagina, volgens dezelfde regel als
 * de Tijdmeter: een tussenpoos van meer dan PAUZE_MS zonder toets of klik, en
 * de tijd dat het tabblad verborgen is, tellen niet mee.
 *
 * Er loopt geen klok: de tijd groeit alleen op een "moment" (een toets, een
 * klik, een wissel van zichtbaarheid). Zo kan de tijdbalk nooit terugspringen,
 * en tikt er niets op het scherm (docs/beslissingen.md, punt 26).
 */
export class ActieveTijd {
  private laatste: number | null = null;
  private verborgen = false;
  private actief = 0;

  constructor(private readonly nu: () => number = () => Date.now()) {}

  get isGestart(): boolean {
    return this.laatste !== null;
  }

  /** De actieve tijd tot het laatste moment. */
  get actiefMs(): number {
    return this.actief;
  }

  start(): void {
    if (this.laatste === null) this.laatste = this.nu();
  }

  /** Een toets of een klik. */
  moment(): void {
    if (this.laatste === null) return;
    const t = this.nu();
    const tussen = Math.max(0, t - this.laatste);
    this.laatste = t;
    if (!this.verborgen && tussen <= PAUZE_MS) this.actief += tussen;
  }

  /** Het tabblad wordt verborgen (true) of weer zichtbaar (false). */
  zichtbaarheid(verborgen: boolean): void {
    this.moment();
    this.verborgen = verborgen;
  }
}

export interface TijdenOpslag {
  tijden: LesTijd[];
}

/**
 * Bewaar een meting. Bestaat er al een meting met hetzelfde id (het kind deed
 * de eindoefening opnieuw en kwam weer bij de afsluiter), dan vervangt de nieuwe
 * stand de oude. Er blijven hoogstens MAX_TIJDEN metingen over.
 */
export function bewaarTijd(v: TijdenOpslag, tijd: LesTijd): void {
  const plaats = v.tijden.findIndex((x) => x.id === tijd.id && x.les === tijd.les && x.extra === tijd.extra);
  if (plaats >= 0) v.tijden[plaats] = tijd;
  else v.tijden.push(tijd);
  if (v.tijden.length > MAX_TIJDEN) v.tijden.splice(0, v.tijden.length - MAX_TIJDEN);
}

/** De metingen van een les, oudste eerst. */
export function tijdenVan(v: TijdenOpslag, les: number, extra: boolean): LesTijd[] {
  return v.tijden.filter((x) => x.les === les && x.extra === extra);
}

/** 75000 ms wordt "1:15". */
export function minSec(ms: number): string {
  const s = Math.round(ms / 1000);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

function getal(x: unknown): number {
  return typeof x === "number" && Number.isFinite(x) && x >= 0 ? x : 0;
}

function isObject(x: unknown): x is Record<string, unknown> {
  return typeof x === "object" && x !== null && !Array.isArray(x);
}

/** Lees bewaarde metingen; kapotte waarden vallen weg of worden 0. */
export function leesTijden(ruw: unknown): LesTijd[] {
  if (!Array.isArray(ruw)) return [];
  const uit: LesTijd[] = [];
  for (const x of ruw) {
    if (!isObject(x) || !Array.isArray(x.blokken)) continue;
    const blokken: BlokTijd[] = x.blokken.filter(isObject).map((b) => ({
      type: typeof b.type === "string" ? b.type : "",
      titel: typeof b.titel === "string" ? b.titel : "",
      geplandMin: getal(b.geplandMin),
      actiefMs: getal(b.actiefMs),
      totaalMs: getal(b.totaalMs),
    }));
    const openen = leesLessenOpenen(x.openen);
    uit.push({
      id: getal(x.id),
      les: getal(x.les),
      extra: x.extra === true,
      datum: typeof x.datum === "string" ? x.datum : "",
      vanafBlok: getal(x.vanafBlok),
      totaalMs: getal(x.totaalMs),
      actiefMs: getal(x.actiefMs),
      stilMs: getal(x.stilMs),
      blokken,
      ...(openen ? { openen } : {}),
    });
  }
  return uit.slice(-MAX_TIJDEN);
}
