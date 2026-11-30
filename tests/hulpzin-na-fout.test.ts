// De hulpzin na een fout met letters die op elkaar lijken (projectdocument 41):
// i in plaats van l, en l in plaats van i, krijgen een gerichte tip. Andere
// fouten houden de gewone hulpzin.

import { describe, expect, it } from "vitest";
import { hulpzin, hulpzinNaFout } from "../src/weergave/hulpzin";

describe("hulpzin na een fout", () => {
  it("geeft een tip als het kind i typt waar l moet", () => {
    expect(hulpzinNaFout("l", "i")).toBe("Dat was de i. De l woont in de woonkamer, naast de k.");
  });

  it("geeft een tip als het kind l typt waar i moet", () => {
    expect(hulpzinNaFout("i", "l")).toBe("Dat was de l. De i woont op de zolder, boven de k.");
  });

  it("telt een hoofdletter mee (Shift per ongeluk)", () => {
    expect(hulpzinNaFout("l", "I")).toBe(hulpzinNaFout("l", "i"));
  });

  it("houdt de gewone hulpzin bij andere fouten", () => {
    expect(hulpzinNaFout("l", "k")).toBe(hulpzin("l"));
    expect(hulpzinNaFout("f", "j")).toBe(hulpzin("f"));
  });
});
