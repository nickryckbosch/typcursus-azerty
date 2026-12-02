// Een kleine toets met de streep van zijn vinger, zoals op het schermtoetsenbord.
// Gebruikt op het startscherm (de toetsen van een les) en onder de titelprent
// van een intro (projectdocument 39, V2).

import { SHIFT, kleurVanVinger, toetsVoorTeken } from "../logica/indeling";
import { el } from "./dom";
import { tekenTonen } from "./tekens";

export function toetsChip(teken: string, klasse = ""): HTMLElement {
  // Shift (les 14) is van de twee pinken.
  const vinger = teken === SHIFT ? "linkerpink" : toetsVoorTeken(teken)?.toets.vinger;
  return el(
    "span",
    { class: `chip ${vinger ? `kleur-${kleurVanVinger(vinger)}` : ""} ${teken === " " ? "chip-spatie" : ""} ${klasse}` },
    tekenTonen(teken),
  );
}
