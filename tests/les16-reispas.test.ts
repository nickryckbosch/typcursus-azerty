// @vitest-environment jsdom
//
// Les 16, rustpunt 4 en de reispas (docs/beslissingen.md, 49; projectdocumenten
// 67 en 68, pull request 3):
// - les 16 herhaalt alles: de lesdata, het spel "Naar de brug" met hele zinnen;
// - rustpunt 4: de inhoud (hoofdletters, de komma en de punt), de lettercheck en
//   het dictee met namen en zinnen, in een echte doorloop;
// - de reispas: de regels voor de naam, het scherm, wat bewaard wordt, het
//   startscherm, en het leerkrachtscherm met het doel van de cursus en de knop
//   om af te drukken.

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { DELEN, LESSEN, RUSTPUNTEN, VERHAAL, t } from "../src/content";
import type { Les, SpelBlok, ZoekToetsBlok } from "../src/content/types";
import { dicteeZin } from "../src/blokken/dictee";
import { lettersInZin } from "../src/blokken/rustpunt-slot";
import { shiftVoor } from "../src/logica/indeling";
import { zetOm } from "../src/logica/opslag";
import { controleerRegel } from "../src/logica/regelcheck";
import { REISPAS, leesReispas, naamFout, netteNaam, reispasDatum } from "../src/logica/reispas";
import { REISPAS_STAP, bewaarRustpunt, dicteeJuist, rustpuntBlokken } from "../src/logica/rustpunt";
import { lesVoortgang, nieuweVoortgang, type Voortgang } from "../src/logica/voortgang";
import { leerkrachtScherm } from "../src/schermen/leerkracht";
import { lesScherm } from "../src/schermen/les";
import { startScherm } from "../src/schermen/start";
import { ZIN_REGEL, brugStrook, plaatsVanPaal, regelEinden } from "../src/spellen/tekststrook";
import { drukReispasAf, reispasKaart } from "../src/weergave/reispas";
import { klik } from "./klik";
import { LICHAAM, NAMEN, NIET_OVER_PERSOON, NOOIT_ALS_DEEL, NOOIT_ALS_WOORD, TWIJFEL, VOORNAMEN, bankTot } from "./woordenbank";

const les = (id: number) => LESSEN.find((l) => l.id === id)!;
const rp = (nummer: number) => RUSTPUNTEN.find((r) => r.nummer === nummer)!;
const TITELS = { start: "Wat komt er?", letters: "Letters", dictee: "Luisteren", overtypen: "Overtypen", slot: "Klaar", reispas: "Je reispas" };
const LINKS = new Set("azertqsdfgwxcvb");
const woordenVan = (regel: string) => regel.split(" ").map((w) => w.replace(/[.,]$/, ""));

function gedaanTot(n: number): Voortgang {
  const v = nieuweVoortgang();
  for (const l of LESSEN) {
    if (l.id > n) continue;
    const lv = lesVoortgang(v, l.id);
    lv.afgewerkt = lv.eindeBereikt = lv.geopend = true;
  }
  return v;
}

/** Een woord mag als het in de bank staat, een naam is, of een gewoon woord met een hoofdletter aan het begin van een zin. */
function magWoord(woord: string): boolean {
  const bank = bankTot(13);
  const klein = woord.toLowerCase();
  return NAMEN.includes(woord) || VOORNAMEN.includes(woord) || bank.has(woord) || (woord !== klein && bank.has(klein));
}

function keurZin(zin: string, waar: string, geleerd: string[]): void {
  expect(controleerRegel(zin, geleerd), `${waar}: "${zin}"`).toEqual({ ok: true });
  for (const woord of woordenVan(zin)) {
    expect(magWoord(woord), `${waar}: "${woord}" in "${zin}"`).toBe(true);
    expect([...NOOIT_ALS_WOORD, ...TWIJFEL, ...LICHAAM, ...NIET_OVER_PERSOON], `${waar}: "${zin}"`).not.toContain(woord.toLowerCase());
  }
  for (const deel of NOOIT_ALS_DEEL) expect(zin.toLowerCase().replace(/[ .,]/g, ""), `${waar}: "${zin}"`).not.toContain(deel);
}

afterEach(() => {
  document.body.replaceChildren();
  document.documentElement.className = "";
});

// ---------------------------------------------------------------- les 16

describe("les 16: alles door elkaar", () => {
  const l16 = les(16);
  const regelsVan = (l: Les) => l.online.flatMap((b) => ("regels" in b ? (b.regels ?? []) : []));

  it("leert niets nieuws: dezelfde toetsen als les 15, het woord \"Tokkelstad\", en daarna een rustpunt", () => {
    expect(l16.nieuweToetsen).toEqual([]);
    expect(l16.geleerdeToetsen).toEqual(les(15).geleerdeToetsen);
    expect(l16.lescode).toBe("Tokkelstad");
    expect(l16.rustpunt).toBe(true);
    expect(DELEN.at(-1)!.lessen).toEqual([14, 15, 16]);
    expect(l16.online.map((b) => b.type)).toEqual(["intro", "zoek-toets", "reeks", "spel", "reeks", "eindoefening", "afsluiter"]);
    expect(l16.klassikaal.stappen.at(-1)!.titel).toBe("Wat gaan we doen?");
    expect(l16.klassikaal.stappen.reduce((som, s) => som + s.duurMinuten, 0)).toBe(l16.klassikaal.duurMinuten);
    // in de app ongeveer 16 minuten
    expect(l16.online.reduce((som, b) => som + b.duurMinuten, 0)).toBe(16);
    // hoofdstuk 7 ("De brug") opent na les 16
    expect(VERHAAL.hoofdstukken.find((h) => h.id === 7)!.naLes).toBe(16);
  });

  it("zoek de toets: de pinken en de kelder, zes hoofdletters (drie per Shift), de komma en de punt", () => {
    const zoek = l16.online.find((b): b is ZoekToetsBlok => b.type === "zoek-toets")!;
    expect(zoek.aantal).toBe(24);
    expect(zoek.toetsen.filter((x) => /^[a-z]$/.test(x)).join("")).toBe("aqwpmxcvbn");
    const hoofd = zoek.toetsen.filter((x) => /^[A-Z]$/.test(x));
    expect(hoofd).toHaveLength(6);
    expect(hoofd.filter((x) => shiftVoor(x)!.kant === "links")).toHaveLength(3);
    expect(zoek.toetsen).toContain(",");
    expect(zoek.toetsen).toContain(".");
    // mild, zoals bij het typen: streng is alleen "Zoek de hoofdletter" van les 14
    expect(zoek.strengeShift).toBeUndefined();
  });

  it("elke regel is een echte zin: hoofdletter, punt, woorden uit de bank, een spatie na een komma", () => {
    const regels = regelsVan(l16);
    expect(regels).toHaveLength(4 + 5 + 4 + 4);
    for (const zin of [...regels, ...l16.zinnen]) {
      expect(zin, zin).toMatch(/^[A-Z].*\.$/);
      expect(zin, zin).not.toMatch(/ [.,]|[.,][^ ]/);
      keurZin(zin, "les 16", l16.geleerdeToetsen);
      // geen andere voornaam dan Fien en Jef in een zin (projectdocument 69)
      for (const woord of woordenVan(zin)) if (VOORNAMEN.includes(woord)) expect(["Fien", "Jef"]).toContain(woord);
    }
    expect(Math.max(...regels.map((r) => r.length))).toBeLessThanOrEqual(34);
    // "was extra" zou over de spatie heen een verboden deel geven; daarom "De quiz was leuk, extra leuk." (beslissingen 49)
    expect(regels).toContain("De quiz was leuk, extra leuk.");
    // samen bevatten de zinnen alle zesentwintig letters
    const letters = new Set(regels.join("").toLowerCase().replace(/[^a-z]/g, ""));
    expect(letters.size).toBe(26);
    // de handen in evenwicht (K10)
    const tekst = regels.join("").replace(/[ .,]/g, "").toLowerCase();
    const links = [...tekst].filter((c) => LINKS.has(c)).length / tekst.length;
    expect(links).toBeGreaterThan(0.35);
    expect(links).toBeLessThan(0.65);
    // de korte eindoefening komt uit de gewone
    const eind = l16.online.find((b) => b.type === "eindoefening")!;
    if (eind.type !== "eindoefening") throw new Error();
    for (const zin of eind.regelsKort!) expect(eind.regels).toContain(zin);
  });

  it("naar de brug: vijf zinnen, vijf paaltjes; met elke zin loopt de hond een paaltje verder", () => {
    const spel = l16.online.find((b): b is SpelBlok => b.type === "spel")!;
    expect(spel.spel).toBe("brug");
    expect(spel.regels).toHaveLength(5);
    const einden = regelEinden(spel.regels!);
    const strook = brugStrook(spel.regels!, einden);
    const palen = (staat: string) => strook.element.querySelectorAll(`.brug-paal.is-${staat}`).length;
    const hond = () => Number(strook.element.querySelector(".strook-hond")!.getAttribute("x"));
    // geen paaltje met een witte vorm: het volgende ziet eruit als de andere (projectdocument 71, N3)
    expect([palen("gedaan"), palen("nu"), palen("later")]).toEqual([0, 0, 5]);
    const begin = hond();
    strook.zet(einden[0] - 1);
    expect(hond()).toBe(begin);
    strook.zet(einden[0]);
    expect([palen("gedaan"), palen("nu"), palen("later")]).toEqual([1, 0, 4]);
    expect(hond()).toBeGreaterThan(begin);
    strook.zet(einden[3]);
    const vierde = hond();
    expect(palen("gedaan")).toBe(4);
    strook.toonEinde();
    expect([palen("gedaan"), palen("nu")]).toEqual([5, 0]);
    expect(hond()).toBeGreaterThan(vierde);
    expect(strook.element.dataset.einde).toBe("ja");
    // de paaltjes staan op een rij, van links naar rechts, in de veilige zone
    const plaatsen = [0, 1, 2, 3, 4].map((i) => plaatsVanPaal(i, 5));
    expect([...plaatsen].sort((a, b) => a - b)).toEqual(plaatsen);
    expect(plaatsen[0]).toBeGreaterThan(110);
    expect(plaatsen[4]).toBeLessThan(2172 - 110);
  });

  it("het spel in de les: een hele zin staat naast de tekstballon, en op het einde staat de knop in het midden", () => {
    const app = { voortgang: gedaanTot(15), lessen: LESSEN, bewaar() {}, naarStart() {}, naarLeerkracht() {}, zetVoorlezen() {} };
    const wortel = document.createElement("div");
    document.body.append(wortel);
    const scherm = lesScherm(app as never, l16, wortel, { startBlok: 3 });
    const spel = l16.online[3] as SpelBlok;
    expect(Math.max(...spel.regels!.map((r) => r.length))).toBeGreaterThanOrEqual(ZIN_REGEL);
    const kaart = wortel.querySelector(".spelkaart")!;
    expect(kaart.classList.contains("spel-zin-regel")).toBe(true);
    for (const zin of spel.regels!) for (const c of zin) scherm.opToets?.(new KeyboardEvent("keydown", { key: c, shiftKey: c !== c.toLowerCase() || c === "." }));
    expect(wortel.querySelectorAll(".brug-paal.is-gedaan")).toHaveLength(5);
    expect(wortel.textContent).toContain("Daar is de brug!");
    expect(kaart.classList.contains("is-slot")).toBe(true);
  });

  it("het startscherm: les 16 in de kaart, zonder nieuwe toetsen", () => {
    const app = { voortgang: gedaanTot(15), lessen: LESSEN, bewaar() {}, zetVoorlezen() {}, naarStart() {}, naarLes() {}, naarLescode() {}, naarExtra() {}, naarOefenen() {}, naarOefenbord() {}, naarLeerkracht() {}, naarVerhaal() {}, naarRustpunt() {}, naarReispas() {} };
    app.voortgang.allesOpen = true;
    const wortel = document.createElement("div");
    document.body.append(wortel);
    startScherm(app as never, wortel);
    expect(wortel.querySelector(".verder-etiket")!.textContent).toBe("Les 16");
    expect(wortel.querySelector(".verder-titel")!.textContent).toBe(LESSEN.find((l) => l.id === 16)!.titel);
    expect(wortel.querySelector(".verder-uitleg")!.textContent).toBe(t("start.nieuw.herhaling"));
    expect(wortel.querySelectorAll(".verder-toetsen .chip")).toHaveLength(0);
  });
});

// ---------------------------------------------------------------- rustpunt 4

describe("rustpunt 4: de inhoud", () => {
  const r4 = rp(4);
  const geleerd = les(16).geleerdeToetsen;

  it("na les 16, met de reispas; de eerste drie rustpunten hebben er geen", () => {
    expect(r4.naLes).toBe(16);
    expect(RUSTPUNTEN.map((r) => r.reispas === true)).toEqual([false, false, false, true]);
    expect(rustpuntBlokken(r4, TITELS).map((b) => b.type)).toEqual(["rustpunt-start", "lettercheck", "dictee", "overtypen", "rustpunt-slot", "reispas"]);
    expect(rustpuntBlokken(r4, TITELS)[REISPAS_STAP]).toMatchObject({ type: "reispas", titel: "Je reispas" });
    expect(rustpuntBlokken(rp(3), TITELS).map((b) => b.type)).toEqual(["rustpunt-start", "lettercheck", "dictee", "overtypen", "rustpunt-slot"]);
  });

  it("de lettercheck: 32 kaarten in de vaste volgorde: 26 letters, 4 hoofdletters, de komma en de punt", () => {
    expect(r4.letters.join(" ")).toBe("b . m y i q s , d p A j v u g c F x f w J e M h l o t a z r n k");
    expect(new Set(r4.letters).size).toBe(32);
    expect(r4.letters.filter((x) => /^[a-z]$/.test(x))).toHaveLength(26);
    const hoofd = r4.letters.filter((x) => /^[A-Z]$/.test(x));
    expect(hoofd).toEqual(["A", "F", "J", "M"]);
    // twee met de linker-Shift (J, M) en twee met de rechter (A, F)
    expect(hoofd.map((x) => shiftVoor(x)!.kant).sort()).toEqual(["links", "links", "rechts", "rechts"]);
  });

  it("het dictee: vijf woorden (twee namen) en drie zinnen; het kind typt zelf de hoofdletter en de punt", () => {
    expect(r4.dictee.map((i) => i.tekst)).toEqual(["Fien", "Tokkelstad", "brug", "molen", "zomer", "De klok is groot.", "Fien en Jef typen.", "Ja, wij komen."]);
    expect(r4.dictee.map((i) => i.soort)).toEqual(["woord", "woord", "woord", "woord", "woord", "zin", "zin", "zin"]);
    for (const item of r4.dictee) {
      keurZin(item.tekst, "rustpunt 4", geleerd);
      if (item.soort === "woord") {
        // klankzuiver (een naam die het kind al vaak typte, mag op een d eindigen), en met een zinnetje waarin het woord staat
        if (!NAMEN.includes(item.tekst)) expect(item.tekst).not.toMatch(/ei|ij|d$/);
        expect(item.tekst).not.toMatch(/ei|ij/);
        expect(item.steun).toContain(item.tekst);
      }
    }
    // precies zoals gevraagd: zonder hoofdletter of zonder punt is het niet juist
    expect(dicteeJuist(r4.dictee[0], "fien")).toBe(false);
    expect(dicteeJuist(r4.dictee[0], "Fien")).toBe(true);
    expect(dicteeJuist(r4.dictee[5], "De klok is groot")).toBe(false);
    expect(dicteeJuist(r4.dictee[5], " De klok is groot. ")).toBe(true);
    // wat de stem zegt, en wat de juf of meester voorleest: een naam heet een naam, en de punt wordt niet dubbel gezegd
    expect(dicteeZin(r4.dictee[0])).toBe("Typ de naam Fien. Fien woont in Tokkeldorp. Fien.");
    expect(dicteeZin(r4.dictee[2])).toBe("Typ het woord brug. Wij wachten bij de brug. brug.");
    expect(dicteeZin(r4.dictee[7])).toBe("Typ de zin. Ja, wij komen. Ja, wij komen.");
  });

  it("het overtypen: drie zinnen met een hoofdletter, een komma en een punt", () => {
    expect(r4.overtypen).toEqual(["Fien en Jef staan op de brug.", "Ze zien de torens, de klok en de poort.", "Morgen gaan wij naar Tokkelstad."]);
    for (const zin of r4.overtypen) {
      expect(zin).toMatch(/^[A-Z].*\.$/);
      keurZin(zin, "rustpunt 4", geleerd);
    }
    expect(r4.overtypen.join(" ")).toContain(",");
  });

  it("in een zin heet een teken bij zijn naam: de hoofdletter A, de komma, de punt", () => {
    expect(lettersInZin(["q"])).toBe("de q");
    expect(lettersInZin(["A", ",", "."])).toBe("de hoofdletter A, de komma en de punt");
  });
});

// ---------------------------------------------------------------- rustpunt 4 doorlopen

const CODE: Record<string, string> = { " ": "Space", Enter: "Enter", Backspace: "Backspace" };

function open(v: Voortgang = gedaanTot(16), blok = 0) {
  const r = rp(4);
  const blokken = rustpuntBlokken(r, TITELS);
  for (const b of blokken) {
    if (b.type === "lettercheck") b.tekst = t("lettercheck.opdracht");
    if (b.type === "overtypen") b.tekst = t("overtypen.uitleg");
  }
  const naarStart = vi.fn();
  const oefen = vi.fn();
  const app = { voortgang: v, lessen: LESSEN, bewaar: vi.fn(), naarStart, naarLeerkracht() {}, naarOefenLetters: oefen, zetVoorlezen() {} };
  const wortel = document.createElement("div");
  document.body.append(wortel);
  const scherm = lesScherm(app as never, les(16), wortel, { startBlok: blok, rustpunt: { nummer: 4, blokken } });
  const druk = (key: string) => scherm.opToets?.(new KeyboardEvent("keydown", { key, code: CODE[key] ?? `Key${key.toUpperCase()}`, shiftKey: key.length === 1 && (key !== key.toLowerCase() || key === ".") }));
  return {
    wortel,
    v,
    app,
    naarStart,
    oefen,
    scherm,
    druk,
    typ: (tekst: string) => [...tekst].forEach((c) => druk(c)),
    kop: () => wortel.querySelector(".kop-titel")?.textContent,
    hulp: () => wortel.querySelector(".rustpunt-hulp")?.textContent ?? "",
    opdracht: () => wortel.querySelector(".opdracht-tekst")?.textContent ?? "",
  };
}

describe("rustpunt 4 doorlopen", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it("het eerste scherm zegt \"een woord of een zin\", en Fien kondigt de reispas aan", () => {
    const d = open();
    expect(d.wortel.textContent).toContain("Je hoort een woord of een zin. Typ wat je hoort.");
    expect(d.wortel.textContent).not.toContain("Je hoort een letter of een woord.");
    expect(d.wortel.textContent).toContain("Daarna krijg je je reispas!");
    expect(d.wortel.textContent).toContain("ongeveer negen minuten");
    // zes stappen in de kop: de reispas is de zesde
    expect(d.wortel.querySelectorAll(".kop .stap, .kop .balkje, .kop li")).toHaveLength(6);
  });

  it("de lettercheck: een hoofdletter vraagt Shift, en onder de komma en de punt staat hun naam", () => {
    const d = open(gedaanTot(16), 1);
    const kaart = () => d.wortel.querySelector(".grote-toets > span")!.textContent;
    const naam = () => d.wortel.querySelector(".grote-toets-naam")!.textContent;
    expect(d.opdracht()).toBe(t("lettercheck.opdrachtTekens"));
    expect(kaart()).toBe("b");
    d.druk("b");
    expect([kaart(), naam()]).toEqual([".", "punt"]);
    // de puntkomma (Shift vergeten): de kaart blijft; na twee missers de hulpzin in twee stappen
    d.druk(";");
    d.druk(";");
    expect(kaart()).toBe(".");
    expect(d.hulp()).toBe("1 Hou Shift vast met je linkerpink. 2 Tik de punt met je rechtermiddelvinger.");
    d.druk(".");
    expect(naam()).toBe("");
    d.typ("myiqs");
    expect([kaart(), naam()]).toEqual([",", "komma"]);
    d.typ(",dp");
    expect(kaart()).toBe("A");
    d.druk("a");
    expect(kaart()).toBe("A");
    d.typ("AjvugcFxfwJeMhlotazrnk");
    expect(d.opdracht()).toBe(t("lettercheck.klaarTekens"));
  });

  it("het dictee: bij een naam en bij een zin staat een vaste herinnering", () => {
    const d = open(gedaanTot(16), 2);
    d.v.instellingen.dictee = "juf";
    const juf = open(d.v, 2);
    expect(juf.opdracht()).toContain("Je juf of meester zegt een woord of een zin.");
    juf.druk("Enter");
    expect(juf.hulp()).toBe("Een naam begint met een hoofdletter.");
    juf.typ("Fien");
    juf.druk("Enter");
    juf.typ("Tokkelstad");
    juf.druk("Enter");
    // een gewoon woord: geen herinnering
    expect(juf.hulp()).toBe("");
    for (const woord of ["brug", "molen", "zomer"]) {
      juf.typ(woord);
      juf.druk("Enter");
    }
    expect(juf.wortel.querySelector(".dictee-teller")!.textContent).toBe("Zin 6 van 8");
    expect(juf.hulp()).toBe("Een zin begint met een hoofdletter en eindigt met een punt.");
  });

  it("van de letters tot de reispas: het slot gaat naar de reispas, voor elk kind; geen cijfer en geen knop om te oefenen", () => {
    const v = gedaanTot(16);
    v.instellingen.dictee = "juf";
    const d = open(v, 1);
    // de letters, met drie missers op de punt
    d.druk("b");
    d.typ(";;;.");
    d.typ("myiqs,dpAjvugcFxfwJeMhlotazrnk");
    d.druk("Enter");
    // het dictee (de juf dicteert): een naam zonder hoofdletter en een zin zonder punt zijn niet juist
    expect(d.kop()).toBe("Rustpunt 4 · Luisteren");
    d.druk("Enter");
    for (const antwoord of ["fien", "Tokkelstad", "brug", "molen", "zomer", "De klok is groot", "Fien en Jef typen.", "Ja, wij komen."]) {
      d.typ(antwoord);
      d.druk("Enter");
    }
    expect(d.wortel.querySelectorAll(".dictee-overzicht tbody tr")).toHaveLength(8);
    expect(d.wortel.querySelectorAll(".dictee-overzicht .dictee-vink svg")).toHaveLength(6);
    d.druk("Enter");
    // het overtypen: drie zinnen met hoofdletters, een komma en punten
    expect(d.kop()).toBe("Rustpunt 4 · Overtypen");
    // de langste zin (39 tekens) bepaalt de lettergrootte: zo staat elke zin op een regel
    expect(d.wortel.querySelector<HTMLElement>(".overtyp-regels")!.style.getPropertyValue("--tekens")).toBe("39");
    d.druk("Enter");
    for (const zin of rp(4).overtypen) d.typ(zin);
    // het slot
    expect(d.kop()).toBe("Rustpunt 4 · Klaar");
    expect(d.wortel.querySelector(".blok-slot .grote-tekst")!.textContent).toBe(t("rustpunt.slotReispas"));
    expect([...d.wortel.querySelectorAll(".vak-oefenen .chip")].map((c) => c.textContent)).toEqual(["."]);
    expect(d.wortel.querySelectorAll(".vak-kent .chip")).toHaveLength(31);
    const knoppen = [...d.wortel.querySelectorAll<HTMLButtonElement>(".blok-slot .knoppen .knop")];
    expect(knoppen.map((k) => k.textContent)).toEqual(["Naar je reispas"]);
    expect(d.wortel.querySelector(".blok-slot")!.textContent).not.toMatch(/%|sterren|stempels|geslaagd|per minuut/);
    // bewaard, met de punt als teken om nog te oefenen
    expect(v.rustpunten["4"]).toMatchObject({ nummer: 4, keer: 1, oefenen: ["."], dicteeDoor: "juf" });
    expect(v.rustpunten["4"].dictee.filter((a) => a.juist)).toHaveLength(6);
    expect(v.rustpunten["4"].overtypen!.nauwkeurigheid).toBe(1);
    // de hoofdknop: naar de reispas, met de muis (Enter kiest niets: projectdocument 70)
    d.druk("Enter");
    knoppen[0].click();
    expect(d.kop()).toBe("Rustpunt 4 · Klaar");
    klik(knoppen[0]);
    expect(d.kop()).toBe("Rustpunt 4 · Je reispas");
    expect(d.wortel.querySelector(".reispas-invoer")).not.toBeNull();
    expect(d.oefen).not.toHaveBeenCalled();
  });
});

// ---------------------------------------------------------------- de reispas

describe("de reispas: de regels", () => {
  it("de naam begint met een hoofdletter; spaties te veel vallen weg", () => {
    expect(naamFout("")).toBe("leeg");
    expect(naamFout("   ")).toBe("leeg");
    expect(naamFout("noor")).toBe("hoofdletter");
    expect(naamFout("Noor")).toBeNull();
    expect(naamFout("  Noor  ")).toBeNull();
    // een naam met een accent, een trema of twee delen
    for (const naam of ["Zoë", "André", "Élise", "Anne-Sophie", "Van den Berg", "D'Hondt"]) expect(naamFout(naam), naam).toBeNull();
    expect(naamFout("élise")).toBe("hoofdletter");
    // een naam begint met een letter
    expect(naamFout("4 ever")).toBe("leeg");
    expect(naamFout("-Noor")).toBe("leeg");
    expect(netteNaam("  Anne   Sophie ")).toBe("Anne Sophie");
    expect(netteNaam("A".repeat(40))).toHaveLength(REISPAS.maxNaam);
  });

  it("vier stempels, een per rustpunt; de datum staat voluit", () => {
    expect(REISPAS.stempels).toBe(RUSTPUNTEN.length);
    expect(reispasDatum("2026-12-02T20:50:00")).toBe("2 december 2026");
    expect(reispasDatum("kapot")).toBe("");
  });

  it("de opslag: de reispas blijft bewaard; oude of kapotte gegevens geven geen reispas", () => {
    const v = gedaanTot(16);
    expect(v.reispas).toBeNull();
    v.reispas = { naam: "Noor", datum: "2026-12-02T20:50:00" };
    expect(zetOm(JSON.parse(JSON.stringify(v))).reispas).toEqual({ naam: "Noor", datum: "2026-12-02T20:50:00" });
    const oud = JSON.parse(JSON.stringify(gedaanTot(16))) as Record<string, unknown>;
    delete oud.reispas;
    expect(zetOm(oud).reispas).toBeNull();
    for (const kapot of ["Noor", 3, { naam: "noor" }, { naam: "" }, { datum: "x" }, null]) expect(leesReispas(kapot)).toBeNull();
    expect(leesReispas({ naam: " Noor ", datum: 5 })).toEqual({ naam: "Noor", datum: "" });
  });

  it("de kaart: de naam, drie regels, vier stempels, de datum en een lijn voor de juf of meester; geen cijfer", () => {
    const kaart = reispasKaart({ naam: "Noor", datum: "2026-12-02T20:50:00" });
    expect(kaart.querySelector(".reispas-boven")!.textContent).toBe("REISPASvan Tokkeldorp naar Tokkelstad");
    expect(kaart.querySelector(".reispas-naam")!.textContent).toBe("Noor");
    expect([...kaart.querySelectorAll(".reispas-regels li")].map((li) => li.textContent)).toEqual([
      "kent alle letters van het toetsenbord",
      "typt hoofdletters, de komma en de punt",
      "is klaar voor de reis naar Tokkelstad",
    ]);
    expect(kaart.querySelectorAll(".reispas-stempel")).toHaveLength(4);
    expect(kaart.querySelector(".reispas-datum")!.textContent).toContain("2 december 2026");
    expect(kaart.querySelector(".reispas-datum")!.textContent).toContain("Juf of meester:");
    expect(kaart.textContent).not.toMatch(/%|\d+ woorden|sterren|geslaagd/);
    // de naam staat er als tekst, nooit als opmaak
    expect(reispasKaart({ naam: "<b>Noor</b>", datum: "" }).querySelector(".reispas-naam b")).toBeNull();
  });
});

describe("de reispas: het scherm", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  const invoer = (w: HTMLElement) => w.querySelector<HTMLInputElement>(".reispas-invoer")!;
  const melding = (w: HTMLElement) => w.querySelector(".reispas-melding")!.textContent;
  const enterInVeld = (w: HTMLElement) => {
    const e = new KeyboardEvent("keydown", { key: "Enter", code: "Enter", bubbles: true, cancelable: true });
    invoer(w).dispatchEvent(e);
    return e;
  };

  it("het kind typt zijn naam: een kleine letter geeft een rustige zin, een hoofdletter geeft de reispas", () => {
    const d = open(gedaanTot(16), REISPAS_STAP);
    expect(d.kop()).toBe("Rustpunt 4 · Je reispas");
    expect(d.wortel.querySelector(".reispas-ballon")!.textContent).toBe(t("reispas.vraag"));
    expect(d.wortel.querySelector(".toetsenbord")?.closest(".zonder-toetsenbord")).not.toBeNull();
    // leeg
    enterInVeld(d.wortel);
    expect(melding(d.wortel)).toBe("Typ eerst je naam.");
    expect(d.v.reispas).toBeNull();
    // met een kleine letter
    invoer(d.wortel).value = "noor";
    enterInVeld(d.wortel);
    expect(melding(d.wortel)).toBe("Je naam begint met een hoofdletter.");
    expect(d.v.reispas).toBeNull();
    expect(d.wortel.querySelector(".reispas")).toBeNull();
    // met een hoofdletter
    invoer(d.wortel).value = "Noor";
    const enter = enterInVeld(d.wortel);
    expect(d.v.reispas!.naam).toBe("Noor");
    expect(d.app.bewaar).toHaveBeenCalled();
    expect(d.wortel.querySelector(".reispas .reispas-naam")!.textContent).toBe("Noor");
    expect(d.wortel.querySelector(".reispas-ballon")!.textContent).toBe(t("reispas.zin"));
    expect(melding(d.wortel)).toBe("Afdrukken doet je juf of meester.");
    // dezelfde Enter komt daarna nog bij de app aan: ze sluit de reispas niet
    d.scherm.opToets?.(enter);
    expect(d.naarStart).not.toHaveBeenCalled();
    // ook een nieuwe Enter niet: kiezen is klikken (projectdocument 70)
    d.druk("Enter");
    expect(d.naarStart).not.toHaveBeenCalled();
    klik(d.wortel.querySelector(".reispas-knoppen .knop-hoofd")!);
    expect(d.naarStart).toHaveBeenCalledTimes(1);
  });

  it("typt het kind naast het veld, dan komt de letter er toch in; Enter dient in", () => {
    const d = open(gedaanTot(16), REISPAS_STAP);
    d.typ("Jef");
    expect(invoer(d.wortel).value).toBe("Jef");
    d.druk("Backspace");
    expect(invoer(d.wortel).value).toBe("Je");
    d.druk("f");
    d.druk("Enter");
    expect(d.v.reispas!.naam).toBe("Jef");
    // niet langer dan mag
    const e = open(gedaanTot(16), REISPAS_STAP);
    e.typ("A" + "b".repeat(40));
    expect(invoer(e.wortel).value).toHaveLength(REISPAS.maxNaam);
  });

  it("wie al een reispas heeft, ziet ze meteen; \"Naam verbeteren\" houdt de datum", () => {
    const v = gedaanTot(16);
    v.reispas = { naam: "Nor", datum: "2026-12-02T20:50:00" };
    const d = open(v, REISPAS_STAP);
    expect(d.wortel.querySelector(".reispas .reispas-naam")!.textContent).toBe("Nor");
    const knoppen = [...d.wortel.querySelectorAll<HTMLButtonElement>(".reispas-knoppen .knop")];
    expect(knoppen.map((k) => k.textContent)).toEqual(["Naar de lessen", "Naam verbeteren"]);
    klik(knoppen[1]);
    expect(invoer(d.wortel).value).toBe("Nor");
    invoer(d.wortel).value = "Noor";
    enterInVeld(d.wortel);
    expect(v.reispas).toEqual({ naam: "Noor", datum: "2026-12-02T20:50:00" });
    klik([...d.wortel.querySelectorAll<HTMLButtonElement>(".reispas-knoppen .knop")][0]);
    expect(d.naarStart).toHaveBeenCalled();
  });
});

// ---------------------------------------------------------------- het startscherm en het leerkrachtscherm

describe("de reispas op het startscherm", () => {
  function start(v: Voortgang) {
    const app = { voortgang: v, lessen: LESSEN, bewaar() {}, zetVoorlezen() {}, naarStart() {}, naarLes() {}, naarLescode() {}, naarExtra() {}, naarOefenen() {}, naarOefenbord() {}, naarLeerkracht() {}, naarVerhaal() {}, naarRustpunt: vi.fn(), naarReispas: vi.fn() };
    const wortel = document.createElement("div");
    document.body.append(wortel);
    startScherm(app as never, wortel);
    return { wortel, app };
  }

  it("na les 16 staat rustpunt 4 in de kaart, en het blijft er tot het gedaan is", () => {
    const { wortel, app } = start(gedaanTot(16));
    expect(wortel.querySelector(".verder-etiket")!.textContent).toBe("Rustpunt 4");
    wortel.querySelector<HTMLButtonElement>(".verder-kaart .knop-start, .knop-start")!.click();
    expect(app.naarRustpunt).toHaveBeenCalledWith(rp(4));
    // in de lijst: de rij van het rustpunt is de rij van nu ("Hier ben je"); de knop staat op de grote kaart
    const rij = wortel.querySelector(".rustpunt-rij")!;
    expect(rij.textContent).toContain("Rustpunt 4");
    expect(rij.classList.contains("is-hier")).toBe(true);
    expect(rij.textContent).toContain(t("start.hier"));
    expect(rij.querySelector(".knop")).toBeNull();
  });

  it("is rustpunt 4 gedaan, dan is de reispas te bekijken: in de kaart, en op de kaart van het rustpunt (projectdocument 87)", () => {
    const v = gedaanTot(16);
    bewaarRustpunt(v, 4, rp(4).letters, { letters: [] }, "2026-12-02T20:50:00");
    v.reispas = { naam: "Noor", datum: "2026-12-02T20:50:00" };
    const { wortel, app } = start(v);
    expect(wortel.querySelector(".verder-titel")!.textContent).toBe(t("start.allesKlaar"));
    expect(wortel.querySelector(".verder-uitleg")!.textContent).toBe(t("start.allesKlaarReispas"));
    const knop = [...wortel.querySelectorAll<HTMLButtonElement>(".knop")].find((k) => k.textContent === "Bekijk je reispas")!;
    knop.click();
    // in de rij staat geen knop meer; een klik op de rij toont het rustpunt op de kaart
    expect(wortel.querySelector(".rustpunt-rij .knop")).toBeNull();
    wortel.querySelector<HTMLButtonElement>(".rustpunt-rij .rij-knop")!.click();
    const kaartKnoppen = [...wortel.querySelectorAll<HTMLButtonElement>(".verder-knoppen .knop")];
    expect(kaartKnoppen.map((k) => k.textContent)).toEqual(["Opnieuw", "Reispas"]);
    kaartKnoppen[1].click();
    expect(app.naarReispas).toHaveBeenCalledTimes(2);
  });

  it("zonder rustpunt 4 is er geen reispas te bekijken, ook niet als alle lessen klaar zijn", () => {
    const v = gedaanTot(16);
    for (const n of [1, 2, 3]) bewaarRustpunt(v, n, rp(n).letters, {}, "2026-12-02T10:00:00");
    const { wortel } = start(v);
    expect(wortel.textContent).not.toContain("Bekijk je reispas");
    expect([...wortel.querySelectorAll(".knop")].map((k) => k.textContent)).not.toContain("Reispas");
  });
});

describe("rustpunt 4 en de reispas op het leerkrachtscherm", () => {
  function leerkracht(v: Voortgang) {
    const app = { voortgang: v, lessen: LESSEN, bewaar: vi.fn(), naarStart() {}, naarLeerkracht: vi.fn(), zetVoorlezen() {} };
    const wortel = document.createElement("div");
    document.body.append(wortel);
    leerkrachtScherm(app as never, wortel);
    return { wortel, app };
  }

  function metRustpunt4(): Voortgang {
    const v = gedaanTot(16);
    bewaarRustpunt(
      v,
      4,
      rp(4).letters,
      {
        letters: rp(4).letters.map((teken) => ({ teken, missers: teken === "." ? 3 : teken === "A" ? 1 : 0, tijdMs: 900 })),
        dictee: rp(4).dictee.map((i) => ({ soort: i.soort, gevraagd: i.tekst, getypt: i.tekst, juist: true, nogEens: 0 })),
        dicteeDoor: "app",
        overtypen: { nauwkeurigheid: 0.93, wpm: 8.4, fouten: { ",": 2 } },
      },
      "2026-12-02T20:50:00",
    );
    return v;
  }

  it("bij rustpunt 4 staat het doel van de cursus naast het overtypen, zonder geslaagd of niet geslaagd", () => {
    const { wortel } = leerkracht(metRustpunt4());
    const blok = wortel.querySelector('.rustpunt-lk[data-rustpunt="4"]')!;
    expect(blok.textContent).toContain("93% juist");
    expect(blok.textContent).toContain("8,4 woorden per minuut");
    expect(blok.textContent).toContain("Het doel van de cursus: minstens 90% juist, ongeveer 10 woorden per minuut.");
    expect(blok.textContent).not.toMatch(/geslaagd/i);
    // de tekens heten bij hun naam
    expect(blok.textContent).toContain("Een extra poging: punt, A");
    expect(blok.textContent).toContain("Fout getypt: komma (2)");
    expect(blok.textContent).toContain("Voorstel: nog even oefenen met de punt, de komma en de hoofdletter A, op de oefenpagina.");
    // het doel staat alleen bij het laatste rustpunt
    expect(wortel.querySelector('.rustpunt-lk[data-rustpunt="3"]')!.textContent).not.toContain("Het doel van de cursus");
    // de lijst om voor te lezen
    const lijst = wortel.querySelector('.dictee-lijst[data-rustpunt="4"]')!;
    expect([...lijst.querySelectorAll("li")].map((li) => li.textContent)).toEqual(rp(4).dictee.map(dicteeZin));
  });

  it("de reispas: nog niet, of de kaart met de knop om af te drukken", () => {
    const zonder = leerkracht(metRustpunt4());
    expect(zonder.wortel.querySelector(".reispas-lk")!.textContent).toContain(t("leerkracht.reispasNogNiet"));
    expect(zonder.wortel.querySelector(".reispas-lk .reispas")).toBeNull();
    const v = metRustpunt4();
    v.reispas = { naam: "Noor", datum: "2026-12-02T20:50:00" };
    const { wortel } = leerkracht(v);
    const sectie = wortel.querySelector(".reispas-lk")!;
    expect(sectie.textContent).toContain("Reispas van Noor (2 december 2026).");
    expect(sectie.querySelector(".reispas .reispas-naam")!.textContent).toBe("Noor");
    // afdrukken: alleen de reispas staat op het blad, en na het afdrukken is alles weer zoals het was
    const print = vi.fn();
    vi.stubGlobal("print", print);
    sectie.querySelector<HTMLButtonElement>(".knop")!.click();
    expect(print).toHaveBeenCalledTimes(1);
    expect(document.documentElement.classList.contains("drukt-af")).toBe(true);
    expect(document.querySelectorAll("body > .afdruk .reispas")).toHaveLength(1);
    expect(document.querySelector("body > .afdruk .reispas-naam")!.textContent).toBe("Noor");
    window.dispatchEvent(new Event("afterprint"));
    expect(document.documentElement.classList.contains("drukt-af")).toBe(false);
    expect(document.querySelector("body > .afdruk")).toBeNull();
    vi.unstubAllGlobals();
  });

  it("drukReispasAf: twee keer na elkaar geeft een blad, niet twee", () => {
    const print = vi.fn();
    vi.stubGlobal("print", print);
    drukReispasAf({ naam: "Noor", datum: "" });
    drukReispasAf({ naam: "Jef", datum: "" });
    expect(document.querySelectorAll("body > .afdruk")).toHaveLength(1);
    expect(document.querySelector("body > .afdruk .reispas-naam")!.textContent).toBe("Jef");
    vi.unstubAllGlobals();
  });
});
