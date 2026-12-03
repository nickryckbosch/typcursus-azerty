// @vitest-environment jsdom
//
// De spelletjes na het nalopen van de lessen (docs/beslissingen.md, 51;
// projectdocument 71, N3 tot N5):
// - N3: geen witte vorm voor de volgende plek, in geen enkel spel;
// - N4: in de woordspelletjes (les 3, 5 en 7 tot 13) komt een stuk pas na de
//   spatie na een woord: na w van de 10 woorden floor(w x plekken / 10);
//   les 1 (een steen per toets), les 2, les 4 (de slee) en les 6 (het laken) blijven;
// - N5: "Typ de woorden die je ziet." waar er twee woorden op een regel staan.

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { LESSEN } from "../src/content";
import type { Blok, Les, SpelBlok } from "../src/content/types";
import type { BlokContext, BlokInstantie } from "../src/blokken/context";
import { blokFunctie } from "../src/blokken";
import { toetsVoorTeken } from "../src/logica/indeling";
import { nieuweVoortgang } from "../src/logica/voortgang";
import * as basis from "../src/spellen/strook-basis";
import { stukkenVoor } from "../src/spellen/strook-basis";
import { woordenAf, woordenIn } from "../src/spellen/typspel";
import { DIJK_PLEKKEN } from "../src/spellen/dijk-strook";
import { TUIN_PLEKKEN } from "../src/spellen/tuin-strook";

const les = (id: number) => LESSEN.find((l) => l.id === id)!;
const spelVan = (l: Les) => l.online.find((b): b is SpelBlok => b.type === "spel")!;

function maakContext(l: Les) {
  const podium = document.createElement("main");
  document.body.replaceChildren(podium);
  const ctx = {
    app: { voortgang: nieuweVoortgang(), bewaar() {}, lessen: LESSEN },
    les: l,
    podium,
    toetsenbord: { element: document.createElement("div"), markeer() {}, flits() {}, lichtOp() {}, doof() {}, lichtRijOp() {}, toonEnter() {}, benadruk() {}, toonHuis() {}, toonRij() {} },
    handen: { toon() {}, benadruk() {} },
    toonHulp() {},
    toonFout() {},
    toonHulpzin() {},
    hulpAltijd: true,
    hulpNaMs: 3000,
    extra: false,
    blokNummer: () => 0,
    zeg() {},
    volgende() {},
    gaNaar() {},
    indexVan: () => 0,
    bewaarPoging: () => 1,
    toonToetsenbord() {},
    naastToetsenbord() {},
    later: (fn: () => void, ms: number) => void setTimeout(fn, ms),
    sessie: {},
  } as unknown as BlokContext;
  return { ctx, podium };
}

function druk(blok: BlokInstantie, teken: string): void {
  const code = toetsVoorTeken(teken)?.toets.code ?? "";
  blok.opToets?.({ key: teken, code, repeat: false, ctrlKey: false, altKey: false, metaKey: false } as KeyboardEvent);
  vi.advanceTimersByTime(30);
}
const cursor = (podium: HTMLElement) => {
  const teken = podium.querySelector(".spel-regel .cursor")!.textContent!;
  return teken === " " ? " " : teken;
};
const bezig = (podium: HTMLElement) => podium.querySelector(".spel-slot")!.classList.contains("onzichtbaar");
const stukken = (podium: HTMLElement) => podium.querySelectorAll(".strook .strook-stuk").length;

beforeEach(() => vi.useFakeTimers());
afterEach(() => {
  vi.useRealTimers();
  document.body.replaceChildren();
});

describe("N4: een stuk komt pas na het woord", () => {
  it("woordenAf telt een woord pas mee na zijn spatie", () => {
    const regels = ["ik fee ", "de vos "];
    expect(woordenIn("ik fee ")).toBe(2);
    expect([0, 1, 2, 3, 4, 5, 6, 7].map((p) => woordenAf(regels, 0, p))).toEqual([0, 0, 0, 1, 1, 1, 1, 2]);
    expect(woordenAf(regels, 1, 0)).toBe(2);
    expect(woordenAf(regels, 1, 3)).toBe(3);
    expect(woordenAf(regels, 2, 0)).toBe(4);
    // een regel zonder spatie op het einde: het laatste woord telt als de rij af is
    expect(woordenAf(["ik fee", "de vos"], 1, 0)).toBe(2);
  });

  it("na w van de 10 woorden liggen er floor(w x plekken / 10) stukken, op het einde allemaal", () => {
    for (const plekken of [5, 7, 10, 12, 15, 24]) {
      expect(stukkenVoor(0, 10, plekken)).toBe(0);
      expect(stukkenVoor(10, 10, plekken)).toBe(plekken);
      for (let w = 0; w <= 10; w++) expect(stukkenVoor(w, 10, plekken)).toBe(Math.floor((w * plekken) / 10));
    }
  });

  // les 3 (dijk), 5 (tuin), 7 (appels), 8 (markt), 9 (lichtjes), 10 (molen), 11 (vijver), 12 (boerderij), 13 (wegwijzer)
  for (const id of [3, 5, 7, 8, 9, 10, 11, 12, 13]) {
    it(`les ${id}: nooit een stuk midden in een woord; tien woorden geven alle plekken`, () => {
      const l = les(id);
      const blok = spelVan(l);
      const { ctx, podium } = maakContext(l);
      const inst = blokFunctie(blok as Blok)!(blok as Blok, ctx);
      let woorden = 0;
      let vorige = 0;
      const plekken = podium.querySelectorAll(".strook .strook-stuk, .strook .strook-plek-later").length;
      while (bezig(podium)) {
        const teken = cursor(podium);
        druk(inst, teken);
        const nu = stukken(podium);
        if (teken === " ") {
          woorden++;
          expect(nu, `les ${id}, na woord ${woorden}`).toBe(woorden < 10 ? Math.floor((woorden * plekken) / 10) : plekken);
        } else {
          // een letter: er verandert niets in de strook
          expect(nu, `les ${id}, letter "${teken}" na woord ${woorden}`).toBe(vorige);
        }
        vorige = nu;
      }
      expect(woorden).toBe(10);
      expect(stukken(podium)).toBe(plekken);
    });
  }

  it("de stroken van les 3 en 5: tien keien (een per woord) en twaalf tegels", () => {
    expect(DIJK_PLEKKEN).toBe(10);
    expect(TUIN_PLEKKEN).toBe(12);
  });

  it("les 1 telt nog per toets (een steen per toets, ook de spatie), les 6 (het laken) ook", () => {
    for (const id of [1, 6]) {
      const l = les(id);
      const blok = spelVan(l);
      const { ctx, podium } = maakContext(l);
      const inst = blokFunctie(blok as Blok)!(blok as Blok, ctx);
      const eerste = cursor(podium);
      druk(inst, eerste);
      expect(eerste).not.toBe(" ");
      // na een letter is de strook al een stap verder
      const stap = Number((podium.querySelector(".strook, svg") as SVGSVGElement).dataset.stap ?? "1");
      if (id === 1) expect(podium.querySelectorAll(".beek-steen")).toHaveLength(1);
      else expect(stap).toBe(1);
    }
  });
});

describe("N3: geen witte vorm voor de volgende plek", () => {
  it("de witte vorm bestaat niet meer", () => {
    expect("PLEK_NU" in basis).toBe(false);
  });

  it("in geen enkel spel: bij de start en midden in het spel staat er geen witte vorm in de strook", () => {
    for (const l of LESSEN.filter((x) => x.id >= 1)) {
      const blok = spelVan(l);
      const { ctx, podium } = maakContext(l);
      const inst = blokFunctie(blok as Blok)!(blok as Blok, ctx);
      const strook = () => podium.querySelector("svg")!.innerHTML;
      expect(strook(), `les ${l.id}`).not.toContain("#ffffff");
      expect(podium.querySelectorAll(".strook-plek-nu, .beek-plek-nu, .is-nu"), `les ${l.id}`).toHaveLength(0);
      for (let i = 0; i < 8 && bezig(podium); i++) druk(inst, cursor(podium));
      expect(strook(), `les ${l.id}`).not.toContain("#ffffff");
      expect(podium.querySelectorAll(".strook-plek-nu, .beek-plek-nu, .is-nu"), `les ${l.id}`).toHaveLength(0);
    }
  });
});

describe("N5: de opdracht klopt met wat het kind ziet", () => {
  it("les 3 en 5: twee woorden per regel, dus \"Typ de woorden die je ziet.\"", () => {
    for (const id of [3, 5]) expect(spelVan(les(id)).tekst).toBe("Typ de woorden die je ziet.");
  });

  it("les 4 (de slee): een woord per regel, dus \"Typ het woord dat je ziet.\"", () => {
    const l = les(4);
    const blok = spelVan(l);
    expect(blok.tekst).toBe("Typ het woord dat je ziet.");
    const { ctx, podium } = maakContext(l);
    blokFunctie(blok as Blok)!(blok as Blok, ctx);
    const regel = podium.querySelector(".spel-regel")!.textContent!.replace(/ /g, " ").trim();
    expect(regel.split(" ")).toHaveLength(1);
  });
});
