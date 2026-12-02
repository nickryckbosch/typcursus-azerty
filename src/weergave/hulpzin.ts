// De hulpzin tussen de kaart en het toetsenbord: "Typ de k met je
// rechtermiddelvinger". Verlaat de vinger zijn plek (een letter van de zolder
// of de kelder, of de g en de h), dan komt er een zin bij: "Dan terug naar de
// d." of, voor een wijsvinger, "Dan terug naar het bultje." Een toets waar de
// vinger woont, krijgt niets extra: de app beslist, niet het kind
// (docs/beslissingen.md, 12w; docs/stijlgids.md, deel 9).

import { t, type TekstSleutel } from "../content";
import { shiftVoor, terugNaar, toetsVoorTeken } from "../logica/indeling";

/** Hoe een teken in een zin heet: een letter is zichzelf, de komma en de punt krijgen hun naam. */
export function tekenInZin(teken: string): string {
  if (teken === ",") return t("teken.komma");
  if (teken === ".") return t("teken.punt");
  return teken;
}

/**
 * De twee stappen voor een teken met Shift (S2 en S3, projectdocument 67):
 * "Hou Shift vast met je linkerpink." en "Tik de j met je rechterwijsvinger."
 * De toets heet zoals ze op het schermtoetsenbord staat: de kleine letter.
 * undefined: het teken vraagt geen Shift.
 */
export function shiftStappen(teken: string): [string, string] | undefined {
  const gevonden = toetsVoorTeken(teken);
  const shift = shiftVoor(teken);
  if (!gevonden || !shift) return undefined;
  const naam = teken.toLowerCase() !== teken ? gevonden.toets.basis : tekenInZin(teken);
  return [
    t("hulp.shift.houVast", { vinger: t(`vinger.${shift.vinger}` as TekstSleutel) }),
    t("hulp.shift.tik", { teken: naam, vinger: t(`vinger.${gevonden.toets.vinger}` as TekstSleutel) }),
  ];
}

/** De hulpzin voor een teken; een lege tekst als geen toets dat teken typt. */
export function hulpzin(teken: string): string {
  const gevonden = toetsVoorTeken(teken);
  if (!gevonden) return "";
  if (teken === " ") return t("hulp.spatie");
  const stappen = shiftStappen(teken);
  if (stappen) return `1 ${stappen[0]} 2 ${stappen[1]}`;
  const vinger = t(`vinger.${gevonden.toets.vinger}` as TekstSleutel);
  const plek = terugNaar(gevonden.toets);
  const naam = tekenInZin(teken);
  if (!plek) return t("hulp.teken", { teken: naam, vinger });
  if (plek.bultje) return t("hulp.tekenBultje", { teken: naam, vinger });
  return t("hulp.tekenTerug", { teken: naam, vinger, plek: plek.basis });
}

/**
 * Een misser met Shift krijgt zijn eigen zin (S7): zeggen wat er gebeurde, niet
 * alleen dat het fout was. null: het is geen misser met Shift.
 * - Shift vergeten: "Dat is de kleine j. Hou eerst Shift vast met je linkerpink."
 * - Shift te lang vast: "Dat is de hoofdletter. Laat Shift los voor de kleine j."
 * - de puntkomma: "Dat is de puntkomma. Hou Shift vast voor de punt."
 * - het vraagteken: "Dat is het vraagteken. Laat Shift los voor de komma."
 */
export function shiftMisser(verwacht: string, getypt: string): string | null {
  const v = toetsVoorTeken(verwacht);
  const g = toetsVoorTeken(getypt);
  if (!v || !g || v.toets.code !== g.toets.code || v.shift === g.shift) return null;
  const isLetter = v.toets.basis.toLowerCase() !== v.toets.basis.toUpperCase();
  if (v.shift) {
    // het kind typte de toets zonder Shift
    const shift = shiftVoor(verwacht)!;
    const vinger = t(`vinger.${shift.vinger}` as TekstSleutel);
    if (isLetter) return t("hulp.shift.vergeten", { teken: v.toets.basis, vinger });
    return verwacht === "." ? t("hulp.shift.puntkomma", { vinger }) : null;
  }
  // het kind hield Shift vast waar het niet moest
  if (isLetter) return t("hulp.shift.teLang", { teken: v.toets.basis });
  return verwacht === "," ? t("hulp.shift.vraagteken") : null;
}

/** "Dat is de Shift van dezelfde hand. Neem de andere Shift, met je linkerpink." (streng, in "Zoek de hoofdletter") */
export function andereShiftZin(teken: string): string {
  const shift = shiftVoor(teken);
  return shift ? t("hulp.shift.andere", { vinger: t(`vinger.${shift.vinger}` as TekstSleutel) }) : "";
}

/** "Juist. Probeer Shift de volgende keer met je rechterpink." (mild, bij het typen) */
export function volgendeKeerZin(teken: string): string {
  const shift = shiftVoor(teken);
  return shift ? t("hulp.shift.volgendeKeer", { vinger: t(`vinger.${shift.vinger}` as TekstSleutel) }) : "";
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
  return gerichteTip(verwacht, getypt) ?? hulpzin(verwacht);
}

/** Een eigen zin voor deze misser (een misser met Shift, of twee letters die op elkaar lijken); null: de gewone hulpzin volstaat. */
export function gerichteTip(verwacht: string, getypt: string): string | null {
  const metShift = shiftMisser(verwacht, getypt);
  if (metShift) return metShift;
  const tip = LIJKT_OP[`${verwacht}>${getypt.toLowerCase()}`];
  return tip ? t(tip) : null;
}
