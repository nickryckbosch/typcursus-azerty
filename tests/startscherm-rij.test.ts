// @vitest-environment jsdom
//
// De lijst "De weg naar de stad" na de keuzes van 5 en 8 december 2026
// (projectdocumenten 93 en 98; docs/beslissingen.md, 60 en 62):
// - precies een rij is gekozen, en die heeft de lijn van "gekozen" (geen geel);
// - de les van nu heeft het etiket "Hier ben je" en geen gele achtergrond;
// - het etiket op de prent toont het nummer zonder nul, in typemachineletters;
// - "Terug naar les 4" is een echte tweede knop;
// - geen titel in de lijst is afgekapt op 1093 px (een laptop op 125 %).
//
// De eerste punten lezen het scherm (jsdom) en de regel in src/stijl.css. Het
// laatste is een rekenmodel van de rij: jsdom kan niet meten. Het model is op
// 8 december 2026 nagekeken in Chrome (1093, 1280, 1281 en 1366 px breed, elke
// les een keer als "les van nu"): de krapste rij hield op 1093 px 3,9 px over,
// het model zegt 4,3.

import { afterEach, describe, expect, it, vi } from "vitest";
import { DELEN, LESSEN, RUSTPUNTEN, lesNaam, t } from "../src/content";
import { lesVoortgang, nieuweVoortgang, type Voortgang } from "../src/logica/voortgang";
import { startScherm } from "../src/schermen/start";
import { px, regels, waarde } from "./stijl";

function gedaanTot(n: number): Voortgang {
  const v = nieuweVoortgang();
  v.instellingen.lessenOpenen = "90";
  for (const l of LESSEN) {
    if (l.id > n) continue;
    const lv = lesVoortgang(v, l.id);
    lv.afgewerkt = lv.eindeBereikt = lv.geopend = true;
    lv.sterren = 2;
  }
  return v;
}

function start(v: Voortgang) {
  const app = { voortgang: v, lessen: LESSEN, bewaar() {}, zetVoorlezen() {}, naarStart: vi.fn(), naarLes: vi.fn(), naarLescode: vi.fn(), naarExtra: vi.fn(), naarOefenen: vi.fn(), naarOefenbord: vi.fn(), naarLeerkracht: vi.fn(), naarVerhaal: vi.fn(), naarRustpunt: vi.fn(), naarReispas: vi.fn() };
  const w = document.createElement("div");
  document.body.replaceChildren(w);
  startScherm(app as never, w);
  return w;
}
const rij = (w: HTMLElement, id: number) => w.querySelector<HTMLElement>(`.les-rij[data-les="${id}"]`)!;
const kies = (w: HTMLElement, id: number) => rij(w, id).querySelector<HTMLButtonElement>(".rij-knop")!.click();

afterEach(() => document.body.replaceChildren());

describe("gekozen is een vlak, geel is \"hier ben je\" (keuze 17 en 23; projectdocument 104)", () => {
  it("precies een rij is gekozen, ook na een klik op een andere rij, en ze heeft de beige band met het streepje", () => {
    const w = start(gedaanTot(3));
    const gekozen = () => [...w.querySelectorAll<HTMLElement>(".rij-knop.is-gekozen")];
    expect(gekozen()).toHaveLength(1);
    expect(gekozen()[0].closest(".les-rij")).toBe(rij(w, 4));
    for (const id of [2, 0, 5, 4]) {
      kies(w, id);
      expect(gekozen()).toHaveLength(1);
      expect(gekozen()[0].closest(".les-rij")).toBe(rij(w, id));
      expect(w.querySelectorAll('.rij-knop[aria-pressed="true"]')).toHaveLength(1);
    }
    // de regel in de stijl: een beige band, geen lijn en geen geel (projectdocument 104, deel 2;
    // docs/beslissingen.md, 68; tests/gekozen-vlak.test.ts kijkt de hele regel na)
    expect(waarde(".rij-knop.is-gekozen", "background")).toBe("var(--band)");
    expect(regels(".rij-knop.is-gekozen").join("")).not.toMatch(/--kader|box-shadow|border|outline/);
  });

  it("de les van nu heeft het etiket \"Hier ben je\" en geen gele achtergrond", () => {
    const w = start(gedaanTot(3));
    const nu = rij(w, 4);
    expect(nu.classList.contains("is-hier")).toBe(true);
    expect(w.querySelectorAll(".les-rij.is-hier")).toHaveLength(1);
    const etiket = nu.querySelector(".rij-rechts .rij-hier")!;
    expect(etiket.textContent).toBe(t("start.hier"));
    // het etiket blijft bij de les van nu, ook als een andere rij gekozen is
    kies(w, 2);
    expect(rij(w, 4).querySelector(".rij-hier")).not.toBeNull();
    expect(rij(w, 2).querySelector(".rij-hier")).toBeNull();
    // de stijl: het etiket is geel, de rij niet
    expect(waarde(".rij-hier", "background")).toBe("var(--kader)");
    expect(regels(".les-rij.is-hier").join("")).not.toMatch(/background/);
    expect(waarde(".les-rij.is-hier .rij-titel", "font-weight")).toBe("700");
  });

  it("een deel heeft het vlak van een kaart zonder lijn, het gekozen deel een donker vlak met witte letters, geen geel; de focusring is blauw en ligt buiten het vak", () => {
    const w = start(gedaanTot(10));
    expect(w.querySelectorAll('.start-kolom .tab[aria-selected="true"]')).toHaveLength(1);
    // niet gekozen: het vlak van een kaart, zonder lijn (projectdocument 104, deel 1)
    expect(waarde(".tab", "background")).toBe("var(--vlak)");
    expect(waarde(".tab", "border")).toBe("0");
    expect(waarde(".tab", "color")).toBe("var(--tekst)");
    // gekozen: het donkere vlak met witte letters
    expect(waarde('.tab[aria-selected="true"]', "background-color")).toBe("var(--inkt)");
    expect(waarde('.tab[aria-selected="true"]', "color")).toBe("var(--wit)");
    expect(regels('.tab[aria-selected="true"]').join("")).not.toMatch(/--kader|box-shadow|border/);
    expect(waarde(".tab:focus-visible", "outline")).toBe("2px solid var(--accent)");
    expect(px(waarde(".tab:focus-visible", "outline-offset")!, 1366)).toBeGreaterThan(0);
  });

  it("de lijstkaart heeft de lichte lijn; de grote kaart houdt de dikke lijn en de slagschaduw", () => {
    const w = start(gedaanTot(3));
    expect(w.querySelector(".lessen-kaart")!.classList.contains("kaart-licht")).toBe(true);
    expect(w.querySelector(".verder-kaart")!.classList.contains("kaart-licht")).toBe(false);
    expect(waarde(".kaart-licht", "border")).toBe("1px solid var(--lijn-licht)");
    expect(waarde(".verder-kaart", "box-shadow")).toContain("var(--inkt)");
  });
});

describe("het etiket op de prent (keuze 18 en 39)", () => {
  it("toont het nummer zonder nul, in typemachineletters, voor elke les en elk rustpunt", () => {
    const w = start(gedaanTot(16));
    for (const deel of DELEN) {
      w.querySelector<HTMLButtonElement>(`.tab[data-deel="${deel.nummer}"]`)!.click();
      for (const knop of [...w.querySelectorAll<HTMLButtonElement>(".rij-knop")]) {
        knop.click();
        const etiket = w.querySelector<HTMLElement>(".verder-prent .verder-etiket")!;
        expect(etiket.classList.contains("etiket")).toBe(true);
        expect(etiket.classList.contains("vertelkader")).toBe(false);
        // "Les 4", "Start" of "Rustpunt 1": nooit "Les 04"
        expect(etiket.textContent).toMatch(/^(Start|Les [1-9]\d?|Rustpunt [1-9])$/);
      }
    }
    w.querySelector<HTMLButtonElement>('.tab[data-deel="1"]')!.click();
    kies(w, 4);
    expect(w.querySelector(".verder-etiket")!.textContent).toBe(lesNaam(4));
    expect(RUSTPUNTEN.length).toBeGreaterThan(0);
    // de hoofdletters zet de stijl; nooit kleiner dan 13 px
    expect(waarde(".etiket", "text-transform")).toBe("uppercase");
    expect(waarde(".etiket", "font-family")).toBe("var(--etiket)");
    expect(px(waarde(".etiket", "font-size")!, 1366)).toBeGreaterThanOrEqual(13);
  });
});

describe("\"Terug naar les 4\" is een echte knop (keuze 20 en 38)", () => {
  it("een tweede knop met een pijl, onder de knoppen van de kaart; een gewone knop heeft de dunne inktlijn", () => {
    const w = start(gedaanTot(3));
    kies(w, 2);
    const terug = w.querySelector<HTMLButtonElement>(".verder-kaart .knop-terug-kaart")!;
    expect(terug.textContent).toBe("Terug naar les 4");
    expect(terug.classList.contains("knop-tweede")).toBe(true);
    expect(terug.classList.contains("knop-rij")).toBe(false);
    expect(terug.querySelector("svg")).not.toBeNull();
    expect(terug.previousElementSibling!.classList.contains("verder-knoppen")).toBe(true);
    // de lijn van een gewone knop staat op een plaats
    expect(waarde(":root", "--lijn-knop")).toBe("1.5px solid var(--inkt)");
    expect(waarde(".knop", "border")).toBe("var(--lijn-knop)");
    expect(waarde(".knop-tweede", "border")).toBe("var(--lijn-knop)");
    expect(regels(".knop-tweede").join("")).not.toContain("box-shadow");
  });

  it("op een les op slot staat \"Na les 4\" op de plaats van de knoppen: de knop Terug verspringt niet", () => {
    const w = start(gedaanTot(3));
    kies(w, 5);
    const rijKnoppen = w.querySelector(".verder-kaart .verder-knoppen")!;
    expect(rijKnoppen.querySelector(".verder-slot")!.textContent).toBe("Na les 4");
    expect(rijKnoppen.querySelector(".knop")).toBeNull();
    expect(rijKnoppen.nextElementSibling!.classList.contains("knop-terug-kaart")).toBe(true);
  });
});

// ---------- geen titel is afgekapt (keuze 33) ----------

/** De breedte van elk teken in Andika 700 en Baloo 2 700, per em, gemeten in Chrome op 8 december 2026. Geen overhang tussen letters: de som is de breedte. */
const ANDIKA_700: Record<string, number> = { a: 0.613, b: 0.593, c: 0.499, d: 0.618, e: 0.542, f: 0.391, g: 0.579, h: 0.603, i: 0.313, j: 0.327, k: 0.556, l: 0.313, m: 0.859, n: 0.608, o: 0.566, p: 0.603, q: 0.591, r: 0.486, s: 0.505, t: 0.432, u: 0.608, v: 0.539, w: 0.767, x: 0.579, y: 0.537, z: 0.518, A: 0.725, B: 0.676, C: 0.676, D: 0.725, E: 0.592, F: 0.586, G: 0.719, H: 0.74, I: 0.51, J: 0.503, K: 0.698, L: 0.552, M: 0.906, N: 0.754, O: 0.732, P: 0.623, Q: 0.754, R: 0.674, S: 0.607, T: 0.618, U: 0.728, V: 0.715, W: 1.042, X: 0.667, Y: 0.666, Z: 0.61, " ": 0.269, "?": 0.532, "!": 0.381, ".": 0.347, ",": 0.325, "'": 0.305, "-": 0.437 };
const BALOO_700: Record<string, number> = { "0": 0.594, "1": 0.374, "2": 0.515, "3": 0.512, "4": 0.574, "5": 0.53, "6": 0.554, "7": 0.47, "8": 0.565, "9": 0.555, a: 0.521, e: 0.533, k: 0.52, L: 0.507, n: 0.566, p: 0.565, r: 0.396, R: 0.599, s: 0.469, S: 0.536, t: 0.384, u: 0.565, " ": 0.2 };

function breedte(tekst: string, tabel: Record<string, number>, grootte: number): number {
  let som = 0;
  for (const teken of tekst) {
    if (!(teken in tabel)) throw new Error(`Het teken "${teken}" staat niet in de tabel van de test: voeg zijn breedte toe.`);
    som += tabel[teken];
  }
  return som * grootte;
}

/** Hoeveel plaats de titel krijgt in een rij, in een venster van `venster` px breed, volgens src/stijl.css. */
function plaatsVoorTitel(venster: number, nummer: string): { plaats: number; letter: number } {
  // Tot en met 1280 px geldt de dichte rij (de media query); daarboven de ruime.
  const media = "(max-width: 1280px)";
  const smal = venster <= 1280;
  const lees = (selector: string, eigenschap: string) => (smal ? waarde(selector, eigenschap, media) : undefined) ?? waarde(selector, eigenschap)!;
  const pagina = Math.min(venster, px(waarde(".scherm-start", "max-width")!, venster));
  const zij = px(waarde(".scherm-start", "--zij")!, venster);
  const kaart = Number(/minmax\(\d+px, (\d+)px\)/.exec(waarde(".scherm-lessen .start-inhoud", "grid-template-columns")!)![1]);
  const tussen = px(lees(".scherm-lessen .start-inhoud", "gap"), venster);
  const kolom = pagina - 2 * zij - kaart - tussen;
  const lijn = 2 * 1; // .kaart-licht: 1 px links en rechts
  const marge = 2 * px(lees(".les-rijen", "padding"), venster);
  const inKnop = 2 * px(lees(".rij-knop", "padding").split(" ").pop()!, venster);
  const gat = 3 * px(lees(".rij-knop", "gap"), venster);
  const nummerLetter = px(lees(".rij-nummer", "font-size"), venster);
  const nummerVak = Math.max(px(lees(".rij-nummer", "min-width"), venster), breedte(nummer, BALOO_700, nummerLetter));
  const toetsen = px(lees(".rij-toetsen", "width"), venster);
  const rechts = px(lees(".rij-rechts", "width"), venster);
  return { plaats: kolom - lijn - marge - inKnop - gat - nummerVak - toetsen - rechts, letter: px(lees(".rij-titel", "font-size"), venster) };
}

describe("geen titel in de lijst is afgekapt (keuze 33: wordt het krap, dan krimpt de lucht eerst)", () => {
  it("de kolommen: de toetsjes in 92 px, de stempels in 124 px; op 1093 px krimpt de lucht, niet de titel", () => {
    expect(waarde(".rij-toetsen", "width")).toBe("92px");
    expect(waarde(".rij-rechts", "width")).toBe("124px");
    const smal = waarde(".rij-toetsen", "width", "(max-width: 1280px)")!;
    expect(px(smal, 1093)).toBe(60);
    expect(px(smal, 1200)).toBe(92);
    expect(waarde(".rij-titel", "font-size", "(max-width: 1280px)")).toBe("16px");
  });

  // 1093: een laptop van 1366 x 768 met de schaal op 125 %. 1280 en 1281: de grens tussen de dichte en de ruime rij.
  for (const venster of [1093, 1100, 1200, 1280, 1281, 1366]) {
    it(`op ${venster} px past elke titel, ook vet als ze de les van nu is`, () => {
      for (const les of LESSEN) {
        const { plaats, letter } = plaatsVoorTitel(venster, lesNaam(les.id));
        expect(breedte(les.titel, ANDIKA_700, letter), `"${les.titel}" (${lesNaam(les.id)}) op ${venster} px`).toBeLessThanOrEqual(plaats);
      }
      // de rij van een rustpunt: een bredere naam, een kortere titel
      const { plaats, letter } = plaatsVoorTitel(venster, t("rustpunt.naam", { nummer: 4 }));
      expect(breedte(t("rustpunt.rijTitel"), ANDIKA_700, letter)).toBeLessThanOrEqual(plaats);
    });
  }
});

describe("de prent op de kaart (projectdocument 109)", () => {
  it("elke les en elk rustpunt toont zijn eigen prent, nooit het lege vak", () => {
    const w = start(gedaanTot(16));
    const gezien = new Set<string>();
    for (const deel of DELEN) {
      w.querySelector<HTMLButtonElement>(`.tab[data-deel="${deel.nummer}"]`)!.click();
      for (const knop of [...w.querySelectorAll<HTMLButtonElement>(".rij-knop")]) {
        knop.click();
        const vak = w.querySelector<HTMLElement>(".verder-prent")!;
        const etiket = vak.querySelector(".verder-etiket")!.textContent;
        expect(vak.classList.contains("is-leeg"), etiket ?? "").toBe(false);
        const beeld = vak.querySelector<HTMLImageElement>("img.titelprent-beeld")!;
        expect(beeld, etiket ?? "").not.toBeNull();
        gezien.add(beeld.getAttribute("src")!);
      }
    }
    // 17 lessen en 4 rustpunten, elk met een andere prent
    expect(gezien.size).toBe(LESSEN.length + RUSTPUNTEN.length);
  });
});
