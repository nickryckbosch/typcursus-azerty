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

/**
 * Letters die op elkaar lijken: na deze fout zegt de hulpzin waar de juiste
 * letter woont, in plaats van alleen welke vinger. Sleutel: "verwacht>getypt".
 * De kleine l leek voor een juf op de I (30 november 2026, projectdocument 41);
 * een kind dat i typt waar l moet, zoekt meestal een streepje.
 */
const LIJKT_OP: Partial<Record<string, TekstSleutel>> = {
  "l>i": "hulp.lNietI",
  "i>l": "hulp.iNietL",
};

/** De hulpzin na een fout: een gerichte tip als `getypt` op de juiste letter lijkt, anders de gewone hulpzin. */
export function hulpzinNaFout(verwacht: string, getypt: string): string {
  const tip = LIJKT_OP[`${verwacht}>${getypt.toLowerCase()}`];
  return tip ? t(tip) : hulpzin(verwacht);
}
