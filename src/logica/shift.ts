// Welke Shift houdt het kind vast (projectdocument 67, S1 tot S11;
// docs/beslissingen.md, 48)? De app volgt de toetsen ShiftLeft en ShiftRight
// (event.code) bij het indrukken en het loslaten.
//
// Ziet de app het verschil niet (een toestel dat voor de twee Shift-toetsen
// dezelfde code geeft, of geen code), dan is de kant "onbekend". Dan kan
// "Zoek de hoofdletter" niet streng zijn: elke Shift telt, en alleen de
// hulpzin zegt welke pink. Dat gaat vanzelf; er hoeft niets ingesteld te worden.
//
// De app ziet welke Shift, niet welke vinger: daarvoor kijkt de leerkracht.

export type ShiftKant = "links" | "rechts" | "beide" | "geen" | "onbekend";

let links = false;
let rechts = false;
/** er kwam een Shift binnen zonder herkenbare kant */
let zonderKant = false;
/** de app zag ooit een Shift met een herkenbare kant, en ooit de linker en ooit de rechter */
const gezien = { links: false, rechts: false, zonderKant: false };
const luisteraars = new Set<() => void>();

function meld(): void {
  for (const l of luisteraars) l();
}

/** Geef elke keydown en keyup door (de app doet dat, voor alle schermen). */
export function volgShift(e: Pick<KeyboardEvent, "type" | "key" | "code">): void {
  if (e.key !== "Shift") return;
  const neer = e.type === "keydown";
  if (e.code === "ShiftLeft") {
    links = neer;
    if (neer) gezien.links = true;
  } else if (e.code === "ShiftRight") {
    rechts = neer;
    if (neer) gezien.rechts = true;
  } else {
    zonderKant = neer;
    if (neer) gezien.zonderKant = true;
  }
  // Is alles losgelaten volgens de ene toets, maar mist de app een keyup van de andere
  // (het venster verloor de focus), dan zet het loslaten van de laatste Shift alles terug.
  if (!neer && !e.code) links = rechts = false;
  meld();
}

/** Het venster verloor de focus: de app weet niet meer wat ingedrukt is. */
export function vergeetShift(): void {
  links = rechts = zonderKant = false;
  meld();
}

/** Welke Shift is nu ingedrukt, voor zover de app het ziet? */
export function shiftNu(): ShiftKant {
  if (links && rechts) return "beide";
  if (links) return "links";
  if (rechts) return "rechts";
  return zonderKant ? "onbekend" : "geen";
}

/**
 * De kant van de Shift bij een teken dat net met Shift getypt is. Zag de app
 * geen Shift met een kant (bv. een toets die een test rechtstreeks stuurt, of
 * een toestel dat de kant niet meegeeft), dan "onbekend".
 */
export function shiftBijTeken(): ShiftKant {
  const nu = shiftNu();
  return nu === "geen" ? "onbekend" : nu;
}

/**
 * Typte het kind dit teken met de Shift van dezelfde hand? Alleen "ja" als de
 * app het zeker weet: precies een Shift ingedrukt, en het is de verkeerde.
 */
export function isVerkeerdeShift(verwachteKant: "links" | "rechts"): boolean {
  const nu = shiftBijTeken();
  return (nu === "links" || nu === "rechts") && nu !== verwachteKant;
}

/** Voor de testregel op het leerkrachtscherm: wat zag de app al op dit toestel? */
export function shiftGezien(): Readonly<typeof gezien> {
  return gezien;
}

/** Laat weten wanneer een Shift ingedrukt of losgelaten wordt. Geeft een functie terug om te stoppen. */
export function opShift(luisteraar: () => void): () => void {
  luisteraars.add(luisteraar);
  return () => luisteraars.delete(luisteraar);
}

/** Alleen voor tests: begin opnieuw. */
export function resetShift(): void {
  links = rechts = zonderKant = false;
  gezien.links = gezien.rechts = gezien.zonderKant = false;
}
