// @vitest-environment jsdom
//
// Het algoritme voor de klastest (projectdocument 110, deel 1;
// docs/beslissingen.md, punt 80). De negen zinnen van het document, als test:
// 1 tot 4: elke poging telt mee vanaf de les waar het kind nu is (`meetLes`);
// 5 tot 7: "Mijn oefening van vandaag" richt een derde op de moeilijke letters,
//          en anders op de nieuwste letters;
// 8:       elke beurt van de oefenpagina bewaart welke letters gericht waren, en waarom;
// 9:       een oude voortgang zonder de nieuwe velden werkt zoals voorheen.

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { LESSEN, VERHAAL } from "../src/content";
import type { Les } from "../src/content/types";
import "../src/blokken";
import type { GerichtMeting, PogingMeting, ToetsMeting } from "../src/logica/metingen";
import { moeilijkeLetters } from "../src/logica/moeilijk";
import { geleerdeLetters, maakPlan, nieuwsteLetters, oefenLessen, standaardKeuze, volgendStuk, type OefenKeuze, type OefenPlan } from "../src/logica/oefenen";
import { leesVoortgang, SLEUTEL, type Opslag } from "../src/logica/opslag";
import type { Toeval } from "../src/logica/reeksen";
import { tijdenVan } from "../src/logica/tijden";
import { blokkenVan, lesVan, NIVEAUS } from "../src/logica/verhaal";
import { lesVoortgang, nieuweVoortgang, type Voortgang } from "../src/logica/voortgang";
import { lesScherm } from "../src/schermen/les";
import { keuzeTitel } from "../src/schermen/oefenen";

/** Een voorspelbare toevalsfunctie (mulberry32), zodat de tests altijd hetzelfde doen. */
function toeval(zaad: number): Toeval {
  let a = zaad;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const les = (id: number): Les => LESSEN.find((l) => l.id === id)!;
const tot = (n: number): Les[] => LESSEN.filter((l) => l.id >= 1 && l.id <= n);
const nieuw = (id: number) => les(id).nieuweToetsen.filter((x) => /^[a-z]$/.test(x));

/** Een kind dat les 0 tot n afwerkte: het is "een kind van les n". */
function kindVanLes(n: number): Voortgang {
  const v = nieuweVoortgang();
  v.instellingen.lessenOpenen = "90";
  for (const l of LESSEN) {
    if (l.id > n) continue;
    const lv = lesVoortgang(v, l.id);
    lv.afgewerkt = lv.eindeBereikt = lv.geopend = true;
  }
  return v;
}

/** De moeilijke letters van een kind van les n, volgens de regel. */
const moeilijk = (v: Voortgang, n: number) => moeilijkeLetters(v, LESSEN, geleerdeLetters(tot(n)));

let wortel: HTMLElement;
beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date(2026, 11, 9, 9, 0, 0));
  wortel = document.createElement("div");
  document.body.replaceChildren(wortel);
});
afterEach(() => vi.useRealTimers());

function maakApp(voortgang: Voortgang) {
  return {
    voortgang,
    lessen: LESSEN,
    bewaar: vi.fn(),
    zetVoorlezen() {},
    naarStart: vi.fn(),
    naarLes: vi.fn(),
    naarExtra: vi.fn(),
    naarOefenen: vi.fn(),
    naarOefenLetters: vi.fn(),
    naarOefenbord: vi.fn(),
    naarLeerkracht: vi.fn(),
    naarVerhaal: vi.fn(),
    naarHoofdstuk: vi.fn(),
  };
}
const toets = (key: string) => new KeyboardEvent("keydown", { key });

/** Het teken dat het kind nu moet typen: de kaart, of de cursor in de oefenregel. */
function verwacht(): string | null {
  const cursor = wortel.querySelector(".typregel .cursor");
  if (cursor) return cursor.textContent === " " || cursor.textContent === " " ? " " : cursor.textContent;
  const kaart = wortel.querySelector(".grote-toets");
  if (!kaart) return null;
  const spatie = kaart.querySelector<HTMLElement>(".spatiebalk-tekening");
  if (spatie && !spatie.hidden) return " ";
  return kaart.querySelector("span")?.textContent || null;
}

/**
 * Het kind doet de eindoefening van een les opnieuw (de les opent bij die stap)
 * en typt elke letter uit `fout` eerst verkeerd.
 */
function lesOpnieuw(v: Voortgang, lesId: number, fout: string[]): void {
  const index = les(lesId).online.findIndex((b) => b.type === "eindoefening");
  const scherm = lesScherm(maakApp(v) as never, les(lesId), wortel, { startBlok: index });
  scherm.opToets?.(toets("Enter")); // Start
  for (let i = 0; i < 600 && !wortel.querySelector(".stempels"); i++) {
    vi.advanceTimersByTime(300);
    const c = verwacht();
    if (c === null) continue;
    if (fout.includes(c)) scherm.opToets?.(toets(c === "f" ? "j" : "f"));
    scherm.opToets?.(toets(c));
  }
  expect(wortel.querySelector(".stempels")).not.toBeNull();
  scherm.opruimen?.();
  wortel.replaceChildren();
}

const gevraagd = (v: Voortgang, letter: string) => v.metingen.reduce((n, m) => n + (m.toetsen[letter]?.aantal ?? 0), 0);

describe("elke poging telt mee vanaf de les waar het kind nu is (projectdocument 110, wijziging 1)", () => {
  it("Een kind van les 8 doet les 3 opnieuw met fouten op de e: die fouten tellen mee voor de e.", () => {
    const v = kindVanLes(8);
    expect(nieuw(3)).toContain("e");
    // Les 3 opnieuw tot de e minstens 30 keer gevraagd is (de regel geeft pas dan een oordeel).
    for (let keer = 0; keer < 12 && gevraagd(v, "e") < 30; keer++) lesOpnieuw(v, 3, ["e"]);
    expect(gevraagd(v, "e")).toBeGreaterThanOrEqual(30);
    // Elke poging hoort bij les 3 en telt voor de moeilijke letters vanaf les 8.
    expect(v.metingen.every((m) => m.les === 3 && m.meetLes === 8)).toBe(true);
    expect(moeilijk(v, 8)).toContain("e");
    // Ter vergelijking, zoals voordien (zonder het meetnummer): de e is nieuw in les 3, dus telde les 3 niet mee.
    const zoalsVoordien = { ...v, metingen: v.metingen.map(({ meetLes: _weg, ...m }) => m) };
    expect(moeilijk(zoalsVoordien, 8)).not.toContain("e");
  });

  it("Een kind van les 3 doet les 3 opnieuw: de fouten op de nieuwe letters van les 3 tellen nog niet mee.", () => {
    const v = kindVanLes(3);
    const letters = nieuw(3);
    expect(letters.length).toBeGreaterThan(0);
    for (let keer = 0; keer < 12 && letters.some((l) => gevraagd(v, l) < 30); keer++) lesOpnieuw(v, 3, letters);
    for (const l of letters) expect(gevraagd(v, l), l).toBeGreaterThanOrEqual(30);
    // De eigen les is ook de les van nu: het meetnummer is 3, en de letters zijn nog nieuw.
    expect(v.metingen.every((m) => m.les === 3 && m.meetLes === 3)).toBe(true);
    for (const l of letters) expect(moeilijk(v, 3), l).not.toContain(l);
  });

  it("Na les 3 opnieuw te doen, staan de stempels en de tijd van die beurt bij les 3, niet bij les 8.", () => {
    const v = kindVanLes(8);
    const les8 = JSON.stringify(v.lessen["8"]);
    expect(v.lessen["3"].sterren).toBe(0);
    lesOpnieuw(v, 3, []);
    // de stempels en de snelheid: bij les 3
    expect(v.lessen["3"].sterren).toBe(3);
    expect(v.lessen["3"].pogingen).toBe(1);
    expect(v.lessen["3"].snelheden).toHaveLength(1);
    expect(JSON.stringify(v.lessen["8"])).toBe(les8);
    // de tijd: bij les 3
    expect(tijdenVan(v, 3, false)).toHaveLength(1);
    expect(tijdenVan(v, 8, false)).toHaveLength(0);
    // de poging zelf: `les` blijft 3, alleen het meetnummer is 8
    expect(v.metingen.at(-1)).toMatchObject({ les: 3, meetLes: 8, blok: "eindoefening" });
  });

  it("Een kind dat een machine wekt in het verhaal: wat het typt, telt mee vanaf de les waar het nu is.", () => {
    const v = kindVanLes(8);
    v.instellingen.verhaalProef = true;
    v.verhaal.gelezen = [1, 2, 3];
    const h = VERHAAL.hoofdstukken.find((x) => x.id === 3)!;
    const eigen = lesVan(h, LESSEN);
    expect(eigen.id).toBeLessThan(8);
    const blokken = blokkenVan(h, VERHAAL, LESSEN);
    const blok = blokken.findIndex((b) => b.type === "machine");
    const scherm = lesScherm(maakApp(v) as never, eigen, wortel, { startBlok: blok, verhaal: { hoofdstuk: h, blokken, opGelezen: vi.fn(), terug: vi.fn(), einde: vi.fn() } });
    wortel.querySelector<HTMLButtonElement>('.niveau-kaart[data-niveau="1"]')!.click();
    for (let i = 0; i < NIVEAUS[1].woorden; i++) {
      for (const letter of wortel.querySelector(".machine-wek .verborgen")!.textContent!) scherm.opToets!(toets(letter));
    }
    vi.advanceTimersByTime(2000);
    expect(v.verhaal.machines[h.machine!]).toBe(1);
    const pogingen = v.metingen.filter((m) => m.blok === "machine");
    expect(pogingen.length).toBeGreaterThan(0);
    // De poging hoort bij de les van het hoofdstuk, en telt voor de moeilijke letters vanaf les 8.
    for (const m of pogingen) expect(m).toMatchObject({ les: eigen.id, meetLes: 8 });
    scherm.opruimen?.();
  });
});

// ---------- "Mijn oefening van vandaag" ----------

const vandaag: OefenKeuze = { ...standaardKeuze(), bron: "vandaag" };

/** Het aandeel gerichte items in de oefenregels, en het aandeel kaarten met een gerichte letter. */
function aandelen(plan: OefenPlan): { items: number; kaarten: number; itemsFout: string[] } {
  let items = 0;
  let gerichteItems = 0;
  let kaarten = 0;
  let gerichteKaarten = 0;
  const itemsFout: string[] = [];
  for (let zaad = 1; zaad <= 200; zaad++) {
    const rnd = toeval(zaad);
    for (let nummer = 0; nummer < 4; nummer++) {
      const stuk = volgendStuk(plan, nummer, rnd);
      if (stuk.soort === "kaarten") {
        kaarten += stuk.toetsen.length;
        gerichteKaarten += stuk.toetsen.filter((x) => plan.gericht.includes(x)).length;
        continue;
      }
      for (const item of stuk.items.flat()) {
        items++;
        if (!item.gericht) continue;
        gerichteItems++;
        if (!plan.gericht.some((letter) => item.tekst.includes(letter))) itemsFout.push(item.tekst);
      }
    }
  }
  return { items: gerichteItems / items, kaarten: gerichteKaarten / kaarten, itemsFout };
}

describe("\"Mijn oefening van vandaag\" (projectdocument 110, wijziging 2)", () => {
  it("Een kind zonder moeilijke letters krijgt in \"Mijn oefening van vandaag\" een derde op de nieuwe letters van zijn laatste les.", () => {
    for (const n of [3, 6, 10, 13]) {
      const plan = maakPlan(vandaag, tot(n), LESSEN, [])!;
      expect(plan.gericht, `les ${n}`).toEqual(nieuw(n));
      expect(plan.gericht.length, `les ${n}`).toBeGreaterThan(0);
      expect(plan.gekozen, `les ${n}`).toEqual({ letters: nieuw(n), bron: "nieuwst", toegepast: true });
      const deel = aandelen(plan);
      // Ongeveer een derde van de items is gekozen om een nieuwste letter, en elk zo'n item bevat er een.
      expect(deel.items, `les ${n}`).toBeGreaterThan(0.22);
      expect(deel.items, `les ${n}`).toBeLessThan(0.42);
      expect(deel.itemsFout, `les ${n}`).toEqual([]);
      // Ook de kaarten tonen de nieuwste letters vaker dan gewoon door elkaar.
      expect(deel.kaarten, `les ${n}`).toBeGreaterThan(plan.gericht.length / plan.kaartToetsen.length);
    }
    // De andere keuzes veranderen niet: "Alle letters door elkaar" blijft nergens op gericht.
    expect(maakPlan({ ...vandaag, bron: "alles" }, tot(6), LESSEN, [])!.gericht).toEqual([]);
  });

  it("Een kind van les 15 zonder moeilijke letters krijgt een derde op de w en de x.", () => {
    // Les 14, 15 en 16 hebben geen nieuwe letters van a tot z (Shift, komma en punt tellen niet).
    for (const n of [14, 15, 16]) expect(nieuw(n), `les ${n}`).toEqual([]);
    expect(nieuwsteLetters(tot(15))).toEqual(["w", "x"]);
    const plan = maakPlan(vandaag, tot(15), LESSEN, [])!;
    expect(plan.gericht).toEqual(["w", "x"]);
    expect(plan.gekozen).toEqual({ letters: ["w", "x"], bron: "nieuwst", toegepast: true });
    const deel = aandelen(plan);
    expect(deel.items).toBeGreaterThan(0.22);
    expect(deel.items).toBeLessThan(0.42);
    expect(deel.itemsFout).toEqual([]);
    for (const n of [14, 16]) expect(maakPlan(vandaag, tot(n), LESSEN, [])!.gericht, `les ${n}`).toEqual(["w", "x"]);
  });

  it("Een kind met moeilijke letters krijgt een derde op die letters, zoals nu.", () => {
    const plan = maakPlan(vandaag, tot(8), LESSEN, ["g", "h"])!;
    expect(plan.gericht).toEqual(["g", "h"]);
    expect(plan.gekozen).toEqual({ letters: ["g", "h"], bron: "moeilijk", toegepast: true });
    const deel = aandelen(plan);
    expect(deel.items).toBeGreaterThan(0.22);
    expect(deel.items).toBeLessThan(0.42);
    expect(deel.itemsFout).toEqual([]);
    // Met een moeilijke letter: alleen die letter. De nieuwste letters worden niet bijgevuld.
    const een = maakPlan(vandaag, tot(8), LESSEN, ["g"])!;
    expect(een.gericht).toEqual(["g"]);
    expect(een.gekozen.bron).toBe("moeilijk");
    for (const l of nieuw(8)) expect(een.gericht).not.toContain(l);
  });
});

// ---------- wat een beurt bewaart ----------

/** Een beurt van de oefenpagina: Start, en dan `aantal` juiste tekens. Geeft de bewaarde poging terug. */
function beurt(v: Voortgang, keuze: OefenKeuze, letters: string[], opties: Parameters<typeof maakPlan>[4] = {}, aantal = 60): PogingMeting {
  const plan = maakPlan(keuze, oefenLessen(v, LESSEN), LESSEN, letters, opties)!;
  const scherm = lesScherm(maakApp(v) as never, plan.les, wortel, { oefenen: { plan, moeilijk: letters, titel: keuzeTitel(keuze), terug: vi.fn(), nogEens: vi.fn() } });
  scherm.opToets?.(toets("Enter")); // Start
  for (let i = 0; i < aantal; i++) {
    vi.advanceTimersByTime(400);
    const c = verwacht();
    if (c !== null) scherm.opToets?.(toets(c));
  }
  scherm.opruimen?.();
  wortel.replaceChildren();
  const poging = v.metingen.at(-1)!;
  expect(poging.blok).toBe("oefenen");
  return poging;
}

describe("wat een beurt bewaart (projectdocument 110, wijziging 3)", () => {
  it("Elke beurt van de oefenpagina bewaart welke letters gericht waren, en waarom.", () => {
    const v = kindVanLes(8);
    const zoek = (keuze: Partial<OefenKeuze>, letters: string[], opties: Parameters<typeof maakPlan>[4] = {}): GerichtMeting | undefined =>
      beurt(v, { ...vandaag, ...keuze }, letters, opties).gericht;

    // de moeilijke letters
    expect(zoek({}, ["g", "h"])).toEqual({ letters: ["g", "h"], bron: "moeilijk", toegepast: true });
    expect(zoek({ bron: "moeilijk" }, ["g"])).toEqual({ letters: ["g"], bron: "moeilijk", toegepast: true });
    // de nieuwste letters (geen moeilijke letters)
    expect(zoek({}, [])).toEqual({ letters: nieuw(8), bron: "nieuwst", toegepast: true });
    // na een rustpunt: de letters van "Dit oefenen we nog even"
    expect(zoek({ bron: "moeilijk" }, ["d", "k"], { naRustpunt: true })).toEqual({ letters: ["d", "k"], bron: "rustpunt", toegepast: true });
    // niets: een les, of alle letters door elkaar
    expect(zoek({ bron: "alles" }, [])).toEqual({ letters: [], bron: "niets", toegepast: true });
    expect(zoek({ bron: "les", les: 4 }, ["g"])).toEqual({ letters: [], bron: "niets", toegepast: true });

    // Elke beurt bewaart het, ook na elk volgend stuk van dezelfde beurt; en ze telt mee vanaf de les van nu.
    const pogingen = v.metingen.filter((m) => m.blok === "oefenen");
    expect(pogingen).toHaveLength(6);
    for (const m of pogingen) {
      expect(m.gericht).toBeDefined();
      expect(m).toMatchObject({ les: 8, meetLes: 8 });
    }

    // Klaar voor later, als de schakelaar per kind uit staat (die is er nog niet): de beurt is dan nergens
    // op gericht, maar ze bewaart toch welke letters het algoritme gekozen zou hebben.
    const uit = maakPlan(vandaag, tot(8), LESSEN, ["g", "h"], { richten: false })!;
    expect(uit.gericht).toEqual([]);
    expect(uit.kaartNadruk).toBeUndefined();
    expect(uit.regels!.gericht).toEqual([]);
    expect(uit.gekozen).toEqual({ letters: ["g", "h"], bron: "moeilijk", toegepast: false });
    expect(zoek({}, [], { richten: false })).toEqual({ letters: nieuw(8), bron: "nieuwst", toegepast: false });

    // Het komt heel terug uit de opslag.
    const data = new Map<string, string>([[SLEUTEL, JSON.stringify(v)]]);
    const opslag: Opslag = { getItem: (k) => data.get(k) ?? null, setItem: (k, w) => void data.set(k, w), removeItem: (k) => void data.delete(k) };
    const terug = leesVoortgang(opslag);
    expect(terug.metingen.map((m) => m.gericht)).toEqual(v.metingen.map((m) => m.gericht));
    expect(terug.metingen.map((m) => m.meetLes)).toEqual(v.metingen.map((m) => m.meetLes));
  });
});

// ---------- oude gegevens ----------

describe("oude gegevens", () => {
  it("Een oude voortgang zonder de nieuwe velden werkt, en de oude pogingen tellen zoals voorheen.", () => {
    const toetsen = (letters: Record<string, [aantal: number, fouten: number]>): Record<string, ToetsMeting> => {
      const uit: Record<string, ToetsMeting> = {};
      for (const x of geleerdeLetters(tot(4))) uit[x] = { aantal: 40, fouten: 1, verkeerd: {}, tijdMediaanMs: 400, tijdMetingen: 30, langePauzes: 0 };
      for (const [x, [aantal, fouten]] of Object.entries(letters)) uit[x] = { aantal, fouten, verkeerd: { a: fouten }, tijdMediaanMs: 400, tijdMetingen: 20, langePauzes: 0 };
      return uit;
    };
    // Zoals de app ze voor deze wijziging bewaarde: zonder `meetLes` en zonder `gericht`.
    const oud = kindVanLes(8);
    // Een beurt op les 3 (een les opnieuw) met veel fouten op de e, en daarna "Extra" op les 8 met veel fouten op de s (zonder e).
    oud.metingen.push({ les: 3, blok: "eindoefening", datum: "2026-12-03T10:00:00", posities: 300, meteenJuist: 280, toetsen: toetsen({ e: [40, 12] }) });
    oud.metingen.push({ les: 8, blok: "extra", datum: "2026-12-04T10:00:00", posities: 300, meteenJuist: 280, toetsen: toetsen({ s: [40, 9], e: [0, 0] }) });
    const voorheen = moeilijk(oud, 8);
    // De poging van les 8 telt (de s); de poging van les 3 telt niet voor de e, want ze houdt haar oude nummer.
    expect(voorheen).toEqual(["s"]);

    const data = new Map<string, string>([[SLEUTEL, JSON.stringify(oud)]]);
    const opslag: Opslag = { getItem: (k) => data.get(k) ?? null, setItem: (k, w) => void data.set(k, w), removeItem: (k) => void data.delete(k) };
    const v = leesVoortgang(opslag);
    expect(v.metingen).toHaveLength(2);
    for (const m of v.metingen) {
      expect("meetLes" in m).toBe(false);
      expect("gericht" in m).toBe(false);
    }
    expect(v.metingen.map((m) => m.les)).toEqual([3, 8]);
    expect(moeilijk(v, 8)).toEqual(voorheen);
    // Had de oude poging van les 3 wel een meetnummer gehad (zoals een nieuwe poging), dan telde de e mee.
    const alsNieuw = { ...v, metingen: v.metingen.map((m) => ({ ...m, meetLes: 8 })) };
    expect(moeilijk(alsNieuw, 8)).toContain("e");

    // De app werkt ermee verder: een nieuwe beurt krijgt de nieuwe velden, de oude pogingen blijven zoals ze waren.
    const nieuwe = beurt(v, vandaag, voorheen);
    expect(nieuwe).toMatchObject({ les: 8, meetLes: 8, gericht: { letters: ["s"], bron: "moeilijk", toegepast: true } });
    expect(v.metingen.slice(0, 2).every((m) => m.meetLes === undefined && m.gericht === undefined)).toBe(true);

    // Kapotte waarden in de nieuwe velden vallen weg; de poging zelf blijft.
    data.set(SLEUTEL, JSON.stringify({ ...oud, metingen: [{ ...oud.metingen[0], meetLes: "acht", gericht: { letters: "g", bron: "zomaar" } }] }));
    const kapot = leesVoortgang(opslag);
    expect(kapot.metingen).toHaveLength(1);
    expect(kapot.metingen[0].meetLes).toBeUndefined();
    expect(kapot.metingen[0].gericht).toBeUndefined();
  });
});
