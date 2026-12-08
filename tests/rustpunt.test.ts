// @vitest-environment jsdom
//
// De rustpunten (docs/beslissingen.md, 47; projectdocumenten 62, 65, 67 en 68):
// - de inhoud van rustpunt 1 tot 3 (rustpunten.json): elke geleerde letter een
//   keer, alleen gekende letters en woorden uit de woordenbank;
// - de regels: open na de les ervoor, blokkeert niet (RP1), wat het slot toont;
// - de schermen, in een echte doorloop: de lettercheck (stippelrand, de hulpzin
//   na twee missers), het dictee in de twee standen, het overtypen (de hulpzin
//   na drie missers), het slot zonder sterren, en wat bewaard wordt;
// - het startscherm (de rij en de kaart) en het leerkrachtscherm (het blok, de
//   schakelaar en de lijst om voor te lezen).

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { LESSEN, RUSTPUNTEN, t } from "../src/content";
import type { Rustpunt } from "../src/content/types";
import { dicteeZin } from "../src/blokken/dictee";
import { getalWoord, lettersInZin } from "../src/blokken/rustpunt-slot";
import { zetOm } from "../src/logica/opslag";
import { controleerRegel } from "../src/logica/regelcheck";
import {
  RUSTPUNT,
  bewaarRustpunt,
  dicteeJuist,
  isRustpuntGedaan,
  isRustpuntOpen,
  leesRustpunten,
  netjes,
  rustpuntAanDeBeurt,
  rustpuntBlokken,
  rustpuntVan,
  uitslag,
  zwakkeLetters,
  type RustpuntSessie,
} from "../src/logica/rustpunt";
import { isLesOpen, lesVoortgang, nieuweVoortgang, type Voortgang } from "../src/logica/voortgang";
import { leerkrachtScherm } from "../src/schermen/leerkracht";
import { lesScherm } from "../src/schermen/les";
import { startScherm } from "../src/schermen/start";
import { BUITEN_DE_BANK, LICHAAM, NIET_OVER_PERSOON, NOOIT_ALS_DEEL, NOOIT_ALS_WOORD, TWIJFEL, bankTot } from "./woordenbank";
import { klik } from "./klik";

const VOLGORDE = LESSEN.map((l) => l.id);
const les = (id: number) => LESSEN.find((l) => l.id === id)!;
const rp = (nummer: number) => RUSTPUNTEN.find((r) => r.nummer === nummer)!;
const TITELS = { start: "Wat komt er?", letters: "Letters", dictee: "Luisteren", overtypen: "Overtypen", slot: "Klaar" };

/** Een kind dat alle lessen tot en met deze les tot het einde deed. */
function gedaanTot(n: number, stand: "woord" | "90" = "woord"): Voortgang {
  const v = nieuweVoortgang();
  v.instellingen.lessenOpenen = stand;
  for (const l of LESSEN) {
    if (l.id > n) continue;
    const lv = lesVoortgang(v, l.id);
    lv.afgewerkt = lv.eindeBereikt = lv.geopend = true;
  }
  return v;
}

// ---------------------------------------------------------------- de inhoud

// Rustpunt 4 (met hoofdletters, de komma, de punt en de reispas) heeft zijn eigen tests: tests/les16-reispas.test.ts.
const EERSTE_DRIE = RUSTPUNTEN.filter((r) => r.nummer <= 3);

describe("de inhoud van rustpunt 1 tot 3", () => {
  it("vier rustpunten: na les 6, 9, 13 en 16, zoals in de lesdata", () => {
    expect(RUSTPUNTEN.map((r) => [r.nummer, r.naLes])).toEqual([[1, 6], [2, 9], [3, 13], [4, 16]]);
    for (const l of LESSEN) expect(rustpuntVan(l, RUSTPUNTEN)?.naLes, `les ${l.id}`).toBe(l.rustpunt ? l.id : undefined);
  });

  it("de lettercheck: elke geleerde letter een keer, in de vaste volgorde van projectdocument 67", () => {
    expect(rp(1).letters.join(" ")).toBe("k f m e j s q h d l i g");
    expect(rp(2).letters.join(" ")).toBe("g m q u j f i r n a p h e s l b k d");
    expect(rp(3).letters.join(" ")).toBe("t e s g b w n q y z c u l i k r a m h j p x v d f o");
    for (const r of EERSTE_DRIE) {
      const geleerd = les(r.naLes).geleerdeToetsen.filter((x) => x !== " ");
      expect([...r.letters].sort(), `rustpunt ${r.nummer}`).toEqual([...geleerd].sort());
      expect(new Set(r.letters).size).toBe(r.letters.length);
    }
    expect(RUSTPUNTEN.map((r) => r.letters.length)).toEqual([12, 18, 26, 32]);
  });

  it("het dictee: acht items, van letters naar woorden naar een zin; alleen gekende letters en woorden uit de bank", () => {
    const telling = (r: Rustpunt) => ["letter", "woord", "zin"].map((s) => r.dictee.filter((i) => i.soort === s).length);
    expect(RUSTPUNTEN.map(telling)).toEqual([[4, 4, 0], [3, 5, 0], [2, 5, 1], [0, 5, 3]]);
    for (const r of EERSTE_DRIE) {
      const geleerd = les(r.naLes).geleerdeToetsen;
      const bank = bankTot(r.naLes);
      for (const item of r.dictee) {
        expect(controleerRegel(item.tekst, geleerd), `rustpunt ${r.nummer}: "${item.tekst}"`).toEqual({ ok: true });
        if (item.soort === "letter") {
          expect(item.tekst).toHaveLength(1);
          // de y wordt niet gedicteerd: een stem zegt "ij" of "i-grec" (projectdocument 67)
          expect(item.tekst).not.toBe("y");
          expect(item.steun, `rustpunt ${r.nummer}: de ${item.tekst} heeft een steunwoord`).toContain(item.tekst);
        } else {
          for (const woord of item.tekst.split(" ")) expect(bank.has(woord) || BUITEN_DE_BANK.includes(woord), `rustpunt ${r.nummer}: "${woord}"`).toBe(true);
          // klankzuiver: geen ei of ij, geen d op het einde (het dictee meet typen, geen spelling)
          if (item.soort === "woord") {
            expect(item.tekst, `rustpunt ${r.nummer}`).not.toMatch(/ei|ij|d$/);
            expect(item.steun?.toLowerCase(), `rustpunt ${r.nummer}: het zinnetje bij "${item.tekst}"`).toContain(item.tekst);
          }
        }
      }
    }
    // rustpunt 2 dicteert letters van de laatste lessen (projectdocument 60)
    expect(rp(2).dictee.filter((i) => i.soort === "letter").map((i) => i.tekst)).toEqual(["p", "b", "u"]);
  });

  it("het overtypen: drie zinnen, klein en zonder punt, met woorden uit de bank en volgens de regels van een oefenregel", () => {
    for (const r of EERSTE_DRIE) {
      const geleerd = les(r.naLes).geleerdeToetsen;
      const bank = bankTot(r.naLes);
      expect(r.overtypen, `rustpunt ${r.nummer}`).toHaveLength(3);
      for (const zin of r.overtypen) {
        expect(zin).toMatch(/^[a-z]+( [a-z]+){2,}$/);
        expect(controleerRegel(zin, geleerd), `rustpunt ${r.nummer}: "${zin}"`).toEqual({ ok: true });
        for (const woord of zin.split(" ")) expect(bank.has(woord) || BUITEN_DE_BANK.includes(woord), `rustpunt ${r.nummer}: "${woord}"`).toBe(true);
      }
    }
  });

  it("geen verboden woord, geen twijfelgeval, geen woord over het lichaam of over een persoon", () => {
    for (const r of EERSTE_DRIE) {
      const teksten = [...r.dictee.map((i) => i.tekst), ...r.dictee.map((i) => i.steun ?? ""), ...r.overtypen, r.fien, r.jef];
      for (const tekst of teksten) {
        const klein = tekst.toLowerCase();
        for (const deel of NOOIT_ALS_DEEL) expect(klein.replace(/[ .]/g, ""), `rustpunt ${r.nummer}: "${tekst}"`).not.toContain(deel);
        for (const woord of klein.replace(/[.!?,]/g, "").split(" ")) {
          expect([...NOOIT_ALS_WOORD, ...TWIJFEL, ...LICHAAM, ...NIET_OVER_PERSOON], `rustpunt ${r.nummer}: "${tekst}"`).not.toContain(woord);
        }
      }
    }
  });

  it("wat de stem zegt: een letter met haar steunwoord, een woord met een zinnetje en herhaald, een zin twee keer", () => {
    expect(dicteeZin(rp(1).dictee[0])).toBe("Typ de letter m. De m van melk.");
    expect(dicteeZin(rp(1).dictee[5])).toBe("Typ het woord fles. Ik drink uit een fles. fles.");
    expect(dicteeZin(rp(3).dictee[7])).toBe("Typ de zin. de taxi is zwart. de taxi is zwart.");
  });

  it("de vijf stappen van een rustpunt", () => {
    const blokken = rustpuntBlokken(rp(1), TITELS);
    expect(blokken.map((b) => b.type)).toEqual(["rustpunt-start", "lettercheck", "dictee", "overtypen", "rustpunt-slot"]);
    // samen hooguit tien minuten (RP3)
    expect(blokken.reduce((som, b) => som + b.duurMinuten, 0)).toBeLessThanOrEqual(10);
  });
});

// ---------------------------------------------------------------- de regels

describe("de regels van een rustpunt", () => {
  it("open zodra de les ervoor tot het einde gedaan is, ook zonder 90%", () => {
    const v = nieuweVoortgang();
    expect(isRustpuntOpen(v, rp(1))).toBe(false);
    lesVoortgang(v, 6).eindeBereikt = true;
    expect(isRustpuntOpen(v, rp(1))).toBe(true);
    expect(isRustpuntOpen(v, rp(2))).toBe(false);
    expect(isRustpuntOpen({ ...nieuweVoortgang(), allesOpen: true }, rp(3))).toBe(true);
  });

  it("een rustpunt blokkeert niet (RP1): de volgende les gaat open zoals anders, met of zonder rustpunt", () => {
    for (const stand of ["woord", "90"] as const) {
      const zonder = gedaanTot(6, stand);
      const met = gedaanTot(6, stand);
      bewaarRustpunt(met, 1, rp(1).letters, {}, "2026-12-02T10:00:00");
      for (const id of VOLGORDE) expect(isLesOpen(met, id, VOLGORDE), `stand ${stand}, les ${id}`).toBe(isLesOpen(zonder, id, VOLGORDE));
    }
    // stand 90: les 7 is open na les 6, zonder dat rustpunt 1 gedaan is
    expect(isLesOpen(gedaanTot(6, "90"), 7, VOLGORDE)).toBe(true);
  });

  it("aan de beurt: de les ervoor is gedaan, het rustpunt niet, en het kind begon nog niet aan de volgende les", () => {
    expect(rustpuntAanDeBeurt(gedaanTot(5), RUSTPUNTEN, VOLGORDE)).toBeNull();
    const v = gedaanTot(6);
    expect(rustpuntAanDeBeurt(v, RUSTPUNTEN, VOLGORDE)?.nummer).toBe(1);
    // het kind gaat verder met les 7: het rustpunt is niet meer aan de beurt, maar blijft open
    lesVoortgang(v, 7).geopend = true;
    expect(rustpuntAanDeBeurt(v, RUSTPUNTEN, VOLGORDE)).toBeNull();
    expect(isRustpuntOpen(v, rp(1))).toBe(true);
    // gedaan: niet meer aan de beurt
    const w = gedaanTot(6);
    bewaarRustpunt(w, 1, rp(1).letters, {}, "2026-12-02T10:00:00");
    expect(isRustpuntGedaan(w, rp(1))).toBe(true);
    expect(rustpuntAanDeBeurt(w, RUSTPUNTEN, VOLGORDE)).toBeNull();
    // na les 13: rustpunt 3, ook als het kind rustpunt 1 en 2 oversloeg (die blijven open in de lijst)
    expect(rustpuntAanDeBeurt(gedaanTot(13), RUSTPUNTEN, VOLGORDE)?.nummer).toBe(3);
    expect(EERSTE_DRIE.every((r) => isRustpuntOpen(gedaanTot(13), r))).toBe(true);
    expect(isRustpuntOpen(gedaanTot(13), rp(4))).toBe(false);
    // na de laatste les: rustpunt 4 blijft in de kaart staan tot het gedaan is (er komt geen les meer)
    expect(rustpuntAanDeBeurt(gedaanTot(16), RUSTPUNTEN, VOLGORDE)?.nummer).toBe(4);
    // alles open om te testen: de kaart toont geen rustpunt, de rijen zijn wel open
    expect(rustpuntAanDeBeurt({ ...nieuweVoortgang(), allesOpen: true }, RUSTPUNTEN, VOLGORDE)).toBeNull();
  });

  it("het dictee: precies zoals gevraagd, zonder spaties te veel", () => {
    expect(netjes("  de  taxi is zwart ")).toBe("de taxi is zwart");
    expect(dicteeJuist({ soort: "woord", tekst: "melk" }, "melk ")).toBe(true);
    expect(dicteeJuist({ soort: "woord", tekst: "melk" }, "melc")).toBe(false);
    expect(dicteeJuist({ soort: "woord", tekst: "melk" }, "Melk")).toBe(false);
  });

  it("wat nog oefening vraagt: hoogstens drie letters, de zwakste eerst", () => {
    const letters = rp(1).letters;
    const sessie: RustpuntSessie = {
      letters: letters.map((teken) => ({ teken, missers: teken === "m" ? 2 : teken === "q" || teken === "g" ? 1 : 0, tijdMs: 900 })),
      dictee: [
        { soort: "letter", gevraagd: "q", getypt: "a", juist: false, nogEens: 1 },
        { soort: "woord", gevraagd: "melk", getypt: "melc", juist: false, nogEens: 0 },
      ],
      overtypen: { nauwkeurigheid: 0.9, wpm: 8, fouten: { h: 1, l: 5, " ": 2 } },
    };
    // q: 2 + 2 = 4; m: 2 + 1 = 3; g: 2; l: hoogstens 2; h: 1. Een fout woord en de spatie tellen niet.
    expect(zwakkeLetters(letters, sessie)).toEqual([
      { teken: "q", gewicht: 4 },
      { teken: "m", gewicht: 3 },
      { teken: "l", gewicht: 2 },
      { teken: "g", gewicht: 2 },
      { teken: "h", gewicht: 1 },
    ]);
    const u = uitslag(letters, sessie);
    expect(u.oefenen).toEqual(["q", "m", "l"]);
    expect(u.oefenen.length).toBeLessThanOrEqual(RUSTPUNT.maxOefenen);
    // "Dit kennen je vingers": alleen letters zonder een enkele misser; g en h staan nergens
    expect(u.kent).toEqual(["k", "f", "e", "j", "s", "d", "i"]);
    // alles juist: niets om te oefenen
    expect(uitslag(letters, { letters: letters.map((teken) => ({ teken, missers: 0, tijdMs: 800 })) })).toEqual({ kent: letters, oefenen: [] });
  });

  it("bewaren: de laatste keer vervangt de vorige, en telt hoe vaak", () => {
    const v = nieuweVoortgang();
    bewaarRustpunt(v, 1, rp(1).letters, { letters: [{ teken: "m", missers: 1, tijdMs: null }] }, "2026-12-02T10:00:00");
    const tweede = bewaarRustpunt(v, 1, rp(1).letters, { dicteeDoor: "juf" }, "2026-12-03T10:00:00");
    expect(tweede).toMatchObject({ nummer: 1, keer: 2, datum: "2026-12-03T10:00:00", dicteeDoor: "juf", letters: [], oefenen: [], overtypen: null });
    expect(Object.keys(v.rustpunten)).toEqual(["1"]);
  });

  it("de opslag: de rustpunten en de schakelaar blijven bewaard; oude gegevens krijgen de standaard", () => {
    const v = gedaanTot(6);
    v.instellingen.dictee = "juf";
    bewaarRustpunt(
      v,
      1,
      rp(1).letters,
      {
        letters: [{ teken: "m", missers: 2, tijdMs: 1234 }],
        dictee: [{ soort: "letter", gevraagd: "q", getypt: "a", juist: false, nogEens: 2 }],
        dicteeDoor: "juf",
        overtypen: { nauwkeurigheid: 0.95, wpm: 7.5, fouten: { m: 1 } },
      },
      "2026-12-02T10:00:00",
    );
    const terug = zetOm(JSON.parse(JSON.stringify(v)));
    expect(terug.rustpunten).toEqual(v.rustpunten);
    expect(terug.instellingen.dictee).toBe("juf");
    // oude gegevens (van voor de rustpunten): geen rustpunten, de app spreekt
    const oud = JSON.parse(JSON.stringify(gedaanTot(6))) as Record<string, unknown>;
    delete oud.rustpunten;
    delete (oud.instellingen as Record<string, unknown>).dictee;
    expect(zetOm(oud).rustpunten).toEqual({});
    expect(zetOm(oud).instellingen.dictee).toBe("app");
    // kapotte gegevens vallen weg
    expect(leesRustpunten({ "1": "kapot", "2": { nummer: 3 }, x: null })).toEqual({});
  });

  it("de zinnen van het slot: de letters in een zin, en een getal als woord", () => {
    expect(lettersInZin(["q"])).toBe("de q");
    expect(lettersInZin(["q", "m"])).toBe("de q en de m");
    expect(lettersInZin(["w", "z", "b"])).toBe("de w, de z en de b");
    expect([0, 10, 12, 18, 22, 26].map(getalWoord)).toEqual(["nul", "tien", "twaalf", "achttien", "tweeëntwintig", "zesentwintig"]);
  });
});

// ---------------------------------------------------------------- de schermen

const CODE: Record<string, string> = { " ": "Space", Enter: "Enter", Backspace: "Backspace" };

interface Doorloop {
  wortel: HTMLElement;
  v: Voortgang;
  typ(tekst: string): void;
  druk(key: string, opties?: KeyboardEventInit): void;
  kop(): string | null | undefined;
  hulp(): string;
  opdracht(): string;
  oefen: ReturnType<typeof vi.fn>;
  naarStart: ReturnType<typeof vi.fn>;
}

/** Open een rustpunt in het lesscherm, zoals App.naarRustpunt. */
function open(nummer: number, v: Voortgang = gedaanTot(rp(nummer).naLes), blok = 0): Doorloop {
  const r = rp(nummer);
  const blokken = rustpuntBlokken(r, TITELS);
  for (const b of blokken) {
    if (b.type === "lettercheck") b.tekst = t("lettercheck.opdracht");
    if (b.type === "overtypen") b.tekst = t("overtypen.uitleg");
  }
  const oefen = vi.fn();
  const naarStart = vi.fn();
  const app = { voortgang: v, lessen: LESSEN, bewaar() {}, naarStart, naarLeerkracht() {}, naarOefenLetters: oefen, zetVoorlezen() {} };
  const wortel = document.createElement("div");
  document.body.append(wortel);
  const scherm = lesScherm(app as never, les(r.naLes), wortel, { startBlok: blok, rustpunt: { nummer, blokken } });
  const druk = (key: string, opties: KeyboardEventInit = {}) => scherm.opToets?.(new KeyboardEvent("keydown", { key, code: CODE[key] ?? `Key${key.toUpperCase()}`, ...opties }));
  return {
    wortel,
    v,
    druk,
    typ: (tekst) => [...tekst].forEach((c) => druk(c)),
    kop: () => wortel.querySelector(".kop-titel")?.textContent,
    hulp: () => wortel.querySelector(".rustpunt-hulp")?.textContent ?? "",
    opdracht: () => wortel.querySelector(".opdracht-tekst")?.textContent ?? "",
    oefen,
    naarStart,
  };
}

/** Een stem voor de test: jsdom heeft er geen. Onthoudt wat gezegd wordt. */
function metStem(): string[] {
  const gezegd: string[] = [];
  vi.stubGlobal("SpeechSynthesisUtterance", class { lang = ""; rate = 1; voice = null; constructor(public text: string) {} });
  Object.defineProperty(window, "speechSynthesis", { configurable: true, value: { speak: (u: { text: string }) => gezegd.push(u.text), cancel() {}, getVoices: () => [] } });
  return gezegd;
}

describe("een rustpunt doorlopen", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
    delete (window as unknown as Record<string, unknown>).speechSynthesis;
    document.body.replaceChildren();
  });

  it("het eerste scherm: wat er komt, zonder punten en zonder sterren; geen schermtoetsenbord", () => {
    const d = open(1);
    expect(d.kop()).toBe("Rustpunt 1 · Wat komt er?");
    expect(d.wortel.querySelectorAll(".balkje")).toHaveLength(5);
    const tekst = d.wortel.querySelector(".blok-rustpunt-start")!.textContent!;
    expect(tekst).toContain("Je kent al twaalf letters. Knap!");
    expect(tekst).toContain("Doe rustig. Je kan niets verliezen.");
    expect(tekst).toContain("Het duurt ongeveer vijf minuten.");
    expect(tekst).toContain("Je krijgt geen punten en geen stempels.");
    expect(d.wortel.querySelectorAll(".rustpunt-deel")).toHaveLength(3);
    expect(d.wortel.querySelector(".scherm-les")!.classList.contains("zonder-toetsenbord")).toBe(true);
    // een ingehouden Enter (nog van het startscherm) start niet
    d.druk("Enter", { repeat: true });
    expect(d.kop()).toBe("Rustpunt 1 · Wat komt er?");
    d.druk("Enter");
    expect(d.kop()).toBe("Rustpunt 1 · Letters");
    // ook in de volgende stappen blijft het schermtoetsenbord weg
    expect(d.wortel.querySelector(".scherm-les")!.classList.contains("zonder-toetsenbord")).toBe(true);
  });

  it("de lettercheck: een stippelrand bij een fout, de hulpzin na twee missers, de knop Verder na de laatste letter", () => {
    const d = open(1, undefined, 1);
    const kaart = () => d.wortel.querySelector(".blok-lettercheck .grote-toets")!;
    expect(kaart().textContent).toBe("k");
    d.druk("k");
    d.druk("f");
    expect(kaart().textContent).toBe("m");
    // een misser: de stippelrand, de letter blijft, nog geen hulp
    d.druk("p");
    expect(kaart().classList.contains("fout")).toBe(true);
    expect(kaart().textContent).toBe("m");
    expect(d.hulp()).toBe("");
    // de tweede misser: de hulpzin
    d.druk("l");
    expect(d.hulp()).toBe("Typ de m met je rechterpink");
    d.druk("m");
    expect(kaart().classList.contains("fout")).toBe(false);
    expect(d.hulp()).toBe("");
    d.typ("ejsqhdlig");
    // klaar: geen letter meer, de knop Verder; de metingen per toets zijn bewaard als "rustpunt"
    expect(d.opdracht()).toBe("Dat waren alle letters.");
    expect(d.wortel.querySelector(".rustpunt-knop")!.classList.contains("onzichtbaar")).toBe(false);
    expect(d.v.metingen.at(-1)).toMatchObject({ blok: "rustpunt", les: 6, posities: 12, meteenJuist: 11 });
    expect(d.kop()).toBe("Rustpunt 1 · Letters");
    d.druk("Enter");
    expect(d.kop()).toBe("Rustpunt 1 · Luisteren");
  });

  it("het dictee, de app spreekt: pas na Start, met Nog eens horen, en na elk item Juist of Zo schrijf je het", () => {
    const gezegd = metStem();
    const d = open(1, undefined, 2);
    const vak = () => d.wortel.querySelector(".dictee-letters")!.textContent;
    const na = () => d.wortel.querySelector(".dictee-na")!;
    // niets start vanzelf: er is nog niets gezegd, en typen doet niets
    expect(gezegd).toEqual([]);
    d.typ("m");
    expect(vak()).toBe("");
    d.druk("Enter");
    expect(gezegd).toEqual(["Typ de letter m. De m van melk."]);
    expect(d.wortel.querySelector(".dictee-teller")!.textContent).toBe("Letter 1 van 8");
    // nog eens horen
    d.wortel.querySelector<HTMLButtonElement>(".dictee-horen")!.click();
    expect(gezegd).toHaveLength(2);
    // De knop "Nog eens horen" staat onder het vak, in een vaste strook samen met de zin van na Enter
    // (Nick, 8 december 2026, variant A): tijdens het typen is alleen de knop te zien.
    const strook = d.wortel.querySelector(".dictee-strook")!;
    const horen = d.wortel.querySelector(".dictee-horen")!;
    const zichtbaar = (e: Element) => !e.classList.contains("onzichtbaar");
    expect(strook.previousElementSibling!.classList.contains("dictee-vak")).toBe(true);
    expect([...strook.children]).toEqual([horen, na()]);
    expect(d.wortel.querySelector(".rustpunt-jef .dictee-horen, .dictee-rij")).toBeNull();
    expect([zichtbaar(horen), zichtbaar(na())]).toEqual([true, false]);
    // een lege Enter slaat niets over: de zin komt op de vaste regel onder het werk, de knop blijft staan
    d.druk("Enter");
    expect(d.hulp()).toBe("Typ eerst wat je hoort.");
    expect([zichtbaar(horen), zichtbaar(na())]).toEqual([true, false]);
    expect(d.wortel.querySelector(".dictee-teller")!.textContent).toBe("Letter 1 van 8");
    // typen, wissen met Backspace, Enter: juist. De zin neemt de plaats van de knop in: nooit samen.
    d.typ("n");
    expect(d.hulp()).toBe("");
    d.druk("Backspace");
    d.typ("m");
    expect(vak()).toBe("m");
    d.druk("Enter");
    expect(na().textContent).toBe("Juist!");
    expect([zichtbaar(horen), zichtbaar(na())]).toEqual([false, true]);
    d.druk("Enter");
    expect([zichtbaar(horen), zichtbaar(na())]).toEqual([true, false]);
    expect(gezegd.at(-1)).toBe("Typ de letter k. De k van kei.");
    // fout: het juiste staat eronder, zonder rood
    d.typ("d");
    d.druk("Enter");
    expect(na().textContent).toBe("Zo schrijf je het: k");
    expect(d.wortel.innerHTML).not.toMatch(/rood|is-fout/);
    d.druk("Enter");
    for (const antwoord of ["h", "q", "les", "fles", "melk", "slim"]) {
      d.typ(antwoord);
      d.druk("Enter");
      d.druk("Enter");
    }
    expect(d.kop()).toBe("Rustpunt 1 · Overtypen");
  });

  it("het dictee, de juf of meester dicteert: geen stem, niets na Enter, en op het einde een overzicht", () => {
    const gezegd = metStem();
    const v = gedaanTot(6);
    v.instellingen.dictee = "juf";
    const d = open(1, v, 2);
    expect(d.wortel.querySelector(".dictee-horen")).toBeNull();
    expect(d.wortel.querySelector(".rustpunt-jef .ballon")!.textContent).toBe("Wacht na Enter op het volgende woord.");
    d.druk("Enter");
    expect(d.opdracht()).toContain("Luister naar je juf of meester. Typ en druk op");
    const antwoorden = ["m", "k", "h", "a", "les", "fles", "melc", "slim"];
    for (const [i, antwoord] of antwoorden.entries()) {
      expect(d.wortel.querySelector(".dictee-teller")!.textContent).toBe(`${i < 4 ? "Letter" : "Woord"} ${i + 1} van 8`);
      d.typ(antwoord);
      d.druk("Enter");
      // na Enter: het vak is leeg, en er staat niets over juist of fout
      if (i < 7) {
        expect(d.wortel.querySelector(".dictee-letters")!.textContent).toBe("");
        expect(d.wortel.querySelector(".dictee-na")!.classList.contains("onzichtbaar")).toBe(true);
      }
    }
    expect(gezegd).toEqual([]);
    // het overzicht: wat gevraagd werd naast wat het kind typte
    const rijen = [...d.wortel.querySelectorAll(".dictee-overzicht tbody tr")].map((tr) => [...tr.querySelectorAll("td")].slice(0, 2).map((td) => td.textContent));
    expect(rijen).toEqual([["m", "m"], ["k", "k"], ["h", "h"], ["q", "a"], ["les", "les"], ["fles", "fles"], ["melk", "melc"], ["slim", "slim"]]);
    expect(d.wortel.querySelectorAll(".dictee-overzicht .vinkje")).toHaveLength(6);
    expect(d.kop()).toBe("Rustpunt 1 · Luisteren");
    d.druk("Enter");
    expect(d.kop()).toBe("Rustpunt 1 · Overtypen");
  });

  it("zonder stem op het toestel werkt het dictee zoals in de stand juf", () => {
    const d = open(1, undefined, 2);
    expect(d.wortel.querySelector(".dictee-horen")).toBeNull();
    expect(d.wortel.querySelector(".blok-dictee")!.classList.contains("door-juf")).toBe(true);
  });

  it("het overtypen: pas na Start, zonder vingerkleur, met de hulpzin na drie missers", () => {
    const d = open(1, undefined, 3);
    const regels = () => d.wortel.querySelector(".overtyp-regels")!;
    expect(regels().classList.contains("onzichtbaar")).toBe(true);
    d.typ("h");
    expect(regels().classList.contains("onzichtbaar")).toBe(true);
    d.druk("Enter");
    expect(regels().classList.contains("onzichtbaar")).toBe(false);
    const cursor = () => d.wortel.querySelector(".typregel .cursor")!;
    expect(cursor().textContent).toBe("h");
    expect(cursor().className).not.toMatch(/kleur-/);
    d.typ("hij is heel sli");
    // twee missers: een stippelrand, nog geen hulp; de derde: de hulpzin
    d.druk("p");
    d.druk("p");
    expect(cursor().classList.contains("fout")).toBe(true);
    expect(d.hulp()).toBe("");
    d.druk("p");
    expect(d.hulp()).toBe("Typ de m met je rechterpink");
    d.druk("m");
    expect(d.hulp()).toBe("");
    d.typ("de fles melk is leeg");
    d.typ("ik geef de egel melk");
    expect(d.kop()).toBe("Rustpunt 1 · Klaar");
  });

  it("een heel rustpunt: het slot toont letters en geen sterren, en het rustpunt wordt bewaard", () => {
    metStem();
    const d = open(1);
    d.druk("Enter");
    // letters: de m met twee missers, de q met een
    for (const l of rp(1).letters) {
      if (l === "m") d.typ("pl");
      if (l === "q") d.typ("a");
      d.druk(l);
    }
    d.druk("Enter");
    // dictee: de q fout
    d.druk("Enter");
    for (const antwoord of ["m", "k", "h", "a", "les", "fles", "melk", "slim"]) {
      d.typ(antwoord);
      d.druk("Enter");
      d.druk("Enter");
    }
    // overtypen: foutloos
    d.druk("Enter");
    for (const zin of rp(1).overtypen) d.typ(zin);

    expect(d.kop()).toBe("Rustpunt 1 · Klaar");
    const slot = d.wortel.querySelector(".blok-rustpunt-slot")!;
    expect(slot.querySelector(".grote-tekst")!.textContent).toBe("Het rustpunt is klaar! Tien letters zitten al goed in je vingers.");
    expect([...slot.querySelectorAll(".vak-kent .chip")].map((c) => c.textContent)).toEqual(["k", "f", "e", "j", "s", "h", "d", "l", "i", "g"]);
    expect([...slot.querySelectorAll(".vak-oefenen .chip")].map((c) => c.textContent)).toEqual(["q", "m"]);
    expect(slot.textContent).toContain("Dat is heel gewoon. Met een beetje oefenen gaat het vanzelf.");
    // geen sterren, geen cijfer, geen percent, geen "geslaagd"
    expect(slot.querySelector(".stempels, .stempel")).toBeNull();
    expect(slot.querySelector(".slot-rij")!.textContent).not.toMatch(/\d|%|geslaagd|punten/i);
    expect(slot.querySelector(".ballon")!.textContent).not.toMatch(/\d|%|geslaagd|punten/i);
    // de knoppen: oefenen met die letters; "Naar de lessen" staat er niet meer (projectdocument 71, N2).
    // Stand "woord": les 7 opent met het woord van de juf of meester, dus een noot in plaats van "Naar les 7".
    const knoppen = [...slot.querySelectorAll<HTMLButtonElement>(".knoppen .knop")];
    expect(knoppen.map((k) => k.textContent)).toEqual(["Oefen de q en de m"]);
    expect(slot.querySelector(".slot-noot")!.textContent).toBe("Voor les 7 krijg je een woord van je juf of meester.");
    knoppen[0].click();
    expect(d.oefen).not.toHaveBeenCalled();
    klik(knoppen[0]);
    expect(d.oefen).toHaveBeenCalledWith(["q", "m"]);

    // bewaard, met de reactietijd per letter (alleen voor later; nergens getoond)
    const r = d.v.rustpunten["1"];
    expect(r).toMatchObject({ nummer: 1, keer: 1, dicteeDoor: "app", oefenen: ["q", "m"] });
    expect(r.letters).toHaveLength(12);
    expect(r.letters[0]).toEqual({ teken: "k", missers: 0, tijdMs: null });
    expect(r.letters.find((m) => m.teken === "m")).toMatchObject({ missers: 2 });
    expect(typeof r.letters[1].tijdMs).toBe("number");
    expect(r.dictee.filter((a) => !a.juist)).toEqual([{ soort: "letter", gevraagd: "q", getypt: "a", juist: false, nogEens: 0 }]);
    expect(r.overtypen).toMatchObject({ nauwkeurigheid: 1, fouten: {} });
    // voor de lessen telt er niets: geen sterren, geen pogingen, geen tijd
    expect(d.v.lessen["6"].pogingen).toBe(0);
    expect(d.v.tijden).toEqual([]);
  });

  it("alles juist: niets om te oefenen, en een knop", () => {
    const d = open(2, undefined, 1);
    d.typ(rp(2).letters.join(""));
    d.druk("Enter");
    d.druk("Enter");
    for (const item of rp(2).dictee) {
      d.typ(item.tekst);
      d.druk("Enter");
    }
    d.druk("Enter");
    d.druk("Enter");
    for (const zin of rp(2).overtypen) d.typ(zin);
    const slot = d.wortel.querySelector(".blok-rustpunt-slot")!;
    expect(slot.querySelector(".grote-tekst")!.textContent).toBe("Het rustpunt is klaar! Alle letters zitten goed in je vingers.");
    expect(slot.querySelectorAll(".vak-kent .chip")).toHaveLength(18);
    expect(slot.querySelector(".vak-oefenen")!.textContent).toContain("Nu even niets. Knap!");
    // stand "woord": les 10 opent met het woord van de juf of meester. Geen knop, wel een noot (zoals op het slot van een les).
    expect([...slot.querySelectorAll(".knoppen .knop")].map((k) => k.textContent)).toEqual([]);
    expect(slot.querySelector(".slot-noot")!.textContent).toBe("Voor les 10 krijg je een woord van je juf of meester.");
    expect(d.v.rustpunten["2"].dicteeDoor).toBe("juf");
  });
});

// ---------------------------------------------------------------- het startscherm en het leerkrachtscherm

describe("het rustpunt op het startscherm", () => {
  afterEach(() => document.body.replaceChildren());

  function start(v: Voortgang) {
    const naarRustpunt = vi.fn();
    const app = { voortgang: v, lessen: LESSEN, bewaar() {}, zetVoorlezen() {}, naarStart() {}, naarLes() {}, naarLescode() {}, naarExtra() {}, naarOefenen() {}, naarOefenbord() {}, naarLeerkracht() {}, naarVerhaal() {}, naarRustpunt };
    const wortel = document.createElement("div");
    document.body.append(wortel);
    startScherm(app as never, wortel);
    return { wortel, naarRustpunt };
  }
  const rij = (wortel: HTMLElement, naLes: number) => wortel.querySelector<HTMLElement>(`.rustpunt-rij[data-na-les="${naLes}"]`);

  it("na les 6: het rustpunt staat in de kaart en als rij tussen les 6 en les 7; les 7 staat er gewoon", () => {
    const { wortel, naarRustpunt } = start(gedaanTot(6, "90"));
    expect(wortel.querySelector(".verder-etiket")!.textContent).toBe("Rustpunt 1");
    expect(wortel.querySelector(".verder-titel")!.textContent).toBe(t("rustpunt.rijTitel"));
    expect(wortel.querySelector(".verder-uitleg")!.textContent).toBe(t("rustpunt.kaartUitleg"));
    wortel.querySelector<HTMLButtonElement>(".verder-kaart .knop-start")!.click();
    expect(naarRustpunt).toHaveBeenCalledWith(rp(1));
    const r = rij(wortel, 6)!;
    expect(r.classList.contains("les-rij-nu")).toBe(true);
    expect(r.classList.contains("is-hier")).toBe(true);
    expect(r.textContent).toContain("Rustpunt 1");
    expect(r.textContent).toContain(t("start.hier"));
    expect(r.previousElementSibling!.textContent).toContain("Les 6");
    expect(r.nextElementSibling!.textContent).toContain("Les 7");
    // geen toetsen en geen sterren in de rij
    expect(r.querySelector(".chip, .stempel")).toBeNull();
    // het rustpunt blokkeert niet: les 7 is open; op haar kaart staat "Start de les" (projectdocument 87)
    expect(r.nextElementSibling!.classList.contains("les-rij-nu")).toBe(true);
    r.nextElementSibling!.querySelector<HTMLButtonElement>(".rij-knop")!.click();
    expect(wortel.querySelector(".verder-kaart .knop-hoofd")!.textContent).toBe(t("knop.startLes"));
    // rustpunt 2 is nog dicht: geen knop in de rij, en op de kaart geen startknop
    expect(rij(wortel, 9)!.classList.contains("les-rij-slot")).toBe(true);
    expect(rij(wortel, 9)!.textContent).toContain("Na les 9");
    rij(wortel, 9)!.querySelector<HTMLButtonElement>(".rij-knop")!.click();
    expect(wortel.querySelector(".verder-kaart .verder-knoppen .knop")).toBeNull();
    expect(wortel.querySelector(".verder-kaart .verder-slot")!.textContent).toBe("Na les 9");
  });

  it("gaat het kind verder met les 7, dan toont de kaart weer de les; het rustpunt blijft open in de lijst", () => {
    const v = gedaanTot(6, "90");
    lesVoortgang(v, 7).bezigBij = 2;
    const { wortel, naarRustpunt } = start(v);
    expect(wortel.querySelector(".verder-etiket")!.textContent).toBe("Les 7");
    const r = rij(wortel, 6)!;
    expect(r.classList.contains("les-rij-eerder")).toBe(true);
    r.querySelector<HTMLButtonElement>(".rij-knop")!.click();
    expect(naarRustpunt).not.toHaveBeenCalled();
    wortel.querySelector<HTMLButtonElement>(".verder-kaart .knop-hoofd")!.click();
    expect(naarRustpunt).toHaveBeenCalledWith(rp(1));
  });

  it("gedaan: een vinkje in de rij, en Opnieuw op de kaart van het rustpunt", () => {
    const v = gedaanTot(6, "90");
    bewaarRustpunt(v, 1, rp(1).letters, {}, "2026-12-02T10:00:00");
    const { wortel } = start(v);
    expect(wortel.querySelector(".verder-etiket")!.textContent).toBe("Les 7");
    expect(rij(wortel, 6)!.classList.contains("les-rij-klaar")).toBe(true);
    expect(rij(wortel, 6)!.querySelector(".vinkje")).not.toBeNull();
    rij(wortel, 6)!.querySelector<HTMLButtonElement>(".rij-knop")!.click();
    expect([...wortel.querySelectorAll(".verder-knoppen .knop")].map((k) => k.textContent)).toEqual([t("knop.lesOpnieuw")]);
  });

  it("na les 9 opent het tabblad van les 9: daar staat de rij van rustpunt 2", () => {
    const v = gedaanTot(9);
    bewaarRustpunt(v, 1, rp(1).letters, {}, "2026-12-02T10:00:00");
    const { wortel } = start(v);
    expect(wortel.querySelector(".verder-etiket")!.textContent).toBe("Rustpunt 2");
    expect(wortel.querySelector('.tab[aria-selected="true"]')!.getAttribute("data-deel")).toBe("2");
    expect(rij(wortel, 9)!.classList.contains("les-rij-nu")).toBe(true);
  });
});

describe("het rustpunt op het leerkrachtscherm", () => {
  afterEach(() => document.body.replaceChildren());

  function leerkracht(v: Voortgang) {
    const app = { voortgang: v, lessen: LESSEN, bewaar: vi.fn(), naarStart() {}, naarLeerkracht: vi.fn(), zetVoorlezen() {} };
    const wortel = document.createElement("div");
    document.body.append(wortel);
    leerkrachtScherm(app as never, wortel);
    return { wortel, app };
  }

  it("per rustpunt drie vakken en een voorstel in een zin; zonder geslaagd of niet geslaagd", () => {
    const v = gedaanTot(6);
    bewaarRustpunt(
      v,
      1,
      rp(1).letters,
      {
        letters: rp(1).letters.map((teken) => ({ teken, missers: teken === "m" ? 2 : teken === "q" ? 1 : 0, tijdMs: 900 })),
        dictee: rp(1).dictee.map((i) => ({ soort: i.soort, gevraagd: i.tekst, getypt: i.tekst === "q" ? "a" : i.tekst, juist: i.tekst !== "q", nogEens: i.tekst === "m" ? 2 : 0 })),
        dicteeDoor: "app",
        overtypen: { nauwkeurigheid: 0.95, wpm: 7.5, fouten: { m: 2, g: 1 } },
      },
      "2026-12-02T10:15:00",
    );
    const { wortel } = leerkracht(v);
    const blok = wortel.querySelector('.rustpunt-lk[data-rustpunt="1"]')!;
    expect(blok.querySelector("h3")!.textContent).toBe("Rustpunt 1 (na les 6)");
    const vakken = [...blok.querySelectorAll(".rustpunt-lk-vak")].map((x) => x.textContent);
    expect(vakken).toHaveLength(3);
    expect(vakken[0]).toContain("10 van 12 in een keer juist");
    expect(vakken[0]).toContain("Een extra poging: m, q");
    expect(vakken[1]).toContain("7 van 8 juist");
    expect(vakken[1]).toContain('Gevraagd "q", getypt "a"');
    expect(vakken[1]).toContain("Nog eens horen: 2 keer");
    expect(vakken[2]).toContain("95% juist");
    expect(vakken[2]).toContain("7,5 woorden per minuut");
    expect(vakken[2]).toContain("Fout getypt: m (2), g (1)");
    expect(blok.querySelector(".rustpunt-lk-voorstel")!.textContent).toBe("Voorstel: extra oefenen met de m, de q en de g voor de volgende les begint.");
    expect(blok.textContent).not.toMatch(/geslaagd/i);
    // de reactietijd wordt bewaard, maar niet getoond
    expect(blok.textContent).not.toMatch(/900| ms/);
    // een rustpunt dat nog niet gedaan is
    expect(wortel.querySelector('.rustpunt-lk[data-rustpunt="2"]')!.textContent).toContain("Nog niet gedaan.");
  });

  it("de schakelaar: de app spreekt (standaard) of de juf of meester dicteert, met de lijst om voor te lezen", () => {
    const v = gedaanTot(6);
    const { wortel, app } = leerkracht(v);
    // de keuze staat bij elk rustpunt, op het tabblad Lessen (projectdocument 74)
    const knoppen = [...wortel.querySelectorAll<HTMLButtonElement>(".lk-rustpunt-open:first-of-type .dictee-keuze .knoppen .knop, .dictee-keuze .knoppen .knop")].slice(0, 2);
    expect(knoppen.map((k) => [k.textContent, k.getAttribute("aria-pressed")])).toEqual([["De app spreekt", "true"], ["De juf of meester dicteert", "false"]]);
    expect(wortel.querySelectorAll(".dictee-keuze")).toHaveLength(4);
    knoppen[1].click();
    expect(v.instellingen.dictee).toBe("juf");
    expect(app.bewaar).toHaveBeenCalled();
    // na de keuze: bij elk rustpunt is "De juf of meester dicteert" ingedrukt, en de voorleeslijst staat open
    expect([...wortel.querySelectorAll(".dictee-keuze .knop[aria-pressed=\"true\"]")].map((k) => k.textContent)).toEqual(Array(4).fill("De juf of meester dicteert"));
    // de lijst per rustpunt, in de volgorde van de app
    const lijsten = [...wortel.querySelectorAll(".dictee-lijst")];
    expect(lijsten.every((l) => l.hasAttribute("open"))).toBe(true);
    expect(lijsten).toHaveLength(4);
    expect([...lijsten[0].querySelectorAll("li")].map((li) => li.textContent)).toEqual(rp(1).dictee.map(dicteeZin));
    expect(lijsten[2].textContent).toContain("Typ de zin. de taxi is zwart. de taxi is zwart.");
  });
});
