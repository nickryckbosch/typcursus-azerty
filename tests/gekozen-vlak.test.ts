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
import { regels, waarde } from "./stijl";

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
