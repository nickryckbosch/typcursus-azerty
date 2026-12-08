// De regels van 5 en 8 december 2026 die voor alle schermen gelden
// (projectdocumenten 93 en 98; docs/beslissingen.md, 60 tot 63). Deze tests
// lezen src/stijl.css (tests/stijl.ts): jsdom past de stijl niet toe.
// Per scherm staan de tests bij dat scherm: tests/startscherm-rij.test.ts,
// tests/oefenpagina.test.ts, tests/leerkracht-tabbladen.test.ts,
// tests/verhaal-scherm.test.ts en tests/minder-beweging.test.ts.

import { describe, expect, it } from "vitest";
import { alleRegels, regels, waarde } from "./stijl";

describe("de hoofdknop is overal terracotta (keuze 19)", () => {
  it("geen regel maakt de hoofdknop of het knopje in een zin donker op een scherm met het toetsenbord", () => {
    expect(waarde(":root", "--knop")).toBe("#b94a2f");
    expect(waarde(".knop-hoofd", "background")).toBe("var(--knop)");
    expect(waarde(".knop-hoofd", "color")).toBe("#fff");
    expect(waarde(".knop-hoofd", "box-shadow")).toBe("var(--slag)");
    expect(waarde(".knop-in-tekst", "background")).toBe("var(--knop)");
    // De enige regels die de achtergrond van een hoofdknop zetten: de knop zelf en hover.
    const zetAchtergrond = alleRegels().filter((r) => r.selectors.some((s) => /\.knop-hoofd|\.knop-in-tekst/.test(s)) && /(^|[;\s])background\s*:/.test(r.inhoud));
    expect(zetAchtergrond.flatMap((r) => r.selectors).sort()).toEqual([".knop-hoofd", ".knop-hoofd:hover", ".knop-in-tekst"]);
    expect(alleRegels().some((r) => r.selectors.some((s) => s.includes(":not(.zonder-toetsenbord) .knop-hoofd")))).toBe(false);
  });
});

describe("de trap in de lijnen (keuze 16 en 38)", () => {
  it("drie treden, elk op een plaats: de dikke inktlijn, de dunne inktlijn van een knop, de lichte lijn van een grote kaart", () => {
    expect(waarde(":root", "--lijn")).toBe("2.5px");
    expect(waarde(":root", "--lijn-knop")).toBe("1.5px solid var(--inkt)");
    expect(waarde(":root", "--lijn-licht")).toBe("rgba(27, 42, 74, 0.18)");
    expect(waarde(".kaart", "border")).toBe("var(--lijn) solid var(--inkt)");
    expect(waarde(".kaart-licht", "border")).toBe("1px solid var(--lijn-licht)");
    // een gewone knop en een tweede knop: wit, de dunne inktlijn, geen schaduw
    for (const selector of [".knop", ".knop-tweede"]) {
      expect(waarde(selector, "border"), selector).toBe("var(--lijn-knop)");
      expect(waarde(selector, "background"), selector).toBe("var(--wit)");
      expect(regels(selector).join(""), selector).not.toContain("box-shadow");
    }
  });

  it("geel is nergens meer de kleur van wat gekozen is", () => {
    const gekozen = alleRegels().filter((r) => r.selectors.some((s) => /is-gekozen|aria-selected="true"|\.knop\[aria-pressed="true"\]/.test(s)));
    expect(gekozen.length).toBeGreaterThan(4);
    for (const r of gekozen) expect(r.inhoud, r.selectors.join(", ")).not.toMatch(/--kader|--geel/);
  });
});
