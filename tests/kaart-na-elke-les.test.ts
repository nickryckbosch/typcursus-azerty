// @vitest-environment jsdom
//
// De kaart "Mijn moeilijke letters" na elke les bijwerken (projectdocument 112,
// hoofdstuk 3; docs/beslissingen.md, punt 81). De vijf zinnen van het document,
// als test, waar het kan door het echte lesscherm:
// 1: een kind dat de oefenpagina nooit opent, heeft na elke les een kaart die klopt;
// 2: op het slotscherm verandert niets;
// 3: ook na "Extra", een rustpunt en het verhaal;
// 4: het logboek krijgt alleen een regel als er andere letters op de kaart komen;
// 5: de oefenpagina en "Mijn oefening van vandaag" werken zoals voorheen.

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { LESSEN, RUSTPUNTEN, VERHAAL, t } from "../src/content";
import type { Les } from "../src/content/types";
import { App } from "../src/app";
import "../src/blokken";
import { kaartLetters, moeilijkeLetters, werkKaartBij } from "../src/logica/moeilijk";
import { geleerdeLetters, oefenLessen, standaardKeuze } from "../src/logica/oefenen";
import { bewaarVoortgang, leesVoortgang } from "../src/logica/opslag";
import { rustpuntBlokken } from "../src/logica/rustpunt";
import { blokkenVan, lesVan, NIVEAUS } from "../src/logica/verhaal";
import { lesVoortgang, nieuweVoortgang, type Voortgang } from "../src/logica/voortgang";
import { lesScherm } from "../src/schermen/les";

const les = (id: number): Les => LESSEN.find((l) => l.id === id)!;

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
  vi.unstubAllGlobals();
  delete (window as unknown as Record<string, unknown>).speechSynthesis;
});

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
const CODE: Record<string, string> = { " ": "Space", Enter: "Enter", Backspace: "Backspace" };
const toets = (key: string) => new KeyboardEvent("keydown", { key, code: CODE[key] ?? `Key${key.toUpperCase()}` });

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

/** Een verkeerde toets voor deze letter. */
const verkeerd = (c: string) => (c === "f" ? "j" : "f");

/**
 * Het kind doet de eindoefening van een les (de les opent bij die stap) en typt elke
 * letter uit `fout` eerst verkeerd (hoogstens `hoogstens` keer), tot het slotscherm met de
 * stempels er staat. Geeft de app terug (met `bewaar`) en laat het slotscherm staan als `laten` waar is.
 */
function eindoefening(v: Voortgang, lesId: number, fout: string[], laten = false, hoogstens = Infinity) {
  const app = maakApp(v);
  const index = les(lesId).online.findIndex((b) => b.type === "eindoefening");
  const scherm = lesScherm(app as never, les(lesId), wortel, { startBlok: index });
  scherm.opToets?.(toets("Enter")); // Start
  let fouten = 0;
  for (let i = 0; i < 800 && !wortel.querySelector(".stempels"); i++) {
    vi.advanceTimersByTime(300);
    const c = verwacht();
    if (c === null) continue;
    if (fout.includes(c) && fouten < hoogstens) {
      scherm.opToets?.(toets(verkeerd(c)));
      fouten++;
    }
    scherm.opToets?.(toets(c));
  }
  expect(wortel.querySelector(".stempels"), `het slotscherm van les ${lesId}`).not.toBeNull();
  if (!laten) {
    scherm.opruimen?.();
    wortel.replaceChildren();
  }
  return { app, scherm };
}

/** De letters van de open lessen, zoals de oefenpagina ze gebruikt. */
const openLetters = (v: Voortgang) => geleerdeLetters(oefenLessen(v, LESSEN));

/** Klopt de kaart met de regel? Dan verandert opnieuw bijwerken (zoals de oefenpagina doet) niets. */
function kaartKlopt(v: Voortgang): boolean {
  const kopie = JSON.parse(JSON.stringify(v)) as Voortgang;
  return !werkKaartBij(kopie, LESSEN, openLetters(kopie));
}

/**
 * Een kind van les n met een zwakke d: het deed de eindoefening van les n een paar keer opnieuw
 * en typte elke d eerst fout. De kaart en het logboek zijn daarna leeggemaakt, zoals bij een kind
 * dat zijn kaart nog nooit liet bijwerken: de metingen zeggen "d", de kaart nog niets.
 */
function zwakkeD(n: number): Voortgang {
  const v = kindVanLes(n);
  for (let keer = 0; keer < 8 && !moeilijkeLetters(v, LESSEN, openLetters(v)).includes("d"); keer++) eindoefening(v, n, ["d"]);
  expect(moeilijkeLetters(v, LESSEN, openLetters(v))).toContain("d");
  v.moeilijkeKaart = [];
  v.moeilijkLogboek = [];
  return v;
}

describe("de kaart na elke les (projectdocument 112, hoofdstuk 3)", () => {
  it("Een kind dat na les 7 nooit de oefenpagina opent, heeft na elke les een kaart die klopt met de regel.", () => {
    const v = kindVanLes(7);
    const kaarten: string[][] = [];
    for (const l of LESSEN.filter((x) => x.id >= 8 && x.online.some((b) => b.type === "eindoefening"))) {
      // In les 8 tot 10 typt het kind de e vier keer fout (net genoeg om de les te halen), daarna niet meer.
      const { app } = eindoefening(v, l.id, l.id <= 10 ? ["e"] : [], false, 4);
      expect(v.lessen[String(l.id)].afgewerkt, `les ${l.id}`).toBe(true);
      expect(kaartKlopt(v), `de kaart na les ${l.id}`).toBe(true);
      // Veranderde de kaart, dan is ze bewaard.
      if (kaartLetters(v).join() !== (kaarten.at(-1) ?? []).join()) expect(app.bewaar, `les ${l.id}`).toHaveBeenCalled();
      kaarten.push(kaartLetters(v));
    }
    expect(kaarten.length).toBeGreaterThanOrEqual(8);
    // De zwakke e komt op de kaart zonder dat het kind ooit de oefenpagina opende...
    expect(kaarten.some((k) => k.includes("e"))).toBe(true);
    // ... en gaat er weer af als het kind ze lang genoeg juist typt.
    expect(kaarten.at(-1)).not.toContain("e");
    expect(v.moeilijkLogboek.map((r) => r.letters)).toEqual([["e"], []]);
  });

  it("Na het slot van een les staat er niets nieuws op het scherm.", () => {
    // Twee keer hetzelfde kind en dezelfde eindoefening: bij het ene staat de d al op de kaart (er
    // verandert niets), bij het andere komt ze er nu op. Het slotscherm is in beide gevallen hetzelfde.
    const metKaart = zwakkeD(9);
    werkKaartBij(metKaart, LESSEN, openLetters(metKaart));
    expect(kaartLetters(metKaart)).toEqual(["d"]);
    const zonderKaart = JSON.parse(JSON.stringify(metKaart)) as Voortgang;
    zonderKaart.moeilijkeKaart = [];
    zonderKaart.moeilijkLogboek = [];

    const scherm = (v: Voortgang) => {
      const { scherm } = eindoefening(v, 9, [], true);
      vi.advanceTimersByTime(3000);
      const html = wortel.innerHTML;
      scherm.opruimen?.();
      wortel.replaceChildren();
      return html;
    };
    const zonder = scherm(zonderKaart);
    const met = scherm(metKaart);
    // Bij het tweede kind is de kaart op het slot bijgewerkt...
    expect(kaartLetters(zonderKaart)).toEqual(["d"]);
    expect(zonderKaart.moeilijkLogboek).toHaveLength(1);
    // ... maar op het scherm is er niets anders, en niets over moeilijke letters.
    expect(zonder).toBe(met);
    expect(zonder).toContain("stempels");
    expect(zonder.toLowerCase()).not.toContain("moeilijk");
  });

  describe("De kaart wordt ook bijgewerkt na een beurt \"Extra\", een rustpunt en het verhaal.", () => {
    it("na een beurt \"Extra\"", () => {
      const v = zwakkeD(9);
      const scherm = lesScherm(maakApp(v) as never, les(5), wortel, { extra: true });
      let onderweg = true;
      for (let i = 0; i < 1500 && !wortel.querySelector(".blok-extra-einde"); i++) {
        vi.advanceTimersByTime(300);
        // Tijdens de beurt blijft de kaart zoals ze was: ze verandert pas op het slotscherm.
        if (kaartLetters(v).length > 0) onderweg = false;
        const c = verwacht();
        if (c === null) scherm.opToets?.(toets("Enter"));
        else scherm.opToets?.(toets(c));
      }
      expect(wortel.querySelector(".blok-extra-einde")).not.toBeNull();
      expect(onderweg).toBe(true);
      expect(v.metingen.at(-1)!.blok).toBe("extra");
      expect(kaartLetters(v)).toEqual(["d"]);
      expect(kaartKlopt(v)).toBe(true);
      scherm.opruimen?.();
    });

    it("na een rustpunt", () => {
      // De stem van de app voor het dictee: jsdom heeft er geen.
      vi.stubGlobal("SpeechSynthesisUtterance", class { lang = ""; rate = 1; voice = null; constructor(public text: string) {} });
      Object.defineProperty(window, "speechSynthesis", { configurable: true, value: { speak() {}, cancel() {}, getVoices: () => [] } });
      const v = zwakkeD(9);
      const r = RUSTPUNTEN.find((x) => x.naLes === 9)!;
      const blokken = rustpuntBlokken(r, { start: "Wat komt er?", letters: "Letters", dictee: "Luisteren", overtypen: "Overtypen", slot: "Klaar" });
      for (const b of blokken) {
        if (b.type === "lettercheck") b.tekst = t("lettercheck.opdracht");
        if (b.type === "overtypen") b.tekst = t("overtypen.uitleg");
      }
      const scherm = lesScherm(maakApp(v) as never, les(9), wortel, { rustpunt: { nummer: r.nummer, blokken } });
      const druk = (c: string) => scherm.opToets?.(toets(c));
      const typ = (tekst: string) => [...tekst].forEach(druk);
      druk("Enter");
      typ(r.letters.join(""));
      druk("Enter");
      druk("Enter");
      for (const item of r.dictee) {
        typ(item.tekst);
        druk("Enter");
        druk("Enter");
      }
      druk("Enter");
      // Tot hier: de kaart is nog leeg.
      expect(kaartLetters(v)).toEqual([]);
      for (const zin of r.overtypen) typ(zin);
      expect(wortel.querySelector(".blok-rustpunt-slot")).not.toBeNull();
      expect(v.rustpunten[String(r.nummer)]).toBeDefined();
      expect(v.metingen.at(-1)!.blok).toBe("rustpunt");
      expect(kaartLetters(v)).toEqual(["d"]);
      expect(kaartKlopt(v)).toBe(true);
      scherm.opruimen?.();
    });

    it("na het verhaal (een machine wekken)", () => {
      const v = zwakkeD(9);
      v.instellingen.verhaalProef = true;
      v.verhaal.gelezen = [1, 2, 3];
      const h = VERHAAL.hoofdstukken.find((x) => x.id === 3)!;
      const blokken = blokkenVan(h, VERHAAL, LESSEN);
      const blok = blokken.findIndex((b) => b.type === "machine");
      const scherm = lesScherm(maakApp(v) as never, lesVan(h, LESSEN), wortel, { startBlok: blok, verhaal: { hoofdstuk: h, blokken, opGelezen: vi.fn(), terug: vi.fn(), einde: vi.fn() } });
      wortel.querySelector<HTMLButtonElement>('.niveau-kaart[data-niveau="1"]')!.click();
      for (let i = 0; i < NIVEAUS[1].woorden; i++) {
        for (const letter of wortel.querySelector(".machine-wek .verborgen")!.textContent!) scherm.opToets!(toets(letter));
        // Tijdens het wekken: de kaart is nog leeg.
        if (i < NIVEAUS[1].woorden - 1) expect(kaartLetters(v)).toEqual([]);
      }
      vi.advanceTimersByTime(2000);
      expect(v.verhaal.machines[h.machine!]).toBe(1);
      expect(v.metingen.at(-1)!.blok).toBe("machine");
      expect(kaartLetters(v)).toEqual(["d"]);
      expect(kaartKlopt(v)).toBe(true);
      scherm.opruimen?.();
    });
  });

  it("Het logboek van de kaart krijgt alleen een regel als er andere letters op de kaart komen.", () => {
    const v = zwakkeD(9);
    let vorige = kaartLetters(v);
    let regels = 0;
    // Eerst nog vier keer met fouten op de d, dan zonder fouten tot de d van de kaart gaat.
    for (let keer = 0; keer < 20; keer++) {
      const fouten = keer < 4 ? ["d"] : [];
      eindoefening(v, 9, fouten);
      const nu = kaartLetters(v);
      if ([...nu].sort().join() !== [...vorige].sort().join()) regels++;
      expect(v.moeilijkLogboek, `beurt ${keer + 1}`).toHaveLength(regels);
      vorige = nu;
      if (keer >= 4 && nu.length === 0) break;
    }
    // Twee regels: de d komt erop, en de kaart is weer leeg. Niet een regel per les.
    expect(v.moeilijkLogboek.map((r) => r.letters)).toEqual([["d"], []]);
  });

  describe("De oefenpagina openen en \"Mijn oefening van vandaag\" werken zoals voorheen.", () => {
    it("de oefenpagina openen werkt de kaart bij en toont ze", () => {
      bewaarVoortgang(zwakkeD(9));
      const app = new App(wortel);
      expect(kaartLetters(app.voortgang)).toEqual([]);
      app.naarOefenen();
      expect(kaartLetters(app.voortgang)).toEqual(["d"]);
      expect(app.voortgang.moeilijkLogboek).toHaveLength(1);
      expect(wortel.querySelector(".kies-vandaag")!.textContent).toContain("d");
      // bewaard op het toestel
      expect(kaartLetters(leesVoortgang())).toEqual(["d"]);
      // nog eens openen: dezelfde kaart, geen nieuwe regel
      app.naarOefenen();
      expect(kaartLetters(app.voortgang)).toEqual(["d"]);
      expect(app.voortgang.moeilijkLogboek).toHaveLength(1);
    });

    it("\"Mijn oefening van vandaag\" werkt de kaart bij en richt op die letters; de andere keuzes lezen de kaart", () => {
      bewaarVoortgang(zwakkeD(9));
      const app = new App(wortel);
      // Een andere keuze ("Een les") laat de kaart zoals ze is.
      app.naarOefenbeurt({ ...standaardKeuze(), bron: "les", les: 5 });
      expect(kaartLetters(app.voortgang)).toEqual([]);
      app.naarStart();
      // "Mijn oefening van vandaag": de kaart wordt bijgewerkt, en de beurt richt op de d.
      app.naarOefenbeurt({ ...standaardKeuze(), bron: "vandaag" });
      expect(kaartLetters(app.voortgang)).toEqual(["d"]);
      expect(app.voortgang.moeilijkLogboek).toHaveLength(1);
      window.dispatchEvent(toets("Enter")); // Start
      for (let i = 0; i < 60; i++) {
        vi.advanceTimersByTime(400);
        const c = verwacht();
        if (c !== null) window.dispatchEvent(toets(c));
      }
      const poging = app.voortgang.metingen.at(-1)!;
      expect(poging.blok).toBe("oefenen");
      expect(poging.gericht).toEqual({ letters: ["d"], bron: "moeilijk", toegepast: true });
    });
  });
});
