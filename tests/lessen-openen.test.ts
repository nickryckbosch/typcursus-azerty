// @vitest-environment jsdom
//
// Hoe de lessen opengaan (projectdocument 34; docs/beslissingen.md, punt 32):
// twee standen per toestel. "woord" (de standaard): een les gaat open met het
// woord van de leerkracht (de lescode), ook zonder 90% in de vorige les. "90":
// zodra het kind 90% haalt in de vorige les, zonder lescode. Start en les 1
// gaan in beide standen vanzelf open.

import { isGeleerd } from "../src/logica/indeling";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { LESSEN, t } from "../src/content";
import type { ZoekToetsBlok } from "../src/content/types";
// Eerst de lijst van alle blokken, dan pas een los blok: de afsluiter vraagt aan
// die lijst of de volgende les bestaat (isBeschikbaar), zoals in de app.
import "../src/blokken";
import type { BlokContext } from "../src/blokken/context";
import { afsluiter } from "../src/blokken/afsluiter";
import { vatSamen } from "../src/logica/metingen";
import { oefenLessen } from "../src/logica/oefenen";
import { bewaarVoortgang, leesVoortgang, zetOm, type Opslag } from "../src/logica/opslag";
import {
  EERSTE_LES_MET_CODE,
  isExtraOpen,
  isLesOpen,
  lesAanDeBeurt,
  lesVoorLescode,
  lesVoortgang,
  markeerAfgewerkt,
  markeerEindeBereikt,
  nieuweVoortgang,
  openMetLescode,
  registreerEindoefening,
  verderZonder90,
  vraagtLescode,
  zetBezigBij,
  type Voortgang,
} from "../src/logica/voortgang";
import { leerkrachtScherm } from "../src/schermen/leerkracht";
import { lesScherm } from "../src/schermen/les";
import { lescodeScherm } from "../src/schermen/lescode";
import { startScherm } from "../src/schermen/start";
import { maakHanden } from "../src/weergave/handen";
import { maakToetsenbord } from "../src/weergave/toetsenbord";

const VOLGORDE = LESSEN.map((l) => l.id);
const les = (id: number) => LESSEN.find((l) => l.id === id)!;
const open = (v: Voortgang) => VOLGORDE.filter((id) => isLesOpen(v, id, VOLGORDE));

/** Een kind dat Start deed en les 1 tot n tot het einde deed, telkens met 90% of meer. */
function gehaaldTot(n: number, stand: "woord" | "90" = "woord"): Voortgang {
  const v = nieuweVoortgang();
  v.instellingen.lessenOpenen = stand;
  markeerAfgewerkt(v, 0);
  markeerEindeBereikt(v, 0);
  for (let id = 1; id <= n; id++) {
    if (id >= EERSTE_LES_MET_CODE && stand === "woord") openMetLescode(v, id);
    registreerEindoefening(v, id, 0.95, 5);
    markeerEindeBereikt(v, id); // het slotscherm van de les
  }
  return v;
}

function geheugen(): Opslag & { data: Map<string, string> } {
  const data = new Map<string, string>();
  return { data, getItem: (k) => data.get(k) ?? null, setItem: (k, w) => void data.set(k, w), removeItem: (k) => void data.delete(k) };
}

function maakApp(voortgang: Voortgang) {
  return {
    voortgang,
    lessen: LESSEN,
    bewaar: vi.fn(),
    zetVoorlezen() {},
    naarStart: vi.fn(),
    naarLes: vi.fn(),
    naarLescode: vi.fn(),
    naarExtra: vi.fn(),
    naarOefenbord: vi.fn(),
    naarLeerkracht: vi.fn(),
    naarVerhaal: vi.fn(),
    naarHoofdstuk: vi.fn(),
    naarOefenen: vi.fn(),
    naarOefenbeurt: vi.fn(),
  };
}

function wortel(): HTMLElement {
  const w = document.createElement("div");
  document.body.replaceChildren(w);
  return w;
}

afterEach(() => document.body.replaceChildren());

describe("de twee standen", () => {
  it("de standaard is het woord", () => {
    expect(nieuweVoortgang().instellingen.lessenOpenen).toBe("woord");
  });

  it("Start en les 1 gaan in beide standen vanzelf open; de lescode geldt vanaf les 2", () => {
    expect(EERSTE_LES_MET_CODE).toBe(2);
    for (const stand of ["woord", "90"] as const) {
      const v = nieuweVoortgang();
      v.instellingen.lessenOpenen = stand;
      expect(open(v), stand).toEqual([0]);
      markeerAfgewerkt(v, 0);
      expect(open(v), stand).toEqual([0, 1]);
      expect(vraagtLescode(v, 0)).toBe(false);
      expect(vraagtLescode(v, 1)).toBe(false);
      expect(vraagtLescode(v, 2)).toBe(stand === "woord");
    }
  });

  it("stand 90%: de volgende les gaat open bij 90%, zonder lescode (zoals voordien)", () => {
    const v = gehaaldTot(0, "90");
    registreerEindoefening(v, 1, 0.89, 5);
    expect(open(v)).toEqual([0, 1]);
    registreerEindoefening(v, 1, 0.9, 5);
    expect(open(v)).toEqual([0, 1, 2]);
    expect(lesVoorLescode(v, VOLGORDE)).toBeNull();
    registreerEindoefening(v, 2, 0.95, 5);
    expect(open(v)).toEqual([0, 1, 2, 3]);
  });

  it("stand woord: 90% opent de volgende les niet; het woord wel, en alleen het woord van de eerste les die dicht is", () => {
    const v = gehaaldTot(1);
    expect(open(v)).toEqual([0, 1]);
    expect(lesVoorLescode(v, VOLGORDE)).toBe(2);
    openMetLescode(v, 2);
    expect(open(v)).toEqual([0, 1, 2]);
    // De volgorde blijft: nu wacht les 3 op haar woord, niet les 4 of 5.
    expect(lesVoorLescode(v, VOLGORDE)).toBe(3);
    registreerEindoefening(v, 2, 0.99, 5);
    expect(open(v)).toEqual([0, 1, 2]);
    for (const id of VOLGORDE.filter((x) => x >= 3)) openMetLescode(v, id);
    expect(open(v)).toEqual(VOLGORDE);
    expect(lesVoorLescode(v, VOLGORDE)).toBeNull();
  });

  it("stand woord: voor Start gedaan is, valt er geen woord te typen", () => {
    const v = nieuweVoortgang();
    expect(lesVoorLescode(v, VOLGORDE)).toBeNull();
    markeerAfgewerkt(v, 0);
    expect(lesVoorLescode(v, VOLGORDE)).toBe(2);
  });

  it("stand woord: het kan zonder 90% in de vorige les, en de leerkracht ziet het", () => {
    const v = gehaaldTot(0);
    registreerEindoefening(v, 1, 0.7, 5); // les 1 gedaan, geen 90%
    expect(lesVoortgang(v, 1).afgewerkt).toBe(false);
    expect(verderZonder90(v, 1, VOLGORDE)).toBe(false); // nog niet verder gegaan
    openMetLescode(v, 2);
    expect(open(v)).toEqual([0, 1, 2]);
    expect(verderZonder90(v, 1, VOLGORDE)).toBe(true);
    expect(verderZonder90(v, 2, VOLGORDE)).toBe(false);
    // haalt het kind later toch 90% in les 1, dan is de markering weg
    registreerEindoefening(v, 1, 0.92, 5);
    expect(verderZonder90(v, 1, VOLGORDE)).toBe(false);
  });

  it("\"Alle lessen openzetten\" werkt in beide standen", () => {
    for (const stand of ["woord", "90"] as const) {
      const v = nieuweVoortgang();
      v.instellingen.lessenOpenen = stand;
      v.allesOpen = true;
      expect(open(v), stand).toEqual(VOLGORDE);
      expect(lesVoorLescode(v, VOLGORDE), stand).toBeNull();
    }
  });

  it("een les die open ging, blijft open als de stand verandert", () => {
    // van woord naar 90%: les 2 ging open met het woord, zonder 90% in les 1
    const v = gehaaldTot(0);
    openMetLescode(v, 2);
    v.instellingen.lessenOpenen = "90";
    expect(open(v)).toEqual([0, 1, 2]);
    // van 90% naar woord: een les waar het kind al in bezig was, blijft open;
    // een les die open stond maar nog niet begonnen is, wacht nu op haar woord
    const w = gehaaldTot(2, "90");
    zetBezigBij(w, 3, 2, les(3).online.length);
    registreerEindoefening(w, 3, 0.95, 5);
    expect(open(w)).toEqual([0, 1, 2, 3, 4]);
    w.instellingen.lessenOpenen = "woord";
    expect(open(w)).toEqual([0, 1, 2, 3]);
    expect(lesVoorLescode(w, VOLGORDE)).toBe(4);
  });
});

describe("de kaart \"Verder waar je was\" (de les aan de beurt)", () => {
  it("stand 90%: de eerste les zonder 90% (zoals voordien)", () => {
    const v = gehaaldTot(1, "90");
    expect(lesAanDeBeurt(v, VOLGORDE)).toBe(2);
    markeerEindeBereikt(v, 2); // tot het einde, geen 90%
    expect(lesAanDeBeurt(v, VOLGORDE)).toBe(2);
  });

  it("stand woord: de verste les die open is; is die tot het einde gedaan, dan de les die op haar woord wacht", () => {
    const v = nieuweVoortgang();
    expect(lesAanDeBeurt(v, VOLGORDE)).toBe(0);
    markeerAfgewerkt(v, 0);
    expect(lesAanDeBeurt(v, VOLGORDE)).toBe(1);
    registreerEindoefening(v, 1, 0.95, 5);
    markeerEindeBereikt(v, 1);
    expect(lesAanDeBeurt(v, VOLGORDE)).toBe(2); // wacht op het woord
    openMetLescode(v, 2);
    expect(lesAanDeBeurt(v, VOLGORDE)).toBe(2);
  });

  it("stand woord: een kind dat met het woord naar les 3 ging zonder 90% in les 2, wordt niet teruggestuurd naar les 2", () => {
    const v = gehaaldTot(1);
    openMetLescode(v, 2);
    registreerEindoefening(v, 2, 0.6, 5);
    markeerEindeBereikt(v, 2);
    openMetLescode(v, 3);
    expect(lesAanDeBeurt(v, VOLGORDE)).toBe(3);
    // les 2 blijft open, om opnieuw te doen
    expect(isLesOpen(v, 2, VOLGORDE)).toBe(true);
  });

  it("stand woord: alles gedaan en gehaald: geen les meer aan de beurt", () => {
    const v = gehaaldTot(Math.max(...VOLGORDE));
    for (const id of VOLGORDE) markeerEindeBereikt(v, id);
    expect(lesAanDeBeurt(v, VOLGORDE)).toBeNull();
  });
});

describe("de lescodes in de lesdata", () => {
  // Les 4: "kei" in plaats van "dik" (projectdocument 53); les 6 tot 9: docs/beslissingen.md, 36 en 37.
  it("Start en les 1 hebben geen lescode; les 2 tot 16 wel, allemaal verschillend", () => {
    expect(les(0).lescode).toBeUndefined();
    expect(les(1).lescode).toBeUndefined();
    const codes = LESSEN.filter((l) => l.id >= 2).map((l) => l.lescode);
    expect(codes).toEqual(["fjjf", "kjdf", "kei", "slee", "egel", "melk", "blij", "lamp", "huis", "typen", "zon", "schaap", "wolk", "Fien", "Tokkelstad"]);
    expect(new Set(codes).size).toBe(codes.length);
  });

  it("elke lescode bevat alleen letters van de lessen ervoor; een hoofdletter kan pas na de les over Shift", () => {
    for (const l of LESSEN.filter((x) => x.id >= 2)) {
      const gekend = new Set(les(l.id - 1).geleerdeToetsen.filter((x) => x !== " "));
      for (const letter of l.lescode!) expect(isGeleerd(letter, gekend), `les ${l.id}: "${l.lescode}", letter ${letter}`).toBe(true);
      // tot en met les 14 in kleine letters; "Fien" (les 15) is het eerste woord met een hoofdletter
      if (l.id <= 14) expect(l.lescode).toBe(l.lescode!.toLowerCase());
      expect(l.lescode!.length).toBeGreaterThanOrEqual(3);
      expect(l.lescode!.length).toBeLessThanOrEqual(12);
    }
  });
});

describe("bewaren en oude voortgang", () => {
  it("de stand en \"geopend\" worden bewaard en teruggelezen", () => {
    const o = geheugen();
    const v = gehaaldTot(1);
    openMetLescode(v, 2);
    bewaarVoortgang(v, o);
    const terug = leesVoortgang(o);
    expect(terug).toEqual(v);
    expect(terug.lessen["2"].geopend).toBe(true);
    v.instellingen.lessenOpenen = "90";
    bewaarVoortgang(v, o);
    expect(leesVoortgang(o).instellingen.lessenOpenen).toBe("90");
  });

  it("oude voortgang: de stand wordt het woord, en er gaat niets verloren", () => {
    const oud = {
      versie: 2,
      lessen: {
        "0": { afgewerkt: true, pogingen: 0, mislukt: 0, besteNauwkeurigheid: null, sterren: 0, snelheden: [], bezigBij: null, eindeBereikt: true },
        "1": { afgewerkt: true, pogingen: 2, mislukt: 0, besteNauwkeurigheid: 0.95, sterren: 2, snelheden: [6], bezigBij: null, eindeBereikt: true },
        "2": { afgewerkt: true, pogingen: 1, mislukt: 0, besteNauwkeurigheid: 0.92, sterren: 1, snelheden: [5], bezigBij: null, eindeBereikt: true },
        "3": { afgewerkt: false, pogingen: 0, mislukt: 0, besteNauwkeurigheid: null, sterren: 0, snelheden: [], bezigBij: 2, eindeBereikt: false },
      },
      instellingen: { voorlezen: false, hulpPasNaFout: true, verhaalProef: false },
    };
    const v = zetOm(oud);
    expect(v.instellingen).toEqual({ voorlezen: false, hulpPasNaFout: true, verhaalProef: false, lessenOpenen: "woord", dictee: "app" });
    expect(v.lessen["2"]).toMatchObject({ afgewerkt: true, sterren: 1, besteNauwkeurigheid: 0.92, geopend: false });
    // De lessen waar het kind al in was, blijven open (ook les 3, waar het bezig was); les 4 wacht op haar woord.
    expect(open(v)).toEqual([0, 1, 2, 3]);
    expect(lesVoorLescode(v, VOLGORDE)).toBe(4);
    expect(lesAanDeBeurt(v, VOLGORDE)).toBe(3);
  });

  it("een kapotte stand wordt het woord", () => {
    expect(zetOm({ versie: 2, instellingen: { lessenOpenen: "altijd" } }).instellingen.lessenOpenen).toBe("woord");
    expect(zetOm({ versie: 2, lessen: { "2": { geopend: "ja" } } }).lessen["2"].geopend).toBe(false);
  });
});

describe("de stand bij elke bewaarde poging en tijd", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-12-01T09:00:00"));
  });
  afterEach(() => vi.useRealTimers());

  it("vatSamen zet de stand bij de poging; zonder stand komt er geen veld bij", () => {
    expect(vatSamen([], { les: 2, blok: "reeks", openen: "90" }).openen).toBe("90");
    expect("openen" in vatSamen([], { les: 2, blok: "reeks" })).toBe(false);
  });

  it("een doorloop van een les bewaart de stand bij de poging en bij de tijd", () => {
    for (const stand of ["woord", "90"] as const) {
      const basis = les(1);
      const zoek = { ...(basis.online.find((b) => b.type === "zoek-toets") as ZoekToetsBlok), aantal: 3 };
      const slot = basis.online.find((b) => b.type === "afsluiter")!;
      const app = maakApp(nieuweVoortgang());
      app.voortgang.instellingen.lessenOpenen = stand;
      const scherm = lesScherm(app as never, { ...basis, online: [zoek, slot] }, wortel());
      // de eerste drie kaarten van les 1 liggen vast: f, j, spatie
      for (const [key, code] of [["f", "KeyF"], ["j", "KeyJ"], [" ", "Space"]]) {
        scherm.opToets?.(new KeyboardEvent("keydown", { key, code }));
        vi.advanceTimersByTime(1500);
      }
      scherm.opToets?.(new KeyboardEvent("keydown", { key: "Enter", code: "Enter" }));
      vi.advanceTimersByTime(1500);
      expect(app.voortgang.metingen.length, stand).toBeGreaterThan(0);
      for (const poging of app.voortgang.metingen) expect(poging.openen, stand).toBe(stand);
      expect(app.voortgang.tijden, stand).toHaveLength(1);
      expect(app.voortgang.tijden[0].openen, stand).toBe(stand);
      scherm.opruimen?.();
    }
  });

  it("de stand bij een poging en bij een tijd wordt bewaard; oude metingen zonder stand blijven zonder", () => {
    const o = geheugen();
    const v = nieuweVoortgang();
    v.metingen.push(vatSamen([], { les: 2, blok: "reeks", openen: "90", datum: "2026-12-01T09:00:00" }));
    v.metingen.push(vatSamen([], { les: 1, blok: "reeks", datum: "2026-11-28T09:00:00" }));
    v.tijden.push({ id: 1, les: 2, extra: false, datum: "2026-12-01", vanafBlok: 0, totaalMs: 9000, actiefMs: 9000, stilMs: 0, blokken: [], openen: "90" });
    v.tijden.push({ id: 2, les: 1, extra: false, datum: "2026-11-28", vanafBlok: 0, totaalMs: 9000, actiefMs: 9000, stilMs: 0, blokken: [] });
    bewaarVoortgang(v, o);
    const terug = leesVoortgang(o);
    expect(terug.metingen).toEqual(v.metingen);
    expect(terug.tijden).toEqual(v.tijden);
    expect(terug.metingen[0].openen).toBe("90");
    expect("openen" in terug.metingen[1]).toBe(false);
    expect("openen" in terug.tijden[1]).toBe(false);
  });
});

describe("het startscherm", () => {
  const rij = (w: HTMLElement, id: number) => [...w.querySelectorAll<HTMLElement>(".les-rij")][VOLGORDE.indexOf(id)];

  it("stand woord: de les die op haar woord wacht, heeft op de kaart en in de lijst de knop \"Typ het woord\"", () => {
    const app = maakApp(gehaaldTot(1));
    markeerEindeBereikt(app.voortgang, 1);
    const w = wortel();
    startScherm(app as never, w);
    const kaart = w.querySelector<HTMLElement>(".verder-kaart")!;
    expect(kaart.querySelector(".verder-etiket")!.textContent).toBe("Les 2");
    expect(kaart.querySelector(".verder-titel")!.textContent).toBe(les(2).titel);
    expect(kaart.textContent).toContain("Typ het woord van je juf of meester.");
    const knop = kaart.querySelector<HTMLButtonElement>(".knop-start")!;
    expect(knop.textContent).toBe("Typ het woord");
    knop.click();
    expect(app.naarLescode).toHaveBeenCalledWith(les(2));
    expect(app.naarLes).not.toHaveBeenCalled();
    // in de lijst: les 2 is de rij van nu ("Hier ben je"), zonder eigen knop; les 3 blijft gewoon dicht
    expect(rij(w, 2).classList.contains("is-hier")).toBe(true);
    expect(rij(w, 2).textContent).toContain(t("start.hier"));
    expect(rij(w, 2).querySelector(".knop")).toBeNull();
    expect(rij(w, 3).querySelector(".rij-acties .knop")).toBeNull();
    expect(rij(w, 3).textContent).toContain(t("les.na", { les: "les 2" }));
  });

  it("stand 90%: geen knop \"Typ het woord\"; les 2 start gewoon", () => {
    const app = maakApp(gehaaldTot(1, "90"));
    const w = wortel();
    startScherm(app as never, w);
    expect(w.textContent).not.toContain("Typ het woord");
    w.querySelector<HTMLButtonElement>(".verder-kaart .knop-start")!.click();
    expect(app.naarLes).toHaveBeenCalledWith(les(2));
    expect(app.naarLescode).not.toHaveBeenCalled();
  });

  it("stand woord: met het woord naar les 3 zonder 90% in les 2: de kaart toont les 3, les 2 blijft open en start op haar kaart vanaf het begin", () => {
    const v = gehaaldTot(1);
    openMetLescode(v, 2);
    registreerEindoefening(v, 2, 0.6, 5);
    markeerEindeBereikt(v, 2);
    openMetLescode(v, 3);
    const app = maakApp(v);
    const w = wortel();
    startScherm(app as never, w);
    expect(w.querySelector(".verder-kaart .verder-etiket")!.textContent).toBe("Les 3");
    expect(rij(w, 2).classList.contains("les-rij-eerder")).toBe(true);
    // nog geen stempel: drie lege cirkels
    expect(rij(w, 2).querySelectorAll(".stempel-leeg")).toHaveLength(3);
    // projectdocument 87: een klik op de rij toont les 2 op de kaart, met "Start de les"
    rij(w, 2).querySelector<HTMLButtonElement>(".rij-knop")!.click();
    const opnieuw = w.querySelector<HTMLButtonElement>(".verder-kaart .knop-hoofd")!;
    expect(opnieuw.textContent).toBe(t("knop.startLes"));
    opnieuw.click();
    expect(app.naarLes).toHaveBeenCalledWith(les(2), 0);
    // het kind ziet de markering van de leerkracht nooit
    expect(w.textContent).not.toContain("90%");
  });
});

describe("het scherm om het woord te typen", () => {
  const CODE: Record<string, string> = { f: "KeyF", j: "KeyJ", d: "KeyD", k: "KeyK", i: "KeyI", e: "KeyE", s: "KeyS", l: "KeyL", g: "KeyG", F: "KeyF", J: "KeyJ" };
  function start(v: Voortgang = gehaaldTot(1), id = 2) {
    const app = maakApp(v);
    const w = wortel();
    const scherm = lescodeScherm(app as never, les(id), w);
    const druk = (key: string, extra: KeyboardEventInit = {}) => scherm.opToets?.(new KeyboardEvent("keydown", { key, code: CODE[key] ?? key, ...extra }));
    const typ = (woord: string) => [...woord].forEach((x) => druk(x));
    const melding = () => {
      const m = w.querySelector(".lescode-melding")!;
      return m.classList.contains("onzichtbaar") ? null : m.textContent;
    };
    const getypt = () => w.querySelector(".lescode-letters")!.textContent;
    const startKnop = () => w.querySelector<HTMLButtonElement>(".lescode-typ .knop-verder")!;
    return { app, w, scherm, druk, typ, melding, getypt, startKnop };
  }

  it("zegt welke les, vraagt het woord, en toont het schermtoetsenbord zonder iets aan te wijzen", () => {
    const { w, melding, startKnop } = start();
    expect(w.querySelector(".kop-titel")!.textContent).toBe("Les 2 · Het woord van je juf of meester");
    expect(w.querySelector(".lescode-ballon")!.textContent).toBe("Voor les 2 heb je een woord nodig. Je juf of meester zegt het of schrijft het op het bord.");
    expect(w.querySelector(".lescode-opdracht")!.textContent).toContain("Typ het woord en druk op");
    expect(w.querySelector(".toetsenbord")).not.toBeNull();
    expect(w.querySelector(".toets.volgende")).toBeNull();
    expect(melding()).toBeNull();
    // de knop "Start de les" staat er al, maar is nog niet te zien (K20)
    expect(startKnop().classList.contains("onzichtbaar")).toBe(true);
    // het woord zelf staat nergens op het scherm
    expect(w.textContent).not.toContain("fjjf");
  });

  it("het juiste woord en Enter: de les is open en blijft open; nog een Enter start de les", () => {
    const { app, w, typ, druk, getypt, startKnop, melding } = start();
    typ("fjjf");
    expect(getypt()).toBe("fjjf");
    expect(isLesOpen(app.voortgang, 2, VOLGORDE)).toBe(false); // pas na Enter
    druk("Enter");
    expect(lesVoortgang(app.voortgang, 2).geopend).toBe(true);
    expect(isLesOpen(app.voortgang, 2, VOLGORDE)).toBe(true);
    expect(app.bewaar).toHaveBeenCalled();
    expect(w.querySelector(".lescode-ballon")!.textContent).toBe("Juist! Les 2 is open.");
    expect(melding()).toBeNull();
    expect(startKnop().classList.contains("onzichtbaar")).toBe(false);
    expect(app.naarLes).not.toHaveBeenCalled();
    druk("f"); // een letter doet nu niets meer
    expect(getypt()).toBe("fjjf");
    druk("Enter");
    expect(app.naarLes).toHaveBeenCalledWith(les(2));
  });

  it("een verkeerd woord: een rustige melding, het woord blijft staan, en de volgende letter begint een nieuw woord", () => {
    const { app, w, typ, druk, getypt, melding, startKnop } = start();
    typ("fjfj");
    druk("Enter");
    expect(melding()).toBe("Dat is niet het woord. Kijk nog eens op het bord.");
    expect(getypt()).toBe("fjfj");
    expect(isLesOpen(app.voortgang, 2, VOLGORDE)).toBe(false);
    expect(startKnop().classList.contains("onzichtbaar")).toBe(true);
    // niets wordt rood, niets schudt (K16): er komt geen foutklasse bij
    expect(w.querySelector(".fout, .schud")).toBeNull();
    druk("f");
    expect(getypt()).toBe("f");
    expect(melding()).toBeNull();
    typ("jjf");
    druk("Enter");
    expect(isLesOpen(app.voortgang, 2, VOLGORDE)).toBe(true);
  });

  it("het woord van een latere les opent niets: \"Die les komt later.\"", () => {
    const { app, typ, druk, melding } = start();
    typ("kei"); // het woord van les 4
    druk("Enter");
    expect(melding()).toBe("Die les komt later.");
    expect(open(app.voortgang)).toEqual([0, 1]);
  });

  it("hoofdletters tellen ook; Backspace wist een letter; een leeg vak en Enter doet niets", () => {
    const { app, typ, druk, getypt, melding } = start();
    druk("Enter");
    expect(melding()).toBeNull();
    typ("fjjd");
    druk("Backspace");
    expect(getypt()).toBe("fjj");
    druk("F");
    druk("Enter");
    expect(isLesOpen(app.voortgang, 2, VOLGORDE)).toBe(true);
  });

  it("alleen letters komen in het vak, hoogstens twaalf; een ingehouden toets telt niet", () => {
    const { typ, druk, getypt } = start();
    druk(" ", { code: "Space" });
    druk("Shift", { code: "ShiftLeft" });
    druk("f", { repeat: true });
    druk("f", { ctrlKey: true });
    expect(getypt()).toBe("");
    typ("fjfjfjfjfjfjfjfj");
    expect(getypt()).toBe("fjfjfjfjfjfj");
  });

  it("het is geen oefening: er wordt niets gemeten", () => {
    const { app, typ, druk } = start();
    typ("fjfj");
    druk("Enter");
    typ("fjjf");
    druk("Enter");
    expect(app.voortgang.metingen).toHaveLength(0);
    expect(app.voortgang.tijden).toHaveLength(0);
    expect(app.voortgang.beurten).toHaveLength(0);
    expect(lesVoortgang(app.voortgang, 2).pogingen).toBe(0);
  });
});

describe("het slotscherm van een les", () => {
  function slot(v: Voortgang, id: number, nauwkeurigheid: number) {
    const podium = document.createElement("main");
    const toetsenbord = maakToetsenbord(les(id).geleerdeToetsen);
    const handen = maakHanden("linkerhand", "rechterhand");
    document.body.replaceChildren(podium, toetsenbord.element);
    const app = maakApp(v);
    const uitslag = registreerEindoefening(v, id, nauwkeurigheid, 5);
    const ctx: BlokContext = {
      app: app as unknown as BlokContext["app"],
      les: les(id),
      podium,
      toetsenbord,
      handen,
      toonHulp() {},
      toonFout() {},
      toonHulpzin() {},
      hulpAltijd: true,
      hulpNaMs: 3000,
      extra: false,
      blokNummer: () => 0,
      zeg() {},
      volgende() {},
      gaNaar() {},
      indexVan: () => 0,
      bewaarPoging: () => 1,
      toonToetsenbord() {},
      naastToetsenbord() {},
      later: (fn, ms) => void setTimeout(fn, ms),
      sessie: { resultaat: { nauwkeurigheid, gehaald: uitslag.gehaald, sterren: uitslag.sterren, kort: false } },
    };
    afsluiter(les(id).online.find((b) => b.type === "afsluiter") as never, ctx);
    const knoppen = () => [...podium.querySelectorAll(".knop")].map((k) => k.textContent ?? "");
    return { podium, knoppen };
  }
  const naar = (id: number) => t("knop.volgendeLes", { nummer: id });

  it("stand woord, 90% gehaald: geen knop naar de volgende les, wel een rustige regel onder de knoppen", () => {
    const { podium, knoppen } = slot(gehaaldTot(0), 1, 0.95);
    expect(knoppen().some((k) => k.includes(naar(2)))).toBe(false);
    expect(podium.querySelector(".slot-noot")!.textContent).toBe("Voor les 2 krijg je een woord van je juf of meester.");
    expect(podium.querySelector(".zone-voet")!.classList.contains("met-noot")).toBe(true);
    // de regel staat onder de knoppen, niet in de tekstballon (K26: die blijft kort)
    expect(podium.querySelector(".ballon")!.textContent).not.toContain("woord van je juf");
  });

  it("stand woord: was de volgende les al open met haar woord, dan staat de knop er wel", () => {
    const v = gehaaldTot(0);
    openMetLescode(v, 2);
    const { podium, knoppen } = slot(v, 1, 0.95);
    expect(knoppen().some((k) => k.includes(naar(2)))).toBe(true);
    expect(podium.querySelector(".slot-noot")).toBeNull();
  });

  it("stand woord, geen 90%: \"Opnieuw\", zonder de regel over het woord", () => {
    const { podium, knoppen } = slot(gehaaldTot(0), 1, 0.7);
    expect(knoppen().some((k) => k.includes(t("knop.opnieuw")))).toBe(true);
    expect(podium.querySelector(".slot-noot")).toBeNull();
  });

  it("stand 90%: de knop naar de volgende les, zonder regel (zoals voordien)", () => {
    const { podium, knoppen } = slot(gehaaldTot(0, "90"), 1, 0.95);
    expect(knoppen().some((k) => k.includes(naar(2)))).toBe(true);
    expect(podium.querySelector(".slot-noot")).toBeNull();
  });

  it("na Start gaat les 1 in beide standen vanzelf open: de knop staat er", () => {
    for (const stand of ["woord", "90"] as const) {
      const v = nieuweVoortgang();
      v.instellingen.lessenOpenen = stand;
      const podium = document.createElement("main");
      document.body.replaceChildren(podium);
      const ctx = {
        app: maakApp(v),
        les: les(0),
        podium,
        toetsenbord: maakToetsenbord([" "]),
        handen: maakHanden("l", "r"),
        zeg() {},
        gaNaar() {},
        indexVan: () => 0,
        toonToetsenbord() {},
        later() {},
        extra: false,
        sessie: {},
      } as unknown as BlokContext;
      afsluiter(les(0).online.find((b) => b.type === "afsluiter") as never, ctx);
      expect([...podium.querySelectorAll(".knop")].some((k) => k.textContent?.includes(naar(1))), stand).toBe(true);
      expect(podium.querySelector(".slot-noot"), stand).toBeNull();
    }
  });
});

describe("het leerkrachtscherm", () => {
  it("de schakelaar: twee knoppen, de stand van het toestel is ingedrukt; een klik bewaart de andere stand", () => {
    const app = maakApp(gehaaldTot(1));
    const w = wortel();
    leerkrachtScherm(app as never, w);
    const sectie = w.querySelector(".lessen-openen")!;
    // de schakelaar staat bovenaan het tabblad Instellingen, met de nieuwe vraag (projectdocument 74)
    expect(sectie.closest(".lk-paneel")!.getAttribute("data-tab")).toBe("instellingen");
    expect(sectie.parentElement!.firstElementChild).toBe(sectie);
    expect(sectie.querySelector("h3")!.textContent).toBe("Hoe opent de volgende les?");
    const [woord, negentig] = [...sectie.querySelectorAll<HTMLButtonElement>(".knoppen .knop")];
    expect(woord.textContent).toBe("Met een woord");
    expect(negentig.textContent).toBe("Vanzelf bij 90% juist");
    expect(woord.getAttribute("aria-pressed")).toBe("true");
    expect(negentig.getAttribute("aria-pressed")).toBe("false");
    negentig.click();
    expect(app.voortgang.instellingen.lessenOpenen).toBe("90");
    expect(app.bewaar).toHaveBeenCalled();
    // het scherm tekent zichzelf opnieuw: de andere knop is nu ingedrukt
    const na = [...w.querySelectorAll<HTMLButtonElement>(".lessen-openen .knoppen .knop")];
    expect(na.map((k) => k.getAttribute("aria-pressed"))).toEqual(["false", "true"]);
    na[0].click();
    expect(app.voortgang.instellingen.lessenOpenen).toBe("woord");
  });

  it("de woorden van de lessen staan erbij (Nick, 1 december: ze mogen op het leerkrachtscherm staan)", () => {
    const w = wortel();
    leerkrachtScherm(maakApp(nieuweVoortgang()) as never, w);
    expect(w.querySelector(".lessen-openen")!.textContent).toContain("De woorden: les 2: fjjf, les 3: kjdf, les 4: kei, les 5: slee, les 6: egel, les 7: melk, les 8: blij, les 9: lamp, les 10: huis, les 11: typen, les 12: zon, les 13: schaap, les 14: wolk, les 15: Fien, les 16: Tokkelstad.");
  });

  it("\"nog geen 90%\" bij de les waar het kind zonder 90% verder ging, en alleen daar", () => {
    const v = gehaaldTot(0);
    registreerEindoefening(v, 1, 0.7, 5);
    openMetLescode(v, 2);
    const w = wortel();
    leerkrachtScherm(maakApp(v) as never, w);
    // twee keer, telkens bij les 1: in de rij op het tabblad Lessen en in "Meer cijfers"
    const merken = [...w.querySelectorAll(".merk-geen90")];
    expect(merken).toHaveLength(2);
    expect(merken.every((m) => m.textContent === "nog geen 90%")).toBe(true);
    expect(merken.map((m) => m.closest("tr")?.firstElementChild!.textContent ?? m.closest(".lk-les-rij")!.querySelector(".lk-les-naam")!.textContent)).toEqual(["Les 1", "Les 1"]);
    expect(w.textContent).toContain(t("leerkracht.geen90Uitleg"));
    // zonder zo'n les: geen markering
    const w2 = wortel();
    leerkrachtScherm(maakApp(gehaaldTot(2)) as never, w2);
    expect(w2.querySelector(".merk-geen90")).toBeNull();
  });

  it("\"Tijd per les\" toont bij de laatste meting de stand; bij een oude meting staat er niets", () => {
    const v = gehaaldTot(2);
    v.tijden.push({ id: 1, les: 1, extra: false, datum: "2026-11-28", vanafBlok: 0, totaalMs: 9000, actiefMs: 9000, stilMs: 0, blokken: [] });
    v.tijden.push({ id: 2, les: 2, extra: false, datum: "2026-12-01", vanafBlok: 0, totaalMs: 9000, actiefMs: 9000, stilMs: 0, blokken: [], openen: "90" });
    v.tijden.push({ id: 3, les: 3, extra: false, datum: "2026-12-01", vanafBlok: 0, totaalMs: 9000, actiefMs: 9000, stilMs: 0, blokken: [], openen: "woord" });
    const w = wortel();
    leerkrachtScherm(maakApp(v) as never, w);
    const standen = [...w.querySelectorAll(".tijd-stand")].map((e) => [e.closest("td")!.firstChild!.textContent, e.textContent]);
    expect(standen).toEqual([
      ["Les 2", "bij 90%"],
      ["Les 3", "met het woord"],
    ]);
    expect(w.textContent).toContain(t("leerkracht.tijdStandUitleg"));
  });
});

describe("wat niet verandert", () => {
  it("de oefenpagina en \"Extra\" volgen de les, niet het woord: een les die met het woord open ging maar nog niet gedaan is, staat er niet", () => {
    const v = gehaaldTot(1);
    markeerEindeBereikt(v, 1);
    openMetLescode(v, 2);
    expect(isLesOpen(v, 2, VOLGORDE)).toBe(true);
    expect(isExtraOpen(v, 2)).toBe(false);
    expect(oefenLessen(v, LESSEN).map((l) => l.id)).toEqual([1]);
    markeerEindeBereikt(v, 2);
    expect(oefenLessen(v, LESSEN).map((l) => l.id)).toEqual([1, 2]);
  });
});
