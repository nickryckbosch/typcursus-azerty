// @vitest-environment jsdom
//
// Bewijs dat het naspelen dezelfde uitkomst geeft als de app, voor het ene stuk
// dat nagebouwd is: welk nummer een poging krijgt (`nummers` in cursus.ts), en
// welke tekst een beurt van de oefenpagina en een spel geven.
//
// Hier draait het echte lesscherm van de app (src/schermen/les.ts) in een
// nagebootste browser. Een "kind" typt elke toets juist. Wat de app dan
// bewaart, vergelijken we met wat het naspelen voor dezelfde situatie bewaart.

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { LESSEN, RUSTPUNTEN, t } from "../../src/content";
import type { Les } from "../../src/content/types";
import "../../src/blokken";
import { regelsVanExtraBeurt } from "../../src/logica/extraoefenen";
import { maakPlan, oefenLessen, standaardKeuze, volgendStuk, type OefenKeuze } from "../../src/logica/oefenen";
import { zoekReeks } from "../../src/logica/reeksen";
import { rustpuntBlokken } from "../../src/logica/rustpunt";
import { isExtraOpen, lesVoortgang, nieuweVoortgang, type Voortgang } from "../../src/logica/voortgang";
import { lesScherm } from "../../src/schermen/les";
import { nummers, spelRegels } from "./cursus";
import { toeval } from "./kinderen";

const les = (id: number): Les => LESSEN.find((l) => l.id === id)!;

/** Een kind dat les 0 tot n afwerkte. */
function kindVanLes(n: number): Voortgang {
  const v = nieuweVoortgang();
  for (const l of LESSEN) {
    if (l.id > n) continue;
    const lv = lesVoortgang(v, l.id);
    lv.afgewerkt = lv.eindeBereikt = lv.geopend = true;
  }
  return v;
}

let wortel: HTMLElement;
beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date(2026, 11, 9, 9, 0, 0));
  wortel = document.createElement("div");
  document.body.replaceChildren(wortel);
  localStorage.clear();
});
afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

function maakApp(voortgang: Voortgang) {
  const niets = vi.fn();
  return { voortgang, lessen: LESSEN, bewaar: niets, zetVoorlezen() {}, naarStart: niets, naarLes: niets, naarExtra: niets, naarOefenen: niets, naarOefenLetters: niets, naarOefenbord: niets, naarLeerkracht: niets, naarVerhaal: niets, naarHoofdstuk: niets, naarRustpunt: niets };
}
const toets = (key: string) => new KeyboardEvent("keydown", { key });

/** Het teken dat het kind nu moet typen: de kaart, of de cursor in de oefenregel. */
function verwacht(): string | null {
  const cursor = wortel.querySelector(".typregel .cursor");
  if (cursor) return cursor.textContent === " " || cursor.textContent === " " ? " " : cursor.textContent;
  const kaart = wortel.querySelector(".grote-toets");
  if (!kaart) return null;
  const spatie = kaart.querySelector<HTMLElement>(".spatiebalk-tekening");
  if (spatie && !spatie.hidden) return " ";
  return kaart.querySelector("span")?.textContent || null;
}

/**
 * Open het echte lesscherm bij een blok en typ alles juist tot er `pogingen`
 * pogingen bij zijn. Geeft de getypte tekst terug.
 */
function typInApp(v: Voortgang, l: Les, opties: Record<string, unknown>, pogingen: number, maxToetsen = 4000): string {
  const voor = v.metingen.length;
  const scherm = lesScherm(maakApp(v) as never, l, wortel, opties as never);
  let getypt = "";
  let stil = 0;
  for (let i = 0; i < maxToetsen && v.metingen.length < voor + pogingen; i++) {
    vi.advanceTimersByTime(300);
    const c = verwacht();
    if (c === null) {
      // geen teken in beeld: Start of Verder (Enter), na een tijdje
      if (++stil % 4 === 0) scherm.opToets?.(toets("Enter"));
      continue;
    }
    stil = 0;
    scherm.opToets?.(toets(c));
    getypt += c;
  }
  scherm.opruimen?.();
  wortel.replaceChildren();
  return getypt;
}

describe("het naspelen geeft een poging dezelfde nummers als de app", () => {
  const blokken = (l: Les) => l.online.map((b, index) => ({ b, index })).filter(({ b }) => ["zoek-toets", "reeks", "spel", "eindoefening"].includes(b.type));

  it("een les voor het eerst (een kind van les 4 doet les 5)", () => {
    for (const { b, index } of blokken(les(5))) {
      const v = kindVanLes(4);
      const eersteKeer = !isExtraOpen(v, 5);
      expect(eersteKeer).toBe(true);
      typInApp(v, les(5), { startBlok: index }, 1);
      expect(v.metingen, b.type).toHaveLength(1);
      const { les: nr, meetLes, blok } = v.metingen[0];
      expect({ les: nr, meetLes, blok }, b.type).toEqual(nummers(kindVanLes(4), les(5), "les", b.type, eersteKeer));
    }
  });

  it("een gemiste les inhalen (een kind van les 8 dat les 5 nooit deed)", () => {
    const maak = () => {
      const v = kindVanLes(8);
      delete v.lessen["5"];
      return v;
    };
    for (const { b, index } of blokken(les(5))) {
      const v = maak();
      typInApp(v, les(5), { startBlok: index }, 1);
      const { les: nr, meetLes, blok } = v.metingen[0];
      expect({ les: nr, meetLes, blok }, b.type).toEqual(nummers(maak(), les(5), "les", b.type, true));
      expect(meetLes).toBe(5);
    }
  });

  it("een oude les opnieuw (een kind van les 8 doet les 3 opnieuw)", () => {
    for (const { b, index } of blokken(les(3))) {
      const v = kindVanLes(8);
      typInApp(v, les(3), { startBlok: index }, 1);
      const { les: nr, meetLes, blok } = v.metingen[0];
      expect({ les: nr, meetLes, blok }, b.type).toEqual(nummers(kindVanLes(8), les(3), "opnieuw", b.type, !isExtraOpen(kindVanLes(8), 3)));
      expect({ nr, meetLes }).toEqual({ nr: 3, meetLes: 8 });
    }
  });

  it("'Extra' bij een les: dezelfde nummers en dezelfde tekst (een kind van les 8, Extra bij les 5 en bij les 8)", () => {
    for (const id of [5, 8]) {
      const v = kindVanLes(8);
      const rndApp = toeval(42);
      vi.spyOn(Math, "random").mockImplementation(rndApp);
      const getypt = typInApp(v, les(id), { extra: true }, 2);
      vi.restoreAllMocks();
      expect(v.metingen.map(({ les: nr, meetLes, blok }) => ({ les: nr, meetLes, blok }))).toEqual([
        nummers(kindVanLes(8), les(id), "extra", "zoek-toets", false),
        nummers(kindVanLes(8), les(id), "extra", "reeks", false),
      ]);
      // De tekst: het naspelen maakt eerst de regels en dan de kaarten, de app ook (extraBlokken, dan het eerste blok).
      const rnd = toeval(42);
      const regels = regelsVanExtraBeurt(les(id), LESSEN.filter((l) => l.id < id), rnd);
      const zoek = les(id).online.find((b) => b.type === "zoek-toets");
      const kaarten = zoek && zoek.type === "zoek-toets" ? zoekReeks(zoek.toetsen, zoek.nadruk, 10, rnd) : [];
      expect(getypt).toBe(kaarten.join("") + regels.join(""));
    }
  });

  it("een beurt 'Mijn oefening van vandaag': dezelfde nummers, dezelfde gekozen letters en dezelfde tekst", () => {
    const vandaag: OefenKeuze = { ...standaardKeuze(), bron: "vandaag" };
    for (const [moeilijk, richten] of [[[], true], [["s"], true], [["s"], false]] as [string[], boolean][]) {
      const v = kindVanLes(8);
      const open = oefenLessen(v, LESSEN);
      const plan = maakPlan(vandaag, open, LESSEN, moeilijk, { richten })!;
      vi.spyOn(Math, "random").mockImplementation(toeval(7));
      // zes stukken: kaarten, regels, kaarten, regels, kaarten, regels
      let getypt = "";
      const scherm = lesScherm(maakApp(v) as never, plan.les, wortel, { oefenen: { plan, moeilijk, titel: "", terug: vi.fn(), nogEens: vi.fn() } } as never);
      scherm.opToets?.(toets("Enter"));
      // Zelf de stukken maken, met hetzelfde toeval, en die tekst in de app typen.
      const rnd = toeval(7);
      let laatste: string | null = null;
      let tekst = "";
      for (let nummer = 0; nummer < 6; nummer++) {
        const stuk = volgendStuk(plan, nummer, rnd, laatste);
        if (stuk.soort === "kaarten") {
          laatste = stuk.toetsen.at(-1) ?? null;
          tekst += stuk.toetsen.join("");
        } else {
          laatste = stuk.items.at(-1)?.at(-1)?.tekst ?? null;
          tekst += stuk.regels.join("");
        }
      }
      for (let i = 0; i < 3000 && getypt.length < tekst.length; i++) {
        vi.advanceTimersByTime(300);
        const c = verwacht();
        if (c === null) continue;
        scherm.opToets?.(toets(c));
        getypt += c;
      }
      scherm.opruimen?.();
      wortel.replaceChildren();
      vi.restoreAllMocks();
      expect(getypt).toBe(tekst);
      const pogingen = v.metingen.filter((m) => m.blok === "oefenen");
      expect(pogingen).toHaveLength(1); // een samenvatting voor de hele beurt
      const { les: nr, meetLes, blok, gericht } = pogingen[0];
      expect({ les: nr, meetLes, blok }).toEqual(nummers(kindVanLes(8), plan.les, "oefenen", "oefenen", false));
      expect(gericht).toEqual(plan.gekozen);
      expect(gericht!.toegepast).toBe(richten);
    }
  });

  it("een rustpunt: de lettercheck en het overtypen worden bewaard, met de nummers van het naspelen", () => {
    const rustpunt = RUSTPUNTEN.find((r) => r.naLes === 6)!;
    const titels = { start: t("rustpunt.stap.start"), letters: t("rustpunt.stap.letters"), dictee: t("rustpunt.stap.dictee"), overtypen: t("rustpunt.stap.overtypen"), slot: t("rustpunt.stap.slot"), reispas: t("rustpunt.stap.reispas") };
    const alle = rustpuntBlokken(rustpunt, titels);
    for (const type of ["lettercheck", "overtypen"]) {
      const v = kindVanLes(8);
      const index = alle.findIndex((b) => b.type === type);
      const scherm = lesScherm(maakApp(v) as never, les(6), wortel, { startBlok: index, rustpunt: { nummer: rustpunt.nummer, blokken: alle } } as never);
      const tekst = type === "lettercheck" ? rustpunt.letters.join("") : rustpunt.overtypen.join("");
      // De tekst van een rustpunt ligt vast: typ ze, met af en toe Enter (Start, de volgende zin).
      for (const teken of tekst) {
        for (let i = 0; i < 3 && v.metingen.length === 0; i++) {
          vi.advanceTimersByTime(700);
          const voor = JSON.stringify(wortel.textContent);
          scherm.opToets?.(toets(teken));
          vi.advanceTimersByTime(700);
          if (JSON.stringify(wortel.textContent) !== voor || v.metingen.length > 0) break;
          scherm.opToets?.(toets("Enter"));
        }
      }
      for (let i = 0; i < 6 && v.metingen.length === 0; i++) {
        vi.advanceTimersByTime(700);
        scherm.opToets?.(toets("Enter"));
      }
      scherm.opruimen?.();
      wortel.replaceChildren();
      expect(v.metingen.length, type).toBeGreaterThan(0);
      const { les: nr, meetLes, blok } = v.metingen[0];
      expect({ les: nr, meetLes, blok }, type).toEqual(nummers(kindVanLes(8), les(6), "rustpunt", type, false));
    }
  });
});

describe("het spel van elke les: het naspelen maakt de regels zoals het spel", () => {
  it("met hetzelfde toeval typt een kind in de app dezelfde tekst als in het naspelen", () => {
    for (const l of LESSEN.filter((x) => x.id >= 1)) {
      const index = l.online.findIndex((b) => b.type === "spel");
      const v = kindVanLes(l.id);
      vi.spyOn(Math, "random").mockImplementation(toeval(100 + l.id));
      const getypt = typInApp(v, l, { startBlok: index }, 1);
      vi.restoreAllMocks();
      expect(v.metingen.at(-1)?.blok, `les ${l.id}`).toBe("spel");
      expect(getypt, `les ${l.id}`).toBe(spelRegels(l, toeval(100 + l.id)).join(""));
    }
  });
});
