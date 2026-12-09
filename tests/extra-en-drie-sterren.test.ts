// @vitest-environment jsdom
//
// Projectdocument 79 (docs/beslissingen.md, punt 54):
// - drie sterren bij 98% of hoogstens een fout, alleen in de volledige eindoefening;
// - "Extra" bij een oudere les bewaart de laatste les die het kind deed, zodat het
//   bijoefenen meetelt voor "Mijn moeilijke letters".

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { LESSEN } from "../src/content";
import type { EindoefeningBlok, Les } from "../src/content/types";
import "../src/blokken";
import { foutenVan } from "../src/logica/metingen";
import { moeilijkeLetters } from "../src/logica/moeilijk";
import { geleerdeLetters } from "../src/logica/oefenen";
import { sterren } from "../src/logica/typen";
import { lesVoortgang, nieuweVoortgang, registreerEindoefening, type Voortgang } from "../src/logica/voortgang";
import { lesScherm } from "../src/schermen/les";

const les = (id: number): Les => LESSEN.find((l) => l.id === id)!;
/** Het aantal tekens van de volledige eindoefening van een les. */
const tekens = (id: number) => les(id).online.find((b): b is EindoefeningBlok => b.type === "eindoefening")!.regels.join("").length;

function gedaanTot(n: number): Voortgang {
  const v = nieuweVoortgang();
  v.instellingen.lessenOpenen = "90";
  for (const l of LESSEN) {
    if (l.id > n) continue;
    const lv = lesVoortgang(v, l.id);
    lv.afgewerkt = lv.eindeBereikt = lv.geopend = true;
  }
  return v;
}

describe("drie sterren met hoogstens een fout", () => {
  it("de regel: 98%, of hoogstens een fout als het aantal fouten meegegeven is", () => {
    expect(sterren(39 / 40)).toBe(2); // zonder fouten erbij: alleen de percentages
    expect(sterren(39 / 40, 1)).toBe(3);
    expect(sterren(1, 0)).toBe(3);
    expect(sterren(38 / 40, 2)).toBe(2);
    expect(sterren(0.98, 2)).toBe(3);
    expect(sterren(0.95, 2)).toBe(2);
    expect(sterren(0.9, 4)).toBe(1);
  });

  it("de eindoefening van les 1 en 2 is zo kort dat 98% alleen foutloos te halen was", () => {
    expect(tekens(1)).toBe(40);
    expect(tekens(2)).toBe(38);
    expect(tekens(16)).toBe(103);
  });

  it("les 1 met een fout: drie sterren", () => {
    const v = nieuweVoortgang();
    expect(registreerEindoefening(v, 1, 39 / 40, 5, undefined, 1)).toEqual({ gehaald: true, sterren: 3 });
    expect(v.lessen["1"].sterren).toBe(3);
  });

  it("les 1 met twee fouten: volgens de percentages (95%: twee sterren); met vier: een ster", () => {
    expect(registreerEindoefening(nieuweVoortgang(), 1, 38 / 40, 5, undefined, 2)).toEqual({ gehaald: true, sterren: 2 });
    expect(registreerEindoefening(nieuweVoortgang(), 1, 36 / 40, 5, undefined, 4)).toEqual({ gehaald: true, sterren: 1 });
  });

  it("les 2 met een fout: drie sterren", () => {
    expect(registreerEindoefening(nieuweVoortgang(), 2, 37 / 38, 5, undefined, 1)).toEqual({ gehaald: true, sterren: 3 });
  });

  it("les 16 met twee fouten: drie sterren (zoals voordien: 98%)", () => {
    expect(registreerEindoefening(nieuweVoortgang(), 16, 101 / 103, 5, undefined, 2)).toEqual({ gehaald: true, sterren: 3 });
  });

  it("de korte versie met een fout: volgens de percentages", () => {
    const n = 15;
    const doel = Math.min(0.9, (n - 2) / n);
    // de korte versie geeft geen fouten mee
    expect(registreerEindoefening(nieuweVoortgang(), 1, 14 / n, 5, doel)).toEqual({ gehaald: true, sterren: 1 });
  });

  it("de fouten worden geteld zoals de nauwkeurigheid: posities min meteen juist", () => {
    expect(foutenVan({ posities: 40, meteenJuist: 39 })).toBe(1);
  });
});

// ---------- op het scherm ----------

let wortel: HTMLElement;
beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date(2026, 11, 3, 9, 0, 0));
  wortel = document.createElement("div");
  document.body.replaceChildren(wortel);
});
afterEach(() => vi.useRealTimers());

function maakApp(voortgang: Voortgang) {
  return { voortgang, lessen: LESSEN, bewaar: vi.fn(), zetVoorlezen() {}, naarStart: vi.fn(), naarLes: vi.fn(), naarExtra: vi.fn(), naarOefenen: vi.fn(), naarOefenLetters: vi.fn(), naarLeerkracht: vi.fn() };
}
const toets = (key: string) => new KeyboardEvent("keydown", { key });
function verwacht(): string | null {
  const cursor = wortel.querySelector(".typregel .cursor");
  if (cursor) return cursor.textContent === " " ? " " : cursor.textContent;
  const kaart = wortel.querySelector(".grote-toets");
  if (!kaart) return null;
  const spatie = kaart.querySelector<HTMLElement>(".spatiebalk-tekening");
  if (spatie && !spatie.hidden) return " ";
  return kaart.querySelector("span")?.textContent || null;
}
/** Een verkeerde toets voor dit teken: een letter van dezelfde les die het niet is. */
const verkeerd = (teken: string) => (teken === "f" ? "j" : "f");

describe("het slotscherm van les 1 met een fout", () => {
  it("drie sterren, en de les onthoudt drie sterren", () => {
    const v = gedaanTot(0);
    const app = maakApp(v);
    const index = les(1).online.findIndex((b) => b.type === "eindoefening");
    const scherm = lesScherm(app as never, les(1), wortel, { startBlok: index });
    scherm.opToets?.(toets("Enter")); // Start
    let fout = false;
    for (let i = 0; i < 200 && !wortel.querySelector(".stempels"); i++) {
      vi.advanceTimersByTime(300);
      const c = verwacht();
      if (c === null) continue;
      if (!fout && c !== " ") {
        scherm.opToets?.(toets(verkeerd(c)));
        fout = true;
      }
      scherm.opToets?.(toets(c));
    }
    expect(fout).toBe(true);
    expect(wortel.querySelector(".stempels")?.getAttribute("aria-label")).toContain("3");
    expect(v.lessen["1"]).toMatchObject({ afgewerkt: true, sterren: 3 });
    expect(v.lessen["1"].besteNauwkeurigheid).toBeCloseTo(39 / 40);
    scherm.opruimen?.();
  });
});

describe("\"Extra\" bij een oudere les telt mee", () => {
  /** Een kind doet "Extra" bij een les en typt elke e eerst fout. */
  function extraMetFouten(v: Voortgang, lesId: number) {
    const scherm = lesScherm(maakApp(v) as never, les(lesId), wortel, { extra: true });
    for (let i = 0; i < 1500 && !wortel.querySelector(".blok-extra-einde"); i++) {
      vi.advanceTimersByTime(300);
      const c = verwacht();
      if (c === null) {
        scherm.opToets?.(toets("Enter"));
        continue;
      }
      if (c === "e") scherm.opToets?.(toets("d"));
      scherm.opToets?.(toets(c));
    }
    expect(wortel.querySelector(".blok-extra-einde")).not.toBeNull();
    scherm.opruimen?.();
    wortel.replaceChildren();
  }

  it("een kind dat les 8 afwerkte en \"Extra\" doet bij les 3: de poging staat op les 8", () => {
    const v = gedaanTot(8);
    extraMetFouten(v, 3);
    expect(v.metingen.length).toBeGreaterThan(0);
    expect(v.metingen.every((m) => m.blok === "extra" && m.les === 8)).toBe(true);
  });

  it("de fouten op de e tellen mee in het venster van de e: ze komt op de kaart", () => {
    const v = gedaanTot(8);
    // "Extra" bij les 3 tot de e minstens 30 keer gevraagd is. De kaarten van "Extra" zijn toeval:
    // meestal volstaan twee beurten, soms is er een derde nodig.
    const gevraagdE = () => v.metingen.reduce((n, m) => n + (m.toetsen.e?.aantal ?? 0), 0);
    for (let beurt = 0; beurt < 8 && gevraagdE() < 30; beurt++) extraMetFouten(v, 3);
    expect(gevraagdE()).toBeGreaterThanOrEqual(30);
    const lessen = LESSEN.filter((l) => l.id >= 1 && l.id <= 8);
    expect(moeilijkeLetters(v, LESSEN, geleerdeLetters(lessen))).toContain("e");
    // ter vergelijking: met het nummer van les 3 (zoals voordien) telt het niet, want de e is nieuw in les 3
    const zoalsVoordien = { ...v, metingen: v.metingen.map((m) => ({ ...m, les: 3, meetLes: 3 })) };
    expect(moeilijkeLetters(zoalsVoordien, LESSEN, geleerdeLetters(lessen))).not.toContain("e");
  });

  it("zonder afgewerkte les (nog niets open): de poging houdt het nummer van haar eigen les", () => {
    const v = nieuweVoortgang();
    extraMetFouten(v, 1);
    expect(v.metingen.every((m) => m.les === 1)).toBe(true);
  });

  it("een les opnieuw doen houdt het nummer van haar eigen les", () => {
    const v = gedaanTot(8);
    const app = maakApp(v);
    const index = les(3).online.findIndex((b) => b.type === "eindoefening");
    const scherm = lesScherm(app as never, les(3), wortel, { startBlok: index });
    scherm.opToets?.(toets("Enter"));
    for (let i = 0; i < 400 && !wortel.querySelector(".stempels"); i++) {
      vi.advanceTimersByTime(300);
      const c = verwacht();
      if (c !== null) scherm.opToets?.(toets(c));
    }
    // voor de moeilijke letters telt ze wel vanaf les 8 (projectdocument 110)
    expect(v.metingen.at(-1)).toMatchObject({ les: 3, meetLes: 8, blok: "eindoefening" });
    scherm.opruimen?.();
  });
});
