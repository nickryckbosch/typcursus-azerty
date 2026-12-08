// @vitest-environment jsdom
//
// Projectdocument 100, wijziging 2 (docs/beslissingen.md, punt 65):
// in les 3 tot 13 begint een beurt "Extra" bij een les met een regel reeksjes
// van die les (een van de regels van Oefenregels 1, behalve de laatste: die
// heeft woorden). Daarna komen de 4 samengestelde regels. Samen 5.
// Les 1, 2 en 14 tot 16: geen extra regel. De oefenpagina verandert niet.

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { LESSEN } from "../src/content";
import type { Les, ReeksBlok } from "../src/content/types";
import "../src/blokken";
import { EXTRA, maakExtraRegels, reeksjesRegels, regelsVanExtraBeurt } from "../src/logica/extraoefenen";
import { controleerRegel } from "../src/logica/regelcheck";
import type { Toeval } from "../src/logica/reeksen";
import { lesVoortgang, nieuweVoortgang, type Voortgang } from "../src/logica/voortgang";
import { lesScherm } from "../src/schermen/les";

/** Een voorspelbare toevalsfunctie (mulberry32), zoals in tests/extraoefenen.test.ts. */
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
const vroegere = (id: number): Les[] => LESSEN.filter((l) => l.id < id);
/** Oefenregels 1: het eerste blok "reeks" van de les. */
const oefenregels1 = (id: number): string[] => les(id).online.find((b): b is ReeksBlok => b.type === "reeks")!.regels;
const MET_REEKSJES = [3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13];
const ZONDER_REEKSJES = [1, 2, 14, 15, 16];
const BEURTEN = 100;

describe("een beurt \"Extra\" begint met een regel reeksjes (projectdocument 100)", () => {
  it("de regels reeksjes van een les: Oefenregels 1 zonder de laatste regel (die heeft woorden)", () => {
    for (const id of MET_REEKSJES) {
      const regels = oefenregels1(id);
      expect(reeksjesRegels(les(id)), `les ${id}`).toEqual(regels.slice(0, -1));
      expect(reeksjesRegels(les(id)).length, `les ${id}`).toBeGreaterThanOrEqual(3);
      expect(reeksjesRegels(les(id)), `les ${id}`).not.toContain(regels.at(-1));
    }
    expect(reeksjesRegels(les(7))).toContain("jnj fbf jnj fbf");
    expect(reeksjesRegels(les(7))).toContain("jn fb nj bf jn fb");
    expect(reeksjesRegels(les(7))).toContain("nb bn nbn bnb nb bn");
    expect(reeksjesRegels(les(7))).not.toContain("een bij bed bel");
  });

  it("les 1, 2 en 14 tot 16 hebben geen regel reeksjes voor \"Extra\"", () => {
    for (const id of [0, ...ZONDER_REEKSJES]) expect(reeksjesRegels(les(id)), `les ${id}`).toEqual([]);
  });

  it("\"Extra\" bij les 7: 5 regels, en de eerste is een van de regels reeksjes van Oefenregels 1", () => {
    for (let zaad = 1; zaad <= BEURTEN; zaad++) {
      const regels = regelsVanExtraBeurt(les(7), vroegere(7), toeval(zaad));
      expect(regels, `zaad ${zaad}`).toHaveLength(5);
      expect(reeksjesRegels(les(7)), `zaad ${zaad}: "${regels[0]}"`).toContain(regels[0]);
    }
  });

  it("in les 3 tot 13: 5 regels, de eerste een regel reeksjes, daarna 4 samengestelde regels van 15 tot 25 tekens", () => {
    for (const id of MET_REEKSJES) {
      for (let zaad = 1; zaad <= BEURTEN; zaad++) {
        const regels = regelsVanExtraBeurt(les(id), vroegere(id), toeval(zaad));
        expect(regels, `les ${id}, zaad ${zaad}`).toHaveLength(EXTRA.aantalRegels + 1);
        expect(reeksjesRegels(les(id)), `les ${id}: "${regels[0]}"`).toContain(regels[0]);
        for (const regel of regels.slice(1)) {
          expect(regel.length, `les ${id}: "${regel}"`).toBeGreaterThanOrEqual(EXTRA.minLengte);
          expect(regel.length, `les ${id}: "${regel}"`).toBeLessThanOrEqual(EXTRA.maxLengte);
        }
      }
    }
  });

  it("bij les 1, 2 en 14 tot 16 blijven het 4 regels, dezelfde als voordien", () => {
    for (const id of ZONDER_REEKSJES) {
      for (let zaad = 1; zaad <= 20; zaad++) {
        const regels = regelsVanExtraBeurt(les(id), vroegere(id), toeval(zaad));
        expect(regels, `les ${id}, zaad ${zaad}`).toHaveLength(EXTRA.aantalRegels);
        expect(regels, `les ${id}, zaad ${zaad}`).toEqual(maakExtraRegels(les(id), vroegere(id), toeval(zaad)));
      }
    }
  });

  it("elke regel voldoet aan de regelcontrole, ook de regel reeksjes", () => {
    for (const id of MET_REEKSJES) {
      for (let zaad = 1; zaad <= BEURTEN; zaad++) {
        for (const regel of regelsVanExtraBeurt(les(id), vroegere(id), toeval(zaad))) {
          expect(controleerRegel(regel, les(id).geleerdeToetsen), `les ${id}: "${regel}"`).toEqual({ ok: true });
        }
      }
    }
  });

  it("de regel is bij toeval gekozen: over veel beurten komt elke regel reeksjes van de les aan bod", () => {
    for (const id of MET_REEKSJES) {
      const gezien = new Set<string>();
      for (let zaad = 1; zaad <= 200; zaad++) gezien.add(regelsVanExtraBeurt(les(id), vroegere(id), toeval(zaad))[0]);
      expect([...gezien].sort(), `les ${id}`).toEqual([...reeksjesRegels(les(id))].sort());
    }
  });

  it("maakExtraRegels zelf is niet veranderd: 4 regels, zonder regel reeksjes", () => {
    for (let zaad = 1; zaad <= 50; zaad++) {
      const regels = maakExtraRegels(les(7), vroegere(7), toeval(zaad));
      expect(regels).toHaveLength(4);
    }
  });
});

// ---------- op het scherm ----------

let wortel: HTMLElement;
beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date(2026, 11, 8, 9, 0, 0));
  wortel = document.createElement("div");
  document.body.replaceChildren(wortel);
  // De kaarten en de regels van "Extra" zijn toeval: met een vast zaad doet de test altijd hetzelfde.
  vi.spyOn(Math, "random").mockImplementation(toeval(100));
});
afterEach(() => {
  vi.restoreAllMocks();
  vi.useRealTimers();
});

function gedaanTot(n: number): Voortgang {
  const v = nieuweVoortgang();
  v.instellingen.lessenOpenen = "90";
  for (const l of LESSEN) {
    if (l.id > n) continue;
    const lv = lesVoortgang(v, l.id);
    lv.afgewerkt = lv.eindeBereikt = lv.geopend = true;
  }
  return v;
}
function maakApp(voortgang: Voortgang) {
  return { voortgang, lessen: LESSEN, bewaar: vi.fn(), zetVoorlezen() {}, naarStart: vi.fn(), naarLes: vi.fn(), naarExtra: vi.fn(), naarOefenen: vi.fn(), naarOefenLetters: vi.fn(), naarLeerkracht: vi.fn() };
}
const toets = (key: string) => new KeyboardEvent("keydown", { key });
/** De regel die nu getypt wordt, of null als er geen typregel op het scherm staat. */
const typregel = (): string | null => {
  const regel = wortel.querySelector(".typregel");
  return regel ? [...regel.children].map((c) => (c.classList.contains("is-spatie") ? " " : c.textContent)).join("") : null;
};
function verwacht(): string | null {
  const cursor = wortel.querySelector(".typregel .cursor");
  if (cursor) return cursor.classList.contains("is-spatie") ? " " : cursor.textContent;
  const kaart = wortel.querySelector(".grote-toets");
  if (!kaart) return null;
  const spatie = kaart.querySelector<HTMLElement>(".spatiebalk-tekening");
  if (spatie && !spatie.hidden) return " ";
  return kaart.querySelector("span")?.textContent || null;
}

/** Doe een hele beurt "Extra" bij een les, foutloos; geeft de regels in de volgorde waarin ze getypt werden. */
function doeExtra(v: Voortgang, lesId: number): string[] {
  const scherm = lesScherm(maakApp(v) as never, les(lesId), wortel, { extra: true });
  const regels: string[] = [];
  for (let i = 0; i < 1500 && !wortel.querySelector(".blok-extra-einde"); i++) {
    vi.advanceTimersByTime(300);
    // Een nieuwe regel: de cursor staat op het eerste teken. Na de juiste toets staat hij er niet meer.
    if (wortel.querySelector(".typregel")?.firstElementChild?.classList.contains("cursor")) regels.push(typregel()!);
    const c = verwacht();
    if (c === null) scherm.opToets?.(toets("Enter"));
    else scherm.opToets?.(toets(c));
  }
  expect(wortel.querySelector(".blok-extra-einde")).not.toBeNull();
  scherm.opruimen?.();
  wortel.replaceChildren();
  return regels;
}

describe("\"Extra\" bij een les op het scherm", () => {
  it("les 7: na de kaarten komen 5 regels, en de eerste is een regel reeksjes van de les", () => {
    const regels = doeExtra(gedaanTot(7), 7);
    expect(regels).toHaveLength(5);
    expect(reeksjesRegels(les(7))).toContain(regels[0]);
    for (const regel of regels.slice(1)) expect(oefenregels1(7).slice(0, -1)).not.toContain(regel);
  });

  it("les 1, 2 en 14: na de kaarten komen 4 regels", () => {
    for (const id of [1, 2, 14]) expect(doeExtra(gedaanTot(id), id), `les ${id}`).toHaveLength(4);
  });

  it("de metingen van de regel reeksjes tellen mee zoals die van de andere regels: een poging \"extra\" met de 5 regels", () => {
    const v = gedaanTot(7);
    const regels = doeExtra(v, 7);
    expect(v.metingen.every((m) => m.blok === "extra" && m.les === 7)).toBe(true);
    // de laatste poging is die van het blok met de regels: elke positie van de 5 regels is geteld
    const poging = v.metingen.at(-1)!;
    expect(poging.posities).toBe(regels.join("").length);
    const telt = (teken: string) => regels.join("").split(teken).length - 1;
    for (const letter of ["n", "b", "j", "f"]) expect(poging.toetsen[letter]?.aantal ?? 0, letter).toBe(telt(letter));
    // de regel reeksjes alleen al heeft minstens 4 keer een nieuwe letter
    expect(telt("n") + telt("b")).toBeGreaterThanOrEqual(4);
  });

  it("de beurt telt nog altijd als een beurt \"extra\" van 4 minuten (10 kaarten en de regels)", () => {
    const v = gedaanTot(7);
    doeExtra(v, 7);
    expect(v.beurten.at(-1)).toMatchObject({ bron: "extra", lessen: [7], af: true, geplandMin: 4 });
  });
});
