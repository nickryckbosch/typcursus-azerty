// @vitest-environment jsdom
//
// Stempels in plaats van sterren (projectdocumenten 82 en 85; docs/beslissingen.md,
// punt 55). De regel voor het aantal verandert niet (tests/typen.test.ts en
// tests/extra-en-drie-sterren.test.ts); hier staat de tekening en de tekst.

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { LESSEN, t } from "../src/content";
import type { AfsluiterBlok } from "../src/content/types";
import "../src/blokken";
import { afsluiter, STEMPELEN, stempelStaat } from "../src/blokken/afsluiter";
import { lesVoortgang, nieuweVoortgang } from "../src/logica/voortgang";
import { stempelIcoon, stempels } from "../src/weergave/figuren";
import { KLANK, STEMPELKLANK } from "../src/weergave/klank";
import { reispasKaart } from "../src/weergave/reispas";
import teksten from "../src/content/nl-BE/teksten.json";
import { regels, STIJL, waarde } from "./stijl";

describe("de stempel van een les", () => {
  it("gezet: twee cirkels, het huisje met een deurtje en twee stippen", () => {
    const s = stempelIcoon(true, 0, 72);
    expect(s.getAttribute("viewBox")).toBe("0 0 100 100");
    expect(s.getAttribute("width")).toBe("72");
    expect(s.classList.contains("stempel-gezet")).toBe(true);
    expect([...s.querySelectorAll("circle")].map((c) => c.getAttribute("r"))).toEqual(["45", "36", "2.4", "2.4"]);
    expect([...s.querySelectorAll("path")].map((p) => p.getAttribute("d"))).toEqual(["M37 64 V49 L50 37 L63 49 V64 Z", "M47 64 V55 H53 V64"]);
    expect(s.getAttribute("aria-hidden")).toBe("true");
  });

  it("leeg: alleen een stippelcirkel, niet scheef", () => {
    const s = stempelIcoon(false, 1, 72);
    expect(s.classList.contains("stempel-leeg")).toBe(true);
    expect(s.children).toHaveLength(1);
    expect(s.querySelector("circle")!.getAttribute("stroke-dasharray")).toBe("6 8");
    expect(s.style.transform).toBe("");
  });

  it("de drie stempels staan vast scheef: -9, 6 en -4 graden, elke keer hetzelfde", () => {
    const hoeken = () => stempels(3).map((s) => s.style.transform);
    expect(hoeken()).toEqual(["rotate(-9deg)", "rotate(6deg)", "rotate(-4deg)"]);
    expect(hoeken()).toEqual(hoeken());
  });

  it("twee van de drie: twee gezet, de derde leeg", () => {
    expect(stempels(2).map((s) => s.classList.contains("stempel-gezet"))).toEqual([true, true, false]);
    expect(stempels(0).every((s) => s.classList.contains("stempel-leeg"))).toBe(true);
  });

  it("de stempel van de reispas is een andere: een tandwiel, geen huisje", () => {
    const kaart = reispasKaart({ naam: "Mila", datum: "2026-12-03" });
    expect(kaart.querySelectorAll(".reispas-stempel")).toHaveLength(4);
    expect(kaart.querySelector(".stempel")).toBeNull();
  });
});

describe("het slotscherm toont stempels", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => {
    vi.useRealTimers();
    document.body.replaceChildren();
  });

  function slot(sterren: number, gehaald = true) {
    const les = LESSEN.find((l) => l.id === 4)!;
    const blok = les.online.find((b): b is AfsluiterBlok => b.type === "afsluiter")!;
    const podium = document.createElement("div");
    document.body.append(podium);
    const v = nieuweVoortgang();
    for (const l of LESSEN) if (l.id <= 4) lesVoortgang(v, l.id).afgewerkt = true;
    const ctx = {
      app: { voortgang: v, lessen: LESSEN, bewaar() {}, naarLes: vi.fn(), naarExtra: vi.fn(), naarStart: vi.fn(), naarOefenLetters: vi.fn() },
      les,
      extra: false,
      sessie: { resultaat: { nauwkeurigheid: 0.96, gehaald, sterren, kort: false } },
      podium,
      gaNaar: vi.fn(),
      indexVan: () => 5,
      volgende: vi.fn(),
      toonToetsenbord() {},
      zeg() {},
      later: (f: () => void, ms: number) => setTimeout(f, ms),
      toetsenbord: { toonEnter() {} },
    };
    afsluiter(blok, ctx as never);
    return podium;
  }

  it("twee stempels: het label, de tekst en de tekening", () => {
    const p = slot(2);
    const groep = p.querySelector(".stempels")!;
    expect(groep.getAttribute("role")).toBe("img");
    expect(groep.getAttribute("aria-label")).toBe("2 van de 3 stempels");
    // drie plekken: elk een stippelcirkel, met de stempel erbovenop als hij gezet is
    expect(groep.querySelectorAll(".stempel-plek")).toHaveLength(3);
    expect(groep.querySelectorAll(".stempel-gezet")).toHaveLength(2);
    expect(groep.querySelectorAll(".stempel-plek.is-gezet .stempel-onder")).toHaveLength(2);
    expect(groep.querySelectorAll(".stempel-plek:not(.is-gezet) .stempel-leeg:not(.stempel-onder)")).toHaveLength(1);
    expect(p.querySelector(".stempels-tekst")!.textContent).toBe("2 van de 3 stempels");
    expect(p.querySelector(".ster, .sterren")).toBeNull();
    expect(p.textContent).toContain("Nog niet alle stempels?");
    expect(p.textContent).not.toMatch(/\bster(ren)?\b/);
  });

  it("de stempels staan in een eigen vak, met het etiket \"Reispas · Les 4\" erboven en de zin eronder (docs/beslissingen.md, 63)", () => {
    const p = slot(2);
    const vak = p.querySelector(".stempel-vak")!;
    expect([...vak.children].map((c) => c.classList[0])).toEqual(["etiket", "stempels", "stempels-tekst"]);
    // typemachineletters, het nummer zonder nul; de hoofdletters zet de stijl
    expect(vak.querySelector(".etiket")!.textContent).toBe("Reispas \u00b7 Les 4");
    expect(vak.querySelector(".etiket")!.textContent).not.toMatch(/0\d/);
    // het vak staat boven de tekstballon van Fien en Jef, in de kaart van het slotscherm
    expect(vak.nextElementSibling!.classList.contains("ballon")).toBe(true);
    expect(p.querySelector(".blok-afsluiter")!.classList.contains("met-stempels")).toBe(true);
    // de stijl: wit met een lichte lijn; de zin in Andika 700; de tweede knoppen zonder schaduw
    expect(waarde(".stempel-vak", "border")).toBe("1px solid var(--lijn-licht)");
    expect(waarde(".stempel-vak", "background")).toBe("var(--wit)");
    expect(waarde(".podium .oefenkaart-toren .stempel-vak .stempels-tekst", "font-weight")).toBe("700");
    expect(waarde(".podium .oefenkaart-toren .stempel-vak .stempels-tekst", "font-family")).toBe("var(--lees)");
    const knoppen = [...p.querySelectorAll<HTMLButtonElement>(".zone-voet .knop")];
    expect(knoppen.filter((k) => k.classList.contains("knop-hoofd"))).toHaveLength(1);
    expect(knoppen.slice(1).every((k) => k.classList.contains("knop-tweede"))).toBe(true);
  });

  it("geen stempel: drie lege cirkels en een zin die moed geeft", () => {
    const p = slot(0, false);
    expect(p.querySelectorAll(".stempel-leeg")).toHaveLength(3);
    expect(p.querySelector(".stempel-gezet, .stempel-onder")).toBeNull();
    // niets om te stempelen: er beweegt niets
    expect(p.querySelector(".stempels")!.classList.contains("komt-neer")).toBe(false);
    expect(p.textContent).toContain("Nog geen stempel.");
  });
});

// De klank is voorlopig uit (Nick, 8 december 2026; docs/beslissingen.md, 74). Het bestand en de code blijven
// bewaard; deze tests zetten de klank aan (KLANK.aan), zodat de code klaar blijft om terug te zetten.
describe("het stempelen: de stempels komen een voor een neer, met een zachte klank als die aan staat (docs/beslissingen.md, 63 en 74)", () => {
  const klanken: number[] = [];
  let begin = 0;
  const echteSpeel = KLANK.speel;
  beforeEach(() => {
    vi.useFakeTimers();
    klanken.length = 0;
    begin = Date.now();
    KLANK.minderBeweging = false;
    KLANK.aan = true;
    KLANK.speel = () => void klanken.push(Date.now() - begin);
  });
  afterEach(() => {
    vi.useRealTimers();
    KLANK.speel = echteSpeel;
    KLANK.minderBeweging = null;
    KLANK.aan = STEMPELKLANK;
    document.body.replaceChildren();
  });

  function open(sterren: number, opties: { voorlezen?: boolean; resultaat?: object } = {}) {
    const les = LESSEN.find((l) => l.id === 4)!;
    const blok = les.online.find((b): b is AfsluiterBlok => b.type === "afsluiter")!;
    const podium = document.createElement("div");
    document.body.replaceChildren(podium);
    const v = nieuweVoortgang();
    v.instellingen.voorlezen = opties.voorlezen === true;
    for (const l of LESSEN) if (l.id <= 4) lesVoortgang(v, l.id).afgewerkt = true;
    const gezegd: number[] = [];
    const resultaat = opties.resultaat ?? { nauwkeurigheid: 0.96, gehaald: true, sterren, kort: false };
    const ctx = {
      app: { voortgang: v, lessen: LESSEN, bewaar() {}, naarLes: vi.fn(), naarExtra: vi.fn(), naarStart: vi.fn(), naarOefenLetters: vi.fn() },
      les,
      extra: false,
      sessie: { resultaat },
      podium,
      gaNaar: vi.fn(),
      indexVan: () => 5,
      volgende: vi.fn(),
      toonToetsenbord() {},
      zeg: () => void gezegd.push(Date.now() - begin),
      later: (f: () => void, ms: number) => setTimeout(f, ms),
      toetsenbord: { toonEnter() {} },
    };
    begin = Date.now();
    afsluiter(blok, ctx as never);
    return { podium, gezegd, resultaat };
  }

  it("de tijden: de eerste na 0,4 seconde, 0,2 seconde per stempel, de volgende 0,4 seconde later; drie zijn klaar na 1,4 seconde", () => {
    expect(STEMPELEN).toEqual({ eerste: 400, tussen: 400, duur: 200 });
    expect([0, 1, 2].map(stempelStaat)).toEqual([600, 1000, 1400]);
    expect(stempelStaat(2)).toBeLessThanOrEqual(1600);
    // dezelfde getallen in de stijl: de duur en het begin van elke stempel
    expect(waarde(".komt-neer .stempel-plek .stempel-gezet", "animation")).toBe("stempel-neer 200ms ease-out both");
    expect([1, 2, 3].map((n) => waarde(`.komt-neer .stempel-plek:nth-child(${n}) > *`, "animation-delay"))).toEqual(["400ms", "800ms", "1200ms"]);
    // grootte en dekking, geen draaiing en geen stuiter: de stempel begint 20 % groter en doorzichtig
    const sleutelbeelden = /@keyframes stempel-neer\s*\{([\s\S]*?)\n\}/.exec(STIJL)![1].replace(/\s+/g, " ");
    expect(sleutelbeelden).toContain("from { opacity: 0; scale: 1.2; }");
    expect(sleutelbeelden).toContain("to { opacity: 1; scale: 1; }");
    expect(sleutelbeelden).not.toMatch(/transform|rotate|translate/);
  });

  it("het slotscherm opent met alles op zijn plaats: het vak, de zin en de knoppen; de knoppen werken meteen", () => {
    const { podium } = open(2);
    expect(podium.querySelector(".stempels")!.classList.contains("komt-neer")).toBe(true);
    expect(podium.querySelectorAll(".stempel-plek")).toHaveLength(3);
    expect(podium.querySelector(".stempels-tekst")!.textContent).toBe("2 van de 3 stempels");
    expect(podium.querySelectorAll(".zone-voet .knop").length).toBeGreaterThan(0);
    // een plek zonder stempel blijft een stippelcirkel, zonder beweging: er ligt niets op
    const derde = podium.querySelectorAll(".stempel-plek")[2];
    expect(derde.classList.contains("is-gezet")).toBe(false);
    expect(derde.children).toHaveLength(1);
  });

  it("voorlopig uit: de klank speelt niet, ook met het luidsprekertje aan; de stempels komen wel neer en de stem leest meteen (projectdocument 104, deel 7)", () => {
    expect(STEMPELKLANK).toBe(false);
    KLANK.aan = STEMPELKLANK;
    const { podium, gezegd } = open(3, { voorlezen: true });
    // de beweging van het stempelen blijft
    expect(podium.querySelector(".stempels")!.classList.contains("komt-neer")).toBe(true);
    // de stem wacht niet meer op de stempels
    expect(gezegd).toEqual([0]);
    vi.advanceTimersByTime(3000);
    expect(klanken).toEqual([]);
  });

  it("het luidsprekertje uit (standaard): geen klank, en niemand leest voor", () => {
    const { gezegd } = open(3);
    vi.advanceTimersByTime(3000);
    expect(klanken).toEqual([]);
    // zeg() wordt meteen geroepen; voorlezen staat uit, dus er klinkt niets
    expect(gezegd).toEqual([0]);
  });

  it("het luidsprekertje aan: een klank per stempel die neerkomt, en de stem wacht tot de laatste stempel er staat", () => {
    const { gezegd } = open(2, { voorlezen: true });
    expect(klanken).toEqual([]);
    expect(gezegd).toEqual([]);
    vi.advanceTimersByTime(3000);
    // net voor de stempel stilstaat; nooit een klank voor een plek zonder stempel
    expect(klanken).toEqual([stempelStaat(0) - 30, stempelStaat(1) - 30]);
    // de stem begint pas na de laatste klank (de klank duurt 0,18 seconde)
    expect(gezegd).toEqual([stempelStaat(1) + 300]);
    expect(gezegd[0]).toBeGreaterThan(klanken[1] + 180);
  });

  it("een keer: wie terugkeert naar hetzelfde slotscherm, ziet de stempels meteen, zonder klank", () => {
    const eerste = open(3, { voorlezen: true });
    vi.advanceTimersByTime(3000);
    expect(klanken).toHaveLength(3);
    klanken.length = 0;
    const tweede = open(3, { voorlezen: true, resultaat: eerste.resultaat });
    expect(tweede.podium.querySelector(".stempels")!.classList.contains("komt-neer")).toBe(false);
    expect(tweede.podium.querySelectorAll(".stempel-gezet")).toHaveLength(3);
    vi.advanceTimersByTime(3000);
    expect(klanken).toEqual([]);
    expect(tweede.gezegd).toEqual([0]);
  });

  it("in de lijst van de lessen staan de stempels er altijd meteen: geen plekken, geen beweging", () => {
    expect(stempels(2, 32).every((s) => s.tagName.toLowerCase() === "svg")).toBe(true);
    expect(regels(".stempels-klein").join("")).not.toMatch(/animation|transition/);
  });
});

describe("de teksten", () => {
  it("geen enkele tekst van de app zegt nog ster of sterren", () => {
    for (const [sleutel, tekst] of Object.entries(teksten as Record<string, unknown>)) {
      if (typeof tekst === "string") expect(tekst, sleutel).not.toMatch(/\bster(ren)?\b/i);
    }
    expect(t("knop.meerSterren")).toBe("Nog eens, voor meer stempels");
    expect(t("extra.tip")).toBe("Dit telt niet mee voor je stempels. Oefen rustig.");
  });
});
