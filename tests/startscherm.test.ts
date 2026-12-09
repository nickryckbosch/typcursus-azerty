// @vitest-environment jsdom
//
// Het startscherm "Lessen" in stijl B (projectdocument 85, deel 3;
// docs/beslissingen.md, punt 55): links de grote kaart met de titelprent van de
// les van nu, rechts "De weg naar de stad" met de stempels per les. Wat het
// startscherm al kon (rustpunten, Extra, het woord, de reispas) staat in
// tests/rustpunt.test.ts, tests/oefenpagina.test.ts, tests/lessen-openen.test.ts
// en tests/les16-reispas.test.ts.

import { afterEach, describe, expect, it, vi } from "vitest";
import { DELEN, LESSEN, RUSTPUNTEN, t } from "../src/content";
import { bewaarRustpunt } from "../src/logica/rustpunt";
import { lesVoortgang, nieuweVoortgang, type Voortgang } from "../src/logica/voortgang";
import { startScherm } from "../src/schermen/start";
import { waarde } from "./stijl";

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
    // sinds 8 december 2026 in typemachineletters, niet meer geel (tests/startscherm-rij.test.ts)
    expect(etiket.classList.contains("etiket")).toBe(true);
    expect(kaart.querySelector("h2.verder-titel")!.textContent).toBe("De ringvingers worden wakker");
    expect([...kaart.querySelectorAll(".verder-toetsen .chip")].map((c) => c.textContent)).toEqual(["s", "l"]);
    const knop = kaart.querySelector<HTMLButtonElement>(".knop-hoofd.knop-start")!;
    expect(knop.textContent).toBe("Verder met les 4");
    knop.click();
    expect(app.naarLes).toHaveBeenCalledWith(les(4));
  });

  it("een les zonder titelprent: lucht en gras met Fien en Jef, zoals op de intro", () => {
    // Sinds 9 december heeft elke les een prent (projectdocument 109): de test
    // haalt die van les 1 even weg, zodat het lege vak getest blijft.
    const oud = les(1).titelprent;
    les(1).titelprent = undefined;
    try {
      const { w } = start(gedaanTot(0));
      const vak = w.querySelector(".verder-prent")!;
      expect(vak.classList.contains("is-leeg")).toBe(true);
      expect(vak.querySelector("img.figuur-samen")).not.toBeNull();
      expect(vak.querySelector(".titelprent-beeld")).toBeNull();
      expect(vak.querySelector(".verder-etiket")!.textContent).toBe("Les 1");
    } finally {
      les(1).titelprent = oud;
    }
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

  it("het totaal heeft het stempelicoon (versiering), het getal vet in het blauw van een stempel, en blijft een zin voor een schermlezer (projectdocument 104, deel 4)", () => {
    const { w } = start(gedaanTot(3, { 1: 2, 2: 3, 3: 1 }));
    const totaal = w.querySelector<HTMLElement>(".lessen-totaal")!;
    // het icoon: de gezette stempel uit de lijst, 30 px, iets scheef; een schermlezer slaat het over
    const icoon = totaal.querySelector(".totaal-icoon")!;
    expect(icoon.getAttribute("aria-hidden")).toBe("true");
    const stempel = icoon.querySelector("svg.stempel-gezet")!;
    expect(stempel.getAttribute("width")).toBe("30");
    expect((stempel as SVGSVGElement).style.transform).toBe("rotate(-8deg)");
    // het getal en het woord: gewone tekst, samen de zin "9 stempels"
    expect(totaal.querySelector(".totaal-getal")!.textContent).toBe("9");
    expect(totaal.querySelector(".totaal-woord")!.textContent!.trim()).toBe("stempels");
    expect(totaal.textContent).toBe("9 stempels");
    expect(totaal.querySelector("[aria-hidden='true'] .totaal-getal, .totaal-getal[aria-hidden]")).toBeNull();
    // de stijl: het getal vet in de koptekst (20 px) in het blauw van een stempel; het woord blijft grijs in de leesletter
    expect(waarde(".totaal-getal", "color")).toBe("var(--stempel)");
    expect(waarde(".totaal-getal", "font-family")).toBe("var(--kop)");
    expect(waarde(".totaal-getal", "font-size")).toBe("20px");
    expect(Number(waarde(".totaal-getal", "font-weight"))).toBeGreaterThanOrEqual(700);
    expect(waarde(".lessen-totaal", "color")).toBe("var(--zacht)");
    expect(waarde(".lessen-totaal", "font-family")).toBe("var(--lees)");
  });

  it("een stempel is enkelvoud; nog niets is \"0 stempels\"", () => {
    const v = gedaanTot(1, { 1: 1 });
    lesVoortgang(v, 0).afgewerkt = false;
    expect(start(v).w.querySelector(".lessen-totaal")!.textContent).toBe("1 stempel");
    expect(start(nieuweVoortgang()).w.querySelector(".lessen-totaal")!.textContent).toBe("0 stempels");
  });

  it("een les die klaar is: het nummer, de titel en haar stempels, zonder knoppen (projectdocument 87)", () => {
    const { w } = start(gedaanTot(3, { 1: 2 }));
    const r = rij(w, 1);
    expect(r.querySelector(".rij-nummer")!.textContent).toBe("Les 1");
    expect(r.querySelector(".rij-titel")!.textContent).toBe(les(1).titel);
    const groep = r.querySelector(".stempels-klein")!;
    expect(groep.getAttribute("aria-label")).toBe("2 van de 3 stempels");
    expect(groep.querySelectorAll(".stempel-gezet")).toHaveLength(2);
    expect(groep.querySelectorAll(".stempel-leeg")).toHaveLength(1);
    expect(r.querySelector(".knop")).toBeNull();
    // Start heeft geen meting: drie stempels
    expect(rij(w, 0).querySelectorAll(".stempel-gezet")).toHaveLength(3);
  });

  it("de les van nu: het etiket \"Hier ben je\", zonder knop", () => {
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

  it("de nieuwe toetsen staan als kleine toetsjes in de rij; les 16 en een rustpunt hebben er geen (projectdocument 87, deel 2; K4)", () => {
    const toetsjes = (r: HTMLElement) => [...r.querySelectorAll(".rij-toetsen .chip")].map((c) => c.textContent);
    let { w } = start(gedaanTot(3));
    expect(toetsjes(rij(w, 0))).toEqual([t("teken.spatie")]);
    expect(toetsjes(rij(w, 4))).toEqual(["s", "l"]);
    // ook bij een les op slot, maar vager (CSS)
    expect(toetsjes(rij(w, 5))).toEqual(["g", "h"]);
    expect(rij(w, 4).querySelector(".rij-toetsen .chip")!.classList.contains("chip-klein")).toBe(true);
    ({ w } = start(gedaanTot(16)));
    expect(toetsjes(rij(w, 14))).toEqual(["Shift"]);
    expect(toetsjes(rij(w, 15))).toEqual([",", "."]);
    expect(toetsjes(rij(w, 16))).toEqual([]);
    const rp = w.querySelector<HTMLElement>(".rustpunt-rij")!;
    expect(rp.querySelector(".rij-toetsen")!.children).toHaveLength(0);
    // de stempels, "Hier ben je" en het slotje staan helemaal rechts
    const knop = rij(w, 15).querySelector(".rij-knop")!;
    expect(knop.lastElementChild!.classList.contains("rij-rechts")).toBe(true);
    expect(knop.lastElementChild!.querySelector(".stempels-klein")).not.toBeNull();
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

  it("het streepje tussen de tabbladen en Oefenbord: 1 px, 28 px hoog, in de lichte lijn; zonder tabbladen geen streepje (projectdocument 104, deel 5)", () => {
    expect(waarde(".kop-streep", "width")).toBe("1px");
    expect(waarde(".kop-streep", "height")).toBe("28px");
    expect(waarde(".kop-streep", "background")).toBe("var(--lijn-licht)");
    // zonder les met extra oefenen en zonder de proef van het verhaal staan er geen tabbladen, en dus ook geen streepje
    const { w } = start(nieuweVoortgang());
    expect(w.querySelector(".modus-tabs")).toBeNull();
    expect(w.querySelector(".kop-streep")).toBeNull();
  });

  it("links het logo, rechts samen de tabbladen en de knoppen; geen ondertitel en geen startzin meer (projectdocument 86; Nick, 4 december)", () => {
    const { w } = start(gedaanTot(3));
    const kop = w.querySelector(".start-kop")!;
    expect([...kop.children].map((c) => c.className)).toEqual(["start-merk", "start-rechts"]);
    // tussen de tabbladen en de knoppen een zacht streepje, versiering (projectdocument 104, deel 5)
    expect([...kop.querySelector(".start-rechts")!.children].map((c) => c.className)).toEqual(["modus-tabs", "kop-streep", "start-knoppen"]);
    expect(kop.querySelector(".kop-streep")!.getAttribute("aria-hidden")).toBe("true");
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

describe("de rij kiest wat de grote kaart toont (projectdocument 87, deel 1)", () => {
  const titel = (w: HTMLElement) => w.querySelector(".verder-titel")!.textContent;
  const kaartKnoppen = (w: HTMLElement) => [...w.querySelectorAll<HTMLButtonElement>(".verder-knoppen .knop")];
  const terug = (w: HTMLElement) => w.querySelector<HTMLButtonElement>(".verder-kaart .knop-terug-kaart");
  const kies = (w: HTMLElement, id: number) => rij(w, id).querySelector<HTMLButtonElement>(".rij-knop")!.click();

  it("bij het openen toont de kaart de les van nu; die rij heeft \"Hier ben je\" en is gekozen. Ook als het startscherm opnieuw opent", () => {
    const v = gedaanTot(3);
    let { w } = start(v);
    expect(titel(w)).toBe(les(4).titel);
    expect(rij(w, 4).classList.contains("is-hier")).toBe(true);
    expect(rij(w, 4).querySelector(".rij-knop")!.classList.contains("is-gekozen")).toBe(true);
    expect(w.querySelectorAll(".rij-knop.is-gekozen")).toHaveLength(1);
    expect(terug(w)).toBeNull();
    kies(w, 2);
    expect(titel(w)).toBe(les(2).titel);
    // terug uit een les of uit Extra: het startscherm opent opnieuw, en de keuze is niet onthouden
    ({ w } = start(v));
    expect(titel(w)).toBe(les(4).titel);
    expect(rij(w, 4).querySelector(".rij-knop")!.classList.contains("is-gekozen")).toBe(true);
  });

  it("in de lijst staat geen enkele knop meer, behalve de rijen zelf", () => {
    const { w } = start(gedaanTot(3));
    const knoppen = [...w.querySelectorAll<HTMLButtonElement>(".les-rijen button")];
    expect(knoppen.length).toBe(w.querySelectorAll(".les-rijen > li").length);
    expect(knoppen.every((k) => k.classList.contains("rij-knop") && k.parentElement!.matches(".les-rijen > li"))).toBe(true);
  });

  it("een les die klaar is, met Extra: Extra oefenen is de hoofdknop, dan Opnieuw, en Terug naar les 4 (K2)", () => {
    const { w, app } = start(gedaanTot(3));
    kies(w, 2);
    expect(titel(w)).toBe(les(2).titel);
    expect(w.querySelector(".verder-etiket")!.textContent).toBe("Les 2");
    expect([...w.querySelectorAll(".verder-toetsen .chip")].map((c) => c.textContent)).toEqual(["d", "k"]);
    expect(kaartKnoppen(w).map((k) => k.textContent)).toEqual(["Extra oefenen", "Opnieuw"]);
    expect(kaartKnoppen(w)[0].classList.contains("knop-hoofd")).toBe(true);
    expect(terug(w)!.textContent).toBe("Terug naar les 4");
    // geen stempels op de kaart (K7)
    expect(w.querySelector(".verder-kaart .stempel")).toBeNull();
    kaartKnoppen(w)[0].click();
    expect(app.naarExtra).toHaveBeenCalledWith(les(2));
    kaartKnoppen(w)[1].click();
    expect(app.naarLes).toHaveBeenCalledWith(les(2), 0);
    // een klik op een rij start nooit iets
    expect(app.naarLes).toHaveBeenCalledTimes(1);
  });

  it("Start (geen Extra): alleen Opnieuw", () => {
    const { w, app } = start(gedaanTot(3));
    kies(w, 0);
    expect(kaartKnoppen(w).map((k) => k.textContent)).toEqual(["Opnieuw"]);
    kaartKnoppen(w)[0].click();
    expect(app.naarLes).toHaveBeenCalledWith(les(0), 0);
  });

  it("een les op slot: geen startknop, de zin Na les 4 met het slotje, en Terug naar les 4 (K5)", () => {
    const { w, app } = start(gedaanTot(3));
    kies(w, 5);
    expect(titel(w)).toBe(les(5).titel);
    expect(kaartKnoppen(w)).toHaveLength(0);
    expect(w.querySelector(".verder-slot")!.textContent).toBe("Na les 4");
    expect(w.querySelector(".verder-slot .slot-icoon")).not.toBeNull();
    expect(terug(w)!.textContent).toBe("Terug naar les 4");
    for (const knop of w.querySelectorAll<HTMLButtonElement>("button")) if (!knop.closest(".les-rijen, .tabs, .start-kop") && knop !== terug(w)) knop.click();
    expect(app.naarLes).not.toHaveBeenCalled();
  });

  it("stand woord: de les die op het woord wacht, toont Typ het woord op de kaart, en nergens anders", () => {
    const v = gedaanTot(3);
    v.instellingen.lessenOpenen = "woord";
    const { w, app } = start(v);
    expect(titel(w)).toBe(les(4).titel);
    expect(kaartKnoppen(w)[0].textContent).toBe(t("lescode.knop"));
    expect(w.querySelector(".les-rijen")!.textContent).not.toContain(t("lescode.knop"));
    kies(w, 2);
    expect(w.textContent).not.toContain(t("lescode.knop"));
    terug(w)!.click();
    kaartKnoppen(w)[0].click();
    expect(app.naarLescode).toHaveBeenCalledWith(les(4));
  });

  it("een rustpunt in zijn vier toestanden: aan de beurt, open, gedaan en op slot", () => {
    const rp = (n: number) => RUSTPUNTEN.find((r) => r.nummer === n)!;
    const rpRij = (w: HTMLElement, naLes: number) => w.querySelector<HTMLElement>(`.rustpunt-rij[data-na-les="${naLes}"]`)!;
    // aan de beurt: thuis
    let { w, app } = start(gedaanTot(6));
    expect(w.querySelector(".verder-etiket")!.textContent).toBe("Rustpunt 1");
    expect(kaartKnoppen(w)[0].textContent).toBe(t("rustpunt.start"));
    // op slot: rustpunt 2, geen knop
    rpRij(w, 9).querySelector<HTMLButtonElement>(".rij-knop")!.click();
    expect(w.querySelector(".verder-etiket")!.textContent).toBe("Rustpunt 2");
    expect(kaartKnoppen(w)).toHaveLength(0);
    expect(w.querySelector(".verder-slot")!.textContent).toBe("Na les 9");
    expect(terug(w)!.textContent).toBe("Terug naar rustpunt 1");
    // open, niet aan de beurt: het kind begon aan les 7
    const v = gedaanTot(6);
    lesVoortgang(v, 7).bezigBij = 1;
    ({ w, app } = start(v));
    rpRij(w, 6).querySelector<HTMLButtonElement>(".rij-knop")!.click();
    expect(kaartKnoppen(w).map((k) => k.textContent)).toEqual([t("rustpunt.start")]);
    kaartKnoppen(w)[0].click();
    expect(app.naarRustpunt).toHaveBeenCalledWith(rp(1));
    // gedaan: Opnieuw
    bewaarRustpunt(v, 1, rp(1).letters, {}, "2026-12-02T10:00:00");
    ({ w, app } = start(v));
    rpRij(w, 6).querySelector<HTMLButtonElement>(".rij-knop")!.click();
    expect(kaartKnoppen(w).map((k) => k.textContent)).toEqual([t("knop.lesOpnieuw")]);
  });

  it("Terug naar les 4 en een klik op de gele rij geven de kaart van het openen; staat de les van nu in een ander deel, dan opent dat tabblad", () => {
    const { w } = start(gedaanTot(7));
    const open = w.querySelector(".verder-kaart")!.innerHTML;
    expect(w.querySelector('.tab[aria-selected="true"]')!.getAttribute("data-deel")).toBe("2");
    w.querySelector<HTMLButtonElement>('.tab[data-deel="1"]')!.click();
    kies(w, 2);
    expect(titel(w)).toBe(les(2).titel);
    terug(w)!.click();
    expect(w.querySelector(".verder-kaart")!.innerHTML).toBe(open);
    expect(w.querySelector('.tab[aria-selected="true"]')!.getAttribute("data-deel")).toBe("2");
    // de gele rij
    kies(w, 7);
    kies(w, 8);
    expect(w.querySelector(".verder-kaart")!.innerHTML).toBe(open);
  });

  it("wisselen van tabblad per deel verandert de kaart niet", () => {
    const { w } = start(gedaanTot(7));
    const open = w.querySelector(".verder-kaart")!.innerHTML;
    w.querySelector<HTMLButtonElement>('.tab[data-deel="1"]')!.click();
    expect(w.querySelector(".verder-kaart")!.innerHTML).toBe(open);
    expect(w.querySelector(".rij-knop.is-gekozen")).toBeNull();
  });

  it("alle lessen klaar: geen Terug bij het openen; na een klik op een rij brengt Terug je naar Alle lessen zijn klaar!", () => {
    const v = gedaanTot(16);
    for (const r of RUSTPUNTEN) bewaarRustpunt(v, r.nummer, r.letters, {}, "2026-12-02T10:00:00");
    const { w } = start(v);
    expect(titel(w)).toBe(t("start.allesKlaar"));
    expect(terug(w)).toBeNull();
    expect(w.querySelector(".les-rij.is-hier")).toBeNull();
    kies(w, 16);
    expect(titel(w)).toBe(les(16).titel);
    expect(terug(w)!.textContent).toBe(t("start.terug"));
    terug(w)!.click();
    expect(titel(w)).toBe(t("start.allesKlaar"));
  });
});

describe("de rijen met het toetsenbord en de schermlezer (projectdocument 87, deel 3)", () => {
  it("elke rij is een button met een label en aria-pressed; precies een rij is gekozen", () => {
    const { w } = start(gedaanTot(3, { 3: 1 }));
    const knoppen = [...w.querySelectorAll<HTMLButtonElement>(".les-rijen > li > button")];
    expect(knoppen.length).toBe(w.querySelectorAll(".les-rijen > li").length);
    expect(knoppen.every((k) => k.type === "button" && !!k.getAttribute("aria-label"))).toBe(true);
    expect(knoppen.filter((k) => k.getAttribute("aria-pressed") === "true")).toHaveLength(1);
    expect(knoppen.filter((k) => k.getAttribute("aria-pressed") === "false")).toHaveLength(knoppen.length - 1);
    const label = (id: number) => rij(w, id).querySelector("button")!.getAttribute("aria-label");
    expect(label(3)).toBe("Les 3, Even naar de zolder, nieuwe letters e en i, 1 van de 3 stempels");
    expect(label(4)).toBe("Les 4, De ringvingers worden wakker, nieuwe letters s en l, hier ben je");
    expect(label(5)).toBe("Les 5, Fien en Jef gaan op bezoek, nieuwe letters g en h, op slot, na les 4");
    expect(label(0)).toBe("Start, Welkom in het toetsenbordhuis, nieuwe toets spatiebalk, 3 van de 3 stempels");
    // de toetsjes en de stempels zijn versiering
    expect(rij(w, 3).querySelector(".rij-toetsen")!.getAttribute("aria-hidden")).toBe("true");
    expect(rij(w, 3).querySelector(".rij-rechts")!.getAttribute("aria-hidden")).toBe("true");
    // na een klik is de nieuwe rij gekozen
    rij(w, 2).querySelector("button")!.click();
    expect(rij(w, 2).querySelector("button")!.getAttribute("aria-pressed")).toBe("true");
    expect(rij(w, 4).querySelector("button")!.getAttribute("aria-pressed")).toBe("false");
  });

  it("de labels van les 14, 15 en een rustpunt", () => {
    const { w } = start(gedaanTot(16));
    const label = (sel: string) => w.querySelector(`${sel} button`)!.getAttribute("aria-label");
    expect(label('.les-rij[data-les="14"]')).toContain("nieuwe toets Shift");
    expect(label('.les-rij[data-les="15"]')).toContain("nieuwe tekens komma en punt");
    expect(label('.les-rij[data-les="16"]')).toBe("Les 16, Alles door elkaar, 3 van de 3 stempels");
    expect(label(".rustpunt-rij")).toBe("Rustpunt 4, Wat kennen je vingers al?, hier ben je");
  });

  it("de focus staat bij het openen op de hoofdknop, na een klik op een rij op die rij, en na Terug weer op de hoofdknop", () => {
    const { w } = start(gedaanTot(3));
    expect(document.activeElement!.textContent).toContain("Verder met les 4");
    rij(w, 2).querySelector<HTMLButtonElement>("button")!.click();
    expect(document.activeElement).toBe(rij(w, 2).querySelector("button"));
    w.querySelector<HTMLButtonElement>(".knop-terug-kaart")!.click();
    expect(document.activeElement!.textContent).toContain("Verder met les 4");
  });

  it("de titel van de kaart meldt de nieuwe les aan een schermlezer, en blijft hetzelfde element", () => {
    const { w } = start(gedaanTot(3));
    const titel = w.querySelector(".verder-titel")!;
    expect(titel.getAttribute("aria-live")).toBe("polite");
    expect(w.querySelector(".verder-kaart")!.getAttribute("aria-live")).toBeNull();
    rij(w, 2).querySelector<HTMLButtonElement>("button")!.click();
    expect(w.querySelector(".verder-titel")).toBe(titel);
    expect(titel.textContent).toBe(les(2).titel);
  });
});
