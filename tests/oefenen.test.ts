// De oefenpagina, zonder scherm: wat er te kiezen is (lessen, letters, de grijze
// knoppen) en wat de generator per keuze en soort maakt.

import { describe, expect, it } from "vitest";
import { LESSEN } from "../src/content";
import type { Les } from "../src/content/types";
import { OEFENEN } from "../src/logica/instellingen";
import {
  geldigeKeuze,
  geleerdeLetters,
  leesKeuze,
  maakPlan,
  moeilijkeLetters,
  oefenLessen,
  soortKnoppen,
  standaardKeuze,
  volgendStuk,
  type OefenKeuze,
  type OefenStuk,
} from "../src/logica/oefenen";
import { controleerRegel } from "../src/logica/regelcheck";
import type { Toeval } from "../src/logica/reeksen";
import { markeerAfgewerkt, markeerEindeBereikt, nieuweVoortgang, type Voortgang } from "../src/logica/voortgang";

/** Een voorspelbare toevalsfunctie (mulberry32), zodat de tests altijd hetzelfde doen. */
function toeval(zaad: number): Toeval {
  let a = zaad;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const les = (id: number): Les => LESSEN.find((l) => l.id === id)!;
const tot = (n: number): Les[] => LESSEN.filter((l) => l.id >= 1 && l.id <= n);

/** Een kind dat les 0 tot n tot het einde deed. */
function gedaanTot(n: number): Voortgang {
  const v = nieuweVoortgang();
  for (let id = 0; id <= n; id++) markeerEindeBereikt(v, id);
  return v;
}

const keuze = (k: Partial<OefenKeuze>): OefenKeuze => ({ ...standaardKeuze(), ...k });

/** De eerste `aantal` stukken van een beurt. */
function stukken(k: OefenKeuze, open: Les[], moeilijk: string[], aantal: number, zaad: number): OefenStuk[] {
  const plan = maakPlan(k, open, LESSEN, moeilijk)!;
  const rnd = toeval(zaad);
  return Array.from({ length: aantal }, (_, i) => volgendStuk(plan, i, rnd));
}

describe("welke lessen en letters er te kiezen zijn", () => {
  it("zonder een les die tot het einde gedaan is, is er niets te oefenen", () => {
    expect(oefenLessen(nieuweVoortgang(), LESSEN)).toEqual([]);
    // Les 0 heeft geen lijsten: ook na les 0 is er nog geen oefenpagina.
    expect(oefenLessen(gedaanTot(0), LESSEN)).toEqual([]);
  });

  it("elke les waar extra oefenen open is, is te kiezen: tot het einde gedaan, of gelukt", () => {
    expect(oefenLessen(gedaanTot(3), LESSEN).map((l) => l.id)).toEqual([1, 2, 3]);
    const v = nieuweVoortgang();
    markeerAfgewerkt(v, 1);
    expect(oefenLessen(v, LESSEN).map((l) => l.id)).toEqual([1]);
  });

  it("alle lessen openzetten (leerkracht) opent extra oefenen niet", () => {
    const v = nieuweVoortgang();
    v.allesOpen = true;
    expect(oefenLessen(v, LESSEN)).toEqual([]);
  });

  it("de geleerde letters volgen de lessen, zonder de spatie", () => {
    expect(geleerdeLetters(tot(1))).toEqual(["f", "j"]);
    expect(geleerdeLetters(tot(4))).toEqual(["f", "j", "d", "k", "e", "i", "s", "l"]);
  });
});

describe("mijn moeilijke letters (regel van projectdocument 12)", () => {
  const geleerd = geleerdeLetters(tot(4));
  type M = [aantal: number, fouten: number, verkeerd?: Record<string, number>, tijdMs?: number];
  /** Een oefening: per letter aantal, fouten, welke toetsen het kind typte en de tijdmediaan. Alle andere geleerde letters: 40 keer, 1 fout, 400 ms. */
  function oefening(v: Voortgang, letters: Record<string, M>, basis = true): void {
    const toetsen: Voortgang["metingen"][number]["toetsen"] = {};
    const zet = (x: string, [aantal, fouten, verkeerd = {}, tijdMs = 400]: M) => (toetsen[x] = { aantal, fouten, verkeerd, tijdMediaanMs: tijdMs, tijdMetingen: Math.max(0, aantal - fouten - 5), langePauzes: 0 });
    if (basis) for (const x of geleerd) zet(x, [40, 1]);
    for (const [x, m] of Object.entries(letters)) zet(x, m);
    v.metingen.push({ les: 4, blok: "extra", datum: "2026-11-30T10:00:00", posities: 300, meteenJuist: 280, toetsen });
  }

  it("geen metingen: geen moeilijke letters", () => {
    expect(moeilijkeLetters(nieuweVoortgang(), geleerd)).toEqual([]);
  });

  it("minder dan 20 keer getypt in de laatste oefeningen: nog geen moeilijke letter, hoeveel fouten ook", () => {
    const v = nieuweVoortgang();
    oefening(v, { s: [OEFENEN.minAantal - 1, 15] });
    expect(moeilijkeLetters(v, geleerd)).toEqual([]);
  });

  it("veel fouten: minstens dubbel het eigen gemiddelde en minstens 3 fouten", () => {
    const v = nieuweVoortgang();
    oefening(v, { s: [40, 8] });
    expect(moeilijkeLetters(v, geleerd)).toEqual(["s"]);
  });

  it("niet dubbel het eigen gemiddelde: geen moeilijke letter, ook al zijn het veel fouten", () => {
    const v = nieuweVoortgang();
    // Alle letters 5 fouten op 40, de s 8: dat is minder dan dubbel het gemiddelde.
    oefening(v, Object.fromEntries([...geleerd.map((x) => [x, [40, 5] as M]), ["s", [40, 8] as M]]));
    expect(moeilijkeLetters(v, geleerd)).toEqual([]);
  });

  it("dubbel het gemiddelde maar minder dan 3 fouten: geen moeilijke letter", () => {
    const v = nieuweVoortgang();
    oefening(v, Object.fromEntries([...geleerd.map((x) => [x, [40, 0] as M]), ["s", [40, 2] as M]]));
    expect(moeilijkeLetters(v, geleerd)).toEqual([]);
  });

  it("traag: minstens anderhalve keer de eigen tijdmediaan, met genoeg tijdmetingen", () => {
    const v = nieuweVoortgang();
    oefening(v, { k: [40, 1, {}, 700] });
    expect(moeilijkeLetters(v, geleerd)).toEqual(["k"]);
  });

  it("een nieuwe letter van de huidige les telt niet mee", () => {
    const v = nieuweVoortgang();
    oefening(v, { s: [40, 10], e: [40, 8] });
    expect(moeilijkeLetters(v, geleerd, ["s", "l"])).toEqual(["e"]);
  });

  it("alleen de laatste 5 oefeningen met die letter tellen", () => {
    const v = nieuweVoortgang();
    oefening(v, { s: [40, 20] });
    for (let i = 0; i < OEFENEN.laatsteOefeningen; i++) oefening(v, {});
    expect(moeilijkeLetters(v, geleerd)).toEqual([]);
  });

  it("hoogstens twee, de moeilijkste eerst", () => {
    const v = nieuweVoortgang();
    oefening(v, { d: [40, 6, { f: 6 }], e: [40, 12, { r: 12 }], i: [40, 8, { o: 8 }] });
    expect(moeilijkeLetters(v, geleerd)).toEqual(["e", "i"]);
  });

  it("een spiegelfout: de twee letters komen samen, ook als de tweede zelf weinig fouten heeft", () => {
    const v = nieuweVoortgang();
    oefening(v, { s: [40, 10, { l: 8, d: 2 }], e: [40, 6, { r: 6 }], l: [40, 1] });
    expect(moeilijkeLetters(v, geleerd)).toEqual(["s", "l"]);
  });

  it("een letter die nog niet geleerd is, telt niet mee", () => {
    const v = nieuweVoortgang();
    oefening(v, { g: [40, 20], s: [40, 10, { g: 10 }] });
    expect(moeilijkeLetters(v, geleerd)).toEqual(["s"]);
  });
});

describe("de grijze knoppen bij 'Wat typ je?'", () => {
  const knoppen = (k: Partial<OefenKeuze>, n: number) => soortKnoppen(keuze(k), tot(n), LESSEN);

  it("les 1 en 2: 'Woorden' heet 'Groepjes', en zinnen kan niet", () => {
    for (const n of [1, 2]) {
      expect(knoppen({ bron: "les", les: n }, n)).toEqual([
        { soort: "toetsen", groepjes: false, kan: true },
        { soort: "woorden", groepjes: true, kan: true },
        { soort: "zinnen", groepjes: false, kan: false },
      ]);
      expect(knoppen({ bron: "alles" }, n)[1].groepjes).toBe(true);
    }
  });

  it("les 3: woorden, nog geen zinnen", () => {
    expect(knoppen({ bron: "les", les: 3 }, 3).map((k) => [k.groepjes, k.kan])).toEqual([[false, true], [false, true], [false, false]]);
    expect(knoppen({ bron: "alles" }, 3)[2].kan).toBe(false);
  });

  it("vanaf les 4 kan zinnen; een vroegere les kiezen maakt de knop weer grijs", () => {
    expect(knoppen({ bron: "les", les: 4 }, 5)[2].kan).toBe(true);
    expect(knoppen({ bron: "alles" }, 4)[2].kan).toBe(true);
    expect(knoppen({ bron: "moeilijk" }, 5)[2].kan).toBe(true);
    expect(knoppen({ bron: "les", les: 2 }, 5)[2].kan).toBe(false);
  });
});

describe("de keuze die de pagina onthoudt", () => {
  it("opent met 'Mijn oefening van vandaag', 10 minuten", () => {
    expect(geldigeKeuze(null, tot(2), LESSEN, [])).toEqual({ bron: "vandaag", les: null, soort: "woorden", minuten: 10 });
  });

  it("een keuze die niet meer kan, wordt een keuze die wel kan", () => {
    // zinnen bij les 2 kan niet
    expect(geldigeKeuze(keuze({ bron: "les", les: 2, soort: "zinnen" }), tot(5), LESSEN, []).soort).toBe("woorden");
    // moeilijke letters zonder moeilijke letters
    expect(geldigeKeuze(keuze({ bron: "moeilijk" }), tot(5), LESSEN, []).bron).toBe("vandaag");
    // een les die niet open is: de laatste open les
    expect(geldigeKeuze(keuze({ bron: "les", les: 9 }), tot(3), LESSEN, []).les).toBe(3);
    // een vreemde tijd: 10 minuten
    expect(geldigeKeuze(keuze({ minuten: 99 }), tot(3), LESSEN, []).minuten).toBe(10);
  });

  it("kapotte bewaarde gegevens geven geen keuze", () => {
    expect(leesKeuze(undefined)).toBeNull();
    expect(leesKeuze({ bron: "iets", soort: "woorden" })).toBeNull();
    expect(leesKeuze({ bron: "les", les: 4, soort: "zinnen", minuten: 15 })).toEqual({ bron: "les", les: 4, soort: "zinnen", minuten: 15 });
  });
});

describe("de generator per keuze en soort", () => {
  const ALLE: { naam: string; k: Partial<OefenKeuze>; n: number; moeilijk: string[] }[] = [
    { naam: "vandaag, les 1", k: { bron: "vandaag" }, n: 1, moeilijk: [] },
    { naam: "vandaag, les 1 tot 5", k: { bron: "vandaag" }, n: 5, moeilijk: ["s", "l"] },
    { naam: "les 2, groepjes", k: { bron: "les", les: 2, soort: "woorden" }, n: 3, moeilijk: [] },
    { naam: "les 3, woorden", k: { bron: "les", les: 3, soort: "woorden" }, n: 3, moeilijk: [] },
    { naam: "les 4, zinnen", k: { bron: "les", les: 4, soort: "zinnen" }, n: 5, moeilijk: [] },
    { naam: "alles tot les 2, groepjes", k: { bron: "alles", soort: "woorden" }, n: 2, moeilijk: [] },
    { naam: "alles tot les 5, woorden", k: { bron: "alles", soort: "woorden" }, n: 5, moeilijk: [] },
    { naam: "alles tot les 5, zinnen", k: { bron: "alles", soort: "zinnen" }, n: 5, moeilijk: [] },
    { naam: "alles tot les 4, losse toetsen", k: { bron: "alles", soort: "toetsen" }, n: 4, moeilijk: [] },
    { naam: "moeilijk, woorden", k: { bron: "moeilijk", soort: "woorden" }, n: 4, moeilijk: ["s", "l"] },
    { naam: "moeilijk, zinnen", k: { bron: "moeilijk", soort: "zinnen" }, n: 5, moeilijk: ["g"] },
  ];

  it("een beurt is een lus: 5 kaarten, 2 regels, 5 kaarten, 2 regels ...", () => {
    const beurt = stukken(keuze({ bron: "alles", soort: "woorden" }), tot(5), [], 6, 1);
    expect(beurt.map((s) => s.soort)).toEqual(["kaarten", "regels", "kaarten", "regels", "kaarten", "regels"]);
    for (const stuk of beurt) expect(stuk.soort === "kaarten" ? stuk.toetsen : stuk.regels).toHaveLength(stuk.soort === "kaarten" ? OEFENEN.kaarten : OEFENEN.regels);
  });

  it("'losse toetsen': alleen kaarten", () => {
    expect(stukken(keuze({ bron: "alles", soort: "toetsen" }), tot(4), [], 6, 1).every((s) => s.soort === "kaarten")).toBe(true);
  });

  it("gebruikt alleen geleerde toetsen, en elke regel voldoet aan de regelcontrole", () => {
    for (const { naam, k, n, moeilijk } of ALLE) {
      const open = tot(n);
      const gekozen = keuze(k);
      const hoogste = gekozen.bron === "les" ? gekozen.les! : n;
      const geleerd = new Set(les(hoogste).geleerdeToetsen);
      for (let zaad = 1; zaad <= 40; zaad++) {
        for (const stuk of stukken(gekozen, open, moeilijk, 8, zaad)) {
          if (stuk.soort === "kaarten") {
            for (const toets of stuk.toetsen) expect(geleerd.has(toets), `${naam}: kaart "${toets}"`).toBe(true);
          } else {
            for (const regel of stuk.regels) {
              expect(regel.length, `${naam}: "${regel}"`).toBeGreaterThan(0);
              expect(regel.length, `${naam}: "${regel}"`).toBeLessThanOrEqual(25);
              expect(controleerRegel(regel, geleerd), `${naam}: "${regel}"`).toEqual({ ok: true });
            }
          }
        }
      }
    }
  });

  it("nooit twee keer dezelfde kaart of hetzelfde item na elkaar, ook niet over twee stukken heen", () => {
    const plan = maakPlan(keuze({ bron: "alles", soort: "toetsen" }), tot(2), LESSEN, [])!;
    for (let zaad = 1; zaad <= 40; zaad++) {
      const rnd = toeval(zaad);
      let vorige: string | null = null;
      for (let i = 0; i < 6; i++) {
        const stuk = volgendStuk(plan, i, rnd, vorige);
        if (stuk.soort !== "kaarten") continue;
        for (const toets of stuk.toetsen) {
          expect(toets, `zaad ${zaad}`).not.toBe(vorige);
          vorige = toets;
        }
      }
    }
  });

  it("'woorden' geeft geen zinnen, 'zinnen' geeft alleen zinnen", () => {
    const zinnen = new Set(tot(5).flatMap((l) => l.zinnen));
    for (let zaad = 1; zaad <= 40; zaad++) {
      for (const stuk of stukken(keuze({ bron: "alles", soort: "woorden" }), tot(5), [], 4, zaad)) {
        if (stuk.soort === "regels") for (const item of stuk.items.flat()) expect(zinnen.has(item.tekst), item.tekst).toBe(false);
      }
      for (const stuk of stukken(keuze({ bron: "alles", soort: "zinnen" }), tot(5), [], 4, zaad)) {
        if (stuk.soort === "regels") for (const regel of stuk.regels) expect(zinnen.has(regel), regel).toBe(true);
      }
    }
  });

  it("'een les': ongeveer drie kwart uit die les, de rest uit vroegere lessen (zoals 'Extra')", () => {
    let huidig = 0;
    let totaal = 0;
    for (let zaad = 1; zaad <= 100; zaad++) {
      for (const stuk of stukken(keuze({ bron: "les", les: 4, soort: "woorden" }), tot(5), [], 4, zaad)) {
        if (stuk.soort !== "regels") continue;
        for (const item of stuk.items.flat()) {
          totaal++;
          if (item.uit === "huidig") huidig++;
        }
      }
    }
    expect(huidig / totaal).toBeGreaterThan(0.65);
    expect(huidig / totaal).toBeLessThan(0.85);
  });

  it("'alle letters door elkaar': items uit alle open lessen, en geen groepjes meer zodra er woorden zijn", () => {
    const perLes = new Map<number, number>();
    const groepjes = new Set(tot(5).flatMap((l) => l.groepjes));
    for (let zaad = 1; zaad <= 100; zaad++) {
      for (const stuk of stukken(keuze({ bron: "alles", soort: "woorden" }), tot(5), [], 4, zaad)) {
        if (stuk.soort !== "regels") continue;
        for (const item of stuk.items.flat()) {
          expect(groepjes.has(item.tekst), item.tekst).toBe(false);
          const uit = tot(5).find((l) => l.woorden.includes(item.tekst))!;
          perLes.set(uit.id, (perLes.get(uit.id) ?? 0) + 1);
        }
      }
    }
    // De lessen met woorden (3, 4 en 5) komen allemaal ruim aan bod.
    const totaal = [...perLes.values()].reduce((a, b) => a + b, 0);
    for (const id of [3, 4, 5]) expect(perLes.get(id)! / totaal, `les ${id}`).toBeGreaterThan(0.2);
  });

  it("'mijn moeilijke letters': ongeveer een derde van de items is gericht, en elk gericht item bevat zo'n letter", () => {
    const moeilijk = ["g", "h"];
    let gericht = 0;
    let totaal = 0;
    for (let zaad = 1; zaad <= 200; zaad++) {
      for (const stuk of stukken(keuze({ bron: "moeilijk", soort: "woorden" }), tot(5), moeilijk, 4, zaad)) {
        if (stuk.soort !== "regels") continue;
        for (const item of stuk.items.flat()) {
          totaal++;
          if (!item.gericht) continue;
          gericht++;
          expect(moeilijk.some((letter) => item.tekst.includes(letter)), item.tekst).toBe(true);
        }
      }
    }
    expect(gericht / totaal).toBeGreaterThan(0.25);
    expect(gericht / totaal).toBeLessThan(0.42);
  });

  it("'mijn moeilijke letters': ook de kaarten tonen de moeilijke letters vaker, en de rest is gemengd", () => {
    const moeilijk = ["s", "l"];
    let vanMoeilijk = 0;
    let totaal = 0;
    const gezien = new Set<string>();
    for (let zaad = 1; zaad <= 200; zaad++) {
      for (const stuk of stukken(keuze({ bron: "moeilijk", soort: "toetsen" }), tot(5), moeilijk, 2, zaad)) {
        if (stuk.soort !== "kaarten") continue;
        for (const toets of stuk.toetsen) {
          totaal++;
          gezien.add(toets);
          if (moeilijk.includes(toets)) vanMoeilijk++;
        }
      }
    }
    // Twee van de tien letters, gewoon door elkaar: 20%. Gericht: ongeveer een derde.
    expect(vanMoeilijk / totaal).toBeGreaterThan(0.27);
    expect(vanMoeilijk / totaal).toBeLessThan(0.45);
    expect(gezien.size).toBe(10);
  });

  it("zonder gerichte letters is geen enkel item gericht", () => {
    for (const stuk of stukken(keuze({ bron: "alles", soort: "woorden" }), tot(5), [], 4, 3)) {
      if (stuk.soort === "regels") expect(stuk.items.flat().some((i) => i.gericht)).toBe(false);
    }
  });

  it("alleen les 1: de kaarten krijgen de spatiebalk erbij, zoals in les 1 zelf", () => {
    const plan = maakPlan(keuze({ bron: "alles", soort: "toetsen" }), tot(1), LESSEN, [])!;
    expect(plan.kaartToetsen).toEqual(["f", "j", " "]);
  });

  it("geeft elke beurt andere stukken", () => {
    const a = stukken(keuze({ bron: "alles", soort: "woorden" }), tot(5), [], 2, 1);
    const b = stukken(keuze({ bron: "alles", soort: "woorden" }), tot(5), [], 2, 2);
    expect(a).not.toEqual(b);
  });
});
