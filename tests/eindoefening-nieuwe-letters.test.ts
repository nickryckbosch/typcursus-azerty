// Projectdocument 100, wijziging 1 (docs/beslissingen.md, punt 65):
// elke nieuwe letter staat minstens 5 keer in de volledige eindoefening en
// minstens 3 keer in de korte versie. Met een of drie keer zegt de eindoefening
// niets over die letter: een kind mag ongeveer 8 fouten maken en kon slagen
// zonder de y te kennen.

import { describe, expect, it } from "vitest";
import { LESSEN } from "../src/content";
import type { EindoefeningBlok, Les } from "../src/content/types";

/** Zo vaak staat elke nieuwe toets minstens in de eindoefening: volledig en kort. */
const MINSTENS = { volledig: 5, kort: 3 } as const;

/**
 * Les 1 tot 13 (letters) en les 15 (de komma en de punt). Les 14 valt erbuiten:
 * Shift is geen teken dat in een regel staat. Les 16 ook: ze leert niets nieuws.
 */
const LESSEN_MET_REGEL = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 15];

const les = (id: number): Les => LESSEN.find((l) => l.id === id)!;
const eind = (id: number): EindoefeningBlok => les(id).online.find((b): b is EindoefeningBlok => b.type === "eindoefening")!;
/** Hoe vaak staat dit teken in deze regels? */
const telt = (regels: string[], teken: string): number => regels.join(" ").split(teken).length - 1;

describe("elke nieuwe letter minstens 5 keer in de eindoefening (projectdocument 100)", () => {
  it("de regel geldt voor les 1 tot 13 en voor les 15; les 14 en 16 hebben geen nieuw teken om te tellen", () => {
    expect(les(14).nieuweToetsen).toEqual(["Shift"]);
    expect(les(16).nieuweToetsen).toEqual([]);
    expect(les(15).nieuweToetsen).toEqual([",", "."]);
    for (const id of LESSEN_MET_REGEL) {
      expect(les(id).nieuweToetsen.length, `les ${id}`).toBe(2);
      for (const teken of les(id).nieuweToetsen) expect(teken, `les ${id}`).toHaveLength(1);
    }
  });

  it("de volledige eindoefening: elke nieuwe toets minstens 5 keer", () => {
    for (const id of LESSEN_MET_REGEL) {
      for (const teken of les(id).nieuweToetsen) {
        expect(telt(eind(id).regels, teken), `les ${id}: "${teken}" in de eindoefening`).toBeGreaterThanOrEqual(MINSTENS.volledig);
      }
    }
  });

  it("de korte versie: elke nieuwe toets minstens 3 keer", () => {
    for (const id of LESSEN_MET_REGEL) {
      const kort = eind(id).regelsKort;
      expect(kort, `les ${id}: korte versie`).toBeTruthy();
      for (const teken of les(id).nieuweToetsen) {
        expect(telt(kort!, teken), `les ${id}: "${teken}" in de korte versie`).toBeGreaterThanOrEqual(MINSTENS.kort);
      }
    }
  });

  it("de slaagregel is niet veranderd: 90% in elke les", () => {
    for (const l of LESSEN.filter((x) => x.id >= 1)) expect(eind(l.id).doelNauwkeurigheid, `les ${l.id}`).toBe(0.9);
  });

  // De regels die Nick op 8 december 2026 goedkeurde, letterlijk ("heg" blijft in les 5).
  it("de eindoefeningen die veranderden, staan er zoals in projectdocument 100", () => {
    const verwacht: Record<number, { regels: string[]; kort: string[] }> = {
      5: { regels: ["hij heg gids geel egel", "hij is heel lief", "de fles is leeg", "jef is de held"], kort: ["hij geel egel gids", "hij is heel lief"] },
      6: { regels: ["qm mq qsq mlm qm", "melk helm film lijm", "slim hemel meisje", "mee meel geel egel"], kort: ["qm mq qsq mlm", "melk helm film"] },
      7: { regels: ["bed bel eend kind", "fien is blij", "neem een blikje melk", "de biggen liggen binnen"], kort: ["bed bel eend kind", "fien is blij"] },
      9: { regels: ["muur deur brug regen", "de uil is bruin", "ridders dragen een pluim", "ik ruil een knikker"], kort: ["muur deur brug", "de uil is bruin"] },
      10: { regels: ["typt pyjama baby trein", "fien en jef typen", "de baby is klein", "het is feest in de stad"], kort: ["typt baby trein", "fien en jef typen"] },
      11: { regels: ["zon zomer zus hond", "de zomer is mooi", "de zee is groot en zout", "ons huis is oud en mooi"], kort: ["zon zee hond", "de zomer is mooi"] },
      12: { regels: ["vos vogel licht school", "de vis is in de vijver", "de cavia is zacht", "de school is dicht"], kort: ["vos licht school nacht", "de vis is in de vijver"] },
      13: { regels: ["taxi extra mixen luxe", "wij zwaaien naar de zwaan", "het water is warm", "de taxi is zwart"], kort: ["taxi extra mixen", "wij zwaaien naar de zwaan"] },
      15: { regels: ["Een, twee, drie.", "Fien typt, Jef kijkt.", "Een appel, een peer en een banaan.", "Kom, Jef. Het kaartje is klaar."], kort: ["Ja, ja, ja.", "Kom, Jef. Het kaartje is klaar."] },
    };
    for (const [id, v] of Object.entries(verwacht)) {
      expect(eind(Number(id)).regels, `les ${id}`).toEqual(v.regels);
      expect(eind(Number(id)).regelsKort, `les ${id}: kort`).toEqual(v.kort);
    }
  });

  it("in les 5 tot 13 kwam er geen woord en geen zin bij: alles staat in de lijsten van de les of van vroegere lessen", () => {
    for (const id of [5, 6, 7, 9, 10, 11, 12, 13]) {
      const tot = LESSEN.filter((l) => l.id >= 1 && l.id <= id);
      const bank = new Set(tot.flatMap((l) => [...l.groepjes, ...l.woorden]));
      const zinnen = new Set(les(id).zinnen);
      for (const regel of [...eind(id).regels, ...eind(id).regelsKort!]) {
        if (zinnen.has(regel)) continue;
        for (const woord of regel.split(" ")) expect(bank.has(woord), `les ${id}: "${woord}" in "${regel}"`).toBe(true);
      }
    }
  });

  it("les 15: de nieuwe zin staat achteraan in de lijst zinnen, en \"Wij zijn Fien en Jef.\" blijft in de lijst en in het spel", () => {
    const l = les(15);
    expect(l.zinnen.at(-1)).toBe("Kom, Jef. Het kaartje is klaar.");
    expect(l.zinnen).toContain("Wij zijn Fien en Jef.");
    const spel = l.online.find((b) => b.type === "spel")!;
    expect(spel.type === "spel" && spel.regels).toContain("Wij zijn Fien en Jef.");
  });
});
