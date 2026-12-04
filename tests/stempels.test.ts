// @vitest-environment jsdom
//
// Stempels in plaats van sterren (projectdocumenten 82 en 85; docs/beslissingen.md,
// punt 55). De regel voor het aantal verandert niet (tests/typen.test.ts en
// tests/extra-en-drie-sterren.test.ts); hier staat de tekening en de tekst.

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { LESSEN, t } from "../src/content";
import type { AfsluiterBlok } from "../src/content/types";
import "../src/blokken";
import { afsluiter } from "../src/blokken/afsluiter";
import { lesVoortgang, nieuweVoortgang } from "../src/logica/voortgang";
import { stempelIcoon, stempels } from "../src/weergave/figuren";
import { reispasKaart } from "../src/weergave/reispas";
import teksten from "../src/content/nl-BE/teksten.json";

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
    expect(groep.querySelectorAll(".stempel")).toHaveLength(3);
    expect(groep.querySelectorAll(".stempel-gezet")).toHaveLength(2);
    expect(p.querySelector(".stempels-tekst")!.textContent).toBe("2 van de 3 stempels");
    expect(p.querySelector(".ster, .sterren")).toBeNull();
    expect(p.textContent).toContain("Nog niet alle stempels?");
    expect(p.textContent).not.toMatch(/\bster(ren)?\b/);
  });

  it("geen stempel: drie lege cirkels en een zin die moed geeft", () => {
    const p = slot(0, false);
    expect(p.querySelectorAll(".stempel-leeg")).toHaveLength(3);
    expect(p.textContent).toContain("Nog geen stempel.");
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
