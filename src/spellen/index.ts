// De spelletjes, op naam zoals in het veld "spel" van de lesinhoud.
// Afspraak voor alle spelletjes: geen tijd, geen punten, geen game-over;
// een fout kost niets en de juiste vinger licht op.

import type { BlokFunctie } from "../blokken/context";
import type { SpelBlok } from "../content/types";
import { beek, voorlopigSpel } from "./beek";
import { appels, boerderij, laken, lichtjes, markt, molen, vijver, wegwijzer } from "./woordspel";

export const SPELLEN: Record<string, BlokFunctie<SpelBlok>> = {
  beek,
  // Voorlopig (zie beek.ts): de spellen van les 2 tot 5 gebruiken de stapstenen
  // van "Over de beek" tot ze hun eigen strook hebben.
  overgooien: voorlopigSpel,
  dijk: voorlopigSpel,
  slee: voorlopigSpel,
  // les 5: de hond met de koperen stofbril (vroeger de egel; docs/beslissingen.md, 36)
  hond: voorlopigSpel,
  // Les 6 tot 9: elk spel heeft zijn eigen strook (woordspel.ts).
  laken,
  appels,
  markt,
  lichtjes,
  // Les 10 tot 13: de vaste placeholderstrook tot de prent er is (plek-strook.ts).
  molen,
  vijver,
  boerderij,
  wegwijzer,
};

/** Is dit spel nog voorlopig (met de strook van de beek)? */
export function isVoorlopig(spel: string): boolean {
  return SPELLEN[spel] === voorlopigSpel;
}
