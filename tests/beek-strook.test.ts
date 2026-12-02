// @vitest-environment jsdom
//
// De strook van "Over de beek" met prenten (docs/beslissingen.md, 35;
// docs/stijlgids.md, deel 11):
// - drie lagen: het decor, de stenen, Fien en Jef;
// - een steen per juiste toets, in de volgorde van het pad;
// - de plek van de volgende steen is er altijd precies een, tot het einde;
// - op het einde liggen alle stenen er en staan Fien en Jef bij het huis;
// - het pad past voor elk aantal tekens (de spellen van les 2 tot 5).

import { describe, expect, it } from "vitest";
import { LESSEN } from "../src/content";
import type { SpelBlok } from "../src/content/types";
import { spelscherm } from "../src/spellen/sjabloon";
import { BEEK_FIGUREN, BREEDTE, HOOGTE, PAD, beekStrook, plaatsVanSteen } from "../src/spellen/beek-strook";
import { VEILIG } from "../src/spellen/strook-basis";

const tel = (e: Element, klasse: string) => e.querySelectorAll(klasse).length;

describe("de strook van Over de beek", () => {
  it("drie lagen: eerst het decor, dan de stenen, dan Fien en Jef", () => {
    const { element } = beekStrook(36);
    const lagen = [...element.children];
    expect(lagen).toHaveLength(3);
    expect(lagen[0].tagName).toBe("image");
    expect(lagen[1].querySelector(".beek-plek-nu")).not.toBeNull();
    expect(lagen[2].querySelector(".beek-fien")).not.toBeNull();
    expect(lagen[2].querySelector(".beek-jef")).not.toBeNull();
  });

  it("de band heeft de verhouding van de strook: 1270 op 230", () => {
    const [, , breedte, hoogte] = beekStrook(36).element.getAttribute("viewBox")!.split(" ").map(Number);
    expect(breedte / hoogte).toBeCloseTo(BREEDTE / HOOGTE, 5);
    expect(HOOGTE).toBe(230);
  });

  it("bij de start: geen steen, een plek met de donkere rand, de andere 35 als lichte kring", () => {
    const { element } = beekStrook(36);
    expect(tel(element, ".beek-steen")).toBe(0);
    expect(tel(element, ".beek-plek-nu")).toBe(1);
    expect(tel(element, ".beek-plek-later")).toBe(35);
  });

  it("een steen per juiste toets; er is altijd precies een volgende plek", () => {
    const strook = beekStrook(36);
    for (let gelegd = 0; gelegd < 36; gelegd++) {
      strook.zetStenen(gelegd);
      expect(tel(strook.element, ".beek-steen")).toBe(gelegd);
      expect(tel(strook.element, ".beek-plek-nu")).toBe(1);
      expect(tel(strook.element, ".beek-plek-later")).toBe(35 - gelegd);
    }
  });

  it("de volgende plek ligt op de plaats van de steen die erna komt", () => {
    const strook = beekStrook(36);
    strook.zetStenen(7);
    const plek = strook.element.querySelector(".beek-plek-nu")!;
    const { x, breedte } = plaatsVanSteen(7, 36);
    expect(Number(plek.getAttribute("cx"))).toBeCloseTo(x, 5);
    expect(Number(plek.getAttribute("rx")) * 2).toBeCloseTo(breedte, 5);
  });

  it("het einde: alle stenen, geen plek meer, Fien en Jef staan rechts bij het huis", () => {
    const strook = beekStrook(36);
    const fienStart = Number(strook.element.querySelector(".beek-fien")!.getAttribute("x"));
    strook.toonThuis();
    expect(tel(strook.element, ".beek-steen")).toBe(36);
    expect(tel(strook.element, ".beek-plek-nu")).toBe(0);
    expect(tel(strook.element, ".beek-plek-later")).toBe(0);
    expect(Number(strook.element.querySelector(".beek-fien")!.getAttribute("x"))).toBeGreaterThan(fienStart + 800);
    expect(strook.element.getAttribute("aria-label")).toContain("bij hun huis");
    // de tekstballon volgt hen: eerst links, dan rechts
    expect(BEEK_FIGUREN.start).toBeLessThan(0.4);
    expect(BEEK_FIGUREN.einde).toBeGreaterThan(0.8);
  });

  it("Fien staat links van Jef, bij de start en bij het huis (beslissing 23)", () => {
    const strook = beekStrook(36);
    const x = (klasse: string) => Number(strook.element.querySelector(klasse)!.getAttribute("x"));
    expect(x(".beek-fien")).toBeLessThan(x(".beek-jef"));
    strook.toonThuis();
    expect(x(".beek-fien")).toBeLessThan(x(".beek-jef"));
  });

  it("het pad loopt van links naar rechts en blijft in het water, voor elk aantal stenen", () => {
    for (const aantal of [1, 2, 20, 36, 37, 60]) {
      const plaatsen = Array.from({ length: aantal }, (_, i) => plaatsVanSteen(i, aantal));
      for (const [i, p] of plaatsen.entries()) {
        expect(Number.isFinite(p.x) && Number.isFinite(p.y)).toBe(true);
        // tussen de twee oevers, en in de veilige zone (beslissingen 40)
        expect(p.x).toBeGreaterThanOrEqual(PAD.vanX);
        expect(p.x).toBeLessThanOrEqual(PAD.totX);
        // een steen is ongeveer half zo hoog als breed
        expect(p.y + p.breedte * 0.28).toBeLessThanOrEqual(VEILIG.onder);
        expect(p.y - p.breedte * 0.28).toBeGreaterThan(VEILIG.boven);
        if (i > 0) expect(p.x).toBeGreaterThan(plaatsen[i - 1].x);
      }
      const strook = beekStrook(aantal);
      strook.toonThuis();
      expect(tel(strook.element, ".beek-steen")).toBe(aantal);
    }
  });

  it("de doelzin van les 1 spreekt van een pad, niet meer van drie rijen", () => {
    const blok = LESSEN.find((l) => l.id === 1)!.online.find((b): b is SpelBlok => b.type === "spel")!;
    expect(blok.doel).toContain("Leg het hele pad");
    expect(blok.doel).not.toContain("rijen");
    // hoogstens drie korte zinnen (K26)
    expect(blok.doel.split(/[.!?]\s*/).filter(Boolean).length).toBeLessThanOrEqual(3);
  });

  it("het decor is 3 op 1 met de veilige zone, zoals de andere stroken (beslissingen 40)", () => {
    const { element } = beekStrook(36);
    expect(element.classList.contains("strook-veilig")).toBe(true);
    expect(element.getAttribute("preserveAspectRatio")).toBe("xMidYMid slice");
    expect(element.children[0].classList.contains("strook-decor")).toBe(true);
  });

  // Deze test bewaakt wat het spel aan de stijl doorgeeft.
  describe("de slotzin volgt Fien en Jef", () => {
    it("de kaart weet dat Fien en Jef op het einde rechts staan: de slotzin hangt dan aan de rechterrand", () => {
      const podium = document.createElement("main");
      const ctx = { podium, zeg() {}, toetsenbord: { toonEnter() {} } };
      const scherm = spelscherm(ctx as never, { opdracht: "Typ wat je ziet.", doel: "Doel.", strook: beekStrook(36).element, figuren: BEEK_FIGUREN });
      expect(scherm.element.classList.contains("einde-rechts")).toBe(true);
      const links = spelscherm(ctx as never, { opdracht: "o", doel: "d", strook: document.createElement("div"), figuren: { start: 0.1, einde: 0.5 } });
      expect(links.element.classList.contains("einde-rechts")).toBe(false);
    });
  });
});
