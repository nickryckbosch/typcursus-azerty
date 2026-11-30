// Wat de app per beurt bewaart, en de drie bolletjes "Deze week extra geoefend"
// (projectdocument 36, L5): een bolletje per dag zonder nieuwe les waarop het
// kind minstens een beurt tot het einde deed, hoogstens drie per week.

import { describe, expect, it } from "vitest";
import { beterDanVorige, bolletjesDezeWeek, leesBeurten, lesdagen, MAX_BEURTEN, voegBeurtToe, weekTelling, weekVan, type Beurt } from "../src/logica/beurten";
import { markeerLesdag, nieuweVoortgang, zetBezigBij } from "../src/logica/voortgang";

let teller = 0;
function beurt(datum: string, velden: Partial<Beurt> = {}): Beurt {
  return { id: ++teller, datum, bron: "alles", soort: "woorden", lessen: [1, 2], letters: [], geplandMin: 10, actiefMs: 600_000, af: true, toetsen: {}, ...velden };
}

// Maandag 30 november 2026 tot zondag 6 december 2026.
const WOENSDAG = new Date(2026, 11, 2, 10, 0);

describe("de week", () => {
  it("loopt van maandag tot en met zondag", () => {
    expect(weekVan(WOENSDAG)).toEqual({ van: "2026-11-30", tot: "2026-12-06" });
    expect(weekVan(new Date(2026, 10, 30, 0, 5))).toEqual({ van: "2026-11-30", tot: "2026-12-06" });
    expect(weekVan(new Date(2026, 11, 6, 23, 55))).toEqual({ van: "2026-11-30", tot: "2026-12-06" });
    expect(weekVan(new Date(2026, 11, 7, 8, 0)).van).toBe("2026-12-07");
  });
});

describe("de bolletjes 'Deze week extra geoefend'", () => {
  it("geen beurten: geen bolletjes", () => {
    expect(bolletjesDezeWeek(nieuweVoortgang(), WOENSDAG)).toBe(0);
  });

  it("een bolletje per dag, niet per beurt", () => {
    const v = nieuweVoortgang();
    v.beurten.push(beurt("2026-11-30"), beurt("2026-11-30"), beurt("2026-11-30"));
    expect(bolletjesDezeWeek(v, WOENSDAG)).toBe(1);
    v.beurten.push(beurt("2026-12-01"));
    expect(bolletjesDezeWeek(v, WOENSDAG)).toBe(2);
  });

  it("een gestopte beurt telt niet", () => {
    const v = nieuweVoortgang();
    v.beurten.push(beurt("2026-12-01", { af: false }));
    expect(bolletjesDezeWeek(v, WOENSDAG)).toBe(0);
    v.beurten.push(beurt("2026-12-01"));
    expect(bolletjesDezeWeek(v, WOENSDAG)).toBe(1);
  });

  it("een lesdag telt niet: de dag waarop het kind een les voor het eerst doet", () => {
    const v = nieuweVoortgang();
    markeerLesdag(v, 3, "2026-12-01");
    v.beurten.push(beurt("2026-12-01"));
    expect(bolletjesDezeWeek(v, WOENSDAG)).toBe(0);
    v.beurten.push(beurt("2026-12-02"));
    expect(bolletjesDezeWeek(v, WOENSDAG)).toBe(1);
  });

  it("een les opnieuw doen maakt van die dag geen lesdag", () => {
    const v = nieuweVoortgang();
    markeerLesdag(v, 3, "2026-11-24");
    zetBezigBij(v, 3, 2, 6);
    // De les staat al in de voortgang: opnieuw openen op 1 december verandert de lesdag niet.
    markeerLesdag(v, 3, "2026-12-01");
    expect([...lesdagen(v)]).toEqual(["2026-11-24"]);
    v.beurten.push(beurt("2026-12-01"));
    expect(bolletjesDezeWeek(v, WOENSDAG)).toBe(1);
  });

  it("een les van voor de lesdag bestond (oude gegevens) krijgt geen lesdag", () => {
    const v = nieuweVoortgang();
    zetBezigBij(v, 2, 1, 6);
    markeerLesdag(v, 2, "2026-12-01");
    expect(lesdagen(v).size).toBe(0);
  });

  it("hoogstens drie", () => {
    const v = nieuweVoortgang();
    for (const dag of ["2026-11-30", "2026-12-01", "2026-12-02", "2026-12-03", "2026-12-04"]) v.beurten.push(beurt(dag));
    expect(bolletjesDezeWeek(v, new Date(2026, 11, 5, 10, 0))).toBe(3);
  });

  it("alleen deze week: maandag begint opnieuw", () => {
    const v = nieuweVoortgang();
    v.beurten.push(beurt("2026-11-27"), beurt("2026-11-29"));
    expect(bolletjesDezeWeek(v, WOENSDAG)).toBe(0);
    v.beurten.push(beurt("2026-12-06"));
    expect(bolletjesDezeWeek(v, WOENSDAG)).toBe(1);
    expect(bolletjesDezeWeek(v, new Date(2026, 11, 7, 9, 0))).toBe(0);
  });

  it("een beurt op de oefenpagina en 'Extra' bij een les tellen allebei", () => {
    const v = nieuweVoortgang();
    v.beurten.push(beurt("2026-11-30", { bron: "extra" }), beurt("2026-12-01", { bron: "vandaag" }));
    expect(bolletjesDezeWeek(v, WOENSDAG)).toBe(2);
  });
});

describe("een moeilijke letter ging beter dan de vorige keer", () => {
  it("minder fouten dan de vorige beurt: de letter staat in de lijst", () => {
    const vorige = beurt("2026-11-30", { toetsen: { s: { aantal: 20, fouten: 6 }, l: { aantal: 20, fouten: 2 } } });
    const nu = beurt("2026-12-01", { toetsen: { s: { aantal: 20, fouten: 3 }, l: { aantal: 20, fouten: 2 } } });
    expect(beterDanVorige([vorige, nu], nu)).toEqual(["s"]);
  });

  it("slechter of even goed: geen letter (en dus geen zin)", () => {
    const vorige = beurt("2026-11-30", { toetsen: { s: { aantal: 20, fouten: 2 } } });
    const nu = beurt("2026-12-01", { toetsen: { s: { aantal: 20, fouten: 5 } } });
    expect(beterDanVorige([vorige, nu], nu)).toEqual([]);
  });

  it("geen vorige beurt met die letter, of te weinig keren: geen letter", () => {
    const nu = beurt("2026-12-01", { toetsen: { s: { aantal: 20, fouten: 0 } } });
    expect(beterDanVorige([nu], nu)).toEqual([]);
    const weinig = beurt("2026-11-30", { toetsen: { s: { aantal: 2, fouten: 2 } } });
    expect(beterDanVorige([weinig, nu], nu)).toEqual([]);
  });

  it("vergelijkt met de laatste beurt waarin de letter geteld werd", () => {
    const eerst = beurt("2026-11-28", { toetsen: { s: { aantal: 20, fouten: 10 } } });
    const dan = beurt("2026-11-30", { toetsen: { s: { aantal: 20, fouten: 2 } } });
    const nu = beurt("2026-12-01", { toetsen: { s: { aantal: 20, fouten: 4 } } });
    expect(beterDanVorige([eerst, dan, nu], nu)).toEqual([]);
  });
});

describe("beurten bewaren", () => {
  it("houdt hoogstens MAX_BEURTEN bij; de oudste vallen weg", () => {
    const v = nieuweVoortgang();
    for (let i = 0; i < MAX_BEURTEN + 5; i++) voegBeurtToe(v, beurt("2026-12-01", { id: i }));
    expect(v.beurten).toHaveLength(MAX_BEURTEN);
    expect(v.beurten[0].id).toBe(5);
  });

  it("leest bewaarde beurten terug; een kapotte beurt valt weg", () => {
    const goed = beurt("2026-12-01", { bron: "moeilijk", letters: ["s", "l"], toetsen: { s: { aantal: 12, fouten: 1 } } });
    expect(leesBeurten(JSON.parse(JSON.stringify([goed])))).toEqual([goed]);
    expect(leesBeurten([{ datum: "gisteren", bron: "alles" }, { datum: "2026-12-01", bron: "iets" }, null, 3])).toEqual([]);
    expect(leesBeurten("kapot")).toEqual([]);
    // Een kapot veld krijgt zijn standaardwaarde; de beurt blijft.
    expect(leesBeurten([{ datum: "2026-12-01", bron: "extra", af: "ja", actiefMs: -5 }])).toEqual([
      { id: 0, datum: "2026-12-01", bron: "extra", soort: "gemengd", lessen: [], letters: [], geplandMin: 0, actiefMs: 0, af: false, toetsen: {} },
    ]);
  });

  it("het leerkrachtscherm telt de beurten van deze week, apart voor de oefenpagina en voor 'Extra'", () => {
    const v = nieuweVoortgang();
    v.beurten.push(
      beurt("2026-11-30", { actiefMs: 300_000 }),
      beurt("2026-12-01", { af: false, actiefMs: 60_000 }),
      beurt("2026-12-01", { bron: "extra", actiefMs: 120_000 }),
      beurt("2026-11-20", { actiefMs: 900_000 }),
    );
    expect(weekTelling(v, false, WOENSDAG)).toEqual({ af: 1, gestopt: 1, actiefMs: 360_000 });
    expect(weekTelling(v, true, WOENSDAG)).toEqual({ af: 1, gestopt: 0, actiefMs: 120_000 });
  });
});
