// Projectdocument 104 (docs/beslissingen.md, 68; docs/stijlgids.md, deel 19):
// de regel van "gekozen", sinds 8 december 2026 (avond).
// - Wat je kunt kiezen en niet gekozen is: een licht vlak, zonder lijn. Op de
//   pagina het vlak van een kaart (--vlak), binnen een kaart een iets donkerder
//   beige (--vlak-knop).
// - Wat gekozen is (een kleine knop of een tabblad): een donker vlak (de
//   inktkleur) met witte letters, zonder lijn.
// - Uitzonderingen: de gekozen rij in de lessenlijst (een beige band met een
//   streepje) en een gekozen kaart of omslag (het etiket "GEKOZEN").
// Tot dan was "gekozen" de inktlijn, even dik als het kader van een kaart
// (beslissingen 66): Nick vond dat te veel inktlijnen.
//
// jsdom past de stijl niet toe: deze test leest de regels zelf (tests/stijl.ts).
// Hoe het eruitziet, staat op de schermafbeeldingen voor en na in
// docs/beelden/schermafbeeldingen/2026-12-08-document-104/.

import { describe, expect, it } from "vitest";
import { alleRegels, regels, STIJL, waarde } from "./stijl";

/** Alle eigenschappen die een regel zet, zonder hun waarde. */
const eigenschappen = (selector: string): string[] =>
  regels(selector)
    .join(";")
    .split(";")
    .map((stuk) => stuk.split(":")[0].trim())
    .filter(Boolean);

/** De achtergrond van een regel, in de korte of de lange vorm. */
const achtergrond = (selector: string): string | undefined => waarde(selector, "background-color") ?? waarde(selector, "background");

describe("de regel van \"gekozen\" (projectdocument 104)", () => {
  it("er is een tweede licht vlak voor wat je binnen een kaart kunt kiezen: iets donkerder dan de kaart", () => {
    expect(waarde(":root", "--vlak")).toBe("#fffdf7");
    expect(waarde(":root", "--vlak-knop")).toBe("#f4eee1");
    // het vlak van de pagina is weer iets anders: zo steekt het vlak van een kaart erop af
    expect(waarde(":root", "--achtergrond")).toBe("#f6f1e9");
  });

  /** Elke kleine knop en elk tabblad om te kiezen: niet gekozen, gekozen, en op welk vlak de knop staat. */
  const KNOPPEN: { kies: string; gekozen: string; vlak: string; watHetIs: string }[] = [
    { kies: ".tab", gekozen: '.tab[aria-selected="true"]', vlak: "var(--vlak)", watHetIs: "een deel op het startscherm en een tabblad van het leerkrachtscherm (op de pagina)" },
    {
      kies: ".scherm-leerkracht .knop[aria-pressed]:not(.knop-voorlezen)",
      gekozen: '.scherm-leerkracht .knop[aria-pressed="true"]:not(.knop-voorlezen)',
      vlak: "var(--vlak-knop)",
      watHetIs: "een groep lessen of een stand op het leerkrachtscherm (in een kaart)",
    },
  ];

  it("wat je kunt kiezen en niet gekozen is: een licht vlak, zonder lijn", () => {
    for (const { kies, vlak, watHetIs } of KNOPPEN) {
      expect(achtergrond(kies), watHetIs).toBe(vlak);
      const rand = waarde(kies, "border") ?? "";
      const randKleur = waarde(kies, "border-color");
      expect(rand === "0" || randKleur === "transparent", `${watHetIs}: geen lijn`).toBe(true);
    }
  });

  it("wat gekozen is: een donker vlak in de inktkleur, met witte letters, zonder lijn en zonder geel", () => {
    for (const { gekozen, watHetIs } of KNOPPEN) {
      expect(achtergrond(gekozen), watHetIs).toBe("var(--inkt)");
      expect(waarde(gekozen, "color"), watHetIs).toBe("var(--wit)");
      const gezet = eigenschappen(gekozen);
      for (const verboden of ["border", "border-width", "outline", "box-shadow", "padding", "margin", "width", "height", "min-height"]) expect(gezet, `${watHetIs}: ${verboden}`).not.toContain(verboden);
      expect(regels(gekozen).join(""), watHetIs).not.toContain("--kader");
    }
  });

  it("een deel dat nog dicht is: een vager vlak en grijze letters", () => {
    expect(waarde(".tab:disabled", "background-color")).toBe("rgba(255, 253, 247, 0.55)");
    expect(waarde(".tab:disabled", "color")).toBe("var(--dicht)");
  });

  it("het luidsprekertje blijft geel als voorlezen aan staat: dat is geen keuze", () => {
    expect(waarde('.knop-voorlezen[aria-pressed="true"]', "background")).toBe("var(--kader)");
  });

  it("de focusring blijft blauw en buiten het vak", () => {
    expect(waarde(".tab:focus-visible", "outline")).toBe("2px solid var(--accent)");
    expect(waarde(".tab:focus-visible", "outline-offset")).toBe("3px");
  });
});

describe("de gekozen rij in de lessenlijst: een beige band van rand tot rand (projectdocument 104, deel 2)", () => {
  it("de lijst heeft geen binnenmarge meer en de rijen geen ronde hoeken; de kaart knipt ze af in haar eigen hoek", () => {
    expect(waarde(".les-rijen", "padding")).toBe("0");
    expect(regels(".les-rijen", "(max-width: 1280px)").join("")).not.toContain("padding");
    expect(waarde(".rij-knop", "border-radius")).toBe("0");
    expect(waarde(".lessen-kaart", "overflow")).toBe("hidden");
    expect(waarde(".kaart", "border-radius")).toBe("12px");
    // de eerste en de laatste rij zijn even hoog als de andere: geen eigen hoogte of marge
    expect(regels(".les-rij:first-child")).toHaveLength(0);
    expect(regels(".les-rij:last-child")).toHaveLength(0);
  });

  it("gekozen: een beige band, zonder lijn eromheen en zonder donker vlak, met een donker streepje van 6 px links", () => {
    expect(waarde(":root", "--band")).toBe("#ece3cf");
    expect(waarde(".rij-knop.is-gekozen", "background")).toBe("var(--band)");
    // onder de muis en met de focus blijft de band
    expect(regels(".rij-knop.is-gekozen:hover").join("")).toContain("var(--band)");
    expect(regels(".rij-knop.is-gekozen:focus-visible").join("")).toContain("var(--band)");
    const gezet = eigenschappen(".rij-knop.is-gekozen");
    for (const verboden of ["border", "outline", "box-shadow", "color", "height", "padding"]) expect(gezet, verboden).not.toContain(verboden);
    const streepje = ".rij-knop.is-gekozen::before";
    expect(waarde(streepje, "width")).toBe("6px");
    expect(waarde(streepje, "background")).toBe("var(--inkt)");
    expect(waarde(streepje, "left")).toBe("0");
    expect(waarde(streepje, "position")).toBe("absolute");
    // boven en onder wat lucht: zo blijft het streepje recht in de ronde hoek van de eerste en de laatste rij
    expect(parseFloat(waarde(streepje, "top")!)).toBeGreaterThanOrEqual(9);
    expect(waarde(streepje, "bottom")).toBe(waarde(streepje, "top"));
    expect(waarde(".rij-knop", "position")).toBe("relative");
  });

  it("onder de muis is de rij duidelijk lichter dan de band van gekozen", () => {
    expect(waarde(".rij-knop:hover", "background")).toBe("var(--rij-hover)");
    const helderheid = (hex: string) => {
      const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
      return 0.2126 * r + 0.7152 * g + 0.0722 * b;
    };
    const hover = helderheid(waarde(":root", "--rij-hover")!);
    const band = helderheid(waarde(":root", "--band")!);
    const kaart = helderheid(waarde(":root", "--vlak")!);
    expect(hover).toBeGreaterThan(band + 0.04);
    expect(hover).toBeLessThan(kaart);
  });

  it("de focusring ligt binnen de rij (2 px blauw), zodat de kaart hem niet wegknipt", () => {
    expect(waarde(".rij-knop:focus-visible", "outline")).toBe("2px solid var(--accent)");
    expect(waarde(".rij-knop:focus-visible", "outline-offset")).toBe("-2px");
  });
});

describe("het tabblad Oefenen (projectdocument 104, deel 3, variant C)", () => {
  it("de keuzeknoppen: het iets donkerdere beige zonder lijn; gekozen het donkere vlak met witte letters", () => {
    expect(waarde(".keuze-knop", "background")).toBe("var(--vlak-knop)");
    expect(waarde(".keuze-knop", "border")).toBe("0");
    expect(waarde(".keuze-knop.is-gekozen", "background")).toBe("var(--inkt)");
    expect(waarde(".keuze-knop.is-gekozen", "color")).toBe("var(--wit)");
    // een knop die niet kan, blijft herkenbaar: een vager vlak en grijze letters, en geen handje
    expect(waarde(".keuze-knop:disabled", "color")).toBe("var(--dicht)");
    expect(waarde(".keuze-knop:disabled", "cursor")).toBe("default");
    expect(waarde(".keuze-knop:disabled", "background")).not.toBe(waarde(".keuze-knop", "background"));
  });

  it("\"Mijn oefening van vandaag\" heeft altijd de inktlijn met de slagschaduw; de andere kaarten de lichte lijn", () => {
    expect(waarde(".kies-vandaag", "border")).toBe("var(--lijn) solid var(--inkt)");
    expect(waarde(".kies-vandaag", "box-shadow")).toBe("5px 5px 0 var(--inkt)");
    expect(regels(".kies-vandaag.is-gekozen")).toHaveLength(0);
    expect(waarde(".kaart-licht", "border")).toBe("1px solid var(--lijn-licht)");
    // een gekozen kaart krijgt geen extra lijn
    expect(regels(".kies-kaart.is-gekozen")).toHaveLength(0);
    expect(regels(".kies-kaart.is-gekozen::after")).toHaveLength(0);
  });

  it("de gekozen kaart heeft het etiket GEKOZEN op de bovenrand, rechts, half over de rand: donker met witte typemachineletters", () => {
    const e = ".gekozen-etiket";
    expect(waarde(e, "position")).toBe("absolute");
    expect(waarde(e, "top")).toBe("-12px");
    expect(waarde(e, "right")).toBe("16px");
    expect(waarde(e, "background")).toBe("var(--inkt)");
    expect(waarde(e, "color")).toBe("var(--wit)");
    expect(waarde(e, "font-family")).toBe("var(--etiket)");
    expect(waarde(e, "font-size")).toBe("13px");
    expect(waarde(e, "text-transform")).toBe("uppercase");
    expect(waarde(e, "letter-spacing")).toBe(waarde(".etiket", "letter-spacing"));
    // het staat er altijd en verschijnt alleen op de gekozen kaart: er verspringt niets
    expect(waarde(e, "display")).toBe("none");
    expect(waarde(".kies-kaart.is-gekozen .gekozen-etiket", "display")).toBe("inline-flex");
    expect(waarde(".kies-kaart", "position")).toBe("relative");
  });

  it("de letters rechts boven in \"Een les\" staan lager dan het etiket: ze botsen niet", () => {
    // het etiket reikt tot ongeveer 11 px onder de bovenrand (13 px x 1,3 + 5 px marge, min 12 px); de letters beginnen 4 px lager dan de titel
    expect(waarde(".les-boven", "top")).toBe("calc(clamp(8px, calc(2 * var(--vh)), 16px) + 4px)");
  });
});

describe("de omslagen op het tabblad Verhaal (projectdocument 104, deel 10)", () => {
  it("een gekozen omslag krijgt geen inktlijn meer, maar hetzelfde etiket GEKOZEN als een kaart op het tabblad Oefenen", () => {
    expect(waarde(".weg-knop", "border")).toBe("1px solid var(--lijn-licht)");
    expect(regels('.weg-knop[aria-pressed="true"]')).toHaveLength(0);
    expect(waarde('.weg-knop[aria-pressed="true"] .gekozen-etiket', "display")).toBe("inline-flex");
    expect(waarde(".weg-knop", "position")).toBe("relative");
  });
});

describe("wat niet verandert, en wat weg is", () => {
  it("nergens nog de inktlijn van \"gekozen\": geen --ring, geen laag erboven, geen --eigen-rand", () => {
    expect(waarde(":root", "--ring")).toBeUndefined();
    expect(STIJL).not.toMatch(/var\(--ring\)|--eigen-rand|inset 0 0 0 3px/);
    for (const r of alleRegels()) for (const s of r.selectors) expect(s, s).not.toMatch(/(is-gekozen|aria-pressed="true"\]|aria-selected="true"\])::after/);
  });

  it("de focusring blijft blauw, 2 px; buiten het vak, behalve in de lessenlijst (daar binnen de rij)", () => {
    for (const selector of [".tab:focus-visible", ".weg-knop:focus-visible", ".kies-kaart:focus-visible", ".keuze-knop:focus-visible", ".knop:focus-visible"]) {
      expect(waarde(selector, "outline"), selector).toBe("2px solid var(--accent)");
      expect(parseFloat(waarde(selector, "outline-offset") ?? "0"), selector).toBeGreaterThan(0);
    }
  });

  it("het gele \"Hier ben je\" en \"Nu bezig\", het gele tabblad bovenaan, de hoofdknop en de slagschaduw van de grote kaart", () => {
    expect(waarde(".rij-hier", "background")).toBe("var(--kader)");
    expect(waarde(".lk-stand.is-nu", "background")).toBe("var(--kader)");
    expect(waarde('.modus-tab[aria-current="page"]', "background")).toBe("var(--kader)");
    expect(waarde('.modus-tab[aria-current="page"]', "border")).toBe("var(--lijn) solid var(--inkt)");
    expect(waarde(".knop-hoofd", "box-shadow")).toBe("var(--slag)");
    expect(waarde(".knop-hoofd", "border")).toBe("var(--lijn) solid var(--inkt)");
    expect(waarde(".verder-kaart", "box-shadow")).toBe("5px 5px 0 var(--inkt)");
  });
});
