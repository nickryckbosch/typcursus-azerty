// De reispas (projectdocumenten 67 en 68; docs/beslissingen.md, 49). Na
// rustpunt 4 typt het kind zijn naam en krijgt het een reispas "van Tokkeldorp
// naar Tokkelstad".
//
// De regels:
// - Elk kind dat rustpunt 4 afwerkt, krijgt de reispas: een rustpunt blokkeert
//   niet (RP1). Op de reispas staat daarom geen cijfer, geen tempo en geen ster.
// - De naam begint met een hoofdletter: het eerste echte gebruik van Shift.
// - Vier stempels, een per rustpunt. Wie een rustpunt oversloeg, krijgt de
//   stempel toch (geen straf).
// - De naam blijft op het toestel, bij de rest van de voortgang.
//
// Dit bestand bevat alleen rekenwerk en gegevens, geen scherm.

export interface Reispas {
  /** de naam zoals het kind ze typte */
  naam: string;
  /** lokale datum en tijd waarop het kind de reispas kreeg (datumNu) */
  datum: string;
}

export const REISPAS = {
  /** zoveel tekens telt een naam hoogstens */
  maxNaam: 24,
  /** zoveel stempels staan er op de reispas: een per rustpunt */
  stempels: 4,
} as const;

/** De naam zonder spaties vooraan, achteraan of dubbel, en niet langer dan mag. */
export function netteNaam(getypt: string): string {
  return getypt.trim().replace(/\s+/g, " ").slice(0, REISPAS.maxNaam).trim();
}

/**
 * Wat er nog mis is met de naam: "leeg" (er staat geen letter), "hoofdletter"
 * (de eerste letter is klein), of null: de naam is goed. Een eerste teken dat
 * geen kleine en geen hoofdletter heeft (een cijfer, een streepje) telt als
 * "leeg": een naam begint met een letter.
 */
export function naamFout(getypt: string): "leeg" | "hoofdletter" | null {
  const naam = netteNaam(getypt);
  const eerste = [...naam][0] ?? "";
  const isLetter = eerste.toLowerCase() !== eerste.toUpperCase();
  if (!isLetter) return "leeg";
  return eerste === eerste.toUpperCase() ? null : "hoofdletter";
}

/** De datum op de reispas, voluit: "2 december 2026". Een datum die niet te lezen is: leeg. */
export function reispasDatum(datum: string): string {
  const d = new Date(datum);
  return Number.isNaN(d.getTime()) ? "" : d.toLocaleDateString("nl-BE", { day: "numeric", month: "long", year: "numeric" });
}

/** Lees de bewaarde reispas. Kapotte gegevens of een naam die niet mag: geen reispas. */
export function leesReispas(ruw: unknown): Reispas | null {
  if (typeof ruw !== "object" || ruw === null) return null;
  const { naam, datum } = ruw as Record<string, unknown>;
  if (typeof naam !== "string" || naamFout(naam) !== null) return null;
  return { naam: netteNaam(naam), datum: typeof datum === "string" ? datum : "" };
}
