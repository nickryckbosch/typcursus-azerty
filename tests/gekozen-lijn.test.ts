// Projectdocument 102, deel 3 (docs/beslissingen.md, punt 66; docs/stijlgids.md, deel 19):
// wat gekozen is, heeft een lijn die even dik is als het kader van een kaart (de
// inktlijn --lijn), in dezelfde inktkleur, en er blijft niets buiten die lijn.
//
// Van 5 tot 8 december 2026 was "gekozen" een schaduw van 3 px binnen het vak. Die
// kwam bovenop de rand die het vak al had (ongeveer 5 px op "Mijn oefening van
// vandaag") of binnen een doorzichtige rand (2 px wit rond het gekozen deel).
//
// jsdom past de stijl niet toe: deze test leest de regels zelf. Hoe dik de lijn op
// het scherm uitkomt, is gemeten in Chrome (100 % en 125 %); de getallen staan in
// docs/beslissingen.md, punt 66.

import { describe, expect, it } from "vitest";
import { regels, STIJL, waarde } from "./stijl";

/** Elke plek waar iets "gekozen" is, met de rand die het vak zelf al heeft. */
const PLEKKEN: { gekozen: string; vak: string; eigenRand: string; watHetIs: string }[] = [
  { gekozen: '.tab[aria-selected="true"]', vak: ".tab", eigenRand: "2px", watHetIs: "het gekozen deel op het startscherm" },
  { gekozen: ".rij-knop.is-gekozen", vak: ".rij-knop", eigenRand: "0px", watHetIs: "de gekozen rij in de lessenlijst" },
  { gekozen: '.weg-knop[aria-pressed="true"]', vak: ".weg-knop", eigenRand: "1px", watHetIs: "de gekozen omslag op het tabblad Verhaal" },
  { gekozen: ".kies-kaart.is-gekozen", vak: ".kaart-licht", eigenRand: "1px", watHetIs: "de gekozen kaart op de oefenpagina" },
  { gekozen: ".keuze-knop.is-gekozen", vak: ".keuze-knop", eigenRand: "1px", watHetIs: "een gekozen keuze op de oefenpagina" },
  { gekozen: '.scherm-leerkracht .knop[aria-pressed="true"]', vak: ".knop", eigenRand: "1px", watHetIs: "een ingedrukte knop op het leerkrachtscherm" },
];

describe("de lijn van \"gekozen\" is de inktlijn, even dik als het kader van een kaart (projectdocument 102)", () => {
  it("de lijn gebruikt --lijn, de dikte van de rand van .kaart, in de inktkleur", () => {
    expect(waarde(":root", "--lijn")).toBe("2.5px");
    expect(waarde(":root", "--ring")).toBe("var(--lijn) solid var(--inkt)");
    // het kader links op het startscherm is een .kaart: dezelfde dikte, dezelfde kleur
    expect(waarde(".kaart", "border")).toBe("var(--lijn) solid var(--inkt)");
  });

  it("op elke plek is het een rand (geen schaduw) op de buitenkant van het vak, en het vak houdt zijn maat", () => {
    for (const { gekozen, watHetIs } of PLEKKEN) {
      const laag = `${gekozen}::after`;
      // een echte rand: de browser rondt hem af zoals de rand van de kaart ernaast
      expect(waarde(laag, "border"), watHetIs).toBe("var(--ring)");
      // een laag boven het vak: ze neemt geen plaats in, dus er verspringt niets als je iets kiest
      expect(waarde(laag, "position"), watHetIs).toBe("absolute");
      expect(waarde(laag, "content"), watHetIs).toBe('""');
      expect(waarde(laag, "pointer-events"), watHetIs).toBe("none");
      // ze begint aan de buitenkant van de rand die het vak zelf heeft, en volgt de ronde hoeken van het vak
      expect(waarde(laag, "inset"), watHetIs).toBe("calc(-1 * var(--eigen-rand))");
      expect(waarde(laag, "border-radius"), watHetIs).toBe("inherit");
      // geen schaduw meer als lijn, en de maat van het vak verandert niet
      const eigenschappen = regels(gekozen).join(";").split(";").map((stuk) => stuk.split(":")[0].trim()).filter(Boolean);
      for (const verboden of ["box-shadow", "border", "border-width", "padding", "margin", "width", "height", "min-height", "outline"]) expect(eigenschappen, `${watHetIs}: ${verboden}`).not.toContain(verboden);
    }
    // het vak is van bij het begin het ankerpunt van de laag: kiezen verandert dat niet
    for (const vak of [".tab", ".rij-knop", ".weg-knop", ".kies-kaart", ".keuze-knop", ".scherm-leerkracht .knop"]) expect(waarde(vak, "position"), vak).toBe("relative");
  });

  it("een rand die het vak al heeft, telt mee en komt er niet bij; er blijft niets buiten de lijn", () => {
    for (const { gekozen, vak, eigenRand, watHetIs } of PLEKKEN) {
      // de eigen rand wordt doorzichtig en het vlak stopt aan zijn binnenkant: geen witte of roomkleurige rand
      expect(waarde(gekozen, "border-color"), watHetIs).toBe("transparent");
      expect(waarde(gekozen, "background-clip"), watHetIs).toBe("padding-box");
      // de laag begint zo ver buiten het vlak als de eigen rand dik is
      expect(waarde(gekozen, "--eigen-rand"), watHetIs).toBe(eigenRand);
      const rand = waarde(vak, "border") ?? "";
      if (eigenRand === "0px") expect(rand, watHetIs).toBe("0");
      else if (rand.startsWith("var(--lijn-knop)")) expect(waarde(":root", "--lijn-knop"), watHetIs).toBe("1.5px solid var(--inkt)"); // op 100 % en 125 % een schermpixel
      else if (rand.startsWith("var(--lijn-keuze)")) expect(waarde(vak, "--lijn-keuze"), watHetIs).toMatch(/^1px solid /);
      else expect(rand.split(" ")[0], watHetIs).toBe(eigenRand);
    }
    // het gekozen tabblad van het leerkrachtscherm is een knop met de dunne inktlijn
    expect(waarde(".lk-tab", "border")).toBe("var(--lijn-knop)");
    expect(waarde('.lk-tab[aria-selected="true"]', "--eigen-rand")).toBe("1px");
    // een achtergrond zetten mag het vlak niet opnieuw tot onder de rand laten lopen (de korte vorm "background" doet dat)
    for (const selector of ['.tab[aria-selected="true"]', '.lk-tab[aria-selected="true"]']) expect(regels(selector).join(""), selector).not.toMatch(/background:/);
  });

  it("nergens nog de ring van 3 px binnen het vak", () => {
    expect(STIJL).not.toMatch(/inset 0 0 0 3px/);
    expect(STIJL).not.toMatch(/box-shadow:\s*var\(--ring\)/);
    // --ring is nu een rand: hij staat alleen nog in de laag van "gekozen"
    expect(STIJL.match(/var\(--ring\)/g)).toHaveLength(1);
  });

  it("het gekozen deel heeft het vlak van een kaart, niet wit", () => {
    expect(waarde(".kaart", "background")).toBe("var(--vlak)");
    expect(waarde('.tab[aria-selected="true"]', "background-color")).toBe("var(--vlak)");
    expect(regels('.tab[aria-selected="true"]').join("")).not.toContain("--wit");
  });

  it("de focusring blijft wat hij was: blauw, 2 px, buiten het vak", () => {
    for (const selector of [".tab:focus-visible", ".rij-knop:focus-visible", ".weg-knop:focus-visible", ".kies-kaart:focus-visible", ".knop:focus-visible"]) {
      expect(waarde(selector, "outline"), selector).toBe("2px solid var(--accent)");
      expect(parseFloat(waarde(selector, "outline-offset") ?? "0"), selector).toBeGreaterThan(0);
    }
  });

  it("niet veranderd: het gele etiket \"Hier ben je\", het gele tabblad bovenaan, de hoofdknop en de slagschaduw van de grote kaart", () => {
    expect(waarde(".rij-hier", "background")).toBe("var(--kader)");
    expect(waarde('.modus-tab[aria-current="page"]', "background")).toBe("var(--kader)");
    expect(waarde('.modus-tab[aria-current="page"]', "border")).toBe("var(--lijn) solid var(--inkt)");
    expect(waarde(".knop-hoofd", "box-shadow")).toBe("var(--slag)");
    expect(waarde(".knop-hoofd", "border")).toBe("var(--lijn) solid var(--inkt)");
  });
});
