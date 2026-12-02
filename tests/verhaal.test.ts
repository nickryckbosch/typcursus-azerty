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
  STUKJES,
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

  it("een hoofdstuk met een machine: eerst de stroken, dan het spel, dan de slotstrook (naWekken)", () => {
    const blokken = blokkenVan(hoofdstuk(3), VERHAAL, LESSEN);
    expect(blokken.map((b) => b.type)).toEqual(["strip", "strip", "machine", "strip"]);
    for (const h of VERHAAL.hoofdstukken.filter((x) => x.machine)) {
      const types = blokkenVan(h, VERHAAL, LESSEN).map((b) => b.type);
      const spel = types.indexOf("machine");
      expect(types.filter((x) => x === "machine"), `hoofdstuk ${h.id}`).toHaveLength(1);
      // de strook voor het spel eindigt op het wek-vak van die machine
      const strook = blokkenVan(h, VERHAAL, LESSEN)[spel - 1];
      expect(strook.type === "strip" && strook.prenten.at(-1)?.machine, `hoofdstuk ${h.id}`).toBe(h.machine);
      // en na het spel komt er nog minstens een strook: wat de machine doet als ze wakker is
      expect(types.slice(spel + 1).length, `hoofdstuk ${h.id}`).toBeGreaterThan(0);
      expect(types.slice(spel + 1).every((x) => x === "strip")).toBe(true);
      // in de slotstrook staat geen wek-vak meer
      for (const s of h.naWekken ?? []) expect(s.prenten.some((p) => p.machine)).toBe(false);
    }
    // een hoofdstuk zonder machine heeft geen slotstrook
    for (const h of VERHAAL.hoofdstukken.filter((x) => !x.machine)) expect(h.naWekken, `hoofdstuk ${h.id}`).toBeUndefined();
  });

  // Het script van projectdocument 50, achter de schakelaar van de proef.
  it("de zeven hoofdstukken van het script, met vier machines: een per stukje van het lied", () => {
    expect(VERHAAL.hoofdstukken.map((h) => h.titel)).toEqual([
      "De torens in de verte",
      "Onder het laken",
      "Iets op de weg",
      "Verder langs de zandweg",
      "Voor de wegwijzer",
      "Het kaartje",
      "De brug",
    ]);
    expect(VERHAAL.hoofdstukken.map((h) => h.machine ?? null)).toEqual([null, null, "speurhond", "lantaarn", "verkenner", null, "ridder"]);
    expect(VERHAAL.machines.map((m) => m.id)).toEqual(["speurhond", "lantaarn", "verkenner", "ridder"]);
    expect(VERHAAL.machines).toHaveLength(STUKJES);
    for (const m of VERHAAL.machines) {
      for (const veld of ["naam", "stil", "vraag", "slaapt", "wakker", "uitleg", "stukje", "slot", "verloren"] as const) expect(m[veld].trim(), `${m.id}: ${veld}`).toBeTruthy();
      // Het slot blijft een mysterie (Nick, 1 december): alleen dat de machine het weer doet.
      expect(m.slot).toMatch(/^(Hij|Ze) doet het weer!$/);
    }
    for (const h of VERHAAL.hoofdstukken) expect(h.zin?.trim(), `hoofdstuk ${h.id}`).toBeTruthy();
  });

  // Projectdocument 53 en docs/beslissingen.md, 36: sinds les 6 tot 9 bestaan,
  // gaat elk hoofdstuk open na zijn echte les.
  it("hoofdstuk 2 gaat open na les 6, hoofdstuk 3 na les 7, hoofdstuk 4 na les 9 en hoofdstuk 5 na les 13", () => {
    expect([2, 3, 4, 5].map((id) => hoofdstuk(id).naLes)).toEqual([6, 7, 9, 13]);
  });

  // naLesLater is een geheugensteun voor een hoofdstuk dat in de proef vroeger
  // opengaat omdat zijn les nog niet bestaat. Bestaat die les, dan moet naLes
  // die les worden en gaat naLesLater weg.
  it("naLesLater staat alleen bij een hoofdstuk waarvan de echte les nog niet bestaat", () => {
    for (const h of VERHAAL.hoofdstukken) {
      if (h.naLesLater === undefined) continue;
      expect(LESSEN.some((l) => l.id === h.naLesLater), `les ${h.naLesLater} bestaat: zet naLes van hoofdstuk ${h.id} op ${h.naLesLater}`).toBe(false);
      expect(h.naLes, `hoofdstuk ${h.id}`).toBeLessThan(h.naLesLater);
      expect(LESSEN.some((l) => l.id === h.naLes), `hoofdstuk ${h.id}: naLes moet een les zijn die er is`).toBe(true);
    }
    // nu les 6 en 7 er zijn, heeft geen hoofdstuk het veld nog
    expect(VERHAAL.hoofdstukken.filter((h) => h.naLesLater !== undefined).map((h) => h.id)).toEqual([]);
  });

  it("de machine van een hoofdstuk vraagt alleen letters tot en met de les waarna het opengaat", () => {
    for (const h of VERHAAL.hoofdstukken.filter((x) => x.machine && LESSEN.some((l) => l.id === x.naLes))) {
      const les = lesVan(h, LESSEN);
      expect(les.id, `hoofdstuk ${h.id}`).toBe(h.naLes);
      for (const niveau of [1, 2, 3] as const) {
        for (const woord of woordenVoor(niveau, LESSEN, les.id, vastToeval(h.id))) {
          for (const letter of woord) expect(les.geleerdeToetsen, `hoofdstuk ${h.id}: "${woord}"`).toContain(letter);
        }
      }
    }
  });

  it("de beslissingen van Nick staan in de teksten (projectdocument 49 en 50: R19 tot R22)", () => {
    const teksten = (h: Hoofdstuk, deel: "stroken" | "naWekken") => (h[deel] ?? []).flatMap((s) => s.prenten.flatMap((p) => [p.vertel, ...(p.ballonnen ?? []).map((b) => b.tekst)])).filter(Boolean) as string[];
    // R19: de wind brengt drie noten mee, in de strook van Start (hoofdstuk 1)
    const torens = LESSEN[0].online.flatMap((b) => (b.type === "strip" ? b.prenten : [])).at(-1)!;
    expect(torens.vertel).toBe("De wind brengt drie noten mee. Dan is het stil.");
    expect(torens.noten).toBeDefined();
    // R20: de typemachine doet eerst niets
    expect(teksten(hoofdstuk(2), "stroken")).toContain("Tik. Er gebeurt niets.");
    expect(teksten(hoofdstuk(2), "stroken")).toContain("Is ze kapot?");
    // R21: de speurhond loopt weg; niemand noemt de stad
    const slot3 = teksten(hoofdstuk(3), "naWekken");
    expect(slot3).toContain("Dan draait hij zich om en loopt weg.");
    expect(slot3.join(" ")).not.toMatch(/stad/i);
    // R22: de draagkoffer, geen bolderkar
    expect(JSON.stringify(VERHAAL)).not.toMatch(/bolderkar/i);
    expect(JSON.stringify(VERHAAL)).toMatch(/koffer/);
  });

  it("de opwindsleutel van de speurhond heeft een plaats op de prent (voor het toverspoor)", () => {
    const s = machineVan(VERHAAL, "speurhond")!.sleutel!;
    for (const getal of [s.x, s.y, s.maat]) {
      expect(getal).toBeGreaterThan(0);
      expect(getal).toBeLessThan(100);
    }
  });

  it("elke tekst in een strook is kort (hoogstens 60 tekens) en er zijn hoogstens 2 tekstballonnen per prent", () => {
    for (const h of VERHAAL.hoofdstukken) {
      for (const strook of [...(h.stroken ?? []), ...(h.naWekken ?? [])]) {
        expect(strook.prenten.length === 2 || strook.prenten.length === 3).toBe(true);
        for (const prent of strook.prenten) {
          expect((prent.ballonnen ?? []).length).toBeLessThanOrEqual(2);
          // ook een opschrift (tekst op een kaartje of een strookje) blijft kort
          for (const tekst of [prent.vertel, prent.opschrift, ...(prent.ballonnen ?? []).map((b) => b.tekst)]) {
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

  it("een hoofdstuk zonder stroken staat er als 'komt later', ook als alles openstaat; het script heeft er geen meer", () => {
    const v = { ...nieuweVoortgang(), allesOpen: true };
    expect(staatVan({ id: 8, titel: "Nog niet geschreven", naLes: 0 }, v)).toBe("later");
    for (const h of VERHAAL.hoofdstukken) expect(staatVan(h, v), `hoofdstuk ${h.id}`).toBe("nieuw");
  });

  it("zonder \"Alle lessen openzetten\": hoofdstuk 5 gaat open na les 13, hoofdstuk 6 na les 15 en hoofdstuk 7 na les 16", () => {
    const v = nieuweVoortgang();
    for (const l of LESSEN) lesVoortgang(v, l.id).eindeBereikt = true;
    expect(VERHAAL.hoofdstukken.map((h) => staatVan(h, v))).toEqual(["nieuw", "nieuw", "nieuw", "nieuw", "nieuw", "nieuw", "nieuw"]);
    // hoofdstuk 7 ("De brug") opent na les 16, niet na rustpunt 4: een rustpunt blokkeert niet (projectdocument 68)
    expect(VERHAAL.hoofdstukken[6].naLes).toBe(16);
    expect(v.rustpunten).toEqual({});
    lesVoortgang(v, 16).eindeBereikt = false;
    expect(staatVan(VERHAAL.hoofdstukken[6], v)).toBe("dicht");
    lesVoortgang(v, 16).eindeBereikt = true;
    // hoofdstuk 6 ("Het kaartje") hoort bij les 15: daar typt het kind het kaartje (projectdocument 68)
    expect(VERHAAL.hoofdstukken[5].naLes).toBe(15);
    lesVoortgang(v, 15).eindeBereikt = false;
    expect(staatVan(VERHAAL.hoofdstukken[5], v)).toBe("dicht");
    // les 10 tot 12 openen geen hoofdstuk: zonder les 13 blijft hoofdstuk 5 dicht
    lesVoortgang(v, 13).eindeBereikt = false;
    expect(staatVan(VERHAAL.hoofdstukken[4], v)).toBe("dicht");
  });

  it("na les 5 is alleen hoofdstuk 1 open; hoofdstuk 2 komt na les 6, hoofdstuk 3 na les 7, hoofdstuk 4 na les 9", () => {
    const v = nieuweVoortgang();
    const open = () => VERHAAL.hoofdstukken.filter((h) => staatVan(h, v) !== "dicht").map((h) => h.id);
    for (const id of [0, 1, 2, 3, 4, 5]) lesVoortgang(v, id).eindeBereikt = true;
    expect(open()).toEqual([1]);
    lesVoortgang(v, 6).eindeBereikt = true;
    expect(open()).toEqual([1, 2]);
    lesVoortgang(v, 7).eindeBereikt = true;
    expect(open()).toEqual([1, 2, 3]);
    lesVoortgang(v, 8).eindeBereikt = true;
    expect(open()).toEqual([1, 2, 3]);
    lesVoortgang(v, 9).eindeBereikt = true;
    expect(open()).toEqual([1, 2, 3, 4]);
  });

  it("kiest het eerste nieuwe hoofdstuk, anders het laatste dat open is", () => {
    const v = { ...nieuweVoortgang(), allesOpen: true };
    expect(hoofdstukAanDeBeurt(VERHAAL, v)?.id).toBe(1);
    markeerGelezen(v, 1);
    expect(hoofdstukAanDeBeurt(VERHAAL, v)?.id).toBe(2);
    markeerGelezen(v, 2);
    expect(hoofdstukAanDeBeurt(VERHAAL, v)?.id).toBe(3);
    for (const h of VERHAAL.hoofdstukken) markeerGelezen(v, h.id);
    expect(hoofdstukAanDeBeurt(VERHAAL, v)?.id).toBe(7);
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
