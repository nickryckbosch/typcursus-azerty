// @vitest-environment jsdom
//
// Het verhaal (proef; projectdocument 39, V6 tot V9): de logica van de
// hoofdstukken en de machines, en de regel dat de klas er niets van ziet zolang
// de leerkracht de proef niet aanzette.

import { describe, expect, it } from "vitest";
import { LESSEN, VERHAAL } from "../src/content";
import type { Hoofdstuk } from "../src/content/types";
import { zetOm } from "../src/logica/opslag";
import {
  aantalStukjes,
  blokkenVan,
  hoofdstukAanDeBeurt,
  kostVel,
  lesVan,
  machineVan,
  markeerGelezen,
  markeerWakker,
  nieuweBeurt,
  NIVEAUS,
  staatVan,
  wakkerOp,
  woordenVoor,
  woordKlaar,
  type Niveau,
} from "../src/logica/verhaal";
import { lesVoortgang, nieuweVoortgang, VERSIE } from "../src/logica/voortgang";

const hoofdstuk = (id: number): Hoofdstuk => VERHAAL.hoofdstukken.find((h) => h.id === id)!;

/** Een vaste "toevalsgenerator", zodat een test altijd dezelfde woorden krijgt. */
function vastToeval(zaad = 7): () => number {
  let x = zaad;
  return () => {
    x = (x * 16807) % 2147483647;
    return (x - 1) / 2147483646;
  };
}

describe("de inhoud van het verhaal", () => {
  it("heeft zeven hoofdstukken, in volgorde, die opengaan na een les die steeds verder ligt", () => {
    expect(VERHAAL.hoofdstukken.map((h) => h.id)).toEqual([1, 2, 3, 4, 5, 6, 7]);
    const metInhoud = VERHAAL.hoofdstukken.filter((h) => staatVan(h, { ...nieuweVoortgang(), allesOpen: true }) !== "later");
    const naLes = metInhoud.map((h) => h.naLes);
    expect([...naLes].sort((a, b) => a - b)).toEqual(naLes);
  });

  it("hoofdstuk 1 is de strook van les 0: dezelfde prenten, niet nog eens overgeschreven", () => {
    const blokken = blokkenVan(hoofdstuk(1), VERHAAL, LESSEN);
    const inLes = LESSEN.find((l) => l.id === 0)!.online.filter((b) => b.type === "strip");
    expect(blokken).toEqual(inLes);
    expect(blokken.length).toBeGreaterThan(0);
  });

  it("een hoofdstuk met een machine eindigt met het spel, na de stroken", () => {
    const blokken = blokkenVan(hoofdstuk(3), VERHAAL, LESSEN);
    expect(blokken.map((b) => b.type)).toEqual(["strip", "strip", "machine"]);
    const strook = blokken[blokken.length - 2];
    expect(strook.type === "strip" && strook.prenten.some((p) => p.machine === "speurhond")).toBe(true);
  });

  it("elke tekst in een strook is kort (hoogstens 60 tekens) en er zijn hoogstens 2 tekstballonnen per prent", () => {
    for (const h of VERHAAL.hoofdstukken) {
      for (const strook of h.stroken ?? []) {
        expect(strook.prenten.length === 2 || strook.prenten.length === 3).toBe(true);
        for (const prent of strook.prenten) {
          expect((prent.ballonnen ?? []).length).toBeLessThanOrEqual(2);
          for (const tekst of [prent.vertel, ...(prent.ballonnen ?? []).map((b) => b.tekst)]) {
            if (tekst) expect(tekst.length).toBeLessThanOrEqual(60);
          }
          expect(prent.beschrijving.length).toBeGreaterThan(0);
        }
      }
    }
  });

  it("geen klemtoonaccenten in de teksten van het verhaal", () => {
    expect(JSON.stringify(VERHAAL)).not.toMatch(/[éáóúí]/);
  });
});

describe("welke hoofdstukken open zijn", () => {
  it("een hoofdstuk gaat open als zijn les tot het einde gedaan is", () => {
    const v = nieuweVoortgang();
    expect(staatVan(hoofdstuk(1), v)).toBe("dicht");
    lesVoortgang(v, 0).eindeBereikt = true;
    expect(staatVan(hoofdstuk(1), v)).toBe("nieuw");
    expect(staatVan(hoofdstuk(3), v)).toBe("dicht");
    markeerGelezen(v, 1);
    markeerGelezen(v, 1);
    expect(v.verhaal.gelezen).toEqual([1]);
    expect(staatVan(hoofdstuk(1), v)).toBe("gelezen");
  });

  it("een hoofdstuk zonder prenten staat er als 'komt later', ook als alles openstaat", () => {
    const v = { ...nieuweVoortgang(), allesOpen: true };
    expect(staatVan(hoofdstuk(2), v)).toBe("later");
    expect(staatVan(hoofdstuk(7), v)).toBe("later");
    expect(staatVan(hoofdstuk(3), v)).toBe("nieuw");
  });

  it("kiest het eerste nieuwe hoofdstuk, anders het laatste dat open is", () => {
    const v = { ...nieuweVoortgang(), allesOpen: true };
    expect(hoofdstukAanDeBeurt(VERHAAL, v)?.id).toBe(1);
    markeerGelezen(v, 1);
    expect(hoofdstukAanDeBeurt(VERHAAL, v)?.id).toBe(3);
    markeerGelezen(v, 3);
    expect(hoofdstukAanDeBeurt(VERHAAL, v)?.id).toBe(3);
    expect(hoofdstukAanDeBeurt(VERHAAL, nieuweVoortgang())).toBeUndefined();
  });
});

describe("de woorden van een machine", () => {
  const h3 = hoofdstuk(3);
  const les = lesVan(h3, LESSEN);

  it("gebruikt alleen letters die het kind al leerde, en echte woorden uit de lessen", () => {
    const geleerd = new Set(les.geleerdeToetsen);
    const uitLessen = new Set(LESSEN.filter((l) => l.id <= les.id).flatMap((l) => l.woorden ?? []));
    for (const niveau of [1, 2, 3] as Niveau[]) {
      const woorden = woordenVoor(niveau, LESSEN, les.id, vastToeval(niveau));
      expect(woorden.length).toBe(NIVEAUS[niveau].woorden);
      for (const w of woorden) {
        expect(uitLessen.has(w)).toBe(true);
        expect([...w].every((c) => geleerd.has(c))).toBe(true);
        expect(w).not.toContain(" ");
      }
    }
  });

  it("houdt zich aan de lengte van het niveau, en zet nooit twee keer hetzelfde woord na elkaar", () => {
    for (const niveau of [1, 2, 3] as Niveau[]) {
      for (let zaad = 1; zaad <= 20; zaad++) {
        const woorden = woordenVoor(niveau, LESSEN, les.id, vastToeval(zaad));
        for (const [i, w] of woorden.entries()) {
          expect(w.length).toBeGreaterThanOrEqual(NIVEAUS[niveau].minLengte);
          expect(w.length).toBeLessThanOrEqual(NIVEAUS[niveau].maxLengte);
          if (i > 0) expect(w).not.toBe(woorden[i - 1]);
        }
      }
    }
  });

  it("moeilijker is: langere woorden, minder papier", () => {
    expect(NIVEAUS[1].vellen).toBeGreaterThan(NIVEAUS[2].vellen);
    expect(NIVEAUS[2].vellen).toBeGreaterThan(NIVEAUS[3].vellen);
    expect(NIVEAUS[3].minLengte).toBeGreaterThan(NIVEAUS[1].minLengte);
    expect(NIVEAUS[3].toetsenbord).toBe(false);
  });

  it("geeft geen woorden als er nog geen zijn (les 1 en 2 hebben alleen letters)", () => {
    expect(woordenVoor(1, LESSEN, 2, vastToeval())).toEqual([]);
  });
});

describe("een beurt wekken", () => {
  it("elke fout kost een vel papier; is het papier op, dan slaapt de machine verder", () => {
    const beurt = nieuweBeurt(3, ["held", "kegel"]);
    expect(beurt.vellen).toBe(NIVEAUS[3].vellen);
    expect(kostVel(beurt)).toBe(false);
    expect(kostVel(beurt)).toBe(false);
    expect(kostVel(beurt)).toBe(true);
    expect(beurt.vellen).toBe(0);
  });

  it("de machine is wakker na het laatste woord", () => {
    const beurt = nieuweBeurt(1, ["ik", "je"]);
    expect(woordKlaar(beurt)).toBe(false);
    expect(woordKlaar(beurt)).toBe(true);
  });

  it("onthoudt het hoogste niveau, en telt een stukje van het lied per machine", () => {
    const v = nieuweVoortgang();
    expect(wakkerOp(v, "speurhond")).toBe(0);
    expect(aantalStukjes(v)).toBe(0);
    markeerWakker(v, "speurhond", 2);
    markeerWakker(v, "speurhond", 1);
    expect(wakkerOp(v, "speurhond")).toBe(2);
    expect(aantalStukjes(v)).toBe(1);
  });

  it("elke machine in een hoofdstuk met inhoud heeft haar zinnen en een prent", () => {
    for (const h of VERHAAL.hoofdstukken.filter((x) => (x.stroken?.length ?? 0) > 0 && x.machine)) {
      const m = machineVan(VERHAAL, h.machine);
      expect(m).toBeDefined();
      for (const zin of [m!.naam, m!.stil, m!.vraag, m!.slaapt, m!.wakker, m!.uitleg, m!.stukje, m!.slot, m!.verloren]) expect(zin.length).toBeGreaterThan(3);
    }
  });
});

describe("de voortgang van het verhaal bewaren", () => {
  it("oudere gegevens zonder verhaal: de proef staat uit en er is niets gelezen", () => {
    const v = zetOm({ versie: VERSIE, lessen: {}, instellingen: { voorlezen: true } });
    expect(v.instellingen.verhaalProef).toBe(false);
    expect(v.verhaal).toEqual({ gelezen: [], machines: {} });
  });

  it("leest de schakelaar, de gelezen hoofdstukken en de machines; kapotte waarden vallen weg", () => {
    const v = zetOm({
      versie: VERSIE,
      instellingen: { verhaalProef: true },
      verhaal: { gelezen: [1, 3, 3, "x", 2.5], machines: { speurhond: 2, kapot: 7, ook: "ja" } },
    });
    expect(v.instellingen.verhaalProef).toBe(true);
    expect(v.verhaal.gelezen).toEqual([1, 3]);
    expect(v.verhaal.machines).toEqual({ speurhond: 2 });
  });
});
