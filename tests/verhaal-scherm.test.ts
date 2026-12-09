// @vitest-environment jsdom
//
// De proef van de verhaalmodus op het scherm (projectdocument 39, V6 tot V9):
// - zolang de leerkracht de proef niet aanzette, ziet de klas er niets van;
// - een hoofdstuk lezen en een machine wekken verandert niets aan de lessen;
// - winnen bewaart de machine, verliezen neemt niets af;
// - het script van projectdocument 50: de slotstrook na het wekken, een
//   opschrift op een voorwerp, de drie noten in de wind;
// - het toverspoor (projectdocument 47, R18): alleen na een juist woord, nooit
//   twee tegelijk, en er gaat geen toets verloren.

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { LESSEN, t, VERHAAL } from "../src/content";
import type { Hoofdstuk, StripBlok } from "../src/content/types";
import { voorleestekst } from "../src/blokken/strip";
import { blokkenVan, lesVan, NIVEAUS } from "../src/logica/verhaal";
import { nieuweVoortgang, type Voortgang } from "../src/logica/voortgang";
import { lesScherm } from "../src/schermen/les";
import { startScherm } from "../src/schermen/start";
import { verhaalScherm } from "../src/schermen/verhaal";
import { maakSpoor, SPOOR } from "../src/weergave/spoor";
import { klik } from "./klik";
import { regels, waarde } from "./stijl";

function maakApp(voortgang: Voortgang) {
  return {
    voortgang,
    lessen: LESSEN,
    bewaar() {},
    zetVoorlezen() {},
    naarStart: vi.fn(),
    naarLes: vi.fn(),
    naarExtra: vi.fn(),
    naarOefenbord: vi.fn(),
    naarLeerkracht: vi.fn(),
    naarVerhaal: vi.fn(),
    naarHoofdstuk: vi.fn(),
  };
}

const toets = (key: string) => new KeyboardEvent("keydown", { key });
let wortel: HTMLElement;

beforeEach(() => {
  vi.useFakeTimers();
  wortel = document.createElement("div");
  document.body.replaceChildren(wortel);
});
afterEach(() => {
  vi.useRealTimers();
  SPOOR.minderBeweging = null;
});

describe("de schakelaar van de proef", () => {
  it("uit (standaard): op het startscherm staat niets van het verhaal", () => {
    const app = maakApp({ ...nieuweVoortgang(), allesOpen: true });
    startScherm(app as never, wortel);
    expect(wortel.querySelector(".modus-tabs")).toBeNull();
    expect(wortel.textContent).not.toContain("Verhaal");
  });

  it("aan: de tabbladen Lessen en Verhaal, in die volgorde; Verhaal opent het verhaal", () => {
    const v = nieuweVoortgang();
    v.instellingen.verhaalProef = true;
    const app = maakApp(v);
    startScherm(app as never, wortel);
    const tabs = [...wortel.querySelectorAll<HTMLButtonElement>(".modus-tab")];
    expect(tabs.map((t) => t.firstChild?.textContent)).toEqual(["Lessen", "Verhaal"]);
    expect(tabs[0].getAttribute("aria-current")).toBe("page");
    tabs[1].click();
    expect(app.naarVerhaal).toHaveBeenCalled();
  });
});

describe("het verhaaloverzicht", () => {
  it("toont zeven hoofdstukken; een dicht hoofdstuk heeft geen prent en geen knop om te lezen", () => {
    const app = maakApp(nieuweVoortgang());
    verhaalScherm(app as never, wortel);
    expect(wortel.querySelectorAll(".weg-knop").length).toBe(7);
    expect(wortel.querySelector(".weg-knop img")).toBeNull();
    expect(wortel.querySelector(".knop-lees")).toBeNull();
    expect(wortel.querySelector(".paneel-zin")?.textContent).toContain("na les 0");
  });

  it("een open hoofdstuk heeft een knop 'Lees de strip'; het lied telt de machines die wakker zijn", () => {
    const v = { ...nieuweVoortgang(), allesOpen: true };
    v.verhaal.machines.speurhond = 1;
    const app = maakApp(v);
    verhaalScherm(app as never, wortel, 3);
    wortel.querySelector<HTMLButtonElement>(".knop-lees")!.click();
    expect(app.naarHoofdstuk).toHaveBeenCalledWith(VERHAAL.hoofdstukken.find((h) => h.id === 3));
    expect(wortel.querySelector(".lied-titel p")?.textContent).toBe("1 van de 4 stukjes");
    // drie noten vooraf, en vier per stukje
    expect(wortel.querySelectorAll(".lied .noot.is-gevuld").length).toBe(7);
  });
});

describe("het verhaaloverzicht, variant 4: de kaart links en de omslagen rechts (docs/beslissingen.md, 62)", () => {
  /** Les 0 tot 8 tot het einde gedaan, hoofdstuk 1 en 2 gelezen: hoofdstuk 3 is nieuw, hoofdstuk 4 tot 7 zijn dicht. */
  function bijLes9(): Voortgang {
    const v = nieuweVoortgang();
    for (let id = 0; id <= 8; id++) v.lessen[String(id)] = { afgewerkt: true, pogingen: 1, mislukt: 0, besteNauwkeurigheid: 0.96, sterren: 2, snelheden: [], bezigBij: null, eindeBereikt: true, eersteDag: null, geopend: true };
    v.verhaal.gelezen = [1, 2];
    return v;
  }
  const omslagen = () => [...wortel.querySelectorAll<HTMLButtonElement>(".weg .weg-knop")];
  const gekozen = () => omslagen().filter((k) => k.getAttribute("aria-pressed") === "true");
  const kaart = () => wortel.querySelector<HTMLElement>(".verhaal-kaart")!;

  it("bovenaan dezelfde bovenbalk als Lessen en Oefenen: het logo, de tabbladen met Verhaal geel, het streepje, Oefenbord en het luidsprekertje (projectdocument 104, deel 5)", () => {
    const v = bijLes9();
    v.instellingen.verhaalProef = true;
    const app = maakApp(v);
    verhaalScherm(app as never, wortel);
    const balk = wortel.querySelector(".scherm-verhaal > .start-kop")!;
    expect(balk).not.toBeNull();
    expect(wortel.querySelector(".scherm-verhaal")!.classList.contains("scherm-start")).toBe(true);
    // geen losse knop terug naar Lessen meer
    expect(wortel.querySelector(".kop, .knop-terug")).toBeNull();
    expect(balk.querySelector(".logo-naam")!.textContent).toBe(t("app.titel"));
    const tabs = [...balk.querySelectorAll<HTMLButtonElement>(".modus-tab")];
    expect(tabs.map((k) => k.firstChild!.textContent)).toEqual([t("start.tabLessen"), t("start.tabOefenen"), t("start.tabVerhaal")]);
    // Verhaal is waar je bent: het gele tabblad
    expect(tabs.filter((k) => k.getAttribute("aria-current") === "page")).toEqual([tabs[2]]);
    expect(balk.querySelector(".kop-streep")).not.toBeNull();
    expect(balk.querySelector(".start-knoppen .knop")!.textContent).toBe(t("knop.oefenbord"));
    expect(balk.querySelector(".knop-voorlezen")).not.toBeNull();
    // Lessen brengt je terug naar het startscherm
    tabs[0].click();
    expect(app.naarStart).toHaveBeenCalled();
  });

  it("twee kolommen zonder buitenste kaart: links de grote kaart, rechts de kop, de zeven omslagen en het lied", () => {
    verhaalScherm(maakApp(bijLes9()) as never, wortel);
    const inhoud = wortel.querySelector(".verhaal-inhoud")!;
    expect([...inhoud.children].map((c) => c.className)).toEqual(["kaart verhaal-kaart", "verhaal-kolom"]);
    // geen kader in een kader: de inhoud zelf is geen kaart, en in de grote kaart staat geen tweede kaart
    expect(inhoud.classList.contains("kaart")).toBe(false);
    expect(kaart().querySelector(".kaart, .machine-kaart")).toBeNull();
    expect([...wortel.querySelector(".verhaal-kolom")!.children].map((c) => c.className)).toEqual(["lessen-kop", "weg", "lied"]);
    expect(wortel.querySelector(".verhaal-kolom .lessen-totaal")!.textContent).toBe("2 van de 7 hoofdstukken gelezen");
    expect(omslagen()).toHaveLength(7);
  });

  it("bij openen staat de kaart op het eerste nieuwe hoofdstuk; precies een omslag is gekozen en de kaart toont dat hoofdstuk", () => {
    verhaalScherm(maakApp(bijLes9()) as never, wortel);
    const h = (id: number) => VERHAAL.hoofdstukken.find((x) => x.id === id)!;
    const toont = (id: number) => {
      expect(gekozen()).toHaveLength(1);
      expect(gekozen()[0]).toBe(omslagen()[id - 1]);
      expect(kaart().querySelector(".verhaal-titel")!.textContent).toBe(h(id).titel);
      expect(kaart().querySelector(".verhaal-etiket")!.textContent).toBe(`Hoofdstuk ${id}`);
    };
    toont(3);
    expect(kaart().querySelector(".paneel-zin")!.textContent).toBe(h(3).zin);
    expect(kaart().querySelector(".knop-lees")!.textContent).toContain("Lees de strip");
    // een klik op een omslag kiest; er start niets
    const app = maakApp(bijLes9());
    wortel.replaceChildren();
    verhaalScherm(app as never, wortel);
    for (const id of [1, 2, 5, 7, 3]) {
      omslagen()[id - 1].click();
      toont(id);
      expect(app.naarHoofdstuk).not.toHaveBeenCalled();
    }
    // de pijltjes kiezen het hoofdstuk ernaast
    const scherm = verhaalScherm(app as never, (wortel.replaceChildren(), wortel));
    scherm.opToets!(toets("ArrowLeft"));
    toont(2);
    scherm.opToets!(toets("ArrowRight"));
    scherm.opToets!(toets("ArrowRight"));
    toont(4);
  });

  it("het etiket toont het nummer zonder nul, in typemachineletters", () => {
    verhaalScherm(maakApp(bijLes9()) as never, wortel);
    const etiket = kaart().querySelector<HTMLElement>(".verhaal-prent .verhaal-etiket")!;
    expect(etiket.classList.contains("etiket")).toBe(true);
    for (const knop of omslagen()) {
      knop.click();
      expect(kaart().querySelector(".verhaal-etiket")!.textContent).toMatch(/^Hoofdstuk [1-7]$/);
    }
  });

  it("niets verspringt bij het kiezen: de titel, de zin, de rij van de knop en de regel van de machine staan er altijd, ook leeg", () => {
    verhaalScherm(maakApp(bijLes9()) as never, wortel);
    const stukken = () => [...kaart().querySelector(".verhaal-tekst")!.children].map((c) => c.className.split(" ")[0]);
    const vast = ["verhaal-titel", "paneel-zin", "verhaal-knop-rij", "verhaal-machine"];
    // hoofdstuk 3: een machine die nog slaapt, met haar drie lege tandwielen
    expect(stukken()).toEqual(vast);
    expect(kaart().querySelector(".verhaal-machine")!.classList.contains("is-slaapt")).toBe(true);
    expect(kaart().querySelectorAll(".verhaal-machine .tandwiel.is-leeg")).toHaveLength(3);
    // hoofdstuk 1: open, zonder machine: de regel is leeg maar staat er
    omslagen()[0].click();
    expect(stukken()).toEqual(vast);
    expect(kaart().querySelector(".knop-lees")!.textContent).toContain("Lees nog eens");
    expect(kaart().querySelector(".verhaal-machine")!.classList.contains("is-leeg")).toBe(true);
    expect(kaart().querySelector(".verhaal-machine")!.children).toHaveLength(0);
    // hoofdstuk 4: op slot: geen prent, geen knop, geen machine; de rijen staan er
    omslagen()[3].click();
    expect(stukken()).toEqual(vast);
    expect(kaart().querySelector(".verhaal-prent")!.classList.contains("is-leeg")).toBe(true);
    expect(kaart().querySelector(".verhaal-prent img")).toBeNull();
    expect(kaart().querySelector(".verhaal-knop-rij")!.children).toHaveLength(0);
    expect(kaart().querySelector(".paneel-zin")!.textContent).toBe("Dit hoofdstuk gaat open na les 9.");
    expect(omslagen()[3].classList.contains("is-dicht")).toBe(true);
    expect(omslagen()[3].querySelector(".weg-omslag.is-leeg .slot-icoon")).not.toBeNull();
  });

  it("de stijl: een omslag heeft de lichte lijn, ook gekozen, met het etiket GEKOZEN; de grote kaart is de blikvanger; het lied heeft geen kader", () => {
    verhaalScherm(maakApp(bijLes9()) as never, wortel);
    expect(waarde(".weg-knop", "border")).toBe("1px solid var(--lijn-licht)");
    // de gekozen omslag: geen inktlijn meer, wel het etiket "GEKOZEN" op de bovenrand (projectdocument 104, deel 10)
    expect(regels('.weg-knop[aria-pressed="true"]')).toHaveLength(0);
    expect(regels('.weg-knop[aria-pressed="true"]::after')).toHaveLength(0);
    expect(waarde('.weg-knop[aria-pressed="true"] .gekozen-etiket', "display")).toBe("inline-flex");
    expect(waarde(".weg-knop .gekozen-etiket", "right")).toBe("8px");
    for (const knop of omslagen()) expect(knop.querySelector(".gekozen-etiket")!.textContent).toBe("Gekozen");
    // het etiket van een omslag in de tweede rij komt niet tegen de rij erboven: tussen de rijen is meer lucht dan het uitsteekt
    expect(parseFloat(waarde(".weg", "row-gap")!)).toBeGreaterThan(12);
    expect(waarde(".weg-knop:focus-visible", "outline")).toBe("2px solid var(--accent)");
    expect(waarde(".weg", "grid-template-columns")).toBe("repeat(4, minmax(0, 1fr))");
    expect(waarde(".verhaal-kaart", "box-shadow")).toContain("var(--inkt)");
    expect(regels(".lied-balk").join("")).not.toMatch(/border|background/);
    // het scherm schuift niet: het is precies zo hoog als het venster
    expect(waarde(".scherm-verhaal", "overflow")).toBe("hidden");
    expect(regels(".verhaal-kaart").join("")).not.toMatch(/overflow:\s*auto/);
  });
});

describe("het tandwiel op de omslag en de knop om meteen te wekken (projectdocument 102, deel 4; docs/beslissingen.md, 67)", () => {
  const h = (id: number) => VERHAAL.hoofdstukken.find((x) => x.id === id)!;
  /** Les 0 tot 9 gedaan: hoofdstuk 1 tot 3 gelezen, hoofdstuk 4 is nieuw, hoofdstuk 5 tot 7 zijn dicht. */
  function metGelezen(gelezen: number[], machines: Record<string, number> = {}): Voortgang {
    const v = nieuweVoortgang();
    for (let id = 0; id <= 9; id++) v.lessen[String(id)] = { afgewerkt: true, pogingen: 1, mislukt: 0, besteNauwkeurigheid: 0.96, sterren: 2, snelheden: [], bezigBij: null, eindeBereikt: true, eersteDag: null, geopend: true };
    v.verhaal.gelezen = gelezen;
    v.verhaal.machines = machines;
    return v;
  }
  const omslagen = () => [...wortel.querySelectorAll<HTMLButtonElement>(".weg .weg-knop")];
  const kaart = () => wortel.querySelector<HTMLElement>(".verhaal-kaart")!;
  const wekKnop = () => kaart().querySelector<HTMLButtonElement>(".knop-wek");

  it("alleen de omslagen van hoofdstukken met een machine hebben een tandwiel: hoofdstuk 3, 4, 5 en 7", () => {
    expect(VERHAAL.hoofdstukken.filter((x) => x.machine).map((x) => x.id)).toEqual([3, 4, 5, 7]);
    verhaalScherm(maakApp(metGelezen([1, 2, 3])) as never, wortel);
    expect(omslagen().map((k) => k.querySelectorAll(".weg-omslag .weg-machine").length)).toEqual([0, 0, 1, 1, 1, 0, 1]);
    // een tandwiel per omslag, in het rondje, binnen de omslag (de prent is versiering voor een schermlezer)
    for (const k of omslagen()) {
      const rondje = k.querySelector(".weg-machine");
      if (!rondje) continue;
      expect(rondje.querySelectorAll("svg.tandwiel")).toHaveLength(1);
      expect(rondje.closest(".weg-omslag")!.getAttribute("aria-hidden")).toBe("true");
    }
    // ook op een omslag zonder prent (op slot of komt later): daar staat het naast het slotje
    expect(omslagen()[4].classList.contains("is-dicht")).toBe(true);
    expect(omslagen()[4].querySelector(".weg-omslag.is-leeg .weg-machine")).not.toBeNull();
  });

  it("het tandwiel is donker als de machine wakker is, en grijs als ze nog slaapt", () => {
    verhaalScherm(maakApp(metGelezen([1, 2, 3])) as never, wortel);
    expect(omslagen()[2].querySelector(".weg-machine")!.classList.contains("is-wakker")).toBe(false);
    wortel.replaceChildren();
    verhaalScherm(maakApp(metGelezen([1, 2, 3], { speurhond: 1 })) as never, wortel);
    expect(omslagen()[2].querySelector(".weg-machine")!.classList.contains("is-wakker")).toBe(true);
    // de andere machines slapen nog
    for (const i of [3, 4, 6]) expect(omslagen()[i].querySelector(".weg-machine")!.classList.contains("is-wakker"), `hoofdstuk ${i + 1}`).toBe(false);
    // de stijl: een rondje van 28 px in de hoek rechts onder, met een dunne lijn; donker als ze wakker is
    expect(waarde(".weg-machine", "position")).toBe("absolute");
    expect(waarde(".weg-machine", "right")).toBe("4px");
    expect(waarde(".weg-machine", "bottom")).toBe("4px");
    expect(waarde(".weg-machine", "width")).toBe("28px");
    expect(waarde(".weg-machine", "border")).toBe("1px solid var(--inkt)");
    expect(waarde(".weg-machine", "border-radius")).toBe("50%");
    expect(waarde(".weg-machine.is-wakker", "color")).toBe("var(--tekst)");
    expect(waarde(".weg-machine", "color")).not.toBe("var(--tekst)");
    expect(waarde(".weg-omslag.is-leeg .weg-machine", "color")).not.toBe(waarde(".weg-machine", "color"));
    expect(waarde(".weg-omslag", "position")).toBe("relative");
    // geen geel en geen dikke lijn: het tandwiel is geen blikvanger
    expect(regels(".weg-machine").join("")).not.toMatch(/--kader|--lijn\)|box-shadow/);
  });

  it("een schermlezer hoort dat er een machine is, en of ze wakker is", () => {
    verhaalScherm(maakApp(metGelezen([1, 2, 3], { speurhond: 2 })) as never, wortel);
    const verborgen = (i: number) => omslagen()[i].querySelector(":scope > .verborgen")?.textContent ?? null;
    expect(verborgen(2)).toBe("Hier is een machine wakker.");
    expect(verborgen(3)).toBe("Hier slaapt een machine.");
    expect(verborgen(0)).toBeNull();
    expect(verborgen(5)).toBeNull();
  });

  it("de knop om te wekken staat er alleen bij een gelezen hoofdstuk met een machine", () => {
    // hoofdstuk 3 is nieuw (nog niet gelezen): eerst lezen, dan wekken
    verhaalScherm(maakApp(metGelezen([1, 2])) as never, wortel);
    expect(kaart().querySelector(".verhaal-titel")!.textContent).toBe("Iets op de weg");
    expect(kaart().querySelector(".knop-lees")!.textContent).toContain("Lees de strip");
    expect(wekKnop()).toBeNull();
    wortel.replaceChildren();

    // hoofdstuk 3 is gelezen: de knop staat er, onderaan in de regel van de machine (projectdocument 104, deel 9);
    // "Lees nog eens" staat alleen in zijn rij
    verhaalScherm(maakApp(metGelezen([1, 2, 3])) as never, wortel);
    omslagen()[2].click();
    expect([...kaart().querySelector(".verhaal-knop-rij")!.children].map((k) => k.className)).toEqual(["knop knop-hoofd knop-verder knop-lees"]);
    expect([...kaart().querySelector(".verhaal-machine")!.children].map((k) => k.className)).toEqual(["machine-rond", "verhaal-machine-tekst", "knop knop-tweede knop-wek"]);
    // hoofdstuk 1 en 2: gelezen, zonder machine: geen knop
    for (const i of [0, 1]) {
      omslagen()[i].click();
      expect(kaart().querySelector(".knop-lees")!.textContent, `hoofdstuk ${i + 1}`).toContain("Lees nog eens");
      expect(wekKnop(), `hoofdstuk ${i + 1}`).toBeNull();
    }
    // hoofdstuk 4: een machine, maar nog niet gelezen (nieuw); hoofdstuk 5: een machine, maar op slot
    omslagen()[3].click();
    expect(omslagen()[3].classList.contains("is-nieuw")).toBe(true);
    expect(wekKnop()).toBeNull();
    omslagen()[4].click();
    expect(kaart().querySelector(".verhaal-knop-rij")!.children).toHaveLength(0);
    // terug naar hoofdstuk 3: de knop staat er weer, een keer
    omslagen()[2].click();
    expect(kaart().querySelectorAll(".knop-wek")).toHaveLength(1);
  });

  it("de tekst draagt de naam van de machine: \"Wek de speurhond\" als ze nog slaapt, \"Wek de speurhond nog eens\" als ze wakker is, met een klein tandwiel ervoor (projectdocument 104, deel 9)", () => {
    verhaalScherm(maakApp(metGelezen([1, 2, 3])) as never, wortel);
    omslagen()[2].click();
    expect(wekKnop()!.textContent).toBe("Wek de speurhond");
    expect(wekKnop()!.firstElementChild!.matches("svg.tandwiel")).toBe(true);
    // geen verborgen naam meer: de naam staat op de knop zelf
    expect(wekKnop()!.querySelector(".verborgen")).toBeNull();
    wortel.replaceChildren();
    verhaalScherm(maakApp(metGelezen([1, 2, 3], { speurhond: 1 })) as never, wortel);
    omslagen()[2].click();
    expect(wekKnop()!.textContent).toBe("Wek de speurhond nog eens");
    // de tekst komt uit teksten.json, met de naam van de machine op haar plaats
    expect(t("verhaal.wek", { machine: "de lantaarn" })).toBe("Wek de lantaarn");
    expect(t("verhaal.wekOpnieuw", { machine: "de lantaarn" })).toBe("Wek de lantaarn nog eens");
  });

  it("elke machine: de knop draagt haar naam en past in de regel (de naam van de machine mag op twee regels)", () => {
    const v = metGelezen([1, 2, 3, 4, 5, 6, 7]);
    for (const l of LESSEN) v.lessen[String(l.id)] = { afgewerkt: true, pogingen: 1, mislukt: 0, besteNauwkeurigheid: 0.96, sterren: 2, snelheden: [], bezigBij: null, eindeBereikt: true, eersteDag: null, geopend: true };
    verhaalScherm(maakApp(v) as never, wortel);
    const namen: string[] = [];
    for (const i of [2, 3, 4, 6]) {
      omslagen()[i].click();
      namen.push(wekKnop()!.textContent!);
    }
    expect(namen).toEqual(["Wek de speurhond", "Wek de lantaarn", "Wek de verkenner", "Wek de ridder"]);
    // de regel van de machine is even hoog met of zonder knop, en met de naam op een of twee regels (gemeten in Chrome:
    // 80 px op 1366 x 768, 78 px op 125 %, voor elk hoofdstuk; docs/beslissingen.md, 76)
    expect(waarde(".verhaal-machine", "min-height")).toBe("calc(66px + clamp(8px, calc(1.6 * var(--vh)), 12px) + 2px)");
    expect(waarde(".knop-wek", "min-height")).toBe("44px");
    expect(waarde(".knop-wek", "margin-left")).toBe("auto");
  });

  it("\"Lees nog eens\" blijft de hoofdknop, met Enter; de knop om te wekken is een tweede knop met de dunne inktlijn", () => {
    verhaalScherm(maakApp(metGelezen([1, 2, 3], { speurhond: 1 })) as never, wortel);
    omslagen()[2].click();
    expect(kaart().querySelectorAll(".knop-hoofd")).toHaveLength(1);
    expect(wekKnop()!.classList.contains("knop-hoofd")).toBe(false);
    expect(wekKnop()!.classList.contains("knop-tweede")).toBe(true);
    expect(waarde(".knop-tweede", "border")).toBe("var(--lijn-knop)");
    // de Enter-toets staat alleen in de hoofdknop getekend, en de focus gaat naar de hoofdknop
    expect(kaart().querySelectorAll(".toets-in-tekst")).toHaveLength(1);
    expect(kaart().querySelector(".knop-lees .toets-in-tekst")).not.toBeNull();
    expect(document.activeElement).toBe(kaart().querySelector(".knop-lees"));
    // de knop om te wekken blijft op een regel
    expect(waarde(".knop-wek", "white-space")).toBe("nowrap");
  });

  it("een klik opent het hoofdstuk bij het blok van de machine; \"Lees nog eens\" begint bij de eerste strook", () => {
    const app = maakApp(metGelezen([1, 2, 3], { speurhond: 1 }));
    verhaalScherm(app as never, wortel);
    omslagen()[2].click();
    // een klik op een omslag start niets
    expect(app.naarHoofdstuk).not.toHaveBeenCalled();
    wekKnop()!.click();
    expect(app.naarHoofdstuk).toHaveBeenCalledTimes(1);
    const [hoofdstuk, blok] = app.naarHoofdstuk.mock.calls[0];
    expect(hoofdstuk).toBe(h(3));
    const blokken = blokkenVan(h(3), VERHAAL, LESSEN);
    expect(blokken[blok].type).toBe("machine");
    // er gaan stroken aan vooraf (die slaat de knop over) en er komt een slotstrook na (die blijft)
    expect(blok).toBeGreaterThan(0);
    expect(blokken.slice(blok + 1).map((b) => b.type)).toEqual(["strip"]);
    kaart().querySelector<HTMLButtonElement>(".knop-lees")!.click();
    expect(app.naarHoofdstuk).toHaveBeenLastCalledWith(h(3));
  });

  it("het hoofdstuk openen bij dat blok toont meteen \"Hoe moeilijk wil je het?\", zonder de stroken ervoor; na het wekken komt de slotstrook", () => {
    const blokken = blokkenVan(h(3), VERHAAL, LESSEN);
    const blok = blokken.findIndex((b) => b.type === "machine");
    const einde = vi.fn();
    const v = metGelezen([1, 2, 3]);
    const scherm = lesScherm(maakApp(v) as never, lesVan(h(3), LESSEN), wortel, { startBlok: blok, verhaal: { hoofdstuk: h(3), blokken, opGelezen: vi.fn(), terug: vi.fn(), einde } });
    expect(wortel.querySelector(".blok-strip")).toBeNull();
    expect(wortel.querySelectorAll(".niveau-kaart")).toHaveLength(3);
    // er start niets vanzelf: het kind kiest zelf hoe moeilijk
    vi.advanceTimersByTime(5000);
    expect(wortel.querySelector(".machine-wek")).toBeNull();
    wortel.querySelector<HTMLButtonElement>('.niveau-kaart[data-niveau="1"]')!.click();
    for (let i = 0; i < NIVEAUS[1].woorden; i++) {
      for (const letter of wortel.querySelector(".machine-wek .verborgen")!.textContent!) scherm.opToets!(toets(letter));
    }
    vi.advanceTimersByTime(2000);
    expect(v.verhaal.machines.speurhond).toBe(1);
    expect(wortel.querySelector(".machine-einde.is-wakker")).not.toBeNull();
    // verder: de slotstrook van het hoofdstuk, zoals na het lezen van de strip
    wortel.querySelector<HTMLButtonElement>(".machine-einde .knop-hoofd")!.click();
    expect(wortel.querySelector(".wek-vak")).toBeNull();
    expect(wortel.querySelector(".blok-strip .strip-vertel")?.textContent).toBe("Fien typt tot zijn veer vol is. Hij beweegt weer!");
    expect(einde).not.toHaveBeenCalled();
    scherm.opToets!(toets("Enter"));
    expect(einde).toHaveBeenCalled();
  });
});

describe("een hoofdstuk met een machine", () => {
  const h3 = VERHAAL.hoofdstukken.find((h) => h.id === 3)!;

  function open(v: Voortgang, h: Hoofdstuk = h3) {
    const app = maakApp(v);
    const gelezen = vi.fn();
    const einde = vi.fn();
    const scherm = lesScherm(app as never, lesVan(h, LESSEN), wortel, {
      startBlok: 0,
      verhaal: { hoofdstuk: h, blokken: blokkenVan(h, VERHAAL, LESSEN), opGelezen: gelezen, terug: vi.fn(), einde },
    });
    return { app, scherm, gelezen, einde };
  }

  /** Lees de stroken tot aan de strook met het wek-vak (de laatste voor het spel). */
  function openBijWekvak(v: Voortgang, h: Hoofdstuk = h3) {
    const geopend = open(v, h);
    while (!wortel.querySelector(".wek-vak") && wortel.querySelector(".blok-strip")) geopend.scherm.opToets!(toets("Enter"));
    return geopend;
  }

  const woord = () => wortel.querySelector(".machine-wek .verborgen")!.textContent!;
  function typWoord(scherm: ReturnType<typeof open>["scherm"]) {
    for (const letter of woord()) scherm.opToets!(toets(letter));
  }
  function maakFout(scherm: ReturnType<typeof open>["scherm"]) {
    const juist = wortel.querySelector(".machine-wek .cursor")!.textContent!;
    scherm.opToets!(toets(juist === "x" ? "q" : "x"));
  }

  it("een vak zonder prent toont in het verhaal wat er moet komen; de tekst staat er al", () => {
    open(nieuweVoortgang());
    const leeg = wortel.querySelector(".strip-prent.is-leeg");
    expect(leeg).not.toBeNull();
    expect(leeg!.querySelector(".strip-schets")?.textContent).toContain("opwindsleutel");
    expect(leeg!.querySelectorAll(".strip-ballon").length).toBe(2);
  });

  it("de strook toont het wek-vak; Enter gaat naar 'Hoe moeilijk?' en er start niets vanzelf", () => {
    const { scherm, gelezen } = openBijWekvak(nieuweVoortgang());
    expect(wortel.querySelector(".wek-vak.is-slaapt")).not.toBeNull();
    expect(wortel.querySelector(".kop-titel")?.textContent).toBe("Hoofdstuk 3 · Iets op de weg");
    expect(gelezen).not.toHaveBeenCalled();
    scherm.opToets!(toets("Enter"));
    expect(gelezen).toHaveBeenCalled();
    expect(wortel.querySelectorAll(".niveau-kaart").length).toBe(3);
    // een, twee en drie tandwielen
    expect([...wortel.querySelectorAll(".niveau-kaart")].map((k) => k.querySelectorAll(".tandwiel").length)).toEqual([1, 2, 3]);
    vi.advanceTimersByTime(5000);
    expect(wortel.querySelector(".machine-wek")).toBeNull();
  });

  it("alle woorden juist: de machine is wakker, en aan de lessen verandert niets", () => {
    const v = nieuweVoortgang();
    const { scherm, einde } = openBijWekvak(v);
    scherm.opToets!(toets("Enter"));
    wortel.querySelector<HTMLButtonElement>('.niveau-kaart[data-niveau="1"]')!.click();
    expect(wortel.classList.contains("zonder-toetsenbord") || wortel.querySelector(".zonder-toetsenbord")).toBeFalsy();
    for (let i = 0; i < NIVEAUS[1].woorden; i++) {
      // een spatie uit gewoonte voor het woord is geen fout
      scherm.opToets!(toets(" "));
      typWoord(scherm);
    }
    // Het laatste woord: eerst het toverspoor naar de opwindsleutel, dan het slot.
    expect(wortel.querySelector(".machine-einde")).toBeNull();
    vi.advanceTimersByTime(2000);
    expect(v.verhaal.machines).toEqual({ speurhond: 1 });
    expect(wortel.querySelector(".machine-einde.is-wakker")).not.toBeNull();
    expect(wortel.querySelector(".machine-einde .ballon")?.textContent).toBe("Hij doet het weer!");
    // Het lied tot nu: de drie noten uit de wind, en ernaast de vier nieuwe noten.
    const noten = [...wortel.querySelectorAll(".machine-einde .noot")];
    expect(noten).toHaveLength(7);
    expect(noten.every((n) => n.classList.contains("is-gevuld"))).toBe(true);
    expect(noten.map((n) => n.classList.contains("is-nieuw"))).toEqual([false, false, false, true, true, true, true]);
    expect(wortel.querySelector(".machine-einde .machine-prent")?.getAttribute("style")).toContain("--grijs:0");
    expect(v.lessen).toEqual({});
    expect(v.tijden).toEqual([]);
    // de metingen per toets tellen wel mee
    expect(v.metingen.length).toBe(1);
    expect(v.metingen[0].blok).toBe("machine");
    // Verder: eerst de slotstrook (wat de speurhond doet nu hij wakker is), dan pas het einde.
    wortel.querySelector<HTMLButtonElement>(".machine-einde .knop-hoofd")!.click();
    expect(einde).not.toHaveBeenCalled();
    expect(wortel.querySelector(".blok-strip")).not.toBeNull();
    expect(wortel.querySelector(".wek-vak")).toBeNull();
    expect(wortel.querySelector(".strip-vertel")?.textContent).toBe("Fien typt tot zijn veer vol is. Hij beweegt weer!");
    scherm.opToets!(toets("Enter"));
    expect(einde).toHaveBeenCalled();
  });

  it("een fout kost een vel papier, maar een letter kost er hoogstens een", () => {
    const { scherm } = openBijWekvak(nieuweVoortgang());
    scherm.opToets!(toets("Enter"));
    wortel.querySelector<HTMLButtonElement>('.niveau-kaart[data-niveau="1"]')!.click();
    const over = () => wortel.querySelectorAll(".vel:not(.is-weg)").length;
    expect(over()).toBe(NIVEAUS[1].vellen);
    maakFout(scherm);
    maakFout(scherm);
    maakFout(scherm);
    expect(over()).toBe(NIVEAUS[1].vellen - 1);
    expect(wortel.querySelector(".machine-wek .cursor.fout")).not.toBeNull();
  });

  it("papier op: de machine slaapt verder, er wordt niets afgenomen, en het kind mag opnieuw", () => {
    const v = nieuweVoortgang();
    const { scherm } = openBijWekvak(v);
    scherm.opToets!(toets("Enter"));
    wortel.querySelector<HTMLButtonElement>('.niveau-kaart[data-niveau="3"]')!.click();
    // moeilijk: zonder schermtoetsenbord
    expect(wortel.querySelector(".scherm-les")?.classList.contains("zonder-toetsenbord")).toBe(true);
    for (let i = 0; i < NIVEAUS[3].vellen; i++) {
      maakFout(scherm);
      if (i < NIVEAUS[3].vellen - 1) scherm.opToets!(toets(wortel.querySelector(".machine-wek .cursor")!.textContent!));
    }
    expect(wortel.querySelector(".machine-einde.is-slaapt")).not.toBeNull();
    expect(v.verhaal.machines).toEqual({});
    const knoppen = [...wortel.querySelectorAll<HTMLButtonElement>(".machine-einde .knop")];
    expect(knoppen.map((k) => k.firstChild?.textContent)).toEqual(["Probeer opnieuw", "Kies opnieuw hoe moeilijk", "Lees verder"]);
    knoppen[0].click();
    expect(wortel.querySelectorAll(".vel:not(.is-weg)").length).toBe(NIVEAUS[3].vellen);
  });

  it("wie de machine niet wakker krijgt, kan toch verder lezen: de slotstrook komt, de machine blijft slapen", () => {
    const v = nieuweVoortgang();
    const { scherm, einde } = openBijWekvak(v);
    scherm.opToets!(toets("Enter"));
    wortel.querySelector<HTMLButtonElement>('.niveau-kaart[data-niveau="3"]')!.click();
    for (let i = 0; i < NIVEAUS[3].vellen; i++) {
      maakFout(scherm);
      if (i < NIVEAUS[3].vellen - 1) scherm.opToets!(toets(wortel.querySelector(".machine-wek .cursor")!.textContent!));
    }
    klik([...wortel.querySelectorAll<HTMLButtonElement>(".machine-einde .knop")].at(-1)!);
    expect(wortel.querySelector(".blok-strip .strip-vertel")?.textContent).toBe("Fien typt tot zijn veer vol is. Hij beweegt weer!");
    expect(v.verhaal.machines).toEqual({});
    scherm.opToets!(toets("Enter"));
    expect(einde).toHaveBeenCalled();
  });

  it("\"Niet nu: lees verder\" onder de niveaus gaat naar de slotstrook, zonder te typen", () => {
    const v = nieuweVoortgang();
    const { scherm, einde } = openBijWekvak(v);
    scherm.opToets!(toets("Enter"));
    const nietNu = wortel.querySelector<HTMLButtonElement>(".machine-nietnu")!;
    expect(nietNu.textContent).toBe("Niet nu: lees verder");
    // geen hoofdknop: de drie niveaus blijven de keuze
    expect(nietNu.classList.contains("knop-hoofd")).toBe(false);
    nietNu.click();
    expect(wortel.querySelector(".blok-strip")).not.toBeNull();
    expect(wortel.querySelector(".wek-vak")).toBeNull();
    expect(v.verhaal.machines).toEqual({});
    expect(v.metingen).toEqual([]);
    scherm.opToets!(toets("Enter"));
    expect(einde).toHaveBeenCalled();
  });

  it("is de machine al wakker, dan staat ze in kleur in de strook en slaat Enter het spel over", () => {
    const v = nieuweVoortgang();
    v.verhaal.machines.speurhond = 2;
    const { scherm, einde } = openBijWekvak(v);
    expect(wortel.querySelector(".wek-vak.is-wakker")).not.toBeNull();
    scherm.opToets!(toets("Enter"));
    // het spel is overgeslagen: de slotstrook staat er, en daarna is het hoofdstuk uit
    expect(wortel.querySelector(".niveau-kaart")).toBeNull();
    expect(wortel.querySelector(".blok-strip .strip-vertel")?.textContent).toBe("Fien typt tot zijn veer vol is. Hij beweegt weer!");
    expect(einde).not.toHaveBeenCalled();
    scherm.opToets!(toets("Enter"));
    expect(einde).toHaveBeenCalled();
  });

  // ---------- het toverspoor (projectdocument 47, R18) ----------

  const sleutelHoek = () => wortel.querySelector<SVGElement>(".machine-wek .sleutel-rad")?.style.transform ?? "";
  function startWekken(v: Voortgang, niveau = 1) {
    const geopend = openBijWekvak(v);
    geopend.scherm.opToets!(toets("Enter"));
    wortel.querySelector<HTMLButtonElement>(`.niveau-kaart[data-niveau="${niveau}"]`)!.click();
    return geopend;
  }

  it("het wekscherm van de speurhond: de app tekent de opwindsleutel op de prent, en er is een laag voor het spoor", () => {
    startWekken(nieuweVoortgang());
    const sleutel = wortel.querySelector<SVGSVGElement>(".machine-wek .machine-prent .sleutel")!;
    expect(sleutel).not.toBeNull();
    const plek = VERHAAL.machines[0].sleutel!;
    expect([sleutel.style.left, sleutel.style.top, sleutel.style.width]).toEqual([`${plek.x}%`, `${plek.y}%`, `${plek.maat}%`]);
    expect(wortel.querySelectorAll(".machine-wek .spoor-laag")).toHaveLength(1);
    expect(wortel.querySelectorAll(".spoor-laag .spoor-puntje")).toHaveLength(6);
    expect(sleutelHoek()).toBe("");
  });

  it("alleen na een juist woord: een fout of een letter draait de sleutel niet; een woord draait hem een tandje", () => {
    SPOOR.minderBeweging = true; // het spoor komt meteen aan
    const { scherm } = startWekken(nieuweVoortgang());
    maakFout(scherm);
    scherm.opToets!(toets(woord()[0])); // de eerste letter, juist
    vi.advanceTimersByTime(2000);
    expect(sleutelHoek()).toBe("");
    for (const letter of woord().slice(1)) scherm.opToets!(toets(letter));
    expect(sleutelHoek()).toBe("rotate(45deg)");
    typWoord(scherm);
    expect(sleutelHoek()).toBe("rotate(90deg)");
  });

  it("het spoor vliegt een halve seconde; het volgende woord staat er meteen", () => {
    expect(SPOOR.duurMs).toBe(500);
    const { scherm } = startWekken(nieuweVoortgang());
    const eerste = woord();
    typWoord(scherm);
    // typen kan terwijl het spoor vliegt: het nieuwe woord staat er al
    expect(wortel.querySelector(".meter-stukje .meter-kop")?.textContent).toContain("1 van de 8 woorden");
    expect(wortel.querySelectorAll(".machine-wek .teken.gedaan")).toHaveLength(0);
    expect(woord().length).toBeGreaterThan(0);
    expect(eerste.length).toBeGreaterThan(0);
    expect(sleutelHoek()).toBe(""); // het spoor is nog onderweg
    vi.advanceTimersByTime(700);
    expect(sleutelHoek()).toBe("rotate(45deg)");
  });

  it("nooit twee sporen: komt er een woord bij terwijl het spoor vliegt, dan is het eerste meteen aangekomen", () => {
    const { scherm } = startWekken(nieuweVoortgang());
    typWoord(scherm);
    vi.advanceTimersByTime(100);
    expect(sleutelHoek()).toBe("");
    typWoord(scherm);
    expect(sleutelHoek()).toBe("rotate(45deg)");
    vi.advanceTimersByTime(700);
    expect(sleutelHoek()).toBe("rotate(90deg)");
    expect(wortel.querySelectorAll(".spoor-laag")).toHaveLength(1);
  });

  it("er gaat geen toets verloren: acht woorden zonder te wachten wekken de machine", () => {
    const v = nieuweVoortgang();
    const { scherm } = startWekken(v);
    for (let i = 0; i < NIVEAUS[1].woorden; i++) typWoord(scherm);
    expect(wortel.querySelector(".meter-stukje .meter-kop")?.textContent).toContain("8 van de 8 woorden");
    expect(wortel.querySelectorAll(".vel:not(.is-weg)").length).toBe(NIVEAUS[1].vellen);
    // een toets tijdens het laatste spoor doet niets meer en kost geen vel
    scherm.opToets!(toets("x"));
    expect(wortel.querySelectorAll(".vel:not(.is-weg)").length).toBe(NIVEAUS[1].vellen);
    vi.advanceTimersByTime(2000);
    expect(v.verhaal.machines).toEqual({ speurhond: 1 });
    expect(wortel.querySelector(".machine-einde.is-wakker")).not.toBeNull();
  });

  it("minder beweging op het toestel: er vliegt niets, de sleutel springt alleen een tandje verder", () => {
    SPOOR.minderBeweging = true;
    const { scherm } = startWekken(nieuweVoortgang());
    typWoord(scherm);
    expect(sleutelHoek()).toBe("rotate(45deg)");
    expect(wortel.querySelector(".machine-wek .sleutel")!.classList.contains("zonder-beweging")).toBe(true);
    for (const p of wortel.querySelectorAll(".spoor-puntje")) expect(p.getAttribute("opacity")).toBe("0");
  });

  it("weggaan terwijl een spoor vliegt: het stopt en er blijft geen timer lopen", () => {
    const { scherm } = startWekken(nieuweVoortgang());
    typWoord(scherm);
    scherm.opruimen?.();
    vi.advanceTimersByTime(5000);
    expect(vi.getTimerCount()).toBe(0);
  });

  it("de lantaarn heeft sinds 2 december een prent en een sleutel op de gemeten plek (M2, projectdocument 57)", () => {
    const h4 = VERHAAL.hoofdstukken.find((h) => h.id === 4)!;
    const v = nieuweVoortgang();
    const { scherm } = openBijWekvak(v, h4);
    // het wek-vak toont de prent van de lantaarn, niet meer de beschrijving
    expect(wortel.querySelector(".wek-vak img.machine-beeld")).not.toBeNull();
    expect(wortel.querySelector(".wek-vak .wek-schets")).toBeNull();
    scherm.opToets!(toets("Enter"));
    wortel.querySelector<HTMLButtonElement>('.niveau-kaart[data-niveau="1"]')!.click();
    const sleutel = wortel.querySelector<SVGSVGElement>(".sleutel")!;
    expect(sleutel).not.toBeNull();
    expect(sleutel.style.left).toBe("55%");
    expect(sleutel.style.top).toBe("46%");
    for (let i = 0; i < NIVEAUS[1].woorden; i++) typWoord(scherm);
    // eerst het toverspoor naar de sleutel, dan het slot (zoals bij de speurhond)
    vi.advanceTimersByTime(2000);
    expect(v.verhaal.machines).toEqual({ lantaarn: 1 });
    expect(wortel.querySelector(".machine-einde .ballon")?.textContent).toBe("Ze doet het weer!");
  });
});

describe("het spoor zelf (weergave/spoor.ts)", () => {
  function opstelling() {
    const kaart = document.createElement("section");
    const van = document.createElement("i");
    const naar = document.createElement("i");
    kaart.append(van, naar);
    wortel.append(kaart);
    return { spoor: maakSpoor(kaart), van, naar, kaart };
  }

  it("\"aangekomen\" wordt altijd precies een keer geroepen: bij het aankomen, bij een nieuw spoor of bij stop", () => {
    const { spoor, van, naar } = opstelling();
    const a = vi.fn();
    const b = vi.fn();
    const c = vi.fn();
    spoor.vlieg(van, naar, a);
    expect(a).not.toHaveBeenCalled();
    spoor.vlieg(van, naar, b); // een nieuw spoor: het eerste is meteen aangekomen
    expect(a).toHaveBeenCalledTimes(1);
    expect(b).not.toHaveBeenCalled();
    vi.advanceTimersByTime(SPOOR.duurMs + 100);
    expect(b).toHaveBeenCalledTimes(1);
    spoor.vlieg(van, naar, c);
    spoor.stop();
    expect(c).toHaveBeenCalledTimes(1);
    spoor.stop();
    vi.advanceTimersByTime(5000);
    for (const f of [a, b, c]) expect(f).toHaveBeenCalledTimes(1);
  });

  it("de laag ligt in de kaart, met zes puntjes die onzichtbaar zijn als er niets vliegt", () => {
    const { spoor, kaart, van, naar } = opstelling();
    expect(spoor.element.parentElement).toBe(kaart);
    expect(spoor.element.getAttribute("aria-hidden")).toBe("true");
    const puntjes = [...spoor.element.querySelectorAll(".spoor-puntje")];
    expect(puntjes).toHaveLength(6);
    expect(puntjes.every((p) => p.getAttribute("opacity") === "0")).toBe(true);
    spoor.vlieg(van, naar, () => {});
    vi.advanceTimersByTime(SPOOR.duurMs + 100);
    expect(puntjes.every((p) => p.getAttribute("opacity") === "0")).toBe(true);
  });
});

describe("wat de app op een prent zet (projectdocument 49 en 50)", () => {
  const h2 = VERHAAL.hoofdstukken.find((h) => h.id === 2)!;
  const strook = (h: Hoofdstuk, i: number) => blokkenVan(h, VERHAAL, LESSEN)[i] as StripBlok;
  function toon(les: (typeof LESSEN)[number], blokken: StripBlok[], verhaal: boolean) {
    const app = maakApp({ ...nieuweVoortgang(), allesOpen: true });
    const h = verhaal ? h2 : undefined;
    return lesScherm(app as never, verhaal ? les : { ...les, online: blokken }, wortel, {
      startBlok: 0,
      ...(h ? { verhaal: { hoofdstuk: h, blokken, opGelezen: vi.fn(), terug: vi.fn(), einde: vi.fn() } } : {}),
    });
  }

  it("een opschrift: de tekst op het kaartje aan de koffer staat op een stukje papier in de prent, en wordt mee voorgelezen", () => {
    const blok = strook(h2, 1);
    toon(lesVan(h2, LESSEN), [blok], true);
    const papier = wortel.querySelector(".strip-prent .strip-opschrift")!;
    expect(papier.textContent).toBe("Gevonden aan de beek, na het hoge water.");
    expect(wortel.querySelectorAll(".strip-opschrift")).toHaveLength(1);
    expect(voorleestekst(blok)).toContain("Gevonden aan de beek, na het hoge water.");
    // de volgorde bij het voorlezen: eerst wat gezegd wordt, dan wat er op het kaartje staat
    expect(voorleestekst(blok).indexOf("Van wie zou ze zijn?")).toBeLessThan(voorleestekst(blok).indexOf("Gevonden aan de beek"));
  });

  it("de drie noten in de wind: de strook van Start tekent ze in de lucht van de prent met de torens, en alleen daar", () => {
    const les0 = LESSEN[0];
    const blok = les0.online.find((b): b is StripBlok => b.type === "strip")!;
    toon(les0, [blok], false);
    const prenten = [...wortel.querySelectorAll(".strip-prent")];
    expect(prenten).toHaveLength(3);
    expect(prenten.map((p) => p.querySelectorAll(".strip-noten").length)).toEqual([0, 0, 1]);
    const noten = prenten[2].querySelector<SVGElement>(".strip-noten")!;
    expect(noten.querySelectorAll(".windnoot")).toHaveLength(3);
    expect(noten.getAttribute("aria-hidden")).toBe("true");
    expect(prenten[2].querySelector(".strip-vertel")?.textContent).toBe("De wind brengt drie noten mee. Dan is het stil.");
    // de noten staan rechts in de lucht, naast de tekstballon (die is hoogstens 77% breed)
    expect(blok.prenten[2].noten!.x).toBeGreaterThanOrEqual(77);
    expect(blok.prenten[2].noten!.x + blok.prenten[2].noten!.breedte).toBeLessThanOrEqual(100);
  });

  it("in een les blijft een vak zonder prent leeg: geen beschrijving, ook niet met een opschrift", () => {
    const blok: StripBlok = { ...strook(h2, 1), schets: undefined };
    toon(LESSEN[0], [blok], false);
    expect(wortel.querySelector(".strip-prent.is-leeg")).not.toBeNull();
    expect(wortel.querySelector(".strip-schets")).toBeNull();
  });
});
