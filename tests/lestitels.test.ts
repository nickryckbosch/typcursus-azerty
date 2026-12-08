// De lestitels van les 6 tot 16 (Nick, 5 december 2026; projectdocument 95;
// docs/beslissingen.md, punt 64): een titel betekent twee dingen, zoals in les 1
// tot 5. Wat de vingers doen, wordt iets wat Fien en Jef doen op de plek van
// het spel. De uitleg over de vingers blijft in de begroeting en in de toetsjes.

import { describe, expect, it } from "vitest";
import { LESSEN } from "../src/content";

const titel = (id: number) => LESSEN.find((l) => l.id === id)!.titel;

describe("de lestitels van projectdocument 95", () => {
  it("de acht nieuwe titels staan in de lesdata", () => {
    expect(titel(6)).toBe("Iedereen is thuis");
    expect(titel(8)).toBe("Een appel en een peer");
    expect(titel(9)).toBe("De wijsvingers wijzen omhoog");
    expect(titel(10)).toBe("Schuin als de wieken");
    expect(titel(11)).toBe("Ringen in de vijver");
    expect(titel(12)).toBe("Linksaf naar de boerderij");
    expect(titel(14)).toBe("Een hand houdt vast");
    expect(titel(15)).toBe("Een kaartje schrijven");
  });

  it("les 7, 13 en 16 houden hun titel", () => {
    expect(titel(7)).toBe("Samen naar de kelder");
    expect(titel(13)).toBe("De laatste twee letters");
    expect(titel(16)).toBe("Alles door elkaar");
  });

  it("geen twee lessen hebben dezelfde titel, en niet meer vier keer na elkaar \"naar de zolder\"", () => {
    const titels = LESSEN.map((l) => l.titel);
    expect(new Set(titels).size).toBe(titels.length);
    expect(titels.filter((x) => x.endsWith("naar de zolder"))).toEqual(["Even naar de zolder"]);
  });

  it("de begroetingen zeggen nog altijd wat de vingers doen: die veranderden niet", () => {
    const begroeting = (id: number) => LESSEN.find((l) => l.id === id)!.begroeting;
    expect([6, 8, 9, 10, 11, 12, 14, 15].map(begroeting)).toEqual([
      "Hoi! Vandaag doen je pinken mee: de q en de m.",
      "Hoi! Vandaag gaan je pinken naar de zolder: naar de a en de p.",
      "Hoi! Vandaag gaan je wijsvingers naar de zolder: naar de r en de u.",
      "Hoi! Vandaag gaan je wijsvingers schuin naar de zolder: naar de t en de y.",
      "Hoi! Vandaag gaan je ringvingers naar de zolder: naar de o en de z.",
      "Hoi! Vandaag gaat je linkerhand naar de kelder: naar de v en de c.",
      "Hoi! Vandaag leer je hoofdletters typen. Daarvoor heb je Shift nodig.",
      "Hoi! Vandaag leer je de komma en de punt. Dan typ je echte zinnen.",
    ]);
  });

  it("de langste titel vanaf les 6 is \"De wijsvingers wijzen omhoog\": een teken korter dan de oude titel van les 9", () => {
    // Of ze past in de rij van de lijst, ook op 1093 px: tests/startscherm-rij.test.ts rekent het na voor elke les.
    const langste = LESSEN.filter((l) => l.id >= 6)
      .map((l) => l.titel)
      .sort((a, b) => b.length - a.length)[0];
    expect(langste).toBe("De wijsvingers wijzen omhoog");
    expect(langste!.length).toBe("De wijsvingers naar de zolder".length - 1);
  });
});
