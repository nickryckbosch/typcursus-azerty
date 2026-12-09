// Woorden en zinnen met de q en de x (projectdocument 112, stap 3; docs/beslissingen.md, punt 82).
// In het naspelen (projectdocument 111) kwamen de q en de x bijna nooit voor. Na de q
// staat in het Nederlands altijd een u, en de u komt pas in les 9: woorden met een q
// kunnen pas vanaf les 9.

import { describe, expect, it } from "vitest";
import { LESSEN } from "../src/content";
import { controleerRegel } from "../src/logica/regelcheck";
import { VOORNAMEN, WOORDENBANK } from "./woordenbank";

const les = (id: number) => LESSEN.find((l) => l.id === id)!;

const NIEUW: Record<number, { woorden: string[]; zinnen: string[] }> = {
  9: { woorden: ["aquarel", "aquarium", "squash"], zinnen: ["ik speel squash", "maak een aquarel"] },
  10: { woorden: ["bakt", "speelt"], zinnen: [] },
  11: { woorden: ["equator"], zinnen: ["de quiz is leuk"] },
  12: { woorden: ["quiche", "aquaduct"], zinnen: ["mama bakt een quiche"] },
  13: {
    woorden: ["lynx", "pixel", "saxofoon", "excursie", "experiment", "examen", "box"],
    zinnen: ["we gaan op excursie", "een pixel is heel klein", "wie speelt saxofoon"],
  },
};

describe("woorden met de q en de x (projectdocument 112, stap 3)", () => {
  it("de nieuwe woorden staan in de woordenbank en in de lijst van hun les, de zinnen bij de zinnen van de les", () => {
    for (const [id, { woorden, zinnen }] of Object.entries(NIEUW).map(([i, x]) => [Number(i), x] as const)) {
      const bank = WOORDENBANK[id].split(" ");
      for (const woord of woorden) {
        expect(bank, `les ${id}: ${woord}`).toContain(woord);
        expect(les(id).woorden, `les ${id}: ${woord}`).toContain(woord);
      }
      for (const zin of zinnen) {
        expect(les(id).zinnen, `les ${id}`).toContain(zin);
        expect(controleerRegel(zin, les(id).geleerdeToetsen), `les ${id}: "${zin}"`).toEqual({ ok: true });
      }
    }
  });

  it("geen woord met een q voor les 9: na de q komt een u", () => {
    for (const l of LESSEN.filter((x) => x.id < 9)) for (const woord of l.woorden) expect(woord, `les ${l.id}`).not.toContain("q");
    for (const id of [9, 11, 12]) expect(les(id).woorden.some((w) => w.includes("qu")), `les ${id}`).toBe(true);
  });

  it("Quinten, Max, Felix en Alex zijn voornamen vanaf les 14, met een hoofdletter, en staan in geen zin", () => {
    const vier = ["Quinten", "Max", "Felix", "Alex"];
    for (const naam of vier) {
      expect(VOORNAMEN).toContain(naam);
      expect(les(14).woorden).toContain(naam);
      for (const l of LESSEN) for (const zin of l.zinnen) expect(zin.split(/[ .,]+/), `les ${l.id}: "${zin}"`).not.toContain(naam);
    }
  });
});
