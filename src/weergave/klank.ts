// Korte klanken van de app. Nu is er een: de stempelklank op het slotscherm
// van een les (docs/beslissingen.md, punt 63; Nick, 8 december 2026: "met een
// zacht geluidje"). Het bestand zit in de repository (src/geluid), geen CDN.
//
// Regels:
// - Zacht en kort (0,18 seconde): stil genoeg voor een klas met vijfentwintig
//   Chromebooks.
// - Nooit over de voorleesstem heen: wie de klank laat horen, wacht met
//   voorlezen tot de laatste klank voorbij is (blokken/afsluiter.ts).
// - Nooit met "minder beweging" op het toestel: dan staan de stempels er
//   meteen, zonder klank.
// - Een klank is een extraatje: lukt het afspelen niet (geen geluid, de browser
//   weigert), dan gaat de app gewoon door.

// ?no-inline: altijd een eigen bestand, nooit een data-adres in de code (de
// pagina laat alleen geluid van de eigen site toe; index.html).
import stempelBron from "../geluid/stempel.wav?no-inline";
import { minderBeweging } from "./dom";

export const KLANK = {
  /** hoe luid de app de klank speelt, van 0 tot 1; het toestel regelt de rest */
  sterkte: 0.5,
  /** null: volg het toestel (prefers-reduced-motion); true of false: voor een test */
  minderBeweging: null as boolean | null,
  /** Speel een bestand af. Een test zet hier een eigen functie om te tellen wat er klinkt. */
  speel(bron: string): void {
    try {
      if (typeof Audio !== "function") return;
      const audio = new Audio(bron);
      audio.volume = KLANK.sterkte;
      // In een browser geeft play() een belofte; mislukt ze (bv. nog geen klik of toets), dan is er gewoon geen klank.
      const belofte = audio.play() as Promise<void> | undefined;
      belofte?.catch?.(() => {});
    } catch {
      // Geen klank is geen fout.
    }
  },
};

/** Vraagt het toestel om minder beweging? Dan beweegt en klinkt er niets extra. */
export function rustigToestel(): boolean {
  return KLANK.minderBeweging ?? minderBeweging();
}

/** De doffe klank van een stempel die neerkomt. */
export function speelStempelklank(): void {
  if (rustigToestel()) return;
  KLANK.speel(stempelBron);
}
