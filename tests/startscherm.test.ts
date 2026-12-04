// @vitest-environment jsdom
//
// Het startscherm "Lessen" in stijl B (projectdocument 85, deel 3;
// docs/beslissingen.md, punt 55): links de grote kaart met de titelprent van de
// les van nu, rechts "De weg naar de stad" met de stempels per les. Wat het
// startscherm al kon (rustpunten, Extra, het woord, de reispas) staat in
// tests/rustpunt.test.ts, tests/oefenpagina.test.ts, tests/lessen-openen.test.ts
// en tests/les16-reispas.test.ts.

import { afterEach, describe, expect, it, vi } from "vitest";
import { DELEN, LESSEN, t } from "../src/content";
import { lesVoortgang, nieuweVoortgang, type Voortgang } from "../src/logica/voortgang";
import { startScherm } from "../src/schermen/start";

const les = (id: number) => LESSEN.find((l) => l.id === id)!;

/** Les 0 tot n zijn af (stand 90%: de volgende les is open), met een aantal stempels per les. */
function gedaanTot(n: number, stempels: Record<number, number> = {}): Voortgang {
  const v = nieuweVoortgang();
  v.instellingen.lessenOpenen = "90";
  for (const l of LESSEN) {
    if (l.id > n) continue;
    const lv = lesVoortgang(v, l.id);
    lv.afgewerkt = lv.eindeBereikt = lv.geopend = true;
    lv.sterren = stempels[l.id] ?? 3;
  }
  return v;
}

function start(v: Voortgang) {
  const app = { voortgang: v, lessen: LESSEN, bewaar() {}, zetVoorlezen() {}, naarStart: vi.fn(), naarLes: vi.fn(), naarLescode: vi.fn(), naarExtra: vi.fn(), naarOefenen: vi.fn(), naarOefenbord: vi.fn(), naarLeerkracht: vi.fn(), naarVerhaal: vi.fn(), naarRustpunt: vi.fn(), naarReispas: vi.fn() };
  const w = document.createElement("div");
  document.body.replaceChildren(w);
  startScherm(app as never, w);
  return { w, app };
}
const rij = (w: HTMLElement, id: number) => w.querySelector<HTMLElement>(`.les-rij[data-les="${id}"]`)!;

afterEach(() => document.body.replaceChildren());

describe("de grote kaart: de les van nu", () => {
  it("les 4: de titelprent met het etiket, de titel en de knop \"Verder met les 4\"", () => {
    const { w, app } = start(gedaanTot(3));
    const kaart = w.querySelector<HTMLElement>(".verder-kaart")!;
    const prent = kaart.querySelector<HTMLImageElement>(".verder-prent img.titelprent-beeld")!;
    expect(prent.getAttribute("src")).toContain("les-4-ringvingers");
    expect(prent.alt).toBe(les(4).titel);
    expect(kaart.querySelector(".verder-prent")!.classList.contains("is-leeg")).toBe(false);
    const etiket = kaart.querySelector(".verder-etiket")!;
    expect(etiket.textContent).toBe("Les 4");
    expect(etiket.classList.contains("vertelkader")).toBe(true);
    expect(kaart.querySelector("h2.verder-titel")!.textContent).toBe("De ringvingers worden wakker");
    expect([...kaart.querySelectorAll(".verder-toetsen .chip")].map((c) => c.textContent)).toEqual(["s", "l"]);
    const knop = kaart.querySelector<HTMLButtonElement>(".knop-hoofd.knop-start")!;
    expect(knop.textContent).toBe("Verder met les 4");
    knop.click();
    expect(app.naarLes).toHaveBeenCalledWith(les(4));
  });

  it("een les zonder titelprent: lucht en gras met Fien en Jef, zoals op de intro", () => {
    const { w } = start(gedaanTot(0));
    const vak = w.querySelector(".verder-prent")!;
    expect(vak.classList.contains("is-leeg")).toBe(true);
    expect(vak.querySelector("img.figuur-samen")).not.toBeNull();
    expect(vak.querySelector(".titelprent-beeld")).toBeNull();
    expect(vak.querySelector(".verder-etiket")!.textContent).toBe("Les 1");
  });

  it("een nieuw kind: \"Begin met Start\"", () => {
    const { w, app } = start(nieuweVoortgang());
    expect(w.querySelector(".verder-kaart")!.getAttribute("aria-label")).toBe(t("start.begin"));
    expect(w.querySelector(".verder-etiket")!.textContent).toBe("Start");
    const knop = w.querySelector<HTMLButtonElement>(".knop-start")!;
    expect(knop.textContent).toBe("Begin met Start");
    knop.click();
    expect(app.naarLes).toHaveBeenCalledWith(les(0));
  });

  it("de focus staat op de hoofdknop: Enter start de les", () => {
    const { w } = start(gedaanTot(3));
    expect(document.activeElement).toBe(w.querySelector(".verder-kaart .knop-start"));
  });

  it("Fien en Jef staan niet meer apart met een ballon: ze staan in de prent", () => {
    const { w } = start(gedaanTot(3));
    expect(w.querySelector(".start-figuren")).toBeNull();
    expect(w.querySelector(".scherm-start .ballon")).toBeNull();
  });
});

describe("de lijst: de weg naar de stad", () => {
  it("de kop en het totaal van de stempels", () => {
    // Start geeft iedereen drie stempels; les 1: 2, les 2: 3, les 3: 1
    const { w } = start(gedaanTot(3, { 1: 2, 2: 3, 3: 1 }));
    expect(w.querySelector(".lessen-kop h2")!.textContent).toBe("De weg naar de stad");
    expect(w.querySelector(".lessen-totaal")!.textContent).toBe("9 stempels");
    expect(w.querySelector(".lessen-kaart")!.getAttribute("aria-label")).toBe("De weg naar de stad");
  });

  it("een stempel is enkelvoud; nog niets is \"0 stempels\"", () => {
    const v = gedaanTot(1, { 1: 1 });
    lesVoortgang(v, 0).afgewerkt = false;
    expect(start(v).w.querySelector(".lessen-totaal")!.textContent).toBe("1 stempel");
    expect(start(nieuweVoortgang()).w.querySelector(".lessen-totaal")!.textContent).toBe("0 stempels");
  });

  it("een les die klaar is: het nummer, de titel, haar stempels en de knoppen Opnieuw en Extra", () => {
    const { w, app } = start(gedaanTot(3, { 1: 2 }));
    const r = rij(w, 1);
    expect(r.querySelector(".rij-nummer")!.textContent).toBe("Les 1");
    expect(r.querySelector(".rij-titel")!.textContent).toBe(les(1).titel);
    const groep = r.querySelector(".stempels-klein")!;
    expect(groep.getAttribute("aria-label")).toBe("2 van de 3 stempels");
    expect(groep.querySelectorAll(".stempel-gezet")).toHaveLength(2);
    expect(groep.querySelectorAll(".stempel-leeg")).toHaveLength(1);
    expect([...r.querySelectorAll(".rij-acties .knop")].map((k) => k.textContent)).toEqual(["Opnieuw", "Extra"]);
    r.querySelector<HTMLButtonElement>(".rij-acties .knop")!.click();
    expect(app.naarLes).toHaveBeenCalledWith(les(1), 0);
    // Start heeft geen meting en geen extra oefenen: drie stempels, alleen Opnieuw
    expect(rij(w, 0).querySelectorAll(".stempel-gezet")).toHaveLength(3);
    expect([...rij(w, 0).querySelectorAll(".rij-acties .knop")].map((k) => k.textContent)).toEqual(["Opnieuw"]);
  });

  it("de les van nu: een gele rij met \"Hier ben je\", zonder knop", () => {
    const { w } = start(gedaanTot(3));
    const r = rij(w, 4);
    expect(r.classList.contains("is-hier")).toBe(true);
    expect(r.querySelector(".rij-hier")!.textContent).toBe("Hier ben je");
    expect(r.querySelector(".knop, .stempel")).toBeNull();
    expect(w.querySelectorAll(".les-rij.is-hier")).toHaveLength(1);
  });

  it("een les die nog dicht is: grijs, met een slotje en wanneer ze opengaat", () => {
    const { w } = start(gedaanTot(3));
    const r = rij(w, 5);
    expect(r.classList.contains("les-rij-slot")).toBe(true);
    expect(r.querySelector('[role="img"]')!.getAttribute("aria-label")).toBe(t("status.slot"));
    expect(r.querySelector(".slot-icoon")).not.toBeNull();
    expect(r.querySelector(".rij-tekst")!.textContent).toBe("Na les 4");
    expect(r.querySelector(".knop")).toBeNull();
  });

  it("de kleine knoppen in de lijst zijn tekstknoppen (knop-rij); de knoppen van de grote kaart niet (projectdocument 86, deel 3)", () => {
    const { w } = start(gedaanTot(3));
    const inLijst = [...w.querySelectorAll<HTMLButtonElement>(".les-rijen button")];
    expect(inLijst.length).toBeGreaterThan(0);
    expect(inLijst.every((k) => k.classList.contains("knop-rij"))).toBe(true);
    expect(inLijst.some((k) => k.classList.contains("knop-hoofd") || k.classList.contains("knop-tweede"))).toBe(false);
    expect(w.querySelectorAll(".verder-kaart .knop-rij")).toHaveLength(0);
  });

  it("geen letters meer in de rijen: de nieuwe letters staan op de grote kaart", () => {
    const { w } = start(gedaanTot(3));
    expect(w.querySelector(".les-rijen .chip")).toBeNull();
  });

  it("een tabblad per deel; het opent op het deel van de les van nu, en een lijst past zonder schuiven", () => {
    const { w } = start(gedaanTot(10));
    const tabs = [...w.querySelectorAll<HTMLButtonElement>(".start-kolom .tabs .tab")];
    expect(tabs).toHaveLength(DELEN.length);
    expect(tabs.find((x) => x.getAttribute("aria-selected") === "true")!.textContent).toContain("Alle letters");
    for (const tab of tabs) {
      if (tab.disabled) continue;
      tab.click();
      // hoogstens zes rijen per deel: zes rijen van 58 px passen onder de kop op 1366 x 768
      expect(w.querySelectorAll(".les-rijen > li").length).toBeLessThanOrEqual(6);
    }
    tabs[0].click();
    expect(rij(w, 0)).not.toBeNull();
    expect(rij(w, 10)).toBeNull();
  });
});

describe("de bovenbalk", () => {
  it("de tabbladen Lessen en Oefenen staan in de bovenbalk; Lessen is gekozen", () => {
    const { w } = start(gedaanTot(3));
    const tabs = [...w.querySelectorAll<HTMLElement>(".start-kop .modus-tabs .modus-tab")];
    expect(tabs.map((x) => x.textContent)).toEqual(["Lessen", "Oefenen"]);
    expect(tabs[0].getAttribute("aria-current")).toBe("page");
    expect(w.querySelector(".start-kolom .modus-tabs")).toBeNull();
  });

  it("links het logo, rechts samen de tabbladen en de knoppen; geen ondertitel en geen startzin meer (projectdocument 86; Nick, 4 december)", () => {
    const { w } = start(gedaanTot(3));
    const kop = w.querySelector(".start-kop")!;
    expect([...kop.children].map((c) => c.className)).toEqual(["start-merk", "start-rechts"]);
    expect([...kop.querySelector(".start-rechts")!.children].map((c) => c.className)).toEqual(["modus-tabs", "start-knoppen"]);
    // Oefenbord eerst, het luidsprekertje helemaal rechts
    const knoppen = [...kop.querySelectorAll(".start-knoppen .knop")];
    expect(knoppen[0].textContent).toBe(t("knop.oefenbord"));
    expect(knoppen[knoppen.length - 1].classList.contains("knop-voorlezen")).toBe(true);
    expect(kop.querySelector(".logo-naam")!.textContent).toBe(t("app.titel"));
    expect(kop.querySelector(".logo-slogan")!.textContent).toBe(t("app.slogan"));
    expect(kop.querySelector(".startzin, .slogan")).toBeNull();
    expect(kop.textContent).not.toContain("Tokkeldorp");
    expect(kop.textContent).not.toContain(t("startzin"));
    expect([...kop.querySelectorAll(".start-knoppen .knop")].map((k) => k.textContent)).toContain(t("knop.oefenbord"));
  });

  it("voorlezen is een luidsprekertje zonder zin; de zin staat in aria-label en title", () => {
    const { w } = start(gedaanTot(3));
    const knop = w.querySelector<HTMLButtonElement>(".start-kop .knop-voorlezen")!;
    expect(knop.textContent).toBe("");
    expect(knop.querySelector("svg")).not.toBeNull();
    const aan = knop.getAttribute("aria-pressed") === "true";
    expect(knop.getAttribute("aria-label")).toBe(t(aan ? "voorlezen.aan" : "voorlezen.uit"));
    expect(knop.title).toBe(knop.getAttribute("aria-label"));
  });

  it("is er alleen Lessen, dan staan er geen tabbladen", () => {
    const { w } = start(nieuweVoortgang());
    expect(w.querySelector(".modus-tabs")).toBeNull();
  });
});
