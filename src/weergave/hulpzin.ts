// De hulpzin tussen de kaart en het toetsenbord: "Typ de k met je
// rechtermiddelvinger". Verlaat de vinger zijn plek (een letter van de zolder
// of de kelder, of de g en de h), dan komt er een zin bij: "Dan terug naar de
// d." of, voor een wijsvinger, "Dan terug naar het bultje." Een toets waar de
// vinger woont, krijgt niets extra: de app beslist, niet het kind
// (docs/beslissingen.md, 12w; docs/stijlgids.md, deel 9).

import { t, type TekstSleutel } from "../content";
import { terugNaar, toetsVoorTeken } from "../logica/indeling";

/** De hulpzin voor een teken; een lege tekst als geen toets dat teken typt. */
export function hulpzin(teken: string): string {
  const gevonden = toetsVoorTeken(teken);
  if (!gevonden) return "";
  if (teken === " ") return t("hulp.spatie");
  const vinger = t(`vinger.${gevonden.toets.vinger}` as TekstSleutel);
  const plek = terugNaar(gevonden.toets);
  if (!plek) return t("hulp.teken", { teken, vinger });
  if (plek.bultje) return t("hulp.tekenBultje", { teken, vinger });
  return t("hulp.tekenTerug", { teken, vinger, plek: plek.basis });
}
