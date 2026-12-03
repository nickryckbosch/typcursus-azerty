// De woordspelletjes van les 3, 5 en 6 tot 13: het kind typt woorden van de
// les, twee per regel. Een stuk komt pas als een woord af is, met zijn spatie
// (projectdocument 71, N4): na w van de 10 woorden liggen er floor(w x plekken
// / 10) stukken, op het einde allemaal. Alleen het laken (les 6) schuift bij
// elke toets een stukje verder (Nick, 2 december 2026: "is goed").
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
import { BOERDERIJ_FIGUREN, boerderijStrook } from "./boerderij-strook";
import { DIJK_FIGUREN, dijkStrook } from "./dijk-strook";
import { MOLEN_FIGUREN, molenStrook } from "./molen-strook";
import { TUIN_FIGUREN, tuinStrook } from "./tuin-strook";
import { VIJVER_FIGUREN, vijverStrook } from "./vijver-strook";
import { WEGWIJZER_FIGUREN, wegwijzerStrook } from "./wegwijzer-strook";
import { LAKEN_FIGUREN, lakenStrook } from "./laken-strook";
import { LICHTJES_FIGUREN, lichtjesStrook } from "./lichtjes-strook";
import { MARKT_FIGUREN, marktStrook } from "./markt-strook";
import { typSpel, type SpelStrook } from "./typspel";

export const WOORDSPEL = { regels: 5, woordenPerRegel: 2 };

function woordSpel(naam: string, strook: (totaal: number) => SpelStrook, figuren: { start: number; einde: number }, perWoord = true): BlokFunctie<SpelBlok> {
  return (blok, ctx) =>
    typSpel(blok, ctx, woordRegels(blok.woorden ?? [], WOORDSPEL.regels, WOORDSPEL.woordenPerRegel), {
      doel: blok.doel,
      slot: blok.slot ?? t("spel.klaar"),
      strook,
      perWoord,
      figuren,
      // "spel-veilig": de strook heeft een veilige zone en blijft op een lager scherm even breed (stijl.css)
      klasse: `spel-veilig spel-${naam}`,
    });
}

/** Les 6: het laken ligt bij elke juiste toets een stukje verder van de koffer (per toets, niet per woord). */
export const laken = woordSpel("laken", lakenStrook, LAKEN_FIGUREN, false);
/** Les 7: met elk woord komen er appels in de mand. */
export const appels = woordSpel("appels", appelsStrook, APPELS_FIGUREN);
/** Les 8: met elk woord komt er fruit of groenten op de kraam. */
export const markt = woordSpel("markt", marktStrook, MARKT_FIGUREN);
/** Les 9: met elk woord gaat er een lichtje aan langs de zandweg. */
export const lichtjes = woordSpel("lichtjes", lichtjesStrook, LICHTJES_FIGUREN);

/** Les 3: met de goede letters komen er tien keien op de dijk (projectdocument 57). */
export const dijk = woordSpel("dijk", dijkStrook, DIJK_FIGUREN);
/** Les 5: met de goede letters komen er tegels op het pad naar het huis, en de hond vindt de weg. */
export const hond = woordSpel("tuin", tuinStrook, TUIN_FIGUREN);
/** Les 10: met de goede letters komen er zakken meel op de kar bij de molen. */
export const molen = woordSpel("molen", molenStrook, MOLEN_FIGUREN);
/** Les 11: met de goede letters komt er op elk blad een eend of een kikker. */
export const vijver = woordSpel("vijver", vijverStrook, VIJVER_FIGUREN);
/** Les 12: met de goede letters komen er schapen in de wei. */
export const boerderij = woordSpel("boerderij", boerderijStrook, BOERDERIJ_FIGUREN);

/** Les 13: met de goede letters komen de borden terug aan de wegwijzer (beslissingen 43). */
export const wegwijzer = woordSpel("wegwijzer", wegwijzerStrook, WEGWIJZER_FIGUREN);

// De vaste placeholderstrook (plek-strook.ts) blijft voor een nieuwe les die nog
// op haar prent wacht (projectdocument 07). Nu gebruikt geen enkele les ze.
/** De spellen die nog op hun prent wachten en de vaste placeholderstrook tonen. */
export const MET_PLACEHOLDERSTROOK: string[] = [];
