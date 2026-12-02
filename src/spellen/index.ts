// De spelletjes, op naam zoals in het veld "spel" van de lesinhoud.
// Afspraak voor alle spelletjes: geen tijd, geen punten, geen game-over;
// een fout kost niets en de juiste vinger licht op.

import type { BlokFunctie } from "../blokken/context";
import type { SpelBlok } from "../content/types";
import { beek } from "./beek";
import { overgooien } from "./overgooien";
import { slee } from "./slee";
import { appels, boerderij, dijk, hond, laken, lichtjes, markt, molen, vijver, wegwijzer } from "./woordspel";

export const SPELLEN: Record<string, BlokFunctie<SpelBlok>> = {
  beek,
  // Les 2 en 4 werken anders dan de andere spellen (docs/beslissingen.md, 41): de
  // bal wisselt van kant per letter, de slee met Jef gaat per woord een vlaggetje verder.
  overgooien,
  slee,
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
