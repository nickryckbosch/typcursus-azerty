// @vitest-environment jsdom
//
// De omslagen van het verhaal (projectdocumenten 114 en 115; docs/beslissingen.md, 83):
// sinds 10 december heeft elk hoofdstuk van Tokkeldorp een omslag. Een open
// hoofdstuk toont ze op het tabblad Verhaal, klein rechts en groot op de kaart;
// een gesloten hoofdstuk houdt het grijze vak met het slotje.

import { describe, expect, it, vi } from "vitest";
import { LESSEN, VERHAAL } from "../src/content";
import { nieuweVoortgang } from "../src/logica/voortgang";
import { verhaalScherm } from "../src/schermen/verhaal";
import { waarde } from "./stijl";

// De bestanden zoals de app ze vindt (src/weergave/prenten.ts zoekt ook met import.meta.glob).
const BESTANDEN = Object.keys(import.meta.glob("../src/beelden/verhaal/*.webp"));
const bestaat = (naam: string) => BESTANDEN.includes(`../src/beelden/verhaal/${naam}.webp`);

function maakApp(allesOpen: boolean) {
  const voortgang = { ...nieuweVoortgang(), allesOpen };
  voortgang.instellingen.verhaalProef = true;
  return {
    voortgang,
    lessen: LESSEN,
    bewaar() {},
    zetVoorlezen() {},
    naarStart: vi.fn(),
    naarLes: vi.fn(),
    naarExtra: vi.fn(),
    naarOefenbord: vi.fn(),
    naarLeerkracht: vi.fn(),
    naarVerhaal: vi.fn(),
    naarHoofdstuk: vi.fn(),
  };
}

describe("de omslagen van hoofdstuk 1 tot 7", () => {
  it("elk hoofdstuk heeft een omslag in verhaal.json, met zijn eigen nummer in de naam", () => {
    const hoofdstukken = VERHAAL.hoofdstukken.filter((h) => h.id >= 1 && h.id <= 7);
    expect(hoofdstukken).toHaveLength(7);
    for (const h of hoofdstukken) expect(h.omslag, `hoofdstuk ${h.id}`).toMatch(new RegExp(`^omslag-${h.id}-`));
    expect(new Set(hoofdstukken.map((h) => h.omslag)).size).toBe(7);
  });

  it("elk bestand bestaat in src/beelden/verhaal/", () => {
    for (const h of VERHAAL.hoofdstukken.filter((h) => h.id >= 1 && h.id <= 7)) {
      expect(bestaat(h.omslag!), `${h.omslag}.webp`).toBe(true);
    }
  });

  it("alles open: de zeven kleine omslagen en de grote kaart tonen voor elk hoofdstuk een prent, geen leeg vak", () => {
    const wortel = document.createElement("div");
    document.body.replaceChildren(wortel);
    verhaalScherm(maakApp(true) as never, wortel);
    const knoppen = [...wortel.querySelectorAll<HTMLButtonElement>(".weg .weg-knop")];
    expect(knoppen).toHaveLength(7);
    knoppen.forEach((knop, i) => {
      expect(knop.querySelector(".weg-omslag.is-leeg"), `hoofdstuk ${i + 1}`).toBeNull();
      expect(knop.querySelector(".weg-omslag img.omslag-beeld"), `hoofdstuk ${i + 1}`).not.toBeNull();
      knop.click();
      const prent = wortel.querySelector(".verhaal-kaart .verhaal-prent")!;
      expect(prent.classList.contains("is-leeg"), `kaart hoofdstuk ${i + 1}`).toBe(false);
      expect(prent.querySelector("img.omslag-beeld"), `kaart hoofdstuk ${i + 1}`).not.toBeNull();
    });
  });

  it("een gesloten hoofdstuk toont nog altijd het grijze vak met het slotje, niet de omslag", () => {
    const wortel = document.createElement("div");
    document.body.replaceChildren(wortel);
    verhaalScherm(maakApp(false) as never, wortel);
    const knoppen = [...wortel.querySelectorAll<HTMLButtonElement>(".weg .weg-knop")];
    // een nieuw kind: hoofdstuk 1 is open, 2 tot 7 zijn dicht
    for (const knop of knoppen.slice(1)) {
      expect(knop.classList.contains("is-dicht")).toBe(true);
      expect(knop.querySelector(".weg-omslag.is-leeg .slot-icoon")).not.toBeNull();
      expect(knop.querySelector("img.omslag-beeld")).toBeNull();
    }
  });

  it("de prent op de grote kaart vult haar vak, zodat object-position 50% 70% werkt (projectdocument 115)", () => {
    // Zonder een rij zo hoog als het vak was de rij zo hoog als de prent: de prent stond
    // bovenaan en de onderkant viel weg, met de hoofden van Fien en Jef. Nagekeken in een
    // echte browser op 1366 x 768 en 910 x 512 (docs/beslissingen.md, 83).
    expect(waarde(".verhaal-prent", "grid-template")).toBe("minmax(0, 1fr) / minmax(0, 1fr)");
    expect(waarde(".omslag-beeld", "height")).toBe("100%");
    expect(waarde(".verhaal-prent .omslag-beeld", "object-position")).toBe("50% 70%");
  });

  it("de grote kaart: hoofdstuk 5, 6 en 7 hebben een eigen hoogte (de borden, de verkenner, de ridder), de andere volgen de CSS (projectdocument 115)", () => {
    const wortel = document.createElement("div");
    document.body.replaceChildren(wortel);
    verhaalScherm(maakApp(true) as never, wortel);
    const knoppen = [...wortel.querySelectorAll<HTMLButtonElement>(".weg .weg-knop")];
    const hoogte = knoppen.map((knop) => {
      knop.click();
      return wortel.querySelector<HTMLImageElement>(".verhaal-prent img.omslag-beeld")!.style.objectPosition;
    });
    expect(hoogte).toEqual(["", "", "", "", "50% 55%", "50% 40%", "50% 35%"]);
    // de kleine omslagen rechts blijven gecentreerd: geen eigen hoogte
    for (const knop of knoppen) expect(knop.querySelector<HTMLImageElement>(".weg-omslag img")!.style.objectPosition).toBe("");
    for (const h of VERHAAL.hoofdstukken) if (h.omslagHoogte !== undefined) expect(h.omslagHoogte).toBeGreaterThanOrEqual(0), expect(h.omslagHoogte).toBeLessThanOrEqual(100);
  });
});
