// @vitest-environment jsdom
//
// Het slotscherm (docs/beslissingen.md, 50; projectdocumenten 70 en 71, N2):
// - kiezen is klikken: Enter en spatie kiezen geen knop, en geen knop krijgt
//   vanzelf de focus; een muisklik of een tik werkt wel;
// - de kop bij gehaald en niet gehaald (projectdocument 63, al sinds beslissing 46);
// - de knoppen per situatie, zonder "Naar de lessen": de hoofdknop zegt wat
//   Fien en Jef zeggen, "Naar les X" staat achteraan.

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { LESSEN, RUSTPUNTEN, t } from "../src/content";
import type { AfsluiterBlok, Les } from "../src/content/types";
// Eerst de lijst van de blokken laden, zoals de app doet: anders weet afsluiter.ts niet welke lessen gebouwd zijn.
import "../src/blokken";
import { afsluiter } from "../src/blokken/afsluiter";
import { alleenMuis } from "../src/blokken/oefenscherm";
import { rustpuntSlot } from "../src/blokken/rustpunt-slot";
import { lesVoortgang, nieuweVoortgang, type Voortgang } from "../src/logica/voortgang";
import { lesScherm } from "../src/schermen/les";
import { klik } from "./klik";

const les = (id: number) => LESSEN.find((l) => l.id === id)!;
type Resultaat = { nauwkeurigheid: number; gehaald: boolean; sterren: number; kort: boolean };

/** Een voortgang waarin de lessen tot en met n af zijn, in de stand "90" (volgende les opent vanzelf) of "woord". */
function gedaanTot(n: number, stand: "90" | "woord" = "90"): Voortgang {
  const v = nieuweVoortgang();
  v.instellingen.lessenOpenen = stand;
  for (const l of LESSEN) {
    if (l.id > n) continue;
    const lv = lesVoortgang(v, l.id);
    lv.afgewerkt = lv.eindeBereikt = lv.geopend = true;
  }
  return v;
}

/** Het slotscherm van een les, met een gegeven resultaat (of zonder: Start). */
function slot(lesId: number, resultaat: Resultaat | null, v = gedaanTot(lesId), extra = false) {
  const l = les(lesId);
  const blok = l.online.find((b): b is AfsluiterBlok => b.type === "afsluiter")!;
  const podium = document.createElement("div");
  podium.className = "podium";
  document.body.append(podium);
  const app = { voortgang: v, lessen: LESSEN, bewaar() {}, naarLes: vi.fn(), naarExtra: vi.fn(), naarStart: vi.fn(), naarOefenLetters: vi.fn() };
  const gaNaar = vi.fn();
  const ctx = {
    app,
    les: l,
    extra,
    sessie: resultaat ? { resultaat } : {},
    podium,
    gaNaar,
    indexVan: () => 7,
    volgende: vi.fn(),
    toonToetsenbord() {},
    zeg() {},
    later: (f: () => void, ms: number) => setTimeout(f, ms),
    toetsenbord: { toonEnter() {} },
  };
  afsluiter(blok, ctx as never);
  const knoppen = () => [...podium.querySelectorAll<HTMLButtonElement>(".knoppen .knop")];
  return { podium, app, gaNaar, knoppen, teksten: () => knoppen().map((k) => k.textContent), noot: () => podium.querySelector(".slot-noot")?.textContent ?? null };
}

const TWEE: Resultaat = { nauwkeurigheid: 0.93, gehaald: true, sterren: 2, kort: false };
const DRIE: Resultaat = { nauwkeurigheid: 1, gehaald: true, sterren: 3, kort: false };
const NIET: Resultaat = { nauwkeurigheid: 0.7, gehaald: false, sterren: 0, kort: false };

beforeEach(() => vi.useFakeTimers());
afterEach(() => {
  vi.useRealTimers();
  document.body.replaceChildren();
});

describe("kiezen is klikken", () => {
  it("een klik van het toetsenbord (detail 0) telt niet, een muisklik en een tik (detail 1) wel", () => {
    const actie = vi.fn();
    const knop = document.createElement("button");
    knop.addEventListener("click", alleenMuis(actie));
    // Enter of spatie op een knop met focus geeft een klik met detail 0; element.click() ook
    knop.click();
    knop.dispatchEvent(new MouseEvent("click", { detail: 0 }));
    expect(actie).not.toHaveBeenCalled();
    klik(knop);
    expect(actie).toHaveBeenCalledTimes(1);
    // een tik op het aanraakscherm van een Chromebook: ook een klik met detail 1
    knop.dispatchEvent(new PointerEvent("click", { detail: 1, pointerType: "touch" } as PointerEventInit));
    expect(actie).toHaveBeenCalledTimes(2);
  });

  it("geen knop krijgt vanzelf de focus, ook niet na een tijd; Enter en spatie op een knop kiezen niets", () => {
    const s = slot(1, DRIE);
    vi.advanceTimersByTime(2000);
    expect(document.activeElement).toBe(document.body);
    const [extra] = s.knoppen();
    expect(extra.textContent).toBe("Extra oefenen");
    extra.focus();
    // de browser maakt van Enter en spatie een klik met detail 0
    extra.click();
    expect(s.app.naarExtra).not.toHaveBeenCalled();
    klik(extra);
    expect(s.app.naarExtra).toHaveBeenCalledTimes(1);
  });

  it("in een echte les: na de eindoefening doen Enter en spatie niets op het slotscherm", () => {
    const basis = les(1);
    const eind = basis.online.find((b) => b.type === "eindoefening")!;
    const afs = basis.online.find((b) => b.type === "afsluiter")!;
    if (eind.type !== "eindoefening") throw new Error();
    const l: Les = { ...basis, online: [{ ...eind, regels: ["fj jf"], regelsKort: ["fj"] }, afs] };
    const naarExtra = vi.fn();
    const app = { voortgang: nieuweVoortgang(), lessen: LESSEN, bewaar() {}, naarStart: vi.fn(), naarLeerkracht() {}, naarExtra, naarLes: vi.fn() };
    const wortel = document.createElement("div");
    document.body.append(wortel);
    const scherm = lesScherm(app as never, l, wortel);
    const druk = (key: string) => scherm.opToets?.(new KeyboardEvent("keydown", { key, code: key === " " ? "Space" : key === "Enter" ? "Enter" : `Key${key.toUpperCase()}` }));
    [...wortel.querySelectorAll("button")].find((b) => /^Start/.test(b.textContent ?? ""))!.click();
    for (const c of "fj jf") druk(c);
    for (let i = 0; i < 3 && !wortel.querySelector(".blok-afsluiter"); i++) druk("Enter");
    expect(wortel.querySelector(".blok-afsluiter")).not.toBeNull();
    for (let i = 0; i < 5; i++) {
      druk("Enter");
      druk(" ");
      vi.advanceTimersByTime(500);
    }
    expect(wortel.querySelector(".blok-afsluiter")).not.toBeNull();
    expect(naarExtra).not.toHaveBeenCalled();
    expect(app.naarStart).not.toHaveBeenCalled();
    expect(document.activeElement?.tagName).not.toBe("BUTTON");
  });
});

describe("de kop van het slotscherm (projectdocument 63)", () => {
  it("gehaald: Goed gedaan; niet gehaald: Nog eens proberen", () => {
    expect(t("eind.titelNietGehaald")).toBe("Nog eens proberen");
    // de echte doorloop staat in tests/kop-slotscherm.test.ts
  });
});

describe("de knoppen per situatie (projectdocument 71, N2)", () => {
  it("gehaald met minder dan drie sterren: Nog eens, voor meer sterren · Extra oefenen · Naar les 2", () => {
    const s = slot(1, TWEE);
    expect(s.teksten()).toEqual(["Nog eens, voor meer stempels", "Extra oefenen", "Naar les 2"]);
    // de hoofdknop zegt wat Fien en Jef zeggen
    expect(s.knoppen()[0].classList.contains("knop-hoofd")).toBe(true);
    expect(s.podium.querySelector(".ballon")!.textContent).toContain(t("eind.nietAlleSterren"));
    klik(s.knoppen()[0]);
    expect(s.gaNaar).toHaveBeenCalledWith(7);
    klik(s.knoppen()[2]);
    expect(s.app.naarLes).toHaveBeenCalledWith(les(2));
  });

  it("gehaald met drie sterren: Extra oefenen · Naar les 2", () => {
    expect(slot(1, DRIE).teksten()).toEqual(["Extra oefenen", "Naar les 2"]);
  });

  it("niet gehaald: Probeer de eindoefening opnieuw · Extra oefenen, zonder Naar les 2", () => {
    const v = gedaanTot(0);
    lesVoortgang(v, 1).eindeBereikt = true;
    const s = slot(1, NIET, v);
    expect(s.teksten()).toEqual(["Probeer de eindoefening opnieuw", "Extra oefenen"]);
    klik(s.knoppen()[0]);
    expect(s.gaNaar).toHaveBeenCalledWith(7);
  });

  it("stand \"woord\": zonder Naar les X, met de noot eronder", () => {
    const v = gedaanTot(7, "woord");
    const s = slot(7, TWEE, v);
    expect(s.teksten()).toEqual(["Nog eens, voor meer stempels", "Extra oefenen"]);
    expect(s.noot()).toBe("Voor les 8 krijg je een woord van je juf of meester.");
    expect(slot(7, DRIE, gedaanTot(7, "woord")).teksten()).toEqual(["Extra oefenen"]);
  });

  it("Start (geen meting): Naar les 1", () => {
    const v = gedaanTot(-1);
    const s = slot(0, null, v);
    expect(s.teksten()).toEqual(["Naar les 1"]);
  });

  it("het slotscherm van extra oefenen: Nog een keer extra oefenen", () => {
    const s = slot(3, null, gedaanTot(3), true);
    expect(s.teksten()).toEqual(["Nog een keer extra oefenen"]);
    klik(s.knoppen()[0]);
    expect(s.app.naarExtra).toHaveBeenCalledWith(les(3));
  });

  it("nergens nog \"Naar de lessen\"", () => {
    for (const r of [TWEE, DRIE, NIET]) for (const id of [1, 5, 9, 13]) expect(slot(id, r).teksten(), `les ${id}`).not.toContain("Naar de lessen");
  });

  it("het slotscherm van een rustpunt: Oefen de ... · Naar les X", () => {
    const rp = RUSTPUNTEN[0];
    const podium = document.createElement("div");
    document.body.append(podium);
    const v = gedaanTot(6);
    const app = { voortgang: v, lessen: LESSEN, bewaar() {}, naarLes: vi.fn(), naarStart: vi.fn(), naarOefenLetters: vi.fn() };
    const sessie = { rustpunt: { letters: rp.letters.map((teken) => ({ teken, missers: teken === "q" ? 2 : 0, tijdMs: 800 })) } };
    rustpuntSlot({ type: "rustpunt-slot", titel: "", duurMinuten: 1, nummer: 1, letters: rp.letters }, { app, les: les(6), sessie, podium, toonToetsenbord() {}, zeg() {}, later() {}, toetsenbord: { toonEnter() {} } } as never);
    const knoppen = [...podium.querySelectorAll<HTMLButtonElement>(".knoppen .knop")];
    expect(knoppen.map((k) => k.textContent)).toEqual(["Oefen de q", "Naar les 7"]);
    klik(knoppen[1]);
    expect(app.naarLes).toHaveBeenCalledWith(les(7));
    expect(app.naarStart).not.toHaveBeenCalled();
  });
});
