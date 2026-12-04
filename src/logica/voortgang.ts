// Het datamodel van de voortgang en de regels om lessen te openen.
// Opslaan en lezen gebeurt in opslag.ts.

import type { Reispas } from "./reispas";
import type { BeurtenOpslag } from "./beurten";
import type { MoeilijkOpslag } from "./moeilijk";
import type { LessenOpenen } from "./instellingen";
import type { MetingenOpslag } from "./metingen";
import type { OefenKeuze } from "./oefenen";
import type { DicteeDoor, RustpuntenOpslag } from "./rustpunt";
import type { TijdenOpslag } from "./tijden";
import { sterren } from "./typen";

/**
 * Versie 2 (metingen per toets, projectdocument 12): de oude tellingen per toets
 * ("toetsen": elke verkeerde aanslag was een fout, gemiddelde tijd) zijn vervangen
 * door samenvattingen per poging ("metingen") en tellingen van oudere pogingen
 * ("metingenOuder": een fout telt een keer per positie). De betekenis van de
 * cijfers verandert, dus gaat het versienummer omhoog. Gegevens van versie 1
 * worden omgezet in opslag.ts; er gaat geen voortgang verloren.
 */
export const VERSIE = 2;
// De oefenpagina (30 november 2026) voegde velden toe: `beurten`, `oefenkeuze`
// en per les `eersteDag`. Oude gegevens worden niet anders gelezen, dus het
// versienummer blijft 2; ontbreekt een veld, dan krijgt het zijn standaardwaarde.
// De rustpunten (2 december 2026) voegden `rustpunten` en de instelling
// `dictee` toe, op dezelfde manier.

export const DOEL_NAUWKEURIGHEID = 0.9;

/** Na zoveel mislukte pogingen op rij wordt de eindoefening korter. */
export const POGINGEN_VOOR_KORT = 2;

export interface LesVoortgang {
  afgewerkt: boolean;
  pogingen: number;
  /** mislukte pogingen op rij sinds de laatste geslaagde */
  mislukt: number;
  besteNauwkeurigheid: number | null;
  sterren: number;
  /** woorden per minuut van de laatste pogingen (alleen voor de leerkracht) */
  snelheden: number[];
  /** bij welk blok het kind gestopt is (om later verder te gaan); null: niet bezig */
  bezigBij: number | null;
  /**
   * Het kind heeft de les een keer tot het einde gedaan (tot bij de afsluiter),
   * ook als het de 90% niet haalde. Vanaf dan is "Extra oefenen" open (K15).
   */
  eindeBereikt: boolean;
  /**
   * De dag waarop het kind deze les voor het eerst opende (JJJJ-MM-DD): de
   * lesdag. Op een lesdag komt er geen bolletje "extra geoefend" bij
   * (beurten.ts). null: onbekend (de les is gedaan voor dit veld bestond).
   */
  eersteDag: string | null;
  /**
   * De les is geopend met haar lescode (stand "woord", projectdocument 34). Vanaf
   * dan blijft ze open, ook als de stand later verandert.
   */
  geopend: boolean;
}

export type { LessenOpenen } from "./instellingen";

/** Vanaf deze les geldt de lescode. Start en les 1 horen bij dezelfde eerste sessie (projectdocument 08). */
export const EERSTE_LES_MET_CODE = 2;

export interface VerhaalVoortgang {
  /** de nummers van de hoofdstukken die het kind tot het einde las */
  gelezen: number[];
  /** per machine (de id uit verhaal.json): het hoogste niveau waarop het kind ze wekte, 1 tot 3 */
  machines: Record<string, number>;
}

export type ToetsenbordStatus = "ok" | "fout" | "onbekend";

export interface Voortgang extends MetingenOpslag, TijdenOpslag, BeurtenOpslag, RustpuntenOpslag, MoeilijkOpslag {
  versie: number;
  lessen: Record<string, LesVoortgang>;
  instellingen: {
    voorlezen: boolean;
    /**
     * Uit (standaard): de toets en de vinger die moeten komen, zijn altijd
     * zichtbaar (beslissing K17 voor les 0 tot 5). Aan: de hulp verschijnt pas
     * na een fout of na een paar seconden wachten. Zo kan K17 de hulp later
     * afbouwen zonder dat er code terug moet komen.
     */
    hulpPasNaFout: boolean;
    /**
     * De proef van de verhaalmodus (projectdocument 39, V7 tot V9). Uit
     * (standaard): de klas ziet er niets van. Aan: op het startscherm staat het
     * tabblad Verhaal. De schakelaar staat op het leerkrachtscherm.
     */
    verhaalProef: boolean;
    /** Hoe de lessen opengaan op dit toestel: met het woord van de leerkracht (standaard) of bij 90%. */
    lessenOpenen: LessenOpenen;
    /**
     * Wie zegt het dictee van een rustpunt (projectdocument 68)? "app"
     * (standaard, zo werkt het thuis; in de klas zijn oortjes nodig) of "juf":
     * de juf of meester dicteert, de app spreekt niet. De schakelaar staat op
     * het leerkrachtscherm, per toestel.
     */
    dictee: DicteeDoor;
  };
  /** Het verhaal: welke hoofdstukken gelezen zijn en welke machines wakker zijn. */
  verhaal: VerhaalVoortgang;
  toetsenbord: ToetsenbordStatus;
  /** leerkracht heeft alle lessen opengezet (om te testen) */
  allesOpen: boolean;
  /** De laatste keuze op de oefenpagina (de pagina onthoudt ze). null: nog niets gekozen. */
  oefenkeuze: OefenKeuze | null;
  /**
   * Shift, voor de leerkracht (S10, projectdocument 67): hoeveel tekens met
   * Shift het kind juist typte terwijl de app zag welke Shift, en hoeveel
   * daarvan met de Shift van dezelfde hand. Het kind ziet dit nooit.
   */
  shift: { metShift: number; zelfdeHand: number };
  /** De naam van het kind, getypt door de leerkracht op het leerkrachtscherm (tabblad Dit toestel): voor de foto. Blijft op het toestel. */
  kindNaam: string;
  /** De reispas na rustpunt 4 (logica/reispas.ts): de naam die het kind typte. null: nog geen reispas. */
  reispas: Reispas | null;
}

export function nieuweVoortgang(): Voortgang {
  return {
    versie: VERSIE,
    lessen: {},
    metingen: [],
    metingenOuder: {},
    tijden: [],
    instellingen: { voorlezen: false, hulpPasNaFout: false, verhaalProef: false, lessenOpenen: "woord", dictee: "app" },
    verhaal: { gelezen: [], machines: {} },
    toetsenbord: "onbekend",
    allesOpen: false,
    beurten: [],
    oefenkeuze: null,
    rustpunten: {},
    shift: { metShift: 0, zelfdeHand: 0 },
    reispas: null,
    kindNaam: "",
    moeilijkeKaart: [],
    moeilijkLogboek: [],
  };
}

export function legeLesVoortgang(): LesVoortgang {
  return { afgewerkt: false, pogingen: 0, mislukt: 0, besteNauwkeurigheid: null, sterren: 0, snelheden: [], bezigBij: null, eindeBereikt: false, eersteDag: null, geopend: false };
}

export function lesVoortgang(v: Voortgang, lesId: number): LesVoortgang {
  return (v.lessen[String(lesId)] ??= legeLesVoortgang());
}

/**
 * Het kind opent een les: is het de allereerste keer, dan is vandaag de lesdag
 * van die les. Een les die al in de voortgang staat (ook van voor dit veld
 * bestond), krijgt geen nieuwe lesdag: opnieuw doen is geen nieuwe les.
 */
export function markeerLesdag(v: Voortgang, lesId: number, dag: string): void {
  if (String(lesId) in v.lessen) return;
  lesVoortgang(v, lesId).eersteDag = dag;
}

/** Geldt voor deze les de lescode? In de stand "woord", vanaf les 2. */
export function vraagtLescode(v: Voortgang, lesId: number): boolean {
  return v.instellingen.lessenOpenen === "woord" && lesId >= EERSTE_LES_MET_CODE;
}

/** Was het kind al in deze les (geopend met de code, of begonnen voor de lescode bestond)? */
function alBegonnen(lv: LesVoortgang | undefined): boolean {
  return lv !== undefined && (lv.geopend || lv.afgewerkt || lv.eindeBereikt || lv.pogingen > 0 || lv.bezigBij !== null);
}

/**
 * De eerste les is altijd open. Stand "90": elke volgende les als de vorige
 * afgewerkt is (90%). Stand "woord": Start en les 1 zoals in de stand 90; vanaf
 * les 2 is een les open zodra het kind haar lescode typte, ook zonder 90% in de
 * vorige les (projectdocument 34).
 */
export function isLesOpen(v: Voortgang, lesId: number, volgorde: number[]): boolean {
  if (v.allesOpen) return true;
  const plaats = volgorde.indexOf(lesId);
  if (plaats <= 0) return plaats === 0;
  if (vraagtLescode(v, lesId)) return alBegonnen(v.lessen[String(lesId)]);
  const vorige = v.lessen[String(volgorde[plaats - 1])];
  return vorige?.afgewerkt === true || alBegonnen(v.lessen[String(lesId)]);
}

/**
 * De les waarvan het kind nu de lescode mag typen: de eerste les die nog dicht
 * is, als de les ervoor open is. null: er valt geen code te typen. De volgorde
 * blijft: de code van les 4 opent les 4, niet les 5.
 */
export function lesVoorLescode(v: Voortgang, volgorde: number[]): number | null {
  const dicht = volgorde.find((id) => !isLesOpen(v, id, volgorde));
  if (dicht === undefined || !vraagtLescode(v, dicht)) return null;
  const vorige = volgorde[volgorde.indexOf(dicht) - 1];
  return isLesOpen(v, vorige, volgorde) ? dicht : null;
}

/** Het kind typte de juiste lescode: de les is open en blijft open. */
export function openMetLescode(v: Voortgang, lesId: number): void {
  lesVoortgang(v, lesId).geopend = true;
}

/**
 * Voor de leerkracht: het kind ging met de lescode naar de volgende les zonder
 * 90% in deze les. In de herhalingsweek heeft het hier extra oefening nodig
 * (projectdocument 28, H2). Het kind ziet dit nooit.
 */
export function verderZonder90(v: Voortgang, lesId: number, volgorde: number[]): boolean {
  const volgende = volgorde[volgorde.indexOf(lesId) + 1];
  if (volgende === undefined || v.lessen[String(lesId)]?.afgewerkt === true) return false;
  return v.lessen[String(volgende)]?.geopend === true;
}

/** Krijgt het kind de korte eindoefening? Na twee mislukte pogingen op rij. */
export function moetKortZijn(v: Voortgang, lesId: number): boolean {
  return lesVoortgang(v, lesId).mislukt >= POGINGEN_VOOR_KORT;
}

/** Les zonder meting (les 0): afgewerkt zodra het kind er doorheen is. */
export function markeerAfgewerkt(v: Voortgang, lesId: number): void {
  lesVoortgang(v, lesId).afgewerkt = true;
}

export function registreerEindoefening(
  v: Voortgang,
  lesId: number,
  nauwk: number,
  wpm: number,
  doel: number = DOEL_NAUWKEURIGHEID,
  /** het aantal posities met een fout; alleen bij de volledige eindoefening (drie sterren met hoogstens een fout) */
  fouten?: number,
): { gehaald: boolean; sterren: number } {
  const lv = lesVoortgang(v, lesId);
  const gehaald = nauwk + 1e-9 >= doel;
  // Gehaald is altijd minstens een ster (ook bij de korte versie, waar twee fouten mogen).
  const st = gehaald ? Math.max(1, sterren(nauwk, fouten)) : 0;
  lv.pogingen++;
  lv.snelheden = [...lv.snelheden, Math.round(wpm * 10) / 10].slice(-20);
  lv.besteNauwkeurigheid = Math.max(lv.besteNauwkeurigheid ?? 0, nauwk);
  if (gehaald) {
    lv.afgewerkt = true;
    lv.mislukt = 0;
    lv.sterren = Math.max(lv.sterren, st);
  } else {
    lv.mislukt++;
  }
  return { gehaald, sterren: st };
}

/**
 * Onthoud bij welk blok het kind is, zodat het na een onderbreking kan verdergaan.
 * Het eerste blok of de afsluiter: niets te onthouden (null).
 */
export function zetBezigBij(v: Voortgang, lesId: number, blok: number, aantalBlokken: number): void {
  lesVoortgang(v, lesId).bezigBij = blok > 0 && blok < aantalBlokken - 1 ? blok : null;
}

/** Bij welk blok kan het kind verdergaan? null: opnieuw beginnen. */
export function verderBij(v: Voortgang, lesId: number): number | null {
  return v.lessen[String(lesId)]?.bezigBij ?? null;
}

/**
 * De les die aan de beurt is: de eerste les in de volgorde die nog niet
 * gelukt is. null: alle lessen zijn klaar. (Voor de kaart "Verder waar je was".)
 */
export function lesAanDeBeurt(v: Voortgang, volgorde: number[]): number | null {
  if (v.instellingen.lessenOpenen === "woord" && !v.allesOpen) {
    // Stand "woord": de klas blijft samen. Aan de beurt is de verste les die
    // open is, zolang het kind ze nog niet tot het einde deed; daarna de les
    // die op haar woord wacht. Zo stuurt de kaart een kind dat met de code naar
    // les 3 ging, niet terug naar les 2 omdat het daar geen 90% haalde.
    const open = volgorde.filter((id) => isLesOpen(v, id, volgorde));
    const verste = open[open.length - 1];
    const lv = v.lessen[String(verste)];
    if (!(lv?.afgewerkt === true || lv?.eindeBereikt === true)) return verste;
    return volgorde[volgorde.indexOf(verste) + 1] ?? (lv?.afgewerkt === true ? null : verste);
  }
  return volgorde.find((id) => v.lessen[String(id)]?.afgewerkt !== true) ?? null;
}

/** Het kind is tot bij de afsluiter van de les geraakt. */
export function markeerEindeBereikt(v: Voortgang, lesId: number): void {
  lesVoortgang(v, lesId).eindeBereikt = true;
}

/**
 * Is "Extra oefenen" open voor deze les (K15)? Zodra het kind de les een keer
 * tot het einde gedaan heeft, ook zonder 90%. De volgende les gaat pas open
 * bij 90% op de eindoefening (isLesOpen). Een score bij extra oefenen telt
 * nooit mee voor de voortgang.
 */
export function isExtraOpen(v: Voortgang, lesId: number): boolean {
  const lv = v.lessen[String(lesId)];
  return lv?.eindeBereikt === true || lv?.afgewerkt === true;
}
