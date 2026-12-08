// @vitest-environment jsdom
//
// "Minder beweging" (Nick, 5 december 2026; projectdocument 93, keuze 22;
// docs/beslissingen.md, punt 60 en 63; docs/stijlgids.md, deel 1): vraagt het
// toestel om minder beweging (prefers-reduced-motion), dan beweegt er niets en
// klinkt er geen stempelklank. Geen knop in de app.
//
// Drie dingen houdt deze test bij:
// 1. de stijl: een vangnet dat elke animatie en overgang uitzet, en de lijst van
//    wat er vandaag beweegt (komt er iets bij, dan hoort het in de stijlgids);
// 2. de code: beweging die niet uit de stijl komt, vraagt het zelf na;
// 3. het stempelen en het toverspoor: geen beweging, geen klank.

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { LESSEN } from "../src/content";
import type { AfsluiterBlok } from "../src/content/types";
import "../src/blokken";
import { afsluiter } from "../src/blokken/afsluiter";
import { lesVoortgang, nieuweVoortgang } from "../src/logica/voortgang";
import { minderBeweging } from "../src/weergave/dom";
import { KLANK, rustigToestel, speelStempelklank, STEMPELKLANK } from "../src/weergave/klank";
import { maakSleutel, maakSpoor, SPOOR } from "../src/weergave/spoor";
import { alleRegels, beweegt, STIJL } from "./stijl";

const MINDER = "(prefers-reduced-motion: reduce)";
const BRONNEN = import.meta.glob("../src/**/*.ts", { query: "?raw", import: "default", eager: true }) as Record<string, string>;

/** Zet prefers-reduced-motion aan of uit voor jsdom (dat de vraag zelf niet kent). */
function toestel(minder: boolean): void {
  window.matchMedia = ((vraag: string) => ({ matches: minder && vraag === MINDER, media: vraag, addEventListener() {}, removeEventListener() {} })) as never;
}

afterEach(() => {
  // @ts-expect-error jsdom heeft geen matchMedia: terug naar de beginstand
  delete window.matchMedia;
  KLANK.minderBeweging = null;
  SPOOR.minderBeweging = null;
  document.body.replaceChildren();
});

describe("de stijl: met minder beweging loopt er geen animatie en geen overgang", () => {
  it("het vangnet staat als laatste regel in de stijl en geldt voor alles", () => {
    const laatste = alleRegels()[alleRegels().length - 1];
    expect(laatste.media).toBe(MINDER);
    expect(laatste.selectors).toEqual(["*", "*::before", "*::after"]);
    const inhoud = laatste.inhoud.replace(/\s+/g, " ");
    expect(inhoud).toContain("animation: none !important;");
    expect(inhoud).toContain("transition: none !important;");
    expect(inhoud).toContain("scroll-behavior: auto !important;");
  });

  it("wat er vandaag beweegt, is deze lijst (docs/stijlgids.md, deel 1); iets nieuws hoort er eerst in de stijlgids bij", () => {
    const bewegend = alleRegels()
      .filter((r) => r.media !== MINDER && beweegt(r.inhoud) && !/(animation|transition)\s*:\s*none/.test(r.inhoud))
      .flatMap((r) => r.selectors)
      .sort();
    expect(bewegend).toEqual(
      [
        // verschijnen en aangaan, 180 ms
        ".zacht",
        ".voortgang-vulling",
        ".grote-toets span.verschijnt",
        ".lamp-glas",
        ".lamp-stralen",
        ".raam-glas",
        // de opwindsleutel op het wekscherm
        ".sleutel-rad",
        ".sleutel-gloed",
        ".sleutel.licht .sleutel-gloed",
        // het stempelen op het slotscherm van een les
        ".komt-neer .stempel-plek .stempel-gezet",
        ".komt-neer .stempel-plek .stempel-onder",
        ".komt-neer .stempel-plek:nth-child(1) > *",
        ".komt-neer .stempel-plek:nth-child(2) > *",
        ".komt-neer .stempel-plek:nth-child(3) > *",
      ].sort(),
    );
  });

  it("geen regel zet een beweging weer aan binnen minder beweging, en nergens staat een oneindige animatie", () => {
    for (const r of alleRegels().filter((x) => x.media === MINDER)) {
      for (const stuk of r.inhoud.split(";").filter((s) => /(animation|transition)[a-z-]*\s*:/.test(s))) {
        expect(stuk.replace(/\s+/g, " ").trim(), r.selectors.join(", ")).toMatch(/^(animation|transition): none( !important)?$/);
      }
    }
    expect(STIJL).not.toMatch(/infinite/);
    // elke animatie die bestaat, wordt gebruikt door een regel uit de lijst hierboven
    const namen = [...STIJL.matchAll(/@keyframes\s+([a-z-]+)/g)].map((m) => m[1]).sort();
    expect(namen).toEqual(["letter-verschijnt", "stempel-cirkel-weg", "stempel-neer"]);
  });

  it("zonder beweging klopt de eindstand: een stempel is zichtbaar en zijn stippelcirkel niet", () => {
    // De beginstand van de animatie (doorzichtig, groter) staat alleen in de sleutelbeelden, niet in de regel zelf.
    const gezet = alleRegels().filter((r) => r.selectors.some((s) => s.endsWith(".stempel-gezet")) && r.media === "");
    expect(gezet.map((r) => r.inhoud).join("")).not.toMatch(/opacity|scale/);
    const onder = alleRegels().find((r) => r.selectors.includes(".stempel-plek .stempel-onder"))!;
    expect(onder.inhoud.replace(/\s+/g, " ")).toContain("opacity: 0;");
  });
});

describe("de code: beweging die niet uit de stijl komt, vraagt het zelf na", () => {
  const met = (patroon: RegExp) =>
    Object.entries(BRONNEN)
      .filter(([, tekst]) => patroon.test(tekst.replace(/\/\/.*$/gm, "").replace(/\/\*[\s\S]*?\*\//g, "")))
      .map(([pad]) => pad.replace("../src/", ""))
      .sort();

  it("de test leest alle code", () => {
    expect(Object.keys(BRONNEN).length).toBeGreaterThan(40);
    expect(BRONNEN["../src/weergave/spoor.ts"]).toContain("requestAnimationFrame");
  });

  it("alleen het toverspoor beweegt beeld per beeld, en het vraagt eerst of er iets mag bewegen", () => {
    // passend.ts meet na het tekenen hoe breed een tekstballon is: dat is geen beweging.
    expect(met(/requestAnimationFrame/)).toEqual(["weergave/passend.ts", "weergave/spoor.ts"]);
    expect(BRONNEN["../src/weergave/spoor.ts"]).toMatch(/if \(minderBeweging\(\)\) return rondAf\(\);/);
  });

  it("nergens een animatie uit de code, een klok die blijft lopen of zacht schuiven", () => {
    expect(met(/\.animate\(/)).toEqual([]);
    expect(met(/setInterval\(/)).toEqual([]);
    expect(met(/behavior:\s*["']smooth["']|scrollIntoView\(/)).toEqual([]);
    expect(STIJL).not.toMatch(/scroll-behavior:\s*smooth/);
  });

  it("alleen de stempelklank maakt een klank, en die vraagt eerst of het toestel rustig is", () => {
    expect(met(/new Audio\(/)).toEqual(["weergave/klank.ts"]);
    expect(met(/AudioContext/)).toEqual([]);
  });

  it("de vraag volgt het toestel", () => {
    expect(minderBeweging()).toBe(false); // een toestel dat de vraag niet kent: gewoon bewegen
    toestel(true);
    expect(minderBeweging()).toBe(true);
    expect(rustigToestel()).toBe(true);
    toestel(false);
    expect(minderBeweging()).toBe(false);
    expect(rustigToestel()).toBe(false);
  });
});

describe("het stempelen met minder beweging: de stempels staan er meteen, zonder klank", () => {
  const klanken: number[] = [];
  const echteSpeel = KLANK.speel;
  // De klank is voorlopig uit (docs/beslissingen.md, 74); hier staat ze aan, om na te lopen dat ze ook dan zwijgt op een rustig toestel.
  beforeEach(() => {
    vi.useFakeTimers();
    klanken.length = 0;
    KLANK.aan = true;
    KLANK.speel = () => void klanken.push(Date.now());
  });
  afterEach(() => {
    vi.useRealTimers();
    KLANK.speel = echteSpeel;
    KLANK.aan = STEMPELKLANK;
  });

  function slot(sterren: number, voorlezen: boolean) {
    const les = LESSEN.find((l) => l.id === 4)!;
    const blok = les.online.find((b): b is AfsluiterBlok => b.type === "afsluiter")!;
    const podium = document.createElement("div");
    document.body.replaceChildren(podium);
    const v = nieuweVoortgang();
    v.instellingen.voorlezen = voorlezen;
    for (const l of LESSEN) if (l.id <= 4) lesVoortgang(v, l.id).afgewerkt = true;
    const begin = Date.now();
    const gezegd: number[] = [];
    const ctx = {
      app: { voortgang: v, lessen: LESSEN, bewaar() {}, naarLes: vi.fn(), naarExtra: vi.fn(), naarStart: vi.fn(), naarOefenLetters: vi.fn() },
      les,
      extra: false,
      sessie: { resultaat: { nauwkeurigheid: 0.99, gehaald: true, sterren, kort: false } },
      podium,
      gaNaar: vi.fn(),
      indexVan: () => 5,
      volgende: vi.fn(),
      toonToetsenbord() {},
      zeg: () => void gezegd.push(Date.now() - begin),
      later: (f: () => void, ms: number) => setTimeout(f, ms),
      toetsenbord: { toonEnter() {} },
    };
    afsluiter(blok, ctx as never);
    return { podium, gezegd };
  }

  it("het toestel vraagt om minder beweging: geen beweging, geen klank, en de stem leest meteen (ook met het luidsprekertje aan)", () => {
    toestel(true);
    const { podium, gezegd } = slot(3, true);
    expect(podium.querySelector(".stempels")!.classList.contains("komt-neer")).toBe(false);
    expect(podium.querySelectorAll(".stempel-gezet")).toHaveLength(3);
    vi.advanceTimersByTime(5000);
    expect(klanken).toEqual([]);
    expect(gezegd).toEqual([0]);
  });

  it("hetzelfde scherm op een toestel dat er niet om vraagt: de stempels komen neer, met een klank per stempel", () => {
    toestel(false);
    const { podium } = slot(3, true);
    expect(podium.querySelector(".stempels")!.classList.contains("komt-neer")).toBe(true);
    vi.advanceTimersByTime(5000);
    expect(klanken).toHaveLength(3);
  });

  it("de klank zelf zwijgt ook: wie hem toch vraagt op een rustig toestel, hoort niets", () => {
    toestel(true);
    speelStempelklank();
    expect(klanken).toEqual([]);
    toestel(false);
    speelStempelklank();
    expect(klanken).toHaveLength(1);
  });
});

describe("het toverspoor met minder beweging: er vliegt niets, de sleutel springt een tandje verder", () => {
  it("het spoor komt meteen aan, zonder een beeld te vragen", () => {
    toestel(true);
    const beelden = vi.spyOn(window, "requestAnimationFrame");
    const kaart = document.createElement("div");
    const van = document.createElement("span");
    const naar = document.createElement("span");
    kaart.append(van, naar);
    document.body.append(kaart);
    const spoor = maakSpoor(kaart);
    const aangekomen = vi.fn();
    spoor.vlieg(van, naar, aangekomen);
    expect(aangekomen).toHaveBeenCalledTimes(1);
    expect(beelden).not.toHaveBeenCalled();
    expect([...spoor.element.querySelectorAll(".spoor-puntje")].every((p) => p.getAttribute("opacity") === "0")).toBe(true);
    beelden.mockRestore();
  });

  it("de sleutel draait zonder overgang", () => {
    toestel(true);
    const sleutel = maakSleutel();
    sleutel.draai();
    expect(sleutel.element.classList.contains("zonder-beweging")).toBe(true);
    expect(sleutel.element.querySelector<SVGElement>(".sleutel-rad")!.style.transform).toMatch(/^rotate\(\d+deg\)$/);
  });
});
