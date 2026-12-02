// De spelletjes, op naam zoals in het veld "spel" van de lesinhoud.
// Afspraak voor alle spelletjes: geen tijd, geen punten, geen game-over;
// een fout kost niets en de juiste vinger licht op.

import type { BlokFunctie } from "../blokken/context";
import type { SpelBlok } from "../content/types";
import { beek, voorlopigSpel } from "./beek";
import { appels, boerderij, dijk, hond, laken, lichtjes, markt, molen, vijver, wegwijzer } from "./woordspel";

export const SPELLEN: Record<string, BlokFunctie<SpelBlok>> = {
  beek,
  // Voorlopig (zie beek.ts): les 2 en 4 gebruiken de stapstenen van "Over de
  // beek" tot ze hun eigen spel hebben. Hun spel werkt anders dan de andere: de
  // bal gaat over en weer, de slee met Jef schuift mee (docs/beslissingen.md, 40).
  overgooien: voorlopigSpel,
  slee: voorlopigSpel,
  // les 3 en 5: hun eigen strook met prent (projectdocument 57)
  dijk,
  // les 5: de hond met de koperen stofbril (vroeger de egel; docs/beslissingen.md, 36)
  hond,
  // Les 6 tot 9: elk spel heeft zijn eigen strook (woordspel.ts).
  laken,
  appels,
  markt,
  lichtjes,
  // Les 10 tot 12 met prent; les 13 met de vaste placeholderstrook (plek-strook.ts).
  molen,
  vijver,
  boerderij,
  wegwijzer,
};

/** Is dit spel nog voorlopig (met de strook van de beek)? */
export function isVoorlopig(spel: string): boolean {
  return SPELLEN[spel] === voorlopigSpel;
}
