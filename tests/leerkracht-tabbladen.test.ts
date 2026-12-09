// @vitest-environment jsdom
//
// Het leerkrachtscherm in drie tabbladen (projectdocumenten 73 en 74;
// docs/beslissingen.md, punt 52): Dit toestel, Lessen en Instellingen. Niets
// van het oude scherm verdwijnt; alleen de naam van het kind is nieuw.

import { afterEach, describe, expect, it, vi } from "vitest";
import { LESSEN, RUSTPUNTEN, t } from "../src/content";
import { leesVoortgang, bewaarVoortgang, type Opslag } from "../src/logica/opslag";
import { markeerAfgewerkt, markeerEindeBereikt, nieuweVoortgang, registreerEindoefening, type Voortgang } from "../src/logica/voortgang";
import { leerkrachtScherm, lesGroepen, tekensPerMinuut } from "../src/schermen/leerkracht";
import { regels, waarde } from "./stijl";

function maakApp(voortgang: Voortgang) {
  return { voortgang, lessen: LESSEN, bewaar: vi.fn(), zetVoorlezen() {}, naarStart: vi.fn(), naarLeerkracht: vi.fn() };
}
function open(v: Voortgang) {
  const w = document.createElement("div");
  document.body.replaceChildren(w);
  const app = maakApp(v);
  leerkrachtScherm(app as never, w);
  return { w, app };
}
/** Start en les 1 tot n gedaan; van elke les een meting van de tijd. */
function gedaanTot(n: number): Voortgang {
  const v = nieuweVoortgang();
  v.instellingen.lessenOpenen = "90";
  markeerAfgewerkt(v, 0);
  markeerEindeBereikt(v, 0);
  for (let id = 1; id <= n; id++) {
    registreerEindoefening(v, id, 0.95, 12.4);
    markeerEindeBereikt(v, id);
    v.tijden.push({ id, les: id, extra: false, datum: "2026-12-03", vanafBlok: 0, totaalMs: 900_000, actiefMs: 872_000, stilMs: 0, blokken: [] });
  }
  return v;
}
const tabKnop = (w: HTMLElement, tab: string) => w.querySelector<HTMLButtonElement>(`#lk-tab-${tab}`)!;
const zichtbaar = (w: HTMLElement) => [...w.querySelectorAll<HTMLElement>(".lk-paneel")].filter((p) => !p.hidden).map((p) => p.dataset.tab);

afterEach(() => document.body.replaceChildren());

describe("de tabbladen", () => {
  it("drie echte knoppen; het scherm opent op Dit toestel", () => {
    const { w } = open(gedaanTot(3));
    const knoppen = [...w.querySelectorAll<HTMLButtonElement>(".lk-tab")];
    expect(knoppen.map((k) => k.textContent)).toEqual(["Dit toestel", "Lessen", "Instellingen"]);
    expect(knoppen.every((k) => k.tagName === "BUTTON" && k.type === "button")).toBe(true);
    expect(knoppen.map((k) => k.getAttribute("aria-selected"))).toEqual(["true", "false", "false"]);
    expect(zichtbaar(w)).toEqual(["toestel"]);
  });

  it("het gekozen tabblad blijft staan, ook als het scherm zichzelf opnieuw tekent", () => {
    const { w } = open(gedaanTot(3));
    tabKnop(w, "instellingen").click();
    expect(zichtbaar(w)).toEqual(["instellingen"]);
    // een schakelaar op dit tabblad tekent het scherm opnieuw
    w.querySelector<HTMLButtonElement>(".lessen-openen .knoppen .knop")!.click();
    expect(zichtbaar(w)).toEqual(["instellingen"]);
    expect(tabKnop(w, "instellingen").getAttribute("aria-selected")).toBe("true");
    tabKnop(w, "lessen").click();
    expect(zichtbaar(w)).toEqual(["lessen"]);
  });

  it("geen knop krijgt vanzelf de focus als het scherm opent (projectdocument 70); een gekozen tabblad houdt de focus", () => {
    const { w } = open(gedaanTot(3));
    expect(w.contains(document.activeElement)).toBe(false);
    // met Tab en Enter gekozen: de focus blijft op dat tabblad, ook na het hertekenen
    tabKnop(w, "lessen").click();
    expect(document.activeElement).toBe(tabKnop(w, "lessen"));
  });

  it("elk onderdeel van het oude scherm staat op een tabblad", () => {
    const v = gedaanTot(16);
    const { w } = open(v);
    const waar: Record<string, string> = {
      // Dit toestel, achter "Meer cijfers"
      ".lk-foto-tabel": "toestel",
      ".toetsen-lk": "toestel",
      ".shift-lk:not(.shift-test-vak)": "toestel",
      // Lessen
      ".lk-les-rij[data-les]": "lessen",
      ".lesfiche": "lessen",
      ".rustpunt-lk": "lessen",
      ".dictee-keuze": "lessen",
      ".dictee-lijst": "lessen",
      ".reispas-lk": "lessen",
      // Instellingen
      ".lessen-openen": "instellingen",
      ".alles-open": "instellingen",
      ".proef-verhaal": "instellingen",
      ".hulp-toetsenbord": "instellingen",
      ".shift-test-vak": "instellingen",
      ".gevaar": "instellingen",
      "#wis-bevestig": "instellingen",
    };
    for (const [kiezer, tab] of Object.entries(waar)) {
      const el = w.querySelector(kiezer);
      expect(el, kiezer).not.toBeNull();
      expect(el!.closest<HTMLElement>(".lk-paneel")!.dataset.tab, kiezer).toBe(tab);
    }
    expect(w.querySelectorAll(".lesfiche")).toHaveLength(LESSEN.length);
    expect(w.querySelectorAll(".rustpunt-lk")).toHaveLength(RUSTPUNTEN.length);
    // de koppen van de oude tabellen en de uitleg staan er nog
    const tekst = w.textContent!;
    for (const sleutel of ["leerkracht.uitleg", "leerkracht.voortgangTitel", "leerkracht.tijdTitel", "leerkracht.toetsenTitel", "leerkracht.wisTitel", "leerkracht.openenCodes"] as const) {
      expect(tekst, sleutel).toContain(t(sleutel as never).split("{")[0]);
    }
  });
});

describe("Dit toestel", () => {
  it("tijd in minuten en seconden, tempo in tekens per minuut, juist en pogingen", () => {
    const { w } = open(gedaanTot(2));
    const cellen = [...w.querySelectorAll('.lk-foto-tabel tr[data-les="1"] td, .lk-foto-tabel tr[data-les="1"] th')].map((c) => c.textContent);
    expect(cellen).toEqual(["Les 1", "14:32", "62", "95%", "1"]);
    expect(tekensPerMinuut(12.4)).toBe(62);
    expect(w.querySelector(".lk-foto-uitleg")!.textContent).toContain("tekens per minuut");
  });

  it("Start en les 1 tot 16 in twee kolommen; een les die niet gedaan is, blijft leeg", () => {
    const { w } = open(gedaanTot(2));
    const tabellen = [...w.querySelectorAll(".lk-foto-tabel")];
    expect(tabellen).toHaveLength(2);
    const ids = tabellen.map((tb) => [...tb.querySelectorAll("tr[data-les]")].map((r) => Number(r.getAttribute("data-les"))));
    expect(ids).toEqual([[0, 1, 2, 3, 4, 5, 6, 7, 8], [9, 10, 11, 12, 13, 14, 15, 16]]);
    const leeg = [...w.querySelectorAll('.lk-foto-tabel tr[data-les="9"] td')].map((c) => c.textContent);
    expect(leeg.every((x) => x === "")).toBe(true);
  });

  it("de naam van het kind: getypt is bewaard, en blijft op het toestel", () => {
    const v = gedaanTot(1);
    const { w, app } = open(v);
    const veld = w.querySelector<HTMLInputElement>("#lk-naam")!;
    expect(veld.value).toBe("");
    veld.value = "Mila";
    veld.dispatchEvent(new Event("input", { bubbles: true }));
    expect(v.kindNaam).toBe("Mila");
    expect(app.bewaar).toHaveBeenCalled();
    // heen en terug door de opslag
    const data = new Map<string, string>();
    const opslag: Opslag = { getItem: (k) => data.get(k) ?? null, setItem: (k, w2) => void data.set(k, w2), removeItem: (k) => void data.delete(k) };
    bewaarVoortgang(v, opslag);
    expect(leesVoortgang(opslag).kindNaam).toBe("Mila");
    expect(nieuweVoortgang().kindNaam).toBe("");
  });

  it("de datum van vandaag staat erbij", () => {
    const { w } = open(gedaanTot(1));
    expect(w.querySelector(".lk-datum")!.textContent).toContain(String(new Date().getFullYear()));
  });

  it("\"Meer cijfers\" toont de andere cijfers en verbergt de tabel; de knop brengt je terug", () => {
    const { w } = open(gedaanTot(2));
    expect(w.querySelector<HTMLElement>(".lk-meer")!.hidden).toBe(true);
    w.querySelector<HTMLButtonElement>(".lk-toestel-kop .knop")!.click();
    expect(w.querySelector<HTMLElement>(".lk-meer")!.hidden).toBe(false);
    expect(w.querySelector<HTMLElement>(".lk-foto")!.hidden).toBe(true);
    expect(w.querySelector(".lk-toestel-kop .knop")!.textContent).toBe(t("leerkracht.terugTabel"));
    w.querySelector<HTMLButtonElement>(".lk-toestel-kop .knop")!.click();
    expect(w.querySelector<HTMLElement>(".lk-foto")!.hidden).toBe(false);
  });
});

describe("Lessen", () => {
  it("vier groepen, telkens tot aan een rustpunt", () => {
    expect(lesGroepen(LESSEN.map((l) => l.id), RUSTPUNTEN.map((r) => r.naLes))).toEqual([[0, 1, 2, 3, 4, 5, 6], [7, 8, 9], [10, 11, 12, 13], [14, 15, 16]]);
    const { w } = open(gedaanTot(2));
    expect([...w.querySelectorAll(".lk-groepen .knop")].map((k) => k.textContent)).toEqual(["Start tot les 6", "Les 7 tot 9", "Les 10 tot 13", "Les 14 tot 16"]);
  });

  it("opent op de groep van de les waar het kind zit", () => {
    const groepOpen = (w: HTMLElement) => [...w.querySelectorAll<HTMLElement>(".lk-les-groep")].filter((g) => !g.hidden).map((g) => g.dataset.groep);
    expect(groepOpen(open(gedaanTot(2)).w)).toEqual(["0"]);
    expect(groepOpen(open(gedaanTot(7)).w)).toEqual(["1"]);
    const { w } = open(gedaanTot(11));
    expect(groepOpen(w)).toEqual(["2"]);
    w.querySelectorAll<HTMLButtonElement>(".lk-groepen .knop")[3].click();
    expect(groepOpen(w)).toEqual(["3"]);
  });

  it("per les een rij met naam, titel, woord en stand", () => {
    const { w } = open(gedaanTot(2));
    const rij = (id: number) => w.querySelector<HTMLElement>(`.lk-les-rij[data-les="${id}"]`)!;
    expect(rij(2).querySelector(".lk-les-naam")!.textContent).toBe("Les 2");
    expect(rij(2).querySelector(".lk-les-titel")!.textContent).toBe(LESSEN.find((l) => l.id === 2)!.titel);
    expect(rij(2).querySelector(".lk-les-woord")!.textContent).toBe("fjjf");
    expect(rij(1).querySelector(".lk-les-woord")!.textContent).toBe(t("leerkracht.geenWoord"));
    expect(rij(2).querySelector(".lk-stand")!.textContent).toBe("Klaar");
    expect(rij(3).querySelector(".lk-stand")!.textContent).toBe("Nu bezig");
    expect(rij(4).querySelector(".lk-stand")!.textContent).toBe("Dicht");
  });

  it("het rustpunt staat als rij op zijn plaats; \"Bekijk resultaten\" opent het blok, de dicteekeuze en de lijst", () => {
    const { w } = open(gedaanTot(6));
    const groep = w.querySelector<HTMLElement>('.lk-les-groep[data-groep="0"]')!;
    const rijen = [...groep.querySelectorAll(".lk-les-rij")];
    expect(rijen[rijen.length - 1].getAttribute("data-rustpunt-rij")).toBe("1");
    const openVak = () => w.querySelector<HTMLElement>('[data-rustpunt-rij="1"] + .lk-open')!;
    expect(openVak().hidden).toBe(true);
    w.querySelector<HTMLButtonElement>('[data-rustpunt-rij="1"] .knop')!.click();
    expect(openVak().hidden).toBe(false);
    expect(openVak().querySelector('.rustpunt-lk[data-rustpunt="1"]')).not.toBeNull();
    expect(openVak().querySelector(".dictee-keuze")).not.toBeNull();
    expect(openVak().querySelector('.dictee-lijst[data-rustpunt="1"]')).not.toBeNull();
    expect(w.querySelector('[data-rustpunt-rij="1"] .knop')!.textContent).toBe(t("leerkracht.verberg"));
  });

  it("de knop Fiche toont de fiche van die les, meteen open", () => {
    const { w } = open(gedaanTot(3));
    w.querySelector<HTMLButtonElement>('.lk-les-rij[data-les="3"] .knop')!.click();
    const vak = w.querySelector<HTMLElement>('.lk-les-rij[data-les="3"] + .lk-open')!;
    expect(vak.hidden).toBe(false);
    expect(vak.querySelector<HTMLDetailsElement>("details.lesfiche")!.open).toBe(true);
  });
});

describe("Instellingen", () => {
  it("de schakelaar staat bovenaan en werkt zoals voordien", () => {
    const v = gedaanTot(1);
    v.instellingen.lessenOpenen = "woord";
    const { w, app } = open(v);
    const knoppen = () => [...w.querySelectorAll<HTMLButtonElement>(".lessen-openen .knoppen .knop")];
    expect(knoppen().map((k) => k.textContent)).toEqual(["Met een woord", "Vanzelf bij 90% juist"]);
    expect(knoppen().map((k) => k.getAttribute("aria-pressed"))).toEqual(["true", "false"]);
    knoppen()[1].click();
    expect(v.instellingen.lessenOpenen).toBe("90");
    expect(app.bewaar).toHaveBeenCalled();
    knoppen()[0].click();
    expect(v.instellingen.lessenOpenen).toBe("woord");
  });

  it("wissen staat apart onder Opgelet, en vraagt nog altijd het woord", () => {
    const v = gedaanTot(3);
    const { w } = open(v);
    const gevaar = w.querySelector<HTMLElement>(".gevaar")!;
    expect(gevaar.querySelector("h2")!.textContent).toBe("Opgelet");
    const knop = [...gevaar.querySelectorAll<HTMLButtonElement>("button")].pop()!;
    knop.click();
    expect(v.lessen["3"]?.afgewerkt).toBe(true);
  });
});

describe("gekozen is een donker vlak, ook op het leerkrachtscherm (projectdocument 93, keuze 25, en 104; docs/beslissingen.md, 62 en 68)", () => {
  it("het gekozen tabblad, de gekozen groep en de gekozen stand: precies een per rij, zonder hoofdknop en zonder geel", () => {
    const { w } = open(gedaanTot(4));
    expect(w.querySelectorAll('.lk-tab[aria-selected="true"]')).toHaveLength(1);
    tabKnop(w, "lessen").click();
    expect(w.querySelectorAll('.lk-tab[aria-selected="true"]')).toHaveLength(1);
    const groepen = () => [...w.querySelectorAll<HTMLButtonElement>(".lk-groepen .knop")];
    expect(groepen().filter((k) => k.getAttribute("aria-pressed") === "true")).toHaveLength(1);
    groepen()[1].click();
    expect(groepen().map((k) => k.getAttribute("aria-pressed"))).toEqual(["false", "true", "false", "false"]);
    // de gekozen groep en de gekozen stand zijn gewone knoppen: terracotta is voor de knop die iets doet
    expect(w.querySelector(".lk-groepen .knop-hoofd")).toBeNull();
    tabKnop(w, "instellingen").click();
    expect(w.querySelector(".lessen-openen .knop-hoofd")).toBeNull();
    expect(w.querySelectorAll('.lessen-openen .knop[aria-pressed="true"]')).toHaveLength(1);
    // de stijl: een donker vlak met witte letters, zonder lijn en zonder geel (tests/gekozen-vlak.test.ts kijkt de hele regel na)
    const kies = '.scherm-leerkracht .knop[aria-pressed]:not(.knop-voorlezen)';
    const gekozen = '.scherm-leerkracht .knop[aria-pressed="true"]:not(.knop-voorlezen)';
    for (const selector of ['.tab[aria-selected="true"]', gekozen]) {
      expect(regels(selector).join(""), selector).toMatch(/background(-color)?:\s*var\(--inkt\)/);
      expect(waarde(selector, "color"), selector).toBe("var(--wit)");
      expect(regels(selector).join(""), selector).not.toMatch(/--kader|box-shadow/);
    }
    // niet gekozen: een licht vlak zonder lijn (in het paneel het iets donkerdere beige; de tabbladen op de pagina het vlak van een kaart)
    expect(waarde(kies, "border-color")).toBe("transparent");
    expect(waarde(kies, "background")).toBe("var(--vlak-knop)");
    expect(waarde(".tab", "border")).toBe("0");
    expect(waarde(".tab", "background")).toBe("var(--vlak)");
    expect(regels(".lk-tab").join("")).not.toMatch(/border|background/);
    expect(waarde(".lk-paneel", "border")).toBe("1px solid var(--lijn-licht)");
  });

  it("het vakje \"Nu bezig\" blijft klein geel (hier is het kind), \"Klaar\" groen; het vakje is geen knop", () => {
    const { w } = open(gedaanTot(3));
    tabKnop(w, "lessen").click();
    const nu = w.querySelector<HTMLElement>(".lk-stand.is-nu")!;
    expect(nu.textContent).toBe(t("leerkracht.stand.nu"));
    expect(nu.tagName).toBe("SPAN");
    expect(w.querySelectorAll(".lk-stand.is-nu")).toHaveLength(1);
    expect(waarde(".lk-stand.is-nu", "background")).toBe("var(--kader)");
    expect(waarde(".lk-stand.is-klaar", "background")).toBe("#d3eedf");
  });
});
