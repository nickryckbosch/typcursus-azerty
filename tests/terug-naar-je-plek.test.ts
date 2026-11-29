// @vitest-environment jsdom
//
// Terug naar je plek (docs/opdrachten/2026-11-29-terug-naar-je-plek.md;
// docs/beslissingen.md, 12w): een opdracht van een zin, de hulpzin met "Dan
// terug naar ...", vaste eerste kaarten, en een rand op de toets in de
// woonkamer na een juiste letter van de zolder of de kelder.

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { LESSEN } from "../src/content";
import type { Les, ZoekToetsBlok } from "../src/content/types";
import { ALLE_TOETSEN, terugNaar, thuistoets, toetsVoorTeken, type Vinger } from "../src/logica/indeling";
import { zoekReeks } from "../src/logica/reeksen";
import { nieuweVoortgang } from "../src/logica/voortgang";
import { lesScherm } from "../src/schermen/les";
import { hulpzin } from "../src/weergave/hulpzin";

function toeval(zaad = 1) {
  let s = zaad;
  return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
}

const zoekBlok = (les: Les) => les.online.find((b): b is ZoekToetsBlok => b.type === "zoek-toets");
const lesMet = (id: number) => LESSEN.find((l) => l.id === id)!;
const toets = (teken: string) => toetsVoorTeken(teken)!.toets;

describe("de plek van een vinger", () => {
  it("is zijn toets in de woonkamer; voor een wijsvinger de toets met het bultje", () => {
    const plekken: [Vinger, string][] = [
      ["linkerpink", "q"],
      ["linkerring", "s"],
      ["linkermiddel", "d"],
      ["linkerwijs", "f"],
      ["rechterwijs", "j"],
      ["rechtermiddel", "k"],
      ["rechterring", "l"],
      ["rechterpink", "m"],
    ];
    for (const [vinger, letter] of plekken) expect(thuistoets(vinger)?.basis, vinger).toBe(letter);
    expect(thuistoets("duim")).toBeUndefined();
  });

  it("terug moet alleen wie zijn plek verliet", () => {
    for (const letter of "qsdfjklm ") expect(terugNaar(toets(letter)), letter).toBeUndefined();
    expect(terugNaar(toets("e"))?.basis).toBe("d");
    expect(terugNaar(toets("i"))?.basis).toBe("k");
    expect(terugNaar(toets("c"))?.basis).toBe("d");
    expect(terugNaar(toets("g"))?.basis).toBe("f");
    expect(terugNaar(toets("h"))?.basis).toBe("j");
    // Elke toets van de zolder en de kelder gaat terug naar de woonkamer, met dezelfde vinger.
    for (const t of ALLE_TOETSEN.filter((x) => x.rij === "zolder" || x.rij === "kelder")) {
      const plek = terugNaar(t);
      expect(plek?.rij, t.basis).toBe("woonkamer");
      expect(plek?.vinger, t.basis).toBe(t.vinger);
    }
  });
});

describe("de hulpzin", () => {
  it("zegt bij een letter van de woonkamer alleen welke vinger typt", () => {
    expect(hulpzin("d")).toBe("Typ de d met je linkermiddelvinger");
    expect(hulpzin("f")).toBe("Typ de f met je linkerwijsvinger");
    expect(hulpzin("j")).toBe("Typ de j met je rechterwijsvinger");
    expect(hulpzin(" ")).toBe("Druk de spatiebalk in met je duim");
    for (const letter of "qsdfjklm ") expect(hulpzin(letter), letter).not.toContain("terug");
  });

  it("zegt bij de zolder en de kelder naar welke toets de vinger terug moet", () => {
    expect(hulpzin("e")).toBe("Typ de e met je linkermiddelvinger. Dan terug naar de d.");
    expect(hulpzin("i")).toBe("Typ de i met je rechtermiddelvinger. Dan terug naar de k.");
    expect(hulpzin("a")).toBe("Typ de a met je linkerpink. Dan terug naar de q.");
    expect(hulpzin("z")).toBe("Typ de z met je linkerringvinger. Dan terug naar de s.");
    expect(hulpzin("o")).toBe("Typ de o met je rechterringvinger. Dan terug naar de l.");
    expect(hulpzin("p")).toBe("Typ de p met je rechterpink. Dan terug naar de m.");
    expect(hulpzin("c")).toBe("Typ de c met je linkermiddelvinger. Dan terug naar de d.");
    expect(hulpzin("x")).toBe("Typ de x met je linkerringvinger. Dan terug naar de s.");
  });

  it("stuurt een wijsvinger terug naar het bultje", () => {
    expect(hulpzin("g")).toBe("Typ de g met je linkerwijsvinger. Dan terug naar het bultje.");
    expect(hulpzin("h")).toBe("Typ de h met je rechterwijsvinger. Dan terug naar het bultje.");
    for (const letter of "rtvbyun") expect(hulpzin(letter), letter).toMatch(/wijsvinger\. Dan terug naar het bultje\.$/);
  });

  it("past in elke les op een regel: hoogstens twee korte zinnen", () => {
    for (const les of LESSEN) {
      for (const letter of les.geleerdeToetsen) expect(hulpzin(letter).length, `les ${les.id}: ${letter}`).toBeLessThanOrEqual(70);
    }
  });

  it("verandert niets in les 1 (stopregel)", () => {
    for (const letter of lesMet(1).geleerdeToetsen) expect(hulpzin(letter)).not.toContain("terug");
  });
});

describe("de vaste eerste kaarten", () => {
  it("komen eerst, daarna willekeurig tot het aantal, nooit twee keer dezelfde na elkaar", () => {
    const begin = [..."dedededkikikik"];
    for (let z = 1; z < 60; z++) {
      const r = zoekReeks(["e", "i", "d", "k", "f", "j"], ["e", "i"], 24, toeval(z), begin);
      expect(r).toHaveLength(24);
      expect(r.slice(0, 14)).toEqual(begin);
      for (let i = 1; i < r.length; i++) expect(r[i], `zaad ${z}, kaart ${i}`).not.toBe(r[i - 1]);
    }
  });

  it("zonder begin blijft de reeks zoals ze was", () => {
    expect(zoekReeks(["d", "k"], undefined, 12, toeval(4))).toEqual(zoekReeks(["d", "k"], undefined, 12, toeval(4), []));
  });

  it("les 3 en 5: twee reeksen van zeven die eindigen op de toets in de woonkamer", () => {
    expect(zoekBlok(lesMet(3))?.begin?.join("")).toBe("dedededkikikik");
    expect(zoekBlok(lesMet(5))?.begin?.join("")).toBe("fgfgfgfjhjhjhj");
    for (const id of [3, 5]) {
      const blok = zoekBlok(lesMet(id))!;
      const begin = blok.begin!;
      expect(blok.aantal).toBe(24);
      expect(begin).toHaveLength(14);
      for (const reeks of [begin.slice(0, 7), begin.slice(7)]) {
        const laatste = toets(reeks[6]);
        // De laatste kaart is de plek van de vinger: de laatste beweging is de terugkeer.
        expect(terugNaar(laatste), `les ${id}: ${reeks.join("")}`).toBeUndefined();
        // Een vinger per reeks, afwisselend weg en terug.
        for (const letter of reeks) expect(toets(letter).vinger).toBe(laatste.vinger);
        for (let i = 0; i < 7; i++) expect(terugNaar(toets(reeks[i])) === undefined, `${reeks.join("")} kaart ${i}`).toBe(i % 2 === 0);
      }
    }
  });

  it("elke vaste kaart is een toets van het blok, en nooit twee keer dezelfde na elkaar", () => {
    for (const les of LESSEN) {
      for (const blok of les.online) {
        if (blok.type !== "zoek-toets" || !blok.begin) continue;
        expect(blok.begin.length, `les ${les.id}`).toBeLessThan(blok.aantal);
        blok.begin.forEach((letter, i) => {
          expect(blok.toetsen, `les ${les.id}: ${letter}`).toContain(letter);
          if (i > 0) expect(letter).not.toBe(blok.begin![i - 1]);
        });
      }
    }
  });

  it("les 1, 2 en 4 hebben geen vaste kaarten: daar verlaat geen vinger zijn plek", () => {
    for (const id of [1, 2, 4]) expect(zoekBlok(lesMet(id))?.begin, `les ${id}`).toBeUndefined();
  });
});

describe("de opdracht bovenaan", () => {
  it('is in "Zoek de toets" van les 2 tot 5 een zin, overal dezelfde', () => {
    for (const id of [2, 3, 4, 5]) expect(zoekBlok(lesMet(id))?.tekst, `les ${id}`).toBe("Druk op de letter die je ziet.");
  });
});

describe('"Zoek de toets" op het lesscherm', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
    document.body.replaceChildren();
  });

  function start(id: number) {
    const les = lesMet(id);
    const app = { voortgang: nieuweVoortgang(), lessen: LESSEN, bewaar() {}, naarStart() {}, naarLeerkracht() {} };
    const wortel = document.createElement("div");
    document.body.append(wortel);
    const index = les.online.findIndex((b) => b.type === "zoek-toets");
    const scherm = lesScherm(app as never, les, wortel, { startBlok: index });
    const druk = (letter: string) => scherm.opToets?.(new KeyboardEvent("keydown", { key: letter, code: toets(letter).code }));
    const kaart = () => wortel.querySelector(".grote-toets span")?.textContent ?? "";
    const hulp = () => wortel.querySelector(".hulpregel")?.textContent ?? "";
    const toetsEl = (letter: string) => wortel.querySelector(`[data-code="${toets(letter).code}"]`)!;
    const titel = () => wortel.querySelector(".kop-titel")?.textContent ?? "";
    return { app, wortel, scherm, druk, kaart, hulp, toetsEl, titel };
  }

  it("de hulpzin staat tussen de kaart en het toetsenbord", () => {
    const { wortel, scherm } = start(3);
    const delen = [...wortel.querySelector(".scherm-les")!.children].map((e) => e.className);
    const podium = delen.findIndex((k) => k.includes("podium"));
    expect(delen[podium + 1]).toContain("hulpregel");
    expect(delen[podium + 2]).toContain("typzone");
    expect(wortel.querySelector(".typzone .hulpregel")).toBeNull();
    scherm.opruimen?.();
  });

  it("les 3 begint met d e d e d e d en zegt alleen bij de e waar de vinger naartoe terug moet", () => {
    const { scherm, druk, kaart, hulp } = start(3);
    expect(kaart()).toBe("d");
    expect(hulp()).toBe("Typ de d met je linkermiddelvinger");
    druk("d");
    expect(kaart()).toBe("e");
    expect(hulp()).toBe("Typ de e met je linkermiddelvinger. Dan terug naar de d.");
    scherm.opruimen?.();
  });

  it("na een juiste letter van de zolder krijgt de toets in de woonkamer een halve seconde een rand", () => {
    const { scherm, druk, toetsEl } = start(3);
    druk("d");
    // Een letter van de woonkamer: geen rand.
    expect(toetsEl("d").classList.contains("plek")).toBe(false);
    druk("x"); // fout: geen rand
    expect(toetsEl("d").classList.contains("plek")).toBe(false);
    druk("e");
    expect(toetsEl("d").classList.contains("plek")).toBe(true);
    expect(toetsEl("e").classList.contains("plek")).toBe(false);
    vi.advanceTimersByTime(499);
    expect(toetsEl("d").classList.contains("plek")).toBe(true);
    vi.advanceTimersByTime(1);
    expect(toetsEl("d").classList.contains("plek")).toBe(false);
    scherm.opruimen?.();
  });

  it("les 5: na de g krijgt de f (het bultje) de rand", () => {
    const { scherm, druk, hulp, toetsEl } = start(5);
    druk("f");
    expect(hulp()).toBe("Typ de g met je linkerwijsvinger. Dan terug naar het bultje.");
    druk("g");
    expect(toetsEl("f").classList.contains("plek")).toBe(true);
    scherm.opruimen?.();
  });

  it("les 2 en 4: geen rand, want geen vinger verlaat zijn plek (les 4: alleen bij de e en de i)", () => {
    const { wortel, scherm, druk, kaart } = start(2);
    for (let i = 0; i < 19; i++) {
      druk(kaart());
      expect(wortel.querySelector(".toets.plek")).toBeNull();
    }
    scherm.opruimen?.();
  });

  it("een aanslag gaat nooit verloren, ook niet tijdens het oplichten", () => {
    for (const id of [3, 5]) {
      const { app, scherm, druk, kaart, titel } = start(id);
      const begin = zoekBlok(lesMet(id))!.begin!;
      const kop = titel();
      const gezien: string[] = [];
      // 24 kaarten zonder een milliseconde te wachten: elke toets telt meteen.
      for (let i = 0; i < 24; i++) {
        expect(titel(), `les ${id}, kaart ${i}`).toBe(kop);
        const letter = kaart();
        gezien.push(letter);
        druk(letter);
      }
      expect(gezien.slice(0, 14)).toEqual(begin);
      // Na de 24ste toets is het blok klaar en staat het volgende blok er.
      expect(titel()).not.toBe(kop);
      const poging = app.voortgang.metingen.at(-1)!;
      expect(poging.blok).toBe("zoek-toets");
      expect(poging.posities).toBe(24);
      expect(poging.meteenJuist).toBe(24);
      scherm.opruimen?.();
      document.body.replaceChildren();
    }
  });
});
