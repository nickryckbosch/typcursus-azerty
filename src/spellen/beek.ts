// Spel "Over de beek" (les 1), het eerste spel in het spelsjabloon (sjabloon.ts).
//
// Het kind typt drie regels van 12 tekens (f, j en de spatie: elk derde teken
// is een spatie). De regel staat groot in het midden, zoals bij de oefenregels.
// Elke goede toets legt een stapsteen in de beek op de strook onderaan: een pad
// van 36 stenen, van de oever naar het huis. Liggen ze er allemaal, dan staan
// Fien en Jef bij hun huis.
//
// Er beweegt niets tijdens het typen (docs/stijlgids.md, deel 1). Bij een fout
// krijgt de letter een stippelrand en lichten de juiste toets en vinger op.
// Geen tijd, geen punten.

import { t } from "../content";
import type { BlokFunctie } from "../blokken/context";
import type { SpelBlok } from "../content/types";
import { beekStenen } from "../logica/reeksen";
import { BEEK_FIGUREN, beekStrook } from "./beek-strook";
import { typSpel } from "./typspel";

const STENEN = 12;
const RIJEN = 3;

/**
 * Het spel met de stapstenen: het kind typt de regels, elke goede toets legt
 * een steen. `regels` zijn de regels die het kind typt, in volgorde.
 */
function stenenSpel(blok: SpelBlok, ctx: Parameters<BlokFunctie<SpelBlok>>[1], regels: string[], doel: string) {
  return typSpel(blok, ctx, regels, {
    doel,
    slot: t("beek.klaar"),
    figuren: BEEK_FIGUREN,
    klasse: "spel-beek spel-veilig",
    // Een steen per teken: het pad is altijd even lang, ook met meer of minder tekens.
    strook(totaal) {
      const strook = beekStrook(totaal);
      return { element: strook.element, zet: strook.zetStenen, toonEinde: strook.toonThuis };
    },
  });
}

/** "Over de beek" (les 1): drie regels van 12 tekens, elk derde teken is een spatie. */
export const beek: BlokFunctie<SpelBlok> = (blok, ctx) => {
  const letters = blok.tekens.filter((x) => x !== " ");
  const regels = Array.from({ length: RIJEN }, () => beekStenen(letters, STENEN).join(""));
  return stenenSpel(blok, ctx, regels, blok.doel);
};
