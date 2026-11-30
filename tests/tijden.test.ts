import { describe, expect, it } from "vitest";
import { ActieveTijd, bewaarTijd, leesTijden, MAX_TIJDEN, minSec, PAUZE_MS, Tijdmeter, tijdenVan, type BlokInfo } from "../src/logica/tijden";
import { bewaarVoortgang, leesVoortgang, zetOm, type Opslag } from "../src/logica/opslag";
import { nieuweVoortgang, VERSIE } from "../src/logica/voortgang";

/** Een klok die we zelf vooruit zetten. */
function klok(start = 1_700_000_000_000) {
  let nu = start;
  return { nu: () => nu, verder: (ms: number) => (nu += ms) };
}

const BLOKKEN: BlokInfo[] = [
  { type: "intro", titel: "Intro", geplandMin: 1 },
  { type: "reeks", titel: "Oefenregels", geplandMin: 3 },
  { type: "eindoefening", titel: "Eindoefening", geplandMin: 3 },
  { type: "afsluiter", titel: "Goed gedaan", geplandMin: 1 },
];

function geheugen(): Opslag {
  const data = new Map<string, string>();
  return { getItem: (k) => data.get(k) ?? null, setItem: (k, v) => void data.set(k, v), removeItem: (k) => void data.delete(k) };
}

describe("tijdmeter", () => {
  it("telt de tijd bij de stap die bezig was", () => {
    const k = klok();
    const m = new Tijdmeter(2, false, k.nu);
    m.start(BLOKKEN, 0);
    k.verder(20_000);
    m.naarBlok(1);
    k.verder(10_000);
    m.activiteit();
    k.verder(15_000);
    m.naarBlok(2);
    k.verder(30_000);
    m.naarBlok(3);
    const s = m.stand();
    expect(s.blokken.map((b) => b.actiefMs)).toEqual([20_000, 25_000, 30_000, 0]);
    expect(s.actiefMs).toBe(75_000);
    expect(s.stilMs).toBe(0);
    expect(s.totaalMs).toBe(75_000);
    expect(s.les).toBe(2);
    expect(s.extra).toBe(false);
    expect(s.vanafBlok).toBe(0);
  });

  it("een tussenpoos van meer dan een minuut telt als stil", () => {
    const k = klok();
    const m = new Tijdmeter(1, false, k.nu);
    m.start(BLOKKEN, 0);
    k.verder(10_000);
    m.naarBlok(1);
    k.verder(PAUZE_MS + 1);
    m.activiteit();
    k.verder(5_000);
    m.naarBlok(3);
    const s = m.stand();
    expect(s.blokken[1].actiefMs).toBe(5_000);
    expect(s.blokken[1].totaalMs).toBe(PAUZE_MS + 1 + 5_000);
    expect(s.actiefMs).toBe(15_000);
    expect(s.stilMs).toBe(PAUZE_MS + 1);
  });

  it("een tussenpoos van precies een minuut telt nog als actief", () => {
    const k = klok();
    const m = new Tijdmeter(1, false, k.nu);
    m.start(BLOKKEN, 1);
    k.verder(PAUZE_MS);
    m.naarBlok(3);
    expect(m.stand().actiefMs).toBe(PAUZE_MS);
  });

  it("de tijd in een verborgen tabblad telt als stil", () => {
    const k = klok();
    const m = new Tijdmeter(1, false, k.nu);
    m.start(BLOKKEN, 1);
    k.verder(5_000);
    m.zichtbaarheid(true);
    k.verder(20_000);
    m.zichtbaarheid(false);
    k.verder(5_000);
    m.naarBlok(3);
    const s = m.stand();
    expect(s.actiefMs).toBe(10_000);
    expect(s.stilMs).toBe(20_000);
  });

  it("het slotscherm telt niet mee in het totaal", () => {
    const k = klok();
    const m = new Tijdmeter(1, false, k.nu);
    m.start(BLOKKEN, 2);
    k.verder(30_000);
    m.naarBlok(3);
    k.verder(40_000);
    const s = m.stand();
    expect(s.actiefMs).toBe(30_000);
    expect(s.totaalMs).toBe(30_000);
    expect(s.blokken[3].actiefMs).toBe(40_000);
  });

  it("onthoudt bij welke stap het kind begon", () => {
    const k = klok();
    const m = new Tijdmeter(3, false, k.nu);
    m.start(BLOKKEN, 2);
    k.verder(1_000);
    const s = m.stand();
    expect(s.vanafBlok).toBe(2);
    expect(s.blokken[0].actiefMs).toBe(0);
    expect(s.blokken[1].actiefMs).toBe(0);
  });

  it("doet niets voor de start", () => {
    const k = klok();
    const m = new Tijdmeter(1, false, k.nu);
    m.activiteit();
    m.zichtbaarheid(true);
    expect(m.isGestart).toBe(false);
  });

  it("een nieuwe poging op de eindoefening telt mee bij de eindoefening", () => {
    const k = klok();
    const m = new Tijdmeter(1, false, k.nu);
    m.start(BLOKKEN, 2);
    k.verder(30_000);
    m.naarBlok(3);
    k.verder(5_000);
    m.naarBlok(2);
    k.verder(20_000);
    m.naarBlok(3);
    expect(m.stand().blokken[2].actiefMs).toBe(50_000);
  });
});

describe("tijden bewaren", () => {
  it("vervangt de stand van dezelfde doorloop in plaats van een tweede te maken", () => {
    const v = nieuweVoortgang();
    const k = klok();
    const m = new Tijdmeter(1, false, k.nu);
    m.start(BLOKKEN, 0);
    k.verder(10_000);
    m.naarBlok(3);
    bewaarTijd(v, m.stand());
    m.naarBlok(2);
    k.verder(10_000);
    m.naarBlok(3);
    bewaarTijd(v, m.stand());
    expect(v.tijden).toHaveLength(1);
    expect(v.tijden[0].actiefMs).toBe(20_000);
  });

  it("houdt hoogstens MAX_TIJDEN metingen bij, de oudste vallen weg", () => {
    const v = nieuweVoortgang();
    for (let i = 0; i < MAX_TIJDEN + 5; i++) {
      bewaarTijd(v, { id: i, les: 1, extra: false, datum: "", vanafBlok: 0, totaalMs: i, actiefMs: i, stilMs: 0, blokken: [] });
    }
    expect(v.tijden).toHaveLength(MAX_TIJDEN);
    expect(v.tijden[0].id).toBe(5);
  });

  it("houdt lessen en extra oefenen apart", () => {
    const v = nieuweVoortgang();
    bewaarTijd(v, { id: 1, les: 1, extra: false, datum: "", vanafBlok: 0, totaalMs: 0, actiefMs: 0, stilMs: 0, blokken: [] });
    bewaarTijd(v, { id: 1, les: 1, extra: true, datum: "", vanafBlok: 0, totaalMs: 0, actiefMs: 0, stilMs: 0, blokken: [] });
    bewaarTijd(v, { id: 2, les: 2, extra: false, datum: "", vanafBlok: 0, totaalMs: 0, actiefMs: 0, stilMs: 0, blokken: [] });
    expect(tijdenVan(v, 1, false)).toHaveLength(1);
    expect(tijdenVan(v, 1, true)).toHaveLength(1);
    expect(tijdenVan(v, 3, false)).toHaveLength(0);
  });

  it("bewaart en leest de tijden mee met de voortgang", () => {
    const o = geheugen();
    const v = nieuweVoortgang();
    bewaarTijd(v, { id: 7, les: 2, extra: false, datum: "2026-11-30", vanafBlok: 0, totaalMs: 900_000, actiefMs: 800_000, stilMs: 100_000, blokken: [{ type: "reeks", titel: "Oefenregels", geplandMin: 3, actiefMs: 200_000, totaalMs: 210_000 }] });
    bewaarVoortgang(v, o);
    expect(leesVoortgang(o).tijden).toEqual(v.tijden);
  });

  it("oudere gegevens zonder tijden geven een lege lijst, niets gaat verloren", () => {
    const v = zetOm({ versie: VERSIE, lessen: { "1": { afgewerkt: true, pogingen: 1, sterren: 3 } } });
    expect(v.tijden).toEqual([]);
    expect(v.lessen["1"].afgewerkt).toBe(true);
  });

  it("kapotte tijden vallen weg of worden 0", () => {
    const tijden = leesTijden([null, "x", { les: 1 }, { les: 2, actiefMs: -5, totaalMs: "veel", blokken: [null, { type: 3, actiefMs: 1000 }] }]);
    expect(tijden).toHaveLength(1);
    expect(tijden[0].les).toBe(2);
    expect(tijden[0].actiefMs).toBe(0);
    expect(tijden[0].totaalMs).toBe(0);
    expect(tijden[0].blokken).toEqual([{ type: "", titel: "", geplandMin: 0, actiefMs: 1000, totaalMs: 0 }]);
    expect(leesTijden("niets")).toEqual([]);
  });
});

describe("minSec", () => {
  it("schrijft minuten en seconden", () => {
    expect(minSec(0)).toBe("0:00");
    expect(minSec(75_000)).toBe("1:15");
    expect(minSec(605_400)).toBe("10:05");
  });
});

describe("de actieve tijd van een beurt op de oefenpagina", () => {
  it("loopt pas na de start", () => {
    const k = klok();
    const tijd = new ActieveTijd(k.nu);
    k.verder(30_000);
    tijd.moment();
    expect(tijd.isGestart).toBe(false);
    expect(tijd.actiefMs).toBe(0);
    tijd.start();
    k.verder(4000);
    tijd.moment();
    expect(tijd.actiefMs).toBe(4000);
  });

  it("telt alleen op een moment (een toets of een klik): er loopt geen klok", () => {
    const k = klok();
    const tijd = new ActieveTijd(k.nu);
    tijd.start();
    k.verder(10_000);
    expect(tijd.actiefMs).toBe(0);
    tijd.moment();
    expect(tijd.actiefMs).toBe(10_000);
  });

  it("een pauze van meer dan een minuut telt niet, een korte tussenpoos wel", () => {
    const k = klok();
    const tijd = new ActieveTijd(k.nu);
    tijd.start();
    k.verder(PAUZE_MS);
    tijd.moment();
    expect(tijd.actiefMs).toBe(PAUZE_MS);
    k.verder(PAUZE_MS + 1);
    tijd.moment();
    expect(tijd.actiefMs).toBe(PAUZE_MS);
  });

  it("de tijd dat het tabblad verborgen is, telt niet", () => {
    const k = klok();
    const tijd = new ActieveTijd(k.nu);
    tijd.start();
    k.verder(5000);
    tijd.zichtbaarheid(true);
    k.verder(20_000);
    tijd.zichtbaarheid(false);
    k.verder(3000);
    tijd.moment();
    expect(tijd.actiefMs).toBe(8000);
  });

  it("gaat nooit achteruit", () => {
    const k = klok();
    const tijd = new ActieveTijd(k.nu);
    tijd.start();
    let vorige = 0;
    for (const stap of [2000, 90_000, 500, 61_000, 59_000, 0]) {
      k.verder(stap);
      tijd.moment();
      expect(tijd.actiefMs).toBeGreaterThanOrEqual(vorige);
      vorige = tijd.actiefMs;
    }
    expect(vorige).toBe(61_500);
  });
});
