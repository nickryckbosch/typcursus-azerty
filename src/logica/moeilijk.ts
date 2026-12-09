// "Mijn moeilijke letters": welke letters dat zijn, en de kaart die ze onthoudt
// (projectdocumenten 74 tot 77; docs/beslissingen.md, punt 53).
//
// De regel in gewone taal:
// 1. De app kijkt per letter naar de laatste 40 keer dat ze gevraagd werd.
// 2. Wat het kind typte in de eerste twee lessen van een letter, telt niet
//    mee: toen was de letter nog nieuw. Elke poging telt vanaf de les waar het
//    kind toen was (`meetLes`: de hoogste van de eigen les en de laatste
//    afgewerkte les; een les die het kind nog nooit afwerkte: de eigen les;
//    projectdocument 110). Een oude poging zonder dat nummer
//    telt met het nummer van haar les.
// 3. Een letter die in dat venster geen 30 keer gevraagd is, krijgt geen oordeel.
// 4. Alleen fouten beslissen, niet de tijd.
// 5. Op de kaart komen: minstens 7 fouten, en minstens dubbel zo vaak fout als
//    het eigen gemiddelde van het kind.
// 6. Op de kaart blijven: minstens 5 fouten en minstens 1,3 keer het eigen
//    gemiddelde. Zo verandert de kaart niet elke dag.
// 7. Hoogstens twee letters. Is er maar een, en typt het kind daar het vaakst
//    haar spiegelletter (zelfde vinger, andere hand), dan komt die erbij.
//
// De getallen staan in instellingen.ts (OEFENEN). Het zijn startwaarden.
//
// De regel zelf (`moeilijkeLetters`) verandert niets: ze rekent uit. De kaart
// wordt op een plek bijgewerkt (`werkKaartBij`): op de oefenpagina, bij "Mijn
// oefening van vandaag" en na elke les (punt 81); wie de letters alleen nodig
// heeft, leest ze (`kaartLetters`).

import type { Les } from "../content/types";
import { soortFout } from "./foutsoort";
import { OEFENEN } from "./instellingen";
import { datumNu, meestVerkeerd, type MetingenOpslag } from "./metingen";

/** Een letter op de kaart "Mijn moeilijke letters". */
export interface KaartLetter {
  letter: string;
  /** de dag waarop de letter op de kaart kwam, bv. "2026-12-03" */
  sinds: string;
  /**
   * De letter staat er alleen bij als spiegelletter van de andere (punt 7).
   * Ze blijft niet uit zichzelf: de regel om te blijven geldt niet voor haar.
   */
  spiegel?: true;
}

/** Een regel van het logboek: zo zag de kaart eruit vanaf dit moment. */
export interface KaartRegel {
  /** lokale datum en tijd, bv. "2026-12-03T11:40:00" */
  datum: string;
  /** de letters op de kaart, in de volgorde van de kaart; leeg: de kaart is weg */
  letters: string[];
}

/** Waar de kaart bewaard wordt (een deel van de voortgang). */
export interface MoeilijkOpslag {
  /** de kaart van nu; leeg: er is geen kaart */
  moeilijkeKaart: KaartLetter[];
  /** telkens als er andere letters op de kaart staan, een regel (hoogstens OEFENEN.maxLogboek, de oudste eerst) */
  moeilijkLogboek: KaartRegel[];
}

/** Wat het venster van een letter zegt. Het oudste stuk telt maar voor een deel mee: de getallen kunnen een komma hebben. */
interface Venster {
  aantal: number;
  fouten: number;
  verkeerd: Record<string, number>;
}

/** Per letter: de plaats in de reeks lessen van de les waarin ze nieuw was. */
function nieuwIn(lessen: Les[]): Map<string, number> {
  const uit = new Map<string, number>();
  lessen.forEach((les, plaats) => {
    for (const toets of les.nieuweToetsen) if (!uit.has(toets)) uit.set(toets, plaats);
  });
  return uit;
}

/**
 * De laatste keren dat een letter gevraagd werd: van de nieuwste poging terug,
 * tot het venster vol is. Een poging telt alleen als haar meetnummer (`meetLes`,
 * bij een oude poging `les`) een les is op plaats `vanaf` of later. Staat de letter in de oudste poging vaker dan er nog
 * plaats is, dan telt die poging voor dat deel mee (de fouten naar verhouding):
 * een poging is een samenvatting, de volgorde van de aanslagen is niet bewaard.
 */
function venster(metingen: MetingenOpslag, letter: string, vanaf: number, plaatsVan: Map<number, number>): Venster {
  const uit: Venster = { aantal: 0, fouten: 0, verkeerd: {} };
  for (let i = metingen.metingen.length - 1; i >= 0 && uit.aantal < OEFENEN.venster; i--) {
    const poging = metingen.metingen[i];
    const plaats = plaatsVan.get(poging.meetLes ?? poging.les);
    if (plaats === undefined || plaats < vanaf) continue;
    const m = poging.toetsen[letter];
    if (!m || m.aantal <= 0) continue;
    const neem = Math.min(m.aantal, OEFENEN.venster - uit.aantal);
    const deel = neem / m.aantal;
    uit.aantal += neem;
    uit.fouten += m.fouten * deel;
    for (const [toets, n] of Object.entries(m.verkeerd)) uit.verkeerd[toets] = (uit.verkeerd[toets] ?? 0) + n * deel;
  }
  return uit;
}

interface Keuze {
  letter: string;
  spiegel: boolean;
}

/**
 * De regel. `opKaart`: de letters die nu uit zichzelf op de kaart staan (niet
 * als spiegelletter): voor hen geldt de mildere regel om te blijven.
 */
function kies(metingen: MetingenOpslag, lessen: Les[], geleerd: string[], opKaart: readonly string[]): Keuze[] {
  const plaatsVan = new Map(lessen.map((les, plaats) => [les.id, plaats]));
  const nieuw = nieuwIn(lessen);
  // Een letter die in geen enkele les nieuw is, kennen we niet: ze telt nooit mee.
  const v = new Map(geleerd.map((letter) => [letter, venster(metingen, letter, (nieuw.get(letter) ?? Infinity) + OEFENEN.leerfaseLessen, plaatsVan)]));
  const totaal = [...v.values()].reduce((s, x) => s + x.aantal, 0);
  if (totaal === 0) return [];
  // Het eigen gemiddelde: alle fouten in de vensters, gedeeld door alle keren gevraagd.
  const gemiddeld = [...v.values()].reduce((s, x) => s + x.fouten, 0) / totaal;
  const pct = (letter: string) => v.get(letter)!.fouten / v.get(letter)!.aantal;
  const zwakste = (a: string, b: string) => pct(b) - pct(a);
  const genoeg = (letter: string, fouten: number, factor: number) => {
    const x = v.get(letter)!;
    return x.aantal >= OEFENEN.genoegGezien && x.fouten >= fouten && pct(letter) >= factor * gemiddeld;
  };

  const blijven = geleerd.filter((l) => opKaart.includes(l) && genoeg(l, OEFENEN.foutenBlijven, OEFENEN.factorBlijven)).sort(zwakste);
  const erbij = geleerd.filter((l) => !opKaart.includes(l) && genoeg(l, OEFENEN.foutenErop, OEFENEN.factorErop)).sort(zwakste);
  // Eerst wie blijft, dan wie nieuw is. Op de kaart staat de zwakste vooraan.
  const gekozen = [...blijven, ...erbij].slice(0, OEFENEN.maxMoeilijk).sort(zwakste);
  const uit: Keuze[] = gekozen.map((letter) => ({ letter, spiegel: false }));
  if (gekozen.length === 1 && OEFENEN.maxMoeilijk > 1) {
    // Spiegelfouten oefen je samen (zoals s en l): de letter van de andere hand komt erbij.
    const [eerste] = gekozen;
    const vaakst = meestVerkeerd(v.get(eerste)!.verkeerd)?.toets.toLowerCase();
    const soort = vaakst ? soortFout(eerste, vaakst) : "ander";
    if (vaakst && vaakst !== eerste && geleerd.includes(vaakst) && (soort === "spiegel" || soort === "spiegel-en-buur")) uit.push({ letter: vaakst, spiegel: true });
  }
  return uit;
}

/**
 * De moeilijke letters van dit kind, volgens de regel bovenaan dit bestand:
 * hoogstens twee, de zwakste eerst. Te weinig metingen of geen moeilijke
 * letter: een lege lijst (de kaart staat er dan niet).
 *
 * @param lessen alle lessen, in volgorde: daaruit volgt in welke les een letter nieuw was
 * @param geleerd de letters die het kind al leerde (geleerdeLetters)
 * @param opKaart de letters die nu op de kaart staan; ze blijven makkelijker dan een nieuwe erbij komt
 */
export function moeilijkeLetters(metingen: MetingenOpslag, lessen: Les[], geleerd: string[], opKaart: readonly string[] = []): string[] {
  return kies(metingen, lessen, geleerd, opKaart).map((k) => k.letter);
}

/** De letters op de kaart van nu, in de volgorde van de kaart. Verandert niets. */
export function kaartLetters(v: MoeilijkOpslag): string[] {
  return v.moeilijkeKaart.map((k) => k.letter);
}

/**
 * Werk de kaart bij met de metingen van nu. Dit is de ene plek waar de kaart
 * verandert: bij het openen van de oefenpagina, bij "Mijn oefening van
 * vandaag", en op het slotscherm van een les, een beurt "Extra", een rustpunt
 * of een machine in het verhaal (docs/beslissingen.md, punt 81). Een letter
 * die blijft, houdt haar datum. Staan er andere letters
 * op de kaart dan voordien, dan komt er een regel in het logboek.
 *
 * Twee keer na elkaar met dezelfde metingen geeft dezelfde kaart.
 *
 * @returns true als er iets veranderde (dan moet de voortgang bewaard worden)
 */
export function werkKaartBij(v: MetingenOpslag & MoeilijkOpslag, lessen: Les[], geleerd: string[], nu: Date = new Date()): boolean {
  const oud = v.moeilijkeKaart;
  const eigen = oud.filter((k) => !k.spiegel).map((k) => k.letter);
  const moment = datumNu(nu);
  const kaart: KaartLetter[] = kies(v, lessen, geleerd, eigen).map(({ letter, spiegel }) => ({
    letter,
    sinds: oud.find((k) => k.letter === letter)?.sinds ?? moment.slice(0, 10),
    ...(spiegel ? { spiegel: true as const } : {}),
  }));
  const zelfde = kaart.length === oud.length && kaart.every((k, i) => k.letter === oud[i].letter && k.sinds === oud[i].sinds && k.spiegel === oud[i].spiegel);
  if (zelfde) return false;
  v.moeilijkeKaart = kaart;
  // Het logboek: alleen als er andere letters op staan, niet als ze van plaats wisselen.
  const letters = (k: KaartLetter[]) => k.map((x) => x.letter).sort().join(" ");
  if (letters(kaart) !== letters(oud)) {
    v.moeilijkLogboek.push({ datum: moment, letters: kaart.map((k) => k.letter) });
    if (v.moeilijkLogboek.length > OEFENEN.maxLogboek) v.moeilijkLogboek.splice(0, v.moeilijkLogboek.length - OEFENEN.maxLogboek);
  }
  return true;
}

const DAG = /^\d{4}-\d{2}-\d{2}$/;
const isLetter = (x: unknown): x is string => typeof x === "string" && x.length > 0 && x.length <= 5;

/** Lees een bewaarde kaart; kapot of onbekend: een lege kaart. */
export function leesKaart(ruw: unknown): KaartLetter[] {
  if (!Array.isArray(ruw)) return [];
  const uit: KaartLetter[] = [];
  for (const x of ruw) {
    if (typeof x !== "object" || x === null) continue;
    const k = x as Record<string, unknown>;
    if (!isLetter(k.letter) || typeof k.sinds !== "string" || !DAG.test(k.sinds) || uit.some((u) => u.letter === k.letter)) continue;
    uit.push({ letter: k.letter, sinds: k.sinds, ...(k.spiegel === true ? { spiegel: true as const } : {}) });
  }
  return uit.slice(0, OEFENEN.maxMoeilijk);
}

/** Lees een bewaard logboek; kapotte regels vallen weg, hoogstens de laatste OEFENEN.maxLogboek blijven. */
export function leesLogboek(ruw: unknown): KaartRegel[] {
  if (!Array.isArray(ruw)) return [];
  const uit: KaartRegel[] = [];
  for (const x of ruw) {
    if (typeof x !== "object" || x === null) continue;
    const r = x as Record<string, unknown>;
    if (typeof r.datum !== "string" || r.datum === "" || !Array.isArray(r.letters)) continue;
    uit.push({ datum: r.datum, letters: r.letters.filter(isLetter) });
  }
  return uit.slice(-OEFENEN.maxLogboek);
}
