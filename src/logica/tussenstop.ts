// De tussenstops (projectdocument 53): na les 6, na les 9 en na les 13 komt er
// een tussenstop. Wat een tussenstop is en toont, is nog niet beslist en nog
// niet gebouwd. Dit bestand houdt alleen de plek vrij:
// - in de lesdata zegt het veld "tussenstop" na welke les er een komt;
// - het startscherm vraagt hier of er iets te tonen is (schermen/start.ts,
//   tussenstopRij), en krijgt voorlopig altijd "nee".
// Wie de tussenstops bouwt, begint hier: zet TUSSENSTOP_GEBOUWD op true en
// teken de rij (en het scherm) op de plek die er al is.

import type { Les } from "../content/types";

/** Zolang dit false is, toont de app nergens iets van een tussenstop. */
export const TUSSENSTOP_GEBOUWD: boolean = false;

/** Komt er na deze les een tussenstop? */
export function tussenstopNa(les: Les): boolean {
  return les.tussenstop === true;
}

/** De nummers van de lessen waarna een tussenstop komt, in volgorde. */
export function tussenstops(lessen: Les[]): number[] {
  return lessen.filter(tussenstopNa).map((l) => l.id);
}

/** Moet de app na deze les een tussenstop tonen? Nu nog nooit. */
export function toontTussenstop(les: Les): boolean {
  return TUSSENSTOP_GEBOUWD && tussenstopNa(les);
}
