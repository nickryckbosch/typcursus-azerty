// Laadt de lesinhoud en de teksten van de app. Alle tekst voor het kind
// staat in JSON in src/content/<taal>/, niet in de code. Een Franstalige
// versie krijgt later een map fr-BE met dezelfde bestanden.

import type { Deel, Les, Rustpunt, Verhaal } from "./types";
import tekstenNl from "./nl-BE/teksten.json";
import delenNl from "./nl-BE/delen.json";
import verhaalNl from "./nl-BE/verhaal.json";
import rustpuntenNl from "./nl-BE/rustpunten.json";

const lesBestanden = import.meta.glob("./nl-BE/les-*.json", { eager: true, import: "default" });

export const LESSEN: Les[] = Object.values(lesBestanden)
  .map((l) => l as Les)
  .sort((a, b) => a.id - b.id);

/**
 * De delen van het toetsenbordhuis (de tabbladen op het startscherm).
 * Een deel toevoegen: zet het in delen.json, met de nummers van zijn lessen.
 */
export const DELEN: Deel[] = delenNl;

/** Het verhaal: de hoofdstukken van de strip en de machines (projectdocument 39). */
export const VERHAAL = verhaalNl as Verhaal;

/** De rustpunten (projectdocumenten 65 en 67): na welke les, en wat ze vragen. */
export const RUSTPUNTEN = rustpuntenNl as Rustpunt[];

export type TekstSleutel = keyof typeof tekstenNl;

const TEKSTEN: Record<string, string> = tekstenNl;

/**
 * De naam van een les zoals het kind en de leerkracht ze zien: les 0 heet
 * "Start", de andere lessen "Les 1", "Les 2" ... (beslist door Nick, 30 november
 * 2026: "Start" klinkt aangenamer dan "Les 0"). Intern blijft het nummer 0.
 * Met klein: true voor midden in een zin ("Na les 3", "Na Start").
 */
export function lesNaam(id: number, klein = false): string {
  if (id === 0) return t("les.start");
  return t(klein ? "les.nummerKlein" : "les.nummer", { nummer: id });
}

/** Geef een tekst, met {naam} vervangen door de meegegeven waarden. */
export function t(sleutel: TekstSleutel, waarden: Record<string, string | number> = {}): string {
  const tekst = TEKSTEN[sleutel] ?? sleutel;
  return tekst.replace(/\{(\w+)\}/g, (_, naam: string) => String(waarden[naam] ?? `{${naam}}`));
}
