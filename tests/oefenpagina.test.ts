// @vitest-environment jsdom
//
// De oefenpagina op het scherm (docs/beslissingen.md, punt 26):
// - de tabbladen Lessen · Oefenen · Verhaal en de knop "Extra" in de lessenlijst;
// - de pagina zelf: de kaarten, de grijze knoppen, de keuze onthouden;
// - een beurt: eerst Start, de tijd telt alleen actieve tijd, de regel afmaken,
//   stoppen zonder verlies, het slotscherm met de bolletjes.

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { LESSEN } from "../src/content";
import { geleerdeLetters, maakPlan, oefenLessen, standaardKeuze, type OefenKeuze } from "../src/logica/oefenen";
import { App } from "../src/app";
import { kaartLetters, moeilijkeLetters } from "../src/logica/moeilijk";
import { bewaarVoortgang, leesVoortgang } from "../src/logica/opslag";
import { markeerAfgewerkt, markeerEindeBereikt, nieuweVoortgang, type Voortgang } from "../src/logica/voortgang";
import { lesScherm } from "../src/schermen/les";
import { keuzeTitel, oefenScherm } from "../src/schermen/oefenen";
import { startScherm } from "../src/schermen/start";
import { klik } from "./klik";
import { regels, waarde } from "./stijl";

function maakApp(voortgang: Voortgang) {
  return {
    voortgang,
    lessen: LESSEN,
    bewaar: vi.fn(),
    zetVoorlezen() {},
    naarStart: vi.fn(),
    naarLes: vi.fn(),
    naarExtra: vi.fn(),
    naarOefenbord: vi.fn(),
    naarLeerkracht: vi.fn(),
    naarVerhaal: vi.fn(),
    naarHoofdstuk: vi.fn(),
    naarOefenen: vi.fn(),
    naarOefenbeurt: vi.fn(),
  };
}

/** Een kind dat les 0 tot n tot het einde deed. */
function gedaanTot(n: number): Voortgang {
  const v = nieuweVoortgang();
  for (let id = 0; id <= n; id++) markeerEindeBereikt(v, id);
  return v;
}

/**
 * Een oefening waarin de s veel fouten heeft (vaak l in plaats van s) en de andere letters weinig. Ze hoort bij
 * les 6: de s is nieuw in les 4, en haar eerste twee lessen tellen niet mee (docs/beslissingen.md, punt 53).
 */
function metMoeilijkeS(v: Voortgang): Voortgang {
  const meting = (aantal: number, fouten: number, verkeerd: Record<string, number> = {}) => ({ aantal, fouten, verkeerd, tijdMediaanMs: 400, tijdMetingen: 20, langePauzes: 0 });
  const toetsen = Object.fromEntries(["f", "j", "d", "k", "e", "i", "l"].map((x) => [x, meting(40, 1)]));
  v.metingen.push({ les: 6, blok: "extra", datum: "2026-11-30T10:00:00", posities: 320, meteenJuist: 303, toetsen: { ...toetsen, s: meting(40, 10, { l: 8 }) } });
  return v;
}

const knop = (selector: string) => wortel.querySelector<HTMLButtonElement>(selector)!;
const tabs = () => [...wortel.querySelectorAll<HTMLButtonElement>(".modus-tab")].map((t) => t.firstChild?.textContent);
let wortel: HTMLElement;

beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date(2026, 11, 2, 9, 0, 0)); // woensdag 2 december 2026
  wortel = document.createElement("div");
  document.body.replaceChildren(wortel);
});
afterEach(() => vi.useRealTimers());

describe("het startscherm: tabbladen en de knop 'Extra'", () => {
  it("zolang extra oefenen nergens open is, staat er geen tabblad Oefenen", () => {
    startScherm(maakApp(gedaanTot(0)) as never, wortel);
    expect(wortel.querySelector(".modus-tabs")).toBeNull();
    expect(wortel.textContent).not.toContain("Oefenen");
  });

  it("een les tot het einde gedaan: twee tabbladen, Lessen en Oefenen", () => {
    const app = maakApp(gedaanTot(1));
    startScherm(app as never, wortel);
    expect(tabs()).toEqual(["Lessen", "Oefenen"]);
    expect(knop(".modus-tab").getAttribute("aria-current")).toBe("page");
    wortel.querySelectorAll<HTMLButtonElement>(".modus-tab")[1].click();
    expect(app.naarOefenen).toHaveBeenCalled();
  });

  it("met de verhaalproef aan: Lessen, Oefenen, Verhaal, in die volgorde", () => {
    const v = gedaanTot(2);
    v.instellingen.verhaalProef = true;
    startScherm(maakApp(v) as never, wortel);
    expect(tabs()).toEqual(["Lessen", "Oefenen", "Verhaal"]);
  });

  it("Extra staat niet meer in de lijst maar op de kaart van de gekozen les; de knop van thuis blijft 'Extra oefenen bij les X' (projectdocument 87)", () => {
    // Les 0 en 1 gelukt; les 2 tot het einde gedaan, maar nog zonder 90%.
    const v = gedaanTot(2);
    markeerAfgewerkt(v, 0);
    markeerAfgewerkt(v, 1);
    const app = maakApp(v);
    startScherm(app as never, wortel);
    expect(wortel.querySelector(".les-rij .knop")).toBeNull();
    expect(wortel.querySelector(".verder-knoppen .knop-tweede")?.textContent).toBe("Extra oefenen bij les 2");
    wortel.querySelector<HTMLButtonElement>('.les-rij[data-les="1"] .rij-knop')!.click();
    const hoofd = wortel.querySelector<HTMLButtonElement>(".verder-knoppen .knop-hoofd")!;
    expect(hoofd.textContent).toBe("Extra oefenen");
    hoofd.click();
    expect(app.naarExtra).toHaveBeenCalledWith(LESSEN[1]);
  });
});

describe("de oefenpagina", () => {
  it("opent met 'Mijn oefening van vandaag', 10 minuten, en 'Van alles een beetje'", () => {
    oefenScherm(maakApp(gedaanTot(3)) as never, wortel);
    expect(tabs()).toEqual(["Lessen", "Oefenen"]);
    expect(wortel.querySelectorAll(".modus-tab")[1].getAttribute("aria-current")).toBe("page");
    expect(knop(".kies-vandaag").getAttribute("aria-pressed")).toBe("true");
    expect(knop(".kies-vandaag").textContent).toContain("Alle letters door elkaar.");
    expect(knop(".oefen-start").textContent).toBe("Start \u00b7 10 min");
    expect(wortel.querySelector(".van-alles")?.classList.contains("onzichtbaar")).toBe(false);
    expect(wortel.querySelector(".keuze-stapel .keuze-rij")?.classList.contains("onzichtbaar")).toBe(true);
  });

  it("een knop per les waar extra oefenen open is, en de geleerde letters op de kaart", () => {
    oefenScherm(maakApp(gedaanTot(3)) as never, wortel);
    expect([...wortel.querySelectorAll(".keuze-les")].map((k) => k.textContent)).toEqual(["1", "2", "3"]);
    expect([...wortel.querySelectorAll(".kies-alles .chip")].map((c) => c.textContent)).toEqual(["f", "j", "d", "k", "e", "i"]);
  });

  it("zonder moeilijke letters staat de kaart er niet, maar haar vak blijft: er zijn altijd drie vakken", () => {
    oefenScherm(maakApp(gedaanTot(4)) as never, wortel);
    expect(wortel.querySelector(".kies-moeilijk")).toBeNull();
    expect(wortel.querySelector(".kies-raster")?.children.length).toBe(3);
    expect(wortel.querySelector(".kies-raster .kies-leeg")).not.toBeNull();
    expect(wortel.textContent).not.toContain("Mijn moeilijke letters");
  });

  it("met een moeilijke letter: de kaart toont de letters, en de zin van vandaag noemt ze", () => {
    oefenScherm(maakApp(metMoeilijkeS(gedaanTot(6))) as never, wortel);
    expect(wortel.querySelector(".kies-raster")?.children.length).toBe(3);
    expect([...wortel.querySelectorAll(".kies-moeilijk .chip")].map((c) => c.textContent)).toEqual(["s", "l"]);
    expect(knop(".kies-vandaag").textContent).toContain("de s en de l");
    knop(".kies-moeilijk").click();
    expect(wortel.querySelector(".start-figuren .ballon")?.textContent).toBe("De s en de l willen nog even met je spelen.");
  });

  it("boven de gekozen les staan haar nieuwe letters; bij de eerste les links uitgelijnd", () => {
    oefenScherm(maakApp(gedaanTot(4)) as never, wortel);
    const getoond = () => [...wortel.querySelectorAll(".les-kolom.toon-letters .chip")].map((c) => c.textContent);
    expect(getoond()).toEqual([]);
    knop(".keuze-les[data-les='3']").click();
    expect(getoond()).toEqual(["e", "i"]);
    knop(".keuze-les[data-les='1']").click();
    expect(getoond()).toEqual(["f", "j"]);
    expect(wortel.querySelector(".les-kolom.toon-letters")?.classList.contains("les-kolom-eerste")).toBe(true);
    // De letters staan er altijd (onzichtbaar), zodat er niets verspringt.
    expect(wortel.querySelectorAll(".les-kolom .chip").length).toBe(8);
  });

  it("grijze knoppen: bij les 2 heet 'Woorden' 'Groepjes' en is 'Zinnen' niet te kiezen", () => {
    oefenScherm(maakApp(gedaanTot(5)) as never, wortel);
    knop(".keuze-les[data-les='2']").click();
    expect(knop("[data-soort='woorden']").textContent).toBe("Groepjes");
    expect(knop("[data-soort='zinnen']").disabled).toBe(true);
    knop("[data-soort='zinnen']").click();
    expect(knop("[data-soort='zinnen']").classList.contains("is-gekozen")).toBe(false);
    knop(".keuze-les[data-les='4']").click();
    expect(knop("[data-soort='woorden']").textContent).toBe("Woorden");
    expect(knop("[data-soort='zinnen']").disabled).toBe(false);
  });

  it("de oefenpagina openen werkt de kaart bij en bewaart ze; een tweede keer openen verandert niets", () => {
    const app = maakApp(metMoeilijkeS(gedaanTot(6)));
    oefenScherm(app as never, wortel);
    expect(app.voortgang.moeilijkeKaart).toEqual([
      { letter: "s", sinds: "2026-12-02" },
      { letter: "l", sinds: "2026-12-02", spiegel: true },
    ]);
    expect(app.voortgang.moeilijkLogboek).toEqual([{ datum: "2026-12-02T09:00:00", letters: ["s", "l"] }]);
    expect(app.bewaar).toHaveBeenCalledTimes(1);
    vi.setSystemTime(new Date(2026, 11, 4, 9, 0, 0));
    oefenScherm(app as never, wortel);
    expect(app.bewaar).toHaveBeenCalledTimes(1);
    expect(app.voortgang.moeilijkeKaart[0].sinds).toBe("2026-12-02");
    expect(app.voortgang.moeilijkLogboek).toHaveLength(1);
  });

  it("zonder moeilijke letter verandert het openen niets en bewaart het niets", () => {
    const app = maakApp(gedaanTot(6));
    oefenScherm(app as never, wortel);
    expect(app.voortgang.moeilijkeKaart).toEqual([]);
    expect(app.bewaar).not.toHaveBeenCalled();
  });

  it("kiezen voegt niets toe en haalt niets weg: dezelfde elementen, alleen de stand verandert", () => {
    oefenScherm(maakApp(metMoeilijkeS(gedaanTot(6))) as never, wortel);
    const aantal = () => wortel.querySelectorAll("*").length;
    const voor = aantal();
    for (const selector of [".kies-alles", ".keuze-les[data-les='3']", "[data-soort='toetsen']", "[data-minuten='15']", ".kies-moeilijk", ".kies-vandaag"]) {
      knop(selector).click();
      expect(aantal(), selector).toBe(voor);
    }
  });

  it("'Mijn oefening van vandaag' is altijd de blikvanger; een gekozen kaart krijgt het etiket GEKOZEN, een gekozen keuze een donker vlak, nergens geel (docs/beslissingen.md, 62 en 68)", () => {
    oefenScherm(maakApp(metMoeilijkeS(gedaanTot(6))) as never, wortel);
    // het etiket "FIEN EN JEF KIEZEN VOOR JOU": gewone tekst in de pagina, de hoofdletters zet de stijl
    const etiket = knop(".kies-vandaag").querySelector(".etiket")!;
    expect(etiket.textContent).toBe("Fien en Jef kiezen voor jou");
    expect(wortel.querySelector(".verder-label")).toBeNull();
    // de kaarten om zelf te kiezen en de balk hebben de lichte lijn
    for (const selector of [".kies-les", ".kies-alles", ".kies-moeilijk", ".oefen-balk"]) expect(wortel.querySelector(selector)!.classList.contains("kaart-licht"), selector).toBe(true);
    // zo opent de pagina: "Mijn oefening van vandaag" is gekozen
    expect(knop(".kies-vandaag").classList.contains("is-gekozen")).toBe(true);
    // van elke soort is er precies een gekozen: een kaart, een duur, en (als het kind zelf kiest) wat het typt
    const gekozen = (selector: string) => wortel.querySelectorAll(`${selector}.is-gekozen`).length;
    expect(gekozen(".kies-kaart")).toBe(1);
    expect(gekozen("[data-minuten]")).toBe(1);
    knop(".kies-alles").click();
    expect(gekozen(".kies-kaart")).toBe(1);
    expect(knop(".kies-alles").classList.contains("is-gekozen")).toBe(true);
    expect(knop(".kies-alles").getAttribute("aria-pressed")).toBe("true");
    expect(gekozen("[data-soort]")).toBe(1);
    // elke kaart heeft het etiket "GEKOZEN" (versiering: de knop zegt het zelf aan een schermlezer); de stijl toont het alleen op de gekozen kaart
    for (const selector of [".kies-vandaag", ".kies-les", ".kies-alles", ".kies-moeilijk"]) {
      const etiketGekozen = wortel.querySelector(`${selector} .gekozen-etiket`)!;
      expect(etiketGekozen.textContent, selector).toBe("Gekozen");
      expect(etiketGekozen.getAttribute("aria-hidden"), selector).toBe("true");
    }
    expect(waarde(".gekozen-etiket", "display")).toBe("none");
    expect(waarde(".kies-kaart.is-gekozen .gekozen-etiket", "display")).toBe("inline-flex");
    // "Mijn oefening van vandaag": altijd de inktlijn met de slagschaduw, gekozen of niet (projectdocument 104, deel 3)
    expect(waarde(".kies-vandaag", "border")).toBe("var(--lijn) solid var(--inkt)");
    expect(waarde(".kies-vandaag", "box-shadow")).toBe("5px 5px 0 var(--inkt)");
    expect(regels(".kies-vandaag.is-gekozen")).toHaveLength(0);
    expect(regels(".kies-kaart.is-gekozen")).toHaveLength(0);
    // de kaart verspringt niet: rechts en onder is altijd 5 px vrij voor de schaduw
    expect(waarde(".kies-vandaag", "margin")).toBe("0 5px 5px 0");
    // een gekozen keuze: het donkere vlak; nergens het geel van "hier ben je"
    expect(waarde(".keuze-knop.is-gekozen", "background")).toBe("var(--inkt)");
    for (const selector of [".keuze-knop", ".keuze-knop.is-gekozen", ".gekozen-etiket"]) expect(regels(selector).join(""), selector).not.toMatch(/--kader/);
  });

  it("de knop Start volgt de gekozen tijd en start de beurt met de keuze; er start niets vanzelf", () => {
    const app = maakApp(gedaanTot(5));
    oefenScherm(app as never, wortel);
    knop(".kies-alles").click();
    knop("[data-soort='zinnen']").click();
    knop("[data-minuten='15']").click();
    expect(knop(".oefen-start").textContent).toBe("Start \u00b7 15 min");
    vi.advanceTimersByTime(60_000);
    expect(app.naarOefenbeurt).not.toHaveBeenCalled();
    knop(".oefen-start").click();
    expect(app.naarOefenbeurt).toHaveBeenCalledWith({ bron: "alles", les: null, soort: "zinnen", minuten: 15 });
  });

  it("onthoudt de laatste keuze", () => {
    const app = maakApp(gedaanTot(5));
    oefenScherm(app as never, wortel);
    knop(".keuze-les[data-les='4']").click();
    knop("[data-minuten='5']").click();
    expect(app.voortgang.oefenkeuze).toEqual({ bron: "les", les: 4, soort: "woorden", minuten: 5 });
    expect(app.bewaar).toHaveBeenCalled();
    wortel.replaceChildren();
    oefenScherm(app as never, wortel);
    expect(wortel.querySelector(".kies-les")?.classList.contains("is-gekozen")).toBe(true);
    expect(knop(".keuze-les[data-les='4']").classList.contains("is-gekozen")).toBe(true);
    expect(knop(".oefen-start").textContent).toBe("Start \u00b7 5 min");
  });

  it("de focus komt pas na een korte tijd op Start (een Enter van het vorige scherm start niets)", () => {
    oefenScherm(maakApp(gedaanTot(2)) as never, wortel);
    expect(document.activeElement).not.toBe(knop(".oefen-start"));
    vi.advanceTimersByTime(800);
    expect(document.activeElement).toBe(knop(".oefen-start"));
  });
});

// ---------- een beurt ----------

const toets = (key: string, opties: KeyboardEventInit = {}) => new KeyboardEvent("keydown", { key, ...opties });

/** Het teken dat het kind nu moet typen: de kaart, of de cursor in de oefenregel. */
function verwacht(): string | null {
  const cursor = wortel.querySelector(".typregel .cursor");
  if (cursor) return cursor.textContent === "\u00A0" ? " " : cursor.textContent;
  const kaart = wortel.querySelector(".grote-toets");
  if (!kaart) return null;
  const spatie = kaart.querySelector<HTMLElement>(".spatiebalk-tekening");
  if (spatie && !spatie.hidden) return " ";
  return kaart.querySelector("span")?.textContent || null;
}

function startBeurt(v: Voortgang, keuze: Partial<OefenKeuze> = {}) {
  const app = maakApp(v);
  const open = oefenLessen(v, LESSEN);
  const moeilijk = moeilijkeLetters(v, LESSEN, geleerdeLetters(open));
  const gekozen = { ...standaardKeuze(), bron: "alles" as const, minuten: 5, ...keuze };
  const plan = maakPlan(gekozen, open, LESSEN, moeilijk)!;
  const terug = vi.fn();
  const nogEens = vi.fn();
  const scherm = lesScherm(app as never, plan.les, wortel, { oefenen: { plan, moeilijk, titel: keuzeTitel(gekozen), terug, nogEens } });
  /** Typ `aantal` juiste tekens, telkens `tussenMs` na elkaar. Stopt bij het slotscherm. */
  const typ = (aantal: number, tussenMs: number) => {
    for (let i = 0; i < aantal && !wortel.querySelector(".oefenslot"); i++) {
      vi.advanceTimersByTime(tussenMs);
      scherm.opToets?.(toets(verwacht()!));
    }
  };
  const balk = () => Number(wortel.querySelector(".tijdbalk")?.getAttribute("aria-valuenow"));
  const tijdTekst = () => wortel.querySelector(".tijdbalk-tekst")?.textContent;
  return { app, scherm, terug, nogEens, typ, balk, tijdTekst };
}

describe("een beurt van de oefenpagina", () => {
  it("bovenaan staan Stoppen, de titel en de tijdbalk; geen balkjes per stap", () => {
    const { tijdTekst } = startBeurt(gedaanTot(3));
    expect(wortel.querySelector(".knop-terug")?.textContent).toBe("Stoppen");
    expect(wortel.querySelector(".kop-titel")?.textContent).toBe("Oefenen \u00b7 Alle letters door elkaar");
    expect(wortel.querySelector(".tijdbalk")).not.toBeNull();
    expect(wortel.querySelector(".balkjes")).toBeNull();
    expect(tijdTekst()).toBe("Nog ongeveer 5 minuten");
  });

  it("eerst lezen, dan starten: zonder Start loopt de tijd niet en telt geen toets", () => {
    const { app, scherm, balk } = startBeurt(gedaanTot(3));
    expect(verwacht()).toBeNull();
    vi.advanceTimersByTime(120_000);
    scherm.opToets?.(toets("f"));
    expect(wortel.querySelector(".hulpregel")?.textContent).toBe("Druk eerst op Start.");
    expect(verwacht()).toBeNull();
    expect(balk()).toBe(0);
    expect(app.voortgang.beurten).toHaveLength(0);
    // Een ingehouden Enter (nog van het vorige scherm) start niet.
    scherm.opToets?.(toets("Enter", { repeat: true }));
    expect(verwacht()).toBeNull();
    scherm.opToets?.(toets("Enter"));
    expect(verwacht()).not.toBeNull();
    expect(app.voortgang.beurten).toHaveLength(1);
    expect(app.voortgang.beurten[0]).toMatchObject({ datum: "2026-12-02", bron: "alles", soort: "woorden", lessen: [1, 2, 3], geplandMin: 5, af: false });
  });

  it("voor de start staat de knop Start in het midden, op de plaats van de kaart; na Start verschijnt de kaart daar (projectdocument 104, deel 6)", () => {
    const { scherm } = startBeurt(gedaanTot(3));
    const veld = wortel.querySelector<HTMLElement>(".blok-zoek .zone-veld")!;
    const stapel = veld.querySelector<HTMLElement>(".stapel.zoek-start")!;
    const kaart = wortel.querySelector<HTMLElement>(".grote-toets")!;
    const knopRij = wortel.querySelector<HTMLElement>(".enter-rij")!;
    // de kaart en de knop staan op elkaar in het midden; rechts (de voet) staat niets meer
    expect([...stapel.children]).toEqual([kaart, knopRij]);
    expect(wortel.querySelector(".blok-zoek .zone-voet")!.children).toHaveLength(0);
    expect(knopRij.querySelector(".knop-verder")!.textContent).toContain("Start");
    // voor de start: de knop is te zien, de lege kaart niet (ze houdt wel haar plaats: onzichtbaar, niet weg)
    expect(knopRij.classList.contains("onzichtbaar")).toBe(false);
    expect(kaart.classList.contains("onzichtbaar")).toBe(true);
    expect(kaart.isConnected).toBe(true);
    // Enter start, zoals voordien: de kaart verschijnt op de plaats van de knop
    scherm.opToets?.(toets("Enter"));
    expect(kaart.classList.contains("onzichtbaar")).toBe(false);
    expect(knopRij.classList.contains("onzichtbaar")).toBe(true);
    expect(verwacht()).not.toBeNull();
    // er komt niets bij en er gaat niets weg: de zone verspringt niet
    expect([...stapel.children]).toEqual([kaart, knopRij]);
  });

  it("na 5 kaarten komen 2 oefenregels, dan weer kaarten", () => {
    const { scherm, typ } = startBeurt(gedaanTot(3));
    scherm.opToets?.(toets("Enter"));
    expect(wortel.querySelector(".grote-toets")).not.toBeNull();
    typ(5, 500);
    expect(wortel.querySelector(".typregel")).not.toBeNull();
    expect(wortel.querySelector(".voortgang-teller")?.textContent).toBe("1 van 2");
    // Typ de twee regels uit.
    for (let i = 0; i < 60 && wortel.querySelector(".typregel"); i++) typ(1, 500);
    expect(wortel.querySelector(".grote-toets")).not.toBeNull();
  });

  it("'losse toetsen': na de kaarten komen weer kaarten", () => {
    const { scherm, typ } = startBeurt(gedaanTot(3), { soort: "toetsen" });
    scherm.opToets?.(toets("Enter"));
    typ(12, 500);
    expect(wortel.querySelector(".typregel")).toBeNull();
    expect(wortel.querySelector(".grote-toets")).not.toBeNull();
  });

  it("de tijdbalk groeit met de actieve tijd, in hele minuten, zonder seconden", () => {
    const { scherm, typ, balk, tijdTekst } = startBeurt(gedaanTot(3));
    scherm.opToets?.(toets("Enter"));
    typ(30, 2000); // 1 minuut
    expect(balk()).toBe(20);
    expect(tijdTekst()).toBe("Nog ongeveer 4 minuten");
    typ(45, 2000); // 2,5 minuten
    expect(balk()).toBe(50);
    expect(tijdTekst()).toBe("Nog ongeveer 3 minuten");
    typ(46, 2000); // iets meer dan 4 minuten: de laatste minuut
    expect(tijdTekst()).toBe("Nog even");
    expect(wortel.querySelector(".kop")?.textContent).not.toMatch(/\d:\d\d|second/);
  });

  it("alleen actieve tijd telt: een pauze van meer dan een minuut en een verborgen tabblad tellen niet", () => {
    const { scherm, typ, balk } = startBeurt(gedaanTot(3));
    scherm.opToets?.(toets("Enter"));
    typ(15, 2000); // 30 seconden
    expect(balk()).toBe(10);
    typ(1, 200_000); // het kind was even weg
    expect(balk()).toBe(10);
    // Het tabblad is een halve minuut verborgen.
    Object.defineProperty(document, "hidden", { configurable: true, get: () => true });
    document.dispatchEvent(new Event("visibilitychange"));
    vi.advanceTimersByTime(30_000);
    Object.defineProperty(document, "hidden", { configurable: true, get: () => false });
    document.dispatchEvent(new Event("visibilitychange"));
    typ(1, 0);
    expect(balk()).toBe(10);
    typ(15, 2000);
    expect(balk()).toBe(20);
    scherm.opruimen?.();
  });

  it("de tijd is om: het kind maakt zijn regel af, daarna komt het slotscherm (nooit midden in een regel)", () => {
    const { app, scherm, typ } = startBeurt(gedaanTot(3));
    scherm.opToets?.(toets("Enter"));
    typ(5, 1000);
    // In de eerste regel: typ twee tekens, en dan is de tijd om.
    typ(2, 1000);
    typ(1, 59_000);
    typ(4, 59_000);
    expect(app.voortgang.beurten[0].actiefMs).toBeLessThan(300_000);
    typ(1, 59_000);
    // De tijd is nu om, maar de regel is nog niet af: het kind typt verder in dezelfde regel.
    expect(wortel.querySelector(".oefenslot")).toBeNull();
    const regel = wortel.querySelector(".typregel")!;
    expect(regel.querySelectorAll(".teken.gedaan").length).toBe(8);
    const rest = regel.querySelectorAll(".teken").length - 8;
    typ(rest - 1, 500);
    expect(wortel.querySelector(".oefenslot")).toBeNull();
    typ(1, 500);
    // De eerste regel is af: het slotscherm, zonder de tweede regel.
    expect(wortel.querySelector(".oefenslot")).not.toBeNull();
    expect(wortel.querySelector(".typregel")).toBeNull();
    expect(app.voortgang.beurten[0].af).toBe(true);
  });

  it("de tijd is om bij een kaart: het kind maakt de kaart af, daarna komt het slotscherm", () => {
    const { scherm, typ } = startBeurt(gedaanTot(3), { soort: "toetsen" });
    scherm.opToets?.(toets("Enter"));
    typ(2, 1000);
    typ(6, 59_000);
    expect(wortel.querySelector(".oefenslot")).not.toBeNull();
  });

  it("het slotscherm: 'Goed geoefend!', hoe lang, drie bolletjes en twee knoppen", () => {
    const { app, scherm, terug, nogEens, typ } = startBeurt(gedaanTot(3), { soort: "toetsen" });
    scherm.opToets?.(toets("Enter"));
    typ(400, 1000);
    const slot = wortel.querySelector(".oefenslot")!;
    expect(slot.querySelector("h2")?.textContent).toBe("Goed geoefend!");
    expect(slot.textContent).toContain("Je oefende 5 minuten.");
    expect(slot.textContent).toContain("Deze week extra geoefend");
    expect(slot.querySelectorAll(".week-bolletje").length).toBe(3);
    expect(slot.querySelectorAll(".week-bolletje.vol").length).toBe(1);
    expect(slot.textContent).not.toContain("beter dan vorige keer");
    expect([...slot.querySelectorAll("button")].map((k) => k.textContent)).toEqual(["Nog 5 minuten", "Terug naar oefenen"]);
    // Er staan geen sterren en geen snelheid.
    expect(slot.querySelector(".stempel")).toBeNull();
    // Geen knop krijgt vanzelf de focus, en een klik van het toetsenbord kiest niets (projectdocument 70).
    vi.advanceTimersByTime(800);
    expect(document.activeElement).not.toBe(slot.querySelector("button"));
    slot.querySelectorAll("button")[0].click();
    expect(nogEens).not.toHaveBeenCalled();
    klik(slot.querySelectorAll("button")[0]);
    expect(nogEens).toHaveBeenCalled();
    klik(slot.querySelectorAll("button")[1]);
    expect(terug).toHaveBeenCalled();
    expect(app.voortgang.beurten).toHaveLength(1);
    expect(app.voortgang.beurten[0]).toMatchObject({ af: true, geplandMin: 5 });
    expect(app.voortgang.beurten[0].actiefMs).toBeGreaterThanOrEqual(300_000);
  });

  it("een lesdag geeft geen bolletje, een andere dag wel", () => {
    const v = gedaanTot(3);
    v.lessen["3"].eersteDag = "2026-12-02";
    const { scherm, typ } = startBeurt(v, { soort: "toetsen" });
    scherm.opToets?.(toets("Enter"));
    typ(400, 1000);
    expect(wortel.querySelectorAll(".week-bolletje.vol").length).toBe(0);
  });

  it("stoppen kan altijd: de beurt telt niet als af, en wat getypt is blijft bewaard", () => {
    const { app, scherm, terug, typ } = startBeurt(gedaanTot(3));
    scherm.opToets?.(toets("Enter"));
    typ(5, 1000); // de vijf kaarten zijn af
    typ(3, 1000); // drie tekens van de eerste regel
    wortel.querySelector<HTMLButtonElement>(".knop-terug")!.click();
    expect(terug).toHaveBeenCalled();
    scherm.opruimen?.();
    expect(app.voortgang.beurten).toHaveLength(1);
    expect(app.voortgang.beurten[0].af).toBe(false);
    expect(app.voortgang.beurten[0].actiefMs).toBe(8000);
    // De metingen van de kaarten die af waren, zijn bewaard (een samenvatting voor de beurt).
    expect(app.voortgang.metingen).toHaveLength(1);
    expect(app.voortgang.metingen[0]).toMatchObject({ blok: "oefenen", posities: 5, meteenJuist: 5 });
    // Er verandert niets aan de lessen.
    expect(app.voortgang.lessen["3"]).toMatchObject({ sterren: 0, pogingen: 0, bezigBij: null });
  });

  it("de metingen per toets worden bewaard: een samenvatting per beurt, die groeit", () => {
    const { app, scherm, typ } = startBeurt(gedaanTot(3));
    scherm.opToets?.(toets("Enter"));
    typ(5, 500);
    expect(app.voortgang.metingen).toHaveLength(1);
    const eerst = app.voortgang.metingen[0].posities;
    for (let i = 0; i < 60 && wortel.querySelector(".typregel"); i++) typ(1, 500);
    expect(app.voortgang.metingen).toHaveLength(1);
    expect(app.voortgang.metingen[0].posities).toBeGreaterThan(eerst);
    expect(app.voortgang.tijden).toHaveLength(0);
  });

  it("een moeilijke letter die beter ging dan de vorige keer, krijgt een zin op het slotscherm", () => {
    const v = metMoeilijkeS(gedaanTot(6));
    v.beurten.push({ id: 1, datum: "2026-12-01", bron: "moeilijk", soort: "toetsen", lessen: [1, 2, 3, 4], letters: ["s", "l"], geplandMin: 5, actiefMs: 300_000, af: true, toetsen: { s: { aantal: 30, fouten: 9 }, l: { aantal: 30, fouten: 6 } } });
    const { app, scherm, typ } = startBeurt(v, { bron: "moeilijk", soort: "toetsen" });
    scherm.opToets?.(toets("Enter"));
    typ(400, 1000);
    expect(app.voortgang.beurten[1].letters).toEqual(["s", "l"]);
    expect(app.voortgang.beurten[1].toetsen.s.fouten).toBe(0);
    expect(wortel.querySelector(".oefenslot-beter")?.textContent).toBe("De s en de l gingen al beter dan vorige keer.");
    // Twee dagen geoefend deze week (1 en 2 december): twee bolletjes.
    expect(wortel.querySelectorAll(".week-bolletje.vol").length).toBe(2);
  });
});

describe("de kaart 'Mijn moeilijke letters' en een beurt (docs/beslissingen.md, punt 53)", () => {
  afterEach(() => localStorage.clear());

  it("een beurt hoort in de metingen bij de laatste les die het kind deed, niet bij de gekozen les", () => {
    const { app, scherm, typ } = startBeurt(gedaanTot(6), { bron: "les", les: 2, soort: "woorden" });
    scherm.opToets?.(toets("Enter"));
    typ(30, 500);
    expect(app.voortgang.metingen).toHaveLength(1);
    expect(app.voortgang.metingen[0]).toMatchObject({ blok: "oefenen", les: 6 });
  });

  it("'Mijn oefening van vandaag' werkt de kaart bij; een andere keuze leest de kaart zoals ze is", () => {
    bewaarVoortgang(metMoeilijkeS(gedaanTot(6)));
    const app = new App(wortel);
    expect(kaartLetters(app.voortgang)).toEqual([]);
    // "Alle letters": de kaart is nog leeg en blijft leeg
    app.naarOefenbeurt({ ...standaardKeuze(), bron: "alles" });
    expect(kaartLetters(app.voortgang)).toEqual([]);
    expect(leesVoortgang().moeilijkeKaart).toEqual([]);
    // "Mijn oefening van vandaag": de kaart wordt bijgewerkt en bewaard
    app.naarOefenbeurt({ ...standaardKeuze(), bron: "vandaag" });
    expect(kaartLetters(app.voortgang)).toEqual(["s", "l"]);
    expect(leesVoortgang().moeilijkeKaart.map((k) => k.letter)).toEqual(["s", "l"]);
    expect(leesVoortgang().moeilijkLogboek).toHaveLength(1);
  });

  it("na een rustpunt (gerichte letters) verandert de kaart niet", () => {
    bewaarVoortgang(metMoeilijkeS(gedaanTot(6)));
    const app = new App(wortel);
    app.naarOefenLetters(["d", "k"]);
    expect(kaartLetters(app.voortgang)).toEqual([]);
  });
});

describe("'Extra' bij een les telt ook als beurt", () => {
  it("tot het einde gedaan: een beurt die af is; gestopt: een beurt die niet af is", () => {
    const app = maakApp(gedaanTot(1));
    let scherm = lesScherm(app as never, LESSEN[1], wortel, { extra: true });
    // Tien kaarten en vier regels.
    for (let i = 0; i < 400 && !wortel.querySelector(".blok-extra-einde"); i++) {
      vi.advanceTimersByTime(500);
      scherm.opToets?.(toets(verwacht()!));
    }
    expect(wortel.querySelector(".blok-extra-einde")).not.toBeNull();
    scherm.opruimen?.();
    expect(app.voortgang.beurten).toHaveLength(1);
    expect(app.voortgang.beurten[0]).toMatchObject({ bron: "extra", lessen: [1], af: true, datum: "2026-12-02" });
    expect(app.voortgang.beurten[0].actiefMs).toBeGreaterThan(0);

    wortel.replaceChildren();
    scherm = lesScherm(app as never, LESSEN[1], wortel, { extra: true });
    vi.advanceTimersByTime(500);
    scherm.opToets?.(toets(verwacht()!));
    scherm.opruimen?.();
    expect(app.voortgang.beurten).toHaveLength(2);
    expect(app.voortgang.beurten[1].af).toBe(false);
  });

  it("een gewone les is geen beurt, en zet de lesdag de eerste keer", () => {
    const app = maakApp(nieuweVoortgang());
    const scherm = lesScherm(app as never, LESSEN[0], wortel);
    scherm.opToets?.(toets("Enter"));
    scherm.opruimen?.();
    expect(app.voortgang.beurten).toHaveLength(0);
    expect(app.voortgang.lessen["0"].eersteDag).toBe("2026-12-02");
  });
});
