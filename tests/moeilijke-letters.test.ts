// "Mijn moeilijke letters": de regel en de kaart (projectdocumenten 74 tot 77;
// docs/beslissingen.md, punt 53). Zonder scherm.
//
// Eerst de regel met uitgetelde metingen, dan de zes tests van document 77 met
// nagespeelde kinderen. Het toeval is vast (mulberry32): de tests geven altijd
// hetzelfde.

import { describe, expect, it } from "vitest";
import { LESSEN } from "../src/content";
import type { Les } from "../src/content/types";
import { OEFENEN } from "../src/logica/instellingen";
import type { PogingMeting, ToetsMeting } from "../src/logica/metingen";
import { kaartLetters, moeilijkeLetters, werkKaartBij } from "../src/logica/moeilijk";
import { geleerdeLetters } from "../src/logica/oefenen";
import { bewaarVoortgang, leesVoortgang, SLEUTEL, zetOm, type Opslag } from "../src/logica/opslag";
import type { Toeval } from "../src/logica/reeksen";
import { nieuweVoortgang, type Voortgang } from "../src/logica/voortgang";

function toeval(zaad: number): Toeval {
  let a = zaad;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const tot = (n: number): Les[] => LESSEN.filter((l) => l.id >= 1 && l.id <= n);
const nieuwIn = (letter: string) => LESSEN.find((l) => l.nieuweToetsen.includes(letter))!.id;
const dag = (n: number) => new Date(2026, 11, 1 + n, 9, 0, 0);

// ---------- de regel, met uitgetelde metingen ----------

type M = [aantal: number, fouten: number, verkeerd?: Record<string, number>, tijdMs?: number];

/**
 * Een poging van les `les`: per letter aantal, fouten, wat het kind dan typte
 * en de tijd. Met `basis`: alle andere letters tot en met les 4 elk 40 keer,
 * 1 fout, 400 ms.
 */
function poging(v: Voortgang, les: number, letters: Record<string, M>, basis = true): void {
  const toetsen: Record<string, ToetsMeting> = {};
  const zet = (x: string, [aantal, fouten, verkeerd = {}, tijdMs = 400]: M) =>
    (toetsen[x] = { aantal, fouten, verkeerd, tijdMediaanMs: tijdMs, tijdMetingen: Math.max(0, aantal - fouten - 5), langePauzes: 0 });
  if (basis) for (const x of geleerdeLetters(tot(4))) zet(x, [40, 1]);
  for (const [x, m] of Object.entries(letters)) zet(x, m);
  v.metingen.push({ les, blok: "extra", datum: "2026-12-03T10:00:00", posities: 300, meteenJuist: 280, toetsen });
}

/** De regel voor een kind dat les 1 tot `n` deed. */
const regel = (v: Voortgang, n: number, opKaart: string[] = []) => moeilijkeLetters(v, LESSEN, geleerdeLetters(tot(n)), opKaart);

describe("de regel: de laatste 40 keer, alleen fouten", () => {
  it("geen metingen: geen moeilijke letters", () => {
    expect(regel(nieuweVoortgang(), 6)).toEqual([]);
  });

  it("de getallen staan in het instellingenbestand", () => {
    expect(OEFENEN).toMatchObject({ venster: 40, genoegGezien: 30, foutenErop: 7, factorErop: 2, foutenBlijven: 5, factorBlijven: 1.3, leerfaseLessen: 2, maxMoeilijk: 2, maxLogboek: 100 });
  });

  it("op de kaart komen: minstens 7 fouten in het venster, en minstens dubbel het eigen gemiddelde", () => {
    const v = nieuweVoortgang();
    poging(v, 6, { s: [40, 7, { a: 7 }] });
    expect(regel(v, 6)).toEqual(["s"]);
    const w = nieuweVoortgang();
    poging(w, 6, { s: [40, 6, { a: 6 }] });
    expect(regel(w, 6)).toEqual([]);
  });

  it("te weinig gevraagd (minder dan 30 keer in het venster): geen oordeel, hoeveel fouten ook", () => {
    const v = nieuweVoortgang();
    poging(v, 6, { s: [OEFENEN.genoegGezien - 1, 15, { a: 15 }] });
    expect(regel(v, 6)).toEqual([]);
    expect(regel(v, 6, ["s"])).toEqual([]); // ook niet om te blijven
    const w = nieuweVoortgang();
    poging(w, 6, { s: [OEFENEN.genoegGezien, 15, { a: 15 }] });
    expect(regel(w, 6)).toEqual(["s"]);
  });

  it("traag maar juist: de tijd beslist niet mee", () => {
    const v = nieuweVoortgang();
    poging(v, 6, { k: [40, 1, {}, 1500] });
    expect(regel(v, 6)).toEqual([]);
  });

  it("niet dubbel het eigen gemiddelde: geen moeilijke letter, ook al zijn het veel fouten", () => {
    const v = nieuweVoortgang();
    // Alle letters 5 fouten op 40, de s 8: dat is minder dan dubbel het gemiddelde.
    poging(v, 6, Object.fromEntries([...geleerdeLetters(tot(4)).map((x) => [x, [40, 5] as M]), ["s", [40, 8] as M]]));
    expect(regel(v, 6)).toEqual([]);
  });

  it("het venster is de laatste 40 keer, over de pogingen heen; wat ouder is, telt niet", () => {
    const v = nieuweVoortgang();
    poging(v, 6, { s: [40, 20] }); // lang geleden: veel fouten
    for (let i = 0; i < 4; i++) poging(v, 6, { s: [10, 0] }); // daarna 40 keer zonder fout
    expect(regel(v, 6)).toEqual([]);
    // 10 keer minder goed gegaan: 30 van de oude 40 tellen nog mee, met 15 van de 20 fouten
    const w = nieuweVoortgang();
    poging(w, 6, { s: [40, 20] });
    poging(w, 6, { s: [10, 0] });
    expect(regel(w, 6)).toEqual(["s"]);
  });

  it("de oudste poging telt voor een deel mee: de fouten naar verhouding", () => {
    // 80 keer gevraagd, 12 fouten: de laatste 40 keer zijn dat er 6. Te weinig.
    const v = nieuweVoortgang();
    poging(v, 6, { s: [80, 12] });
    expect(regel(v, 6)).toEqual([]);
    // 80 keer, 14 fouten: 7 op de laatste 40.
    const w = nieuweVoortgang();
    poging(w, 6, { s: [80, 14] });
    expect(regel(w, 6)).toEqual(["s"]);
  });

  it("hoogstens twee, de zwakste eerst", () => {
    const v = nieuweVoortgang();
    poging(v, 6, { d: [40, 8, { x: 8 }], e: [40, 14, { x: 14 }], i: [40, 10, { x: 10 }] });
    expect(regel(v, 6)).toEqual(["e", "i"]);
  });

  it("een letter: typt het kind daar het vaakst haar spiegelletter, dan komt die erbij", () => {
    const v = nieuweVoortgang();
    poging(v, 6, { s: [40, 10, { l: 8, d: 2 }], l: [40, 1] });
    expect(regel(v, 6)).toEqual(["s", "l"]);
    // typt het kind vooral de buur, dan blijft het bij een letter
    const w = nieuweVoortgang();
    poging(w, 6, { s: [40, 10, { d: 8, l: 2 }] });
    expect(regel(w, 6)).toEqual(["s"]);
  });

  it("twee moeilijke letters: de spiegelletter komt er niet bij", () => {
    const v = nieuweVoortgang();
    poging(v, 6, { s: [40, 12, { l: 12 }], e: [40, 9, { x: 9 }], l: [40, 1] });
    expect(regel(v, 6)).toEqual(["s", "e"]);
  });

  it("een letter die nog niet geleerd is, telt niet mee", () => {
    const v = nieuweVoortgang();
    poging(v, 6, { n: [40, 20], s: [40, 10, { n: 10 }] });
    expect(regel(v, 6)).toEqual(["s"]);
  });
});

describe("de eerste twee lessen van een letter tellen niet mee", () => {
  it("de letters van les 4 tellen vanaf de pogingen van les 6", () => {
    expect(nieuwIn("s")).toBe(4);
    for (const les of [4, 5]) {
      const v = nieuweVoortgang();
      poging(v, les, { s: [40, 20] });
      expect(regel(v, 6), `een poging van les ${les}`).toEqual([]);
    }
    const v = nieuweVoortgang();
    poging(v, 6, { s: [40, 20] });
    expect(regel(v, 6)).toEqual(["s"]);
  });

  it("de fouten uit die twee lessen zitten ook later niet in het venster", () => {
    const v = nieuweVoortgang();
    poging(v, 4, { s: [40, 20] });
    poging(v, 5, { s: [40, 20] });
    poging(v, 6, { s: [30, 1] });
    // in het venster zitten alleen de 30 keer van les 6
    expect(regel(v, 6)).toEqual([]);
  });

  it("elke letter is in een les nieuw: zo weet de regel vanaf welke les ze meetelt", () => {
    for (const letter of geleerdeLetters(tot(16))) expect(LESSEN.some((l) => l.nieuweToetsen.includes(letter)), letter).toBe(true);
  });

  it("gevolg: de komma en de punt (les 15) tellen nooit mee, want er is geen les 17", () => {
    const v = nieuweVoortgang();
    poging(v, 16, { ",": [40, 20], ".": [40, 20] });
    expect(moeilijkeLetters(v, LESSEN, geleerdeLetters(tot(16)))).toEqual([]);
  });

  it("een poging van een onbekende les telt niet mee", () => {
    const v = nieuweVoortgang();
    poging(v, 99, { s: [40, 20] });
    expect(regel(v, 6)).toEqual([]);
  });
});

describe("op de kaart blijven", () => {
  it("een letter op de kaart blijft met minstens 5 fouten en minstens 1,3 keer het gemiddelde; een nieuwe komt er zo niet op", () => {
    const v = nieuweVoortgang();
    poging(v, 6, { s: [40, 5, { a: 5 }] });
    expect(regel(v, 6)).toEqual([]);
    expect(regel(v, 6, ["s"])).toEqual(["s"]);
    const w = nieuweVoortgang();
    poging(w, 6, { s: [40, 4, { a: 4 }] });
    expect(regel(w, 6, ["s"])).toEqual([]);
  });

  it("eerst de letters die blijven, dan de nieuwe", () => {
    const v = nieuweVoortgang();
    // d en k staan op de kaart en blijven (6 fouten); de e is zwakker, maar er is geen plaats
    poging(v, 6, { d: [40, 6, { x: 6 }], k: [40, 6, { x: 6 }], e: [40, 14, { x: 14 }] });
    expect(regel(v, 6, ["d", "k"])).toEqual(["d", "k"]);
    // staat alleen de d op de kaart, dan komt de e erbij; de zwakste staat vooraan
    expect(regel(v, 6, ["d"])).toEqual(["e", "d"]);
  });
});

describe("de kaart en het logboek", () => {
  const letters6 = geleerdeLetters(tot(6));

  it("de kaart onthoudt sinds wanneer een letter erop staat, en houdt die datum", () => {
    const v = nieuweVoortgang();
    poging(v, 6, { s: [40, 10, { a: 10 }] });
    expect(werkKaartBij(v, LESSEN, letters6, dag(2))).toBe(true);
    expect(v.moeilijkeKaart).toEqual([{ letter: "s", sinds: "2026-12-03" }]);
    poging(v, 6, { s: [10, 2, { a: 2 }] });
    werkKaartBij(v, LESSEN, letters6, dag(5));
    expect(v.moeilijkeKaart).toEqual([{ letter: "s", sinds: "2026-12-03" }]);
    expect(kaartLetters(v)).toEqual(["s"]);
  });

  it("twee keer na elkaar bijwerken geeft hetzelfde, en geen tweede regel in het logboek", () => {
    const v = nieuweVoortgang();
    poging(v, 6, { s: [40, 10, { l: 10 }], e: [40, 5, { x: 5 }] });
    werkKaartBij(v, LESSEN, letters6, dag(2));
    const eerst = JSON.stringify([v.moeilijkeKaart, v.moeilijkLogboek]);
    expect(kaartLetters(v)).toEqual(["s", "l"]);
    expect(werkKaartBij(v, LESSEN, letters6, dag(3))).toBe(false);
    expect(werkKaartBij(v, LESSEN, letters6, dag(4))).toBe(false);
    expect(JSON.stringify([v.moeilijkeKaart, v.moeilijkLogboek])).toBe(eerst);
  });

  it("de letters lezen verandert de kaart niet", () => {
    const v = nieuweVoortgang();
    poging(v, 6, { s: [40, 10, { a: 10 }] });
    expect(regel(v, 6)).toEqual(["s"]);
    expect(kaartLetters(v)).toEqual([]);
    expect(v.moeilijkLogboek).toEqual([]);
  });

  it("de spiegelletter staat erbij, maar blijft niet uit zichzelf", () => {
    const v = nieuweVoortgang();
    poging(v, 6, { s: [40, 10, { l: 10 }], l: [40, 6, { x: 6 }] });
    werkKaartBij(v, LESSEN, letters6, dag(2));
    expect(v.moeilijkeKaart).toEqual([
      { letter: "s", sinds: "2026-12-03" },
      { letter: "l", sinds: "2026-12-03", spiegel: true },
    ]);
    // de s gaat goed (40 keer zonder fout): de l heeft 6 fouten, genoeg om te blijven voor wie er zelf op stond, maar niet voor een spiegelletter
    for (let i = 0; i < 4; i++) poging(v, 6, { s: [10, 0] }, false);
    werkKaartBij(v, LESSEN, letters6, dag(3));
    expect(v.moeilijkeKaart).toEqual([]);
  });

  it("het logboek krijgt een regel als er andere letters op de kaart staan, ook als de kaart leeg wordt", () => {
    const v = nieuweVoortgang();
    werkKaartBij(v, LESSEN, letters6, dag(1));
    expect(v.moeilijkLogboek).toEqual([]); // leeg blijft leeg: geen regel
    poging(v, 6, { s: [40, 10, { a: 10 }] });
    werkKaartBij(v, LESSEN, letters6, dag(2));
    for (let i = 0; i < 4; i++) poging(v, 6, { s: [10, 0] });
    werkKaartBij(v, LESSEN, letters6, dag(6));
    expect(v.moeilijkLogboek).toEqual([
      { datum: "2026-12-03T09:00:00", letters: ["s"] },
      { datum: "2026-12-07T09:00:00", letters: [] },
    ]);
  });

  it("het logboek houdt hoogstens de laatste 100 regels", () => {
    const v = nieuweVoortgang();
    for (let i = 0; i < 2 * OEFENEN.maxLogboek + 10; i++) {
      // om de beurt een zwakke s en 40 keer zonder fout
      if (i % 2 === 0) poging(v, 6, { s: [40, 10, { a: 10 }] });
      else poging(v, 6, { s: [40, 0] });
      werkKaartBij(v, LESSEN, letters6, dag(i));
    }
    expect(v.moeilijkLogboek).toHaveLength(OEFENEN.maxLogboek);
    expect(v.moeilijkLogboek[OEFENEN.maxLogboek - 1].letters).toEqual([]);
  });
});

// ---------- nagespeelde kinderen ----------

interface Kind {
  /** de kans op een fout bij deze letter; `sinds`: hoeveel lessen geleden de letter nieuw was (0: in deze les) */
  fout(letter: string, sinds: number, les: number): number;
  /** wat het kind typt als het fout gaat */
  verkeerd(letter: string, geleerd: string[], rnd: Toeval): string;
  /** de tijd per aanslag bij deze letter, in ms (standaard 400) */
  tijd?(letter: string): number;
}

/** Een gewoon kind: 4% fouten, bij een nieuwe letter 12% in haar eigen les en 8% in de les erna. */
const gewoon: Kind = {
  fout: (_letter, sinds) => (sinds === 0 ? 0.12 : sinds === 1 ? 0.08 : 0.04),
  verkeerd: (letter, geleerd, rnd) => {
    const andere = geleerd.filter((x) => x !== letter);
    return andere[Math.floor(rnd() * andere.length)] ?? "x";
  },
};

/** De tekst van een stuk van een les: drie kwart uit de les zelf, de rest uit vroegere lessen. */
function tekst(les: Les, tekens: number, rnd: Toeval): string {
  const eigen = [...les.groepjes, ...les.woorden, ...les.zinnen];
  const vroeger = LESSEN.filter((l) => l.id >= 1 && l.id < les.id).flatMap((l) => [...l.groepjes, ...l.woorden]);
  let uit = "";
  while (uit.length < tekens) {
    const bron = vroeger.length > 0 && (eigen.length === 0 || rnd() < 0.25) ? vroeger : eigen;
    uit += `${bron[Math.floor(rnd() * bron.length)]} `;
  }
  return uit;
}

/** Het kind typt een stuk: een poging in de metingen, met het blok en de les erbij. */
function typ(v: Voortgang, kind: Kind, les: Les, blok: string, tekens: number, rnd: Toeval, moment: Date): void {
  const geleerd = geleerdeLetters(tot(les.id));
  const toetsen: Record<string, ToetsMeting> = {};
  let posities = 0;
  let meteenJuist = 0;
  for (const teken of tekst(les, tekens, rnd).toLowerCase()) {
    if (!geleerd.includes(teken)) continue;
    const m = (toetsen[teken] ??= { aantal: 0, fouten: 0, verkeerd: {}, tijdMediaanMs: kind.tijd?.(teken) ?? 400, tijdMetingen: 0, langePauzes: 0 });
    m.aantal++;
    m.tijdMetingen++;
    posities++;
    if (rnd() < kind.fout(teken, les.id - nieuwIn(teken), les.id)) {
      m.fouten++;
      const getypt = kind.verkeerd(teken, geleerd, rnd);
      m.verkeerd[getypt] = (m.verkeerd[getypt] ?? 0) + 1;
    } else meteenJuist++;
  }
  const twee = (n: number) => String(n).padStart(2, "0");
  const datum = `${moment.getFullYear()}-${twee(moment.getMonth() + 1)}-${twee(moment.getDate())}T09:00:00`;
  v.metingen.push({ les: les.id, blok, datum, posities, meteenJuist, toetsen } satisfies PogingMeting);
}

interface Stand {
  les: number;
  kaart: string[];
}

/**
 * Een kind doet les 1 tot `totLes`: per les vier oefenregels, een spel en de
 * eindoefening, en met `oefent` ook een beurt op de oefenpagina. Na elke les
 * opent het de oefenpagina: de kaart wordt bijgewerkt.
 */
function speel(kind: Kind, zaad: number, totLes: number, oefent = false, naLes?: (les: Les, v: Voortgang, rnd: Toeval) => void): { v: Voortgang; standen: Stand[] } {
  const rnd = toeval(zaad);
  const v = nieuweVoortgang();
  const standen: Stand[] = [];
  for (const les of tot(totLes)) {
    for (let i = 0; i < 4; i++) typ(v, kind, les, "reeks", 45, rnd, dag(les.id * 7));
    typ(v, kind, les, "spel", 70, rnd, dag(les.id * 7));
    typ(v, kind, les, "eindoefening", 70, rnd, dag(les.id * 7));
    if (oefent) typ(v, kind, les, "oefenen", 350, rnd, dag(les.id * 7 + 2));
    werkKaartBij(v, LESSEN, geleerdeLetters(tot(les.id)), dag(les.id * 7 + 3));
    standen.push({ les: les.id, kaart: kaartLetters(v) });
    naLes?.(les, v, rnd);
  }
  return { v, standen };
}

const ZADEN = Array.from({ length: 40 }, (_, i) => 1000 + i);
const deel = (n: number, totaal: number) => (totaal === 0 ? 0 : n / totaal);

describe("nagespeelde kinderen (document 77, tests 1 tot 5)", () => {
  it("1. een kind dat f en j vaak verwisselt: na een paar lessen staan f en j op de kaart, en ze blijven er", () => {
    const wisselt: Kind = {
      fout: (letter, sinds, les) => (letter === "f" || letter === "j" ? 0.2 : gewoon.fout(letter, sinds, les)),
      verkeerd: (letter, geleerd, rnd) => (letter === "f" ? "j" : letter === "j" ? "f" : gewoon.verkeerd(letter, geleerd, rnd)),
    };
    for (const oefent of [false, true]) {
      let metBeide = 0;
      let lessen = 0;
      let opHetEinde = 0;
      let wissels = 0;
      for (const zaad of ZADEN) {
        const { v, standen } = speel(wisselt, zaad, 13, oefent);
        for (const s of standen.filter((x) => x.les >= 7)) {
          lessen++;
          if (s.kaart.includes("f") && s.kaart.includes("j")) metBeide++;
        }
        if (["f", "j"].every((x) => standen[standen.length - 1].kaart.includes(x))) opHetEinde++;
        wissels += v.moeilijkLogboek.length;
        // f en j zijn nieuw in les 1: in les 1 en 2 staan ze nooit op de kaart
        expect(standen.filter((s) => s.les <= 2).every((s) => s.kaart.length === 0)).toBe(true);
      }
      // Gemeten met deze 40 kinderen: f en j samen op de kaart in 93% (alleen de lessen) en 98% (met de
      // oefenpagina) van de lessen vanaf les 7, op het einde bij 90% en 100%, en de kaart wisselt ongeveer 1,2 keer.
      expect(deel(metBeide, lessen), `oefent: ${oefent}`).toBeGreaterThanOrEqual(0.85);
      expect(deel(opHetEinde, ZADEN.length), `oefent: ${oefent}`).toBeGreaterThanOrEqual(0.8);
      expect(wissels / ZADEN.length, `oefent: ${oefent}`).toBeLessThanOrEqual(2);
    }
  });

  it("2. een kind zonder zwakke letter: de letters van de laatste twee lessen staan nooit op de kaart", () => {
    for (const oefent of [false, true]) {
      let metKaart = 0;
      let lessen = 0;
      let wissels = 0;
      for (const zaad of ZADEN) {
        const { v, standen } = speel(gewoon, zaad, 16, oefent);
        for (const s of standen) {
          lessen++;
          if (s.kaart.length > 0) metKaart++;
          for (const letter of s.kaart) expect(nieuwIn(letter), `zaad ${zaad}, les ${s.les}, de ${letter}`).toBeLessThanOrEqual(s.les - 2);
        }
        wissels += v.moeilijkLogboek.length;
      }
      // Gemeten: in 1,1% (alleen de lessen) en 0,3% (met de oefenpagina) van de lessen staat er toch een letter.
      expect(deel(metKaart, lessen), `oefent: ${oefent}`).toBeLessThanOrEqual(0.05);
      expect(wissels / ZADEN.length, `oefent: ${oefent}`).toBeLessThanOrEqual(0.5);
    }
  });

  it("3. een letter die eerst zwak was en daarna goed gaat: ze verdwijnt van de kaart, en niet bij de eerste goede oefening", () => {
    // De s gaat tot en met les 9 een keer op vijf fout, vanaf les 10 zoals de andere letters.
    const wordtBeter: Kind = {
      fout: (letter, sinds, les) => (letter === "s" && les <= 9 ? 0.2 : gewoon.fout(letter, sinds, les)),
      verkeerd: gewoon.verkeerd,
    };
    let opKaart = 0;
    let naEenGoede = 0;
    let opHetEinde = 0;
    for (const zaad of ZADEN) {
      let stond = false;
      const { standen } = speel(wordtBeter, zaad, 13, false, (les, v, rnd) => {
        if (les.id !== 9 || !kaartLetters(v).includes("s")) return;
        stond = true;
        opKaart++;
        // een eerste goede oefening: een korte beurt waarin de s niet meer fout gaat
        typ(v, gewoon, les, "extra", 60, rnd, dag(les.id * 7 + 4));
        werkKaartBij(v, LESSEN, geleerdeLetters(tot(les.id)), dag(les.id * 7 + 4));
        if (kaartLetters(v).includes("s")) naEenGoede++;
      });
      if (stond && standen[standen.length - 1].kaart.includes("s")) opHetEinde++;
    }
    // Gemeten: bij 31 van de 40 kinderen stond de s na les 9 op de kaart. Bij alle 31 staat ze er nog na
    // een eerste goede oefening, en bij geen enkel na les 13.
    expect(opKaart).toBeGreaterThanOrEqual(20);
    expect(naEenGoede).toBe(opKaart);
    expect(opHetEinde).toBe(0);
  });

  it("4. een letter die te weinig gevraagd is: geen oordeel", () => {
    // De q gaat een keer op drie fout, maar komt in de teksten bijna niet voor.
    const zwakkeQ: Kind = { fout: (letter, sinds, les) => (letter === "q" ? 0.33 : gewoon.fout(letter, sinds, les)), verkeerd: gewoon.verkeerd };
    const vanaf = nieuwIn("q") + OEFENEN.leerfaseLessen;
    let gevonden = 0;
    let teWeinig = 0;
    for (const zaad of ZADEN) {
      const rnd = toeval(zaad);
      const v = nieuweVoortgang();
      for (const les of tot(13)) {
        for (let i = 0; i < 6; i++) typ(v, zwakkeQ, les, "reeks", 55, rnd, dag(les.id * 7));
        werkKaartBij(v, LESSEN, geleerdeLetters(tot(les.id)), dag(les.id * 7 + 3));
        const gevraagd = v.metingen.filter((m) => m.les >= vanaf).reduce((n, m) => n + (m.toetsen.q?.aantal ?? 0), 0);
        if (gevraagd < OEFENEN.genoegGezien) {
          teWeinig++;
          expect(kaartLetters(v), `zaad ${zaad}, les ${les.id}: de q is ${gevraagd} keer gevraagd`).not.toContain("q");
        } else if (kaartLetters(v).includes("q")) gevonden++;
      }
    }
    // Gemeten: de q wordt in deze lessen nooit 30 keer gevraagd na haar eerste twee lessen. De regel ziet ze niet
    // (document 75, V2): dat is een bekende grens, geen fout.
    expect(teWeinig).toBeGreaterThan(0);
    expect(gevonden).toBe(0);
  });

  it("5. een trage letter zonder fouten: niet op de kaart", () => {
    // De k gaat drie keer trager dan de andere letters, maar nooit fout.
    const trageK: Kind = { fout: (letter, sinds, les) => (letter === "k" ? 0 : gewoon.fout(letter, sinds, les)), verkeerd: gewoon.verkeerd, tijd: (letter) => (letter === "k" ? 1200 : 400) };
    for (const zaad of ZADEN) {
      for (const oefent of [false, true]) {
        const { standen } = speel(trageK, zaad, 13, oefent);
        expect(standen.every((s) => !s.kaart.includes("k")), `zaad ${zaad}`).toBe(true);
      }
    }
  });
});

describe("opslaan en opnieuw lezen (document 77, test 6)", () => {
  function geheugen(): Opslag & { data: Map<string, string> } {
    const data = new Map<string, string>();
    return { data, getItem: (k) => data.get(k) ?? null, setItem: (k, w) => void data.set(k, w), removeItem: (k) => void data.delete(k) };
  }

  it("de kaart en het logboek overleven opslaan en opnieuw lezen", () => {
    const v = nieuweVoortgang();
    poging(v, 6, { s: [40, 10, { l: 10 }] });
    werkKaartBij(v, LESSEN, geleerdeLetters(tot(6)), dag(2));
    const opslag = geheugen();
    bewaarVoortgang(v, opslag);
    const terug = leesVoortgang(opslag);
    expect(terug.moeilijkeKaart).toEqual([
      { letter: "s", sinds: "2026-12-03" },
      { letter: "l", sinds: "2026-12-03", spiegel: true },
    ]);
    expect(terug.moeilijkLogboek).toEqual([{ datum: "2026-12-03T09:00:00", letters: ["s", "l"] }]);
    // en de kaart doet verder waar ze was: opnieuw bijwerken verandert niets
    expect(werkKaartBij(terug, LESSEN, geleerdeLetters(tot(6)), dag(3))).toBe(false);
  });

  it("een oude voortgang zonder kaart blijft werken: de kaart begint leeg", () => {
    const v = nieuweVoortgang();
    poging(v, 6, { s: [40, 10, { a: 10 }] });
    const oud = JSON.parse(JSON.stringify(v)) as Record<string, unknown>;
    delete oud.moeilijkeKaart;
    delete oud.moeilijkLogboek;
    const opslag = geheugen();
    opslag.setItem(SLEUTEL, JSON.stringify(oud));
    const terug = leesVoortgang(opslag);
    expect(terug.moeilijkeKaart).toEqual([]);
    expect(terug.moeilijkLogboek).toEqual([]);
    expect(terug.metingen).toHaveLength(1);
    werkKaartBij(terug, LESSEN, geleerdeLetters(tot(6)), dag(2));
    expect(kaartLetters(terug)).toEqual(["s"]);
  });

  it("een kapotte kaart of een kapot logboek wordt leeg, de rest blijft", () => {
    const v = nieuweVoortgang();
    const ruw = JSON.parse(JSON.stringify(v)) as Record<string, unknown>;
    ruw.moeilijkeKaart = [{ letter: "s" }, "x", { letter: "l", sinds: "gisteren" }, { letter: "e", sinds: "2026-12-01" }, { letter: "e", sinds: "2026-12-02" }];
    ruw.moeilijkLogboek = [{ datum: "2026-12-01T09:00:00", letters: ["e", 3] }, { letters: ["s"] }, 7];
    const terug = zetOm(ruw);
    expect(terug.moeilijkeKaart).toEqual([{ letter: "e", sinds: "2026-12-01" }]);
    expect(terug.moeilijkLogboek).toEqual([{ datum: "2026-12-01T09:00:00", letters: ["e"] }]);
  });
});
