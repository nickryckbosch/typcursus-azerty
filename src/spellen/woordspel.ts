// De spellen van les 6 tot 9: het kind typt woorden van de les, twee per
// regel, en elke juiste toets zet de strook een stap verder (typspel.ts).
// Elk spel heeft zijn eigen strook; de doelzin en de slotzin staan in de
// lesdata (docs/beslissingen.md, 36).
//
// Twee woorden per regel, niet drie: zo blijft de regel smal genoeg om naast
// de tekstballon met de doelzin te staan, ook met woorden van zes letters.

import { t } from "../content";
import type { BlokFunctie } from "../blokken/context";
import type { SpelBlok } from "../content/types";
import { woordRegels } from "../logica/reeksen";
import { APPELS_FIGUREN, appelsStrook } from "./appels-strook";
import { LAKEN_FIGUREN, lakenStrook } from "./laken-strook";
import { LICHTJES_FIGUREN, lichtjesStrook } from "./lichtjes-strook";
import { MARKT_FIGUREN, marktStrook } from "./markt-strook";
import { typSpel, type SpelStrook } from "./typspel";

export const WOORDSPEL = { regels: 5, woordenPerRegel: 2 };

function woordSpel(naam: string, strook: (totaal: number) => SpelStrook, figuren: { start: number; einde: number }): BlokFunctie<SpelBlok> {
  return (blok, ctx) =>
    typSpel(blok, ctx, woordRegels(blok.woorden ?? [], WOORDSPEL.regels, WOORDSPEL.woordenPerRegel), {
      doel: blok.doel,
      slot: blok.slot ?? t("spel.klaar"),
      strook,
      figuren,
      // "spel-veilig": de strook heeft een veilige zone en blijft op een lager scherm even breed (stijl.css)
      klasse: `spel-veilig spel-${naam}`,
    });
}

/** Les 6: het laken ligt bij elke juiste toets een stukje verder van de koffer. */
export const laken = woordSpel("laken", lakenStrook, LAKEN_FIGUREN);
/** Les 7: elke juiste toets legt een appel in de mand. */
export const appels = woordSpel("appels", appelsStrook, APPELS_FIGUREN);
/** Les 8: elke juiste toets legt fruit of groenten op de kraam. */
export const markt = woordSpel("markt", marktStrook, MARKT_FIGUREN);
/** Les 9: elke juiste toets steekt een lichtje aan langs de zandweg. */
export const lichtjes = woordSpel("lichtjes", lichtjesStrook, LICHTJES_FIGUREN);
