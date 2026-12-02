// Welk bloktype wordt door welke code getekend. Een nieuw bloktype of spel
// toevoegen: schrijf de functie en zet ze hier (of in spellen/index.ts) in de lijst.

import type { Blok, Les } from "../content/types";
import { SPELLEN } from "../spellen";
import type { BlokFunctie } from "./context";
import { afsluiter } from "./afsluiter";
import { bultjes } from "./bultjes";
import { houding } from "./houding";
import { eigenToetsenbord } from "./eigentoetsenbord";
import { huis } from "./huis";
import { thuis } from "./thuis";
import { toetsenjacht } from "./toetsenjacht";
import { eindoefening } from "./eindoefening";
import { intro } from "./intro";
import { machine } from "./machine";
import { reeks } from "./reeks";
import { strip } from "./strip";
import { toetsenbordcheck } from "./toetsenbordcheck";
import { zoekToets } from "./zoektoets";
import { rustpuntStart } from "./rustpunt-start";
import { lettercheck } from "./lettercheck";
import { dictee } from "./dictee";
import { overtypen } from "./overtypen";
import { rustpuntSlot } from "./rustpunt-slot";
import { reispas } from "./reispas";

const BLOKKEN: Partial<Record<Blok["type"], BlokFunctie<never>>> = {
  intro,
  strip,
  machine,
  houding,
  toetsenjacht,
  bultjes,
  "eigen-toetsenbord": eigenToetsenbord,
  toetsenbordhuis: huis,
  thuis,
  toetsenbordcheck,
  "zoek-toets": zoekToets,
  reeks,
  eindoefening,
  afsluiter,
  // de vijf stappen van een rustpunt (logica/rustpunt.ts)
  "rustpunt-start": rustpuntStart,
  lettercheck,
  dictee,
  overtypen,
  "rustpunt-slot": rustpuntSlot,
  reispas,
};

export function blokFunctie(blok: Blok): BlokFunctie | undefined {
  if (blok.type === "spel") return SPELLEN[blok.spel] as BlokFunctie | undefined;
  return BLOKKEN[blok.type] as BlokFunctie | undefined;
}

/** Een les is beschikbaar als elk blok (en elk spel) al gebouwd is. */
export function isBeschikbaar(les: Les): boolean {
  return les.online.every((b) => blokFunctie(b) !== undefined);
}

/**
 * De titel van een blok zoals het kind hem ziet. Een voorlopig spel toont de
 * beek: dan heet het ook "Over de beek", niet de titel van het latere spel.
 */
export function titelVan(blok: Blok): string {
  return blok.titel;
}
