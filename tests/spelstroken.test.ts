// @vitest-environment jsdom
//
// De spelstroken met prent van les 3 en 5 (projectdocument 57; docs/beslissingen.md, 40),
// en wat voor alle stroken met prent geldt: het decor is een prent, de hond is een
// prent, er staat geen tekst in de strook, en de stukken liggen op vaste plekken.

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { LESSEN } from "../src/content";
import type { Blok, Les, SpelBlok } from "../src/content/types";
import type { BlokContext, BlokInstantie } from "../src/blokken/context";
import { blokFunctie, titelVan } from "../src/blokken";
import { toetsVoorTeken } from "../src/logica/indeling";
import type { TypOefening } from "../src/logica/typen";
import { nieuweVoortgang } from "../src/logica/voortgang";
import { SPELLEN } from "../src/spellen";
import { DIJK_PLEKKEN, dijkStrook, plaatsVanKei } from "../src/spellen/dijk-strook";
import { TUIN_PLEKKEN, plaatsVanTegel, tuinStrook } from "../src/spellen/tuin-strook";
import { DECOR, VEILIG, VOORAAN, ZIJKANT, stukkenVoor } from "../src/spellen/strook-basis";
import { WOORDSPEL } from "../src/spellen/woordspel";

const les = (id: number) => LESSEN.find((l) => l.id === id)!;
const spelVan = (l: Les) => l.online.find((b): b is SpelBlok => b.type === "spel")!;
const tel = (e: Element, kies: string) => e.querySelectorAll(kies).length;

describe("les 2 tot 5: elk spel heeft zijn eigen strook", () => {
  it("geen enkel spel toont nog de strook van de beek, behalve de beek zelf (les 1)", () => {
    expect(LESSEN.filter((l) => l.id >= 1 && l.id <= 5).map((l) => spelVan(l).spel)).toEqual(["beek", "overgooien", "dijk", "slee", "hond"]);
    for (const l of LESSEN.filter((x) => x.id >= 1)) {
      const spel = spelVan(l);
      expect(SPELLEN[spel.spel], `les ${l.id}`).toBeDefined();
      expect(titelVan(spel)).toBe(spel.titel);
    }
    expect(new Set(LESSEN.filter((l) => l.id >= 1 && l.id <= 12).map((l) => SPELLEN[spelVan(l).spel])).size).toBe(12);
  });

  it("de doelzin past bij de strook: tien keien, twaalf tegels", () => {
    expect(spelVan(les(3)).doel).toContain("tien keien");
    expect(spelVan(les(5)).doel).toContain("twaalf tegels");
    expect(spelVan(les(5)).doel).not.toContain("pootafdruk");
    expect(DIJK_PLEKKEN).toBe(10);
    expect(TUIN_PLEKKEN).toBe(12);
  });
});

describe("de stroken van les 3 en 5", () => {
  const stroken = [
    { naam: "dijk", maak: dijkStrook, plaats: plaatsVanKei, n: DIJK_PLEKKEN, hond: false },
    { naam: "tuin", maak: tuinStrook, plaats: plaatsVanTegel, n: TUIN_PLEKKEN, hond: true },
  ];

  it("drie lagen: de prent, de stukken, en Fien en Jef; de hond pas vanaf les 5", () => {
    for (const s of stroken) {
      const { element } = s.maak(50);
      const lagen = [...element.children];
      expect(lagen).toHaveLength(3);
      expect(lagen[0].tagName).toBe("image");
      expect(lagen[0].classList.contains("strook-decor")).toBe(true);
      expect(lagen[2].querySelector(".strook-fien")).not.toBeNull();
      expect(lagen[2].querySelector(".strook-jef")).not.toBeNull();
      expect(lagen[2].querySelector(".strook-hond") !== null, s.naam).toBe(s.hond);
      expect(element.textContent).toBe("");
      expect(element.getAttribute("aria-label")!.length).toBeGreaterThan(20);
    }
  });

  it("de stukken liggen in de veilige zone, van links naar rechts, en er komt er een bij om de aantal/plekken tekens", () => {
    for (const s of stroken) {
      for (let i = 0; i < s.n; i++) {
        const p = s.plaats(i);
        expect(p.y - p.r).toBeGreaterThanOrEqual(VEILIG.boven);
        // de keien liggen in de veilige zone; de tegels liggen plat op het gras, op de hoogte van de voeten (projectdocument 71, N6)
        expect(p.y + p.r, `${s.naam} ${i}`).toBeLessThanOrEqual(s.naam === "tuin" ? VOORAAN : VEILIG.onder);
        expect(p.x - p.r).toBeGreaterThanOrEqual(ZIJKANT);
        expect(p.x + p.r).toBeLessThanOrEqual(DECOR.breedte - ZIJKANT);
        if (i > 0) expect(p.x).toBeGreaterThan(s.plaats(i - 1).x);
      }
      const strook = s.maak(45);
      for (let gedaan = 0; gedaan < 45; gedaan++) {
        strook.zet(gedaan);
        expect(tel(strook.element, ".strook-stuk")).toBe(stukkenVoor(gedaan, 45, s.n));
      }
      strook.toonEinde();
      expect(tel(strook.element, ".strook-stuk")).toBe(s.n);
      expect(strook.element.dataset.einde).toBe("ja");
    }
  });

  it("de tuin: de hond snuffelt eerst, op het einde zit hij", () => {
    const strook = tuinStrook(30);
    const href = () => strook.element.querySelector(".strook-hond")!.getAttribute("href")!;
    expect(href()).toContain("snuffelend");
    strook.toonEinde();
    expect(href()).toContain("zittend");
  });
});

// ---------------------------------------------------------------- de spellen spelen

const TUSSENTIJD = 30;

function maakContext(l: Les) {
  const podium = document.createElement("main");
  document.body.replaceChildren(podium);
  const regels: TypOefening[] = [];
  let volgende = 0;
  let fouten = 0;
  const ctx: BlokContext = {
    app: { voortgang: nieuweVoortgang(), bewaar() {}, lessen: LESSEN } as unknown as BlokContext["app"],
    les: l,
    podium,
    toetsenbord: { element: document.createElement("div"), markeer() {}, flits() {}, lichtOp() {}, doof() {}, lichtRijOp() {}, toonEnter() {}, benadruk() {}, toonHuis() {}, toonRij() {} } as unknown as BlokContext["toetsenbord"],
    handen: { toon() {}, benadruk() {} } as unknown as BlokContext["handen"],
    toonHulp() {},
    toonFout: () => void fouten++,
    toonHulpzin() {},
    hulpAltijd: true,
    hulpNaMs: 3000,
    extra: false,
    blokNummer: () => 0,
    zeg() {},
    volgende: () => void volgende++,
    gaNaar() {},
    indexVan: () => 0,
    bewaarPoging: (r) => {
      regels.push(...r);
      return 1;
    },
    toonToetsenbord() {},
    naastToetsenbord() {},
    later: (fn, ms) => void setTimeout(fn, ms),
    sessie: {},
  };
  return { ctx, podium, aanslagen: () => regels.flatMap((r) => r.aanslagen), regels: () => regels, aantalVolgende: () => volgende, aantalFouten: () => fouten };
}

function druk(blok: BlokInstantie, teken: string): void {
  const code = toetsVoorTeken(teken)?.toets.code ?? "";
  blok.opToets?.({ key: teken, code, repeat: false, ctrlKey: false, altKey: false, metaKey: false } as KeyboardEvent);
  vi.advanceTimersByTime(TUSSENTIJD);
}

const cursor = (podium: HTMLElement) => {
  const teken = podium.querySelector(".spel-regel .cursor")!.textContent!;
  return teken === " " ? " " : teken;
};
const bezig = (podium: HTMLElement) => podium.querySelector(".spel-slot")!.classList.contains("onzichtbaar");

describe("de spellen van les 3 en 5: tot het einde, zonder een toets te verliezen", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  for (const [id, naam] of [[3, "dijk"], [5, "tuin"]] as const) {
    it(`les ${id} (${naam})`, () => {
      const l = les(id);
      const blok = spelVan(l);
      expect(SPELLEN[blok.spel]).toBeDefined();
      const { ctx, podium, aanslagen, regels } = maakContext(l);
      const inst = blokFunctie(blok as Blok)!(blok as Blok, ctx);
      expect(podium.querySelector(".strook")!.classList.contains(`${naam}-strook`)).toBe(true);
      expect(podium.querySelector(".spel-doel")!.textContent).toBe(blok.doel);
      // de opdracht zegt "de woorden": er staan er twee op een regel (projectdocument 71, N5)
      expect(podium.querySelector(".opdracht-tekst")!.textContent).toBe("Typ de woorden die je ziet.");
      let getypt = 0;
      let woorden = 0;
      while (bezig(podium)) {
        const teken = cursor(podium);
        druk(inst, teken);
        if (teken === " ") woorden++;
        getypt++;
        // de strook telt woorden: een stap pas na de spatie na een woord (projectdocument 71, N4)
        expect(Number((podium.querySelector(".strook") as SVGSVGElement).dataset.stap)).toBe(woorden);
        expect(getypt).toBeLessThan(200);
      }
      expect(woorden).toBe(10);
      expect(regels()).toHaveLength(WOORDSPEL.regels);
      expect(aanslagen()).toHaveLength(getypt);
      expect(aanslagen().every((a) => a.juist)).toBe(true);
      expect((podium.querySelector(".strook") as SVGSVGElement).dataset.einde).toBe("ja");
    });
  }
});
