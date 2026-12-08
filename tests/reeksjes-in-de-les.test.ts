// Projectdocument 100, wijziging 3 (docs/beslissingen.md, punt 65):
// twee regels reeksjes meer in les 3 tot 13.
// - Regel A, in Oefenregels 1: meteen na de regel "thuis, nieuw, thuis"
//   ("jnj fbf jnj fbf") komt dezelfde beweging twee keer na elkaar ("jnj jnj fbf fbf").
// - Regel B, in Oefenregels 2: het blok na het spel begint met de regel
//   "thuis, nieuw, thuis", voor de woorden.
// Reeksjes oefenen de beweging zelf, zonder lezen; ze komen nu ook na het spel terug.

import { describe, expect, it } from "vitest";
import { LESSEN } from "../src/content";
import type { Les, ReeksBlok } from "../src/content/types";
import { bankTot } from "./woordenbank";

const les = (id: number): Les => LESSEN.find((l) => l.id === id)!;
/** De twee blokken "reeks" van een les: Oefenregels 1 (voor het spel) en Oefenregels 2 (erna). */
const oefenregels = (id: number): [ReeksBlok, ReeksBlok] => {
  const blokken = les(id).online.filter((b): b is ReeksBlok => b.type === "reeks");
  expect(blokken.map((b) => b.titel), `les ${id}`).toEqual(["Oefenregels 1", "Oefenregels 2"]);
  return [blokken[0], blokken[1]];
};

/** Per les: de regel "thuis, nieuw, thuis" die er al stond, haar plek in Oefenregels 1, en regel A. */
const TABEL: Record<number, { thuis: string; plek: number; a: string }> = {
  3: { thuis: "ded kik ded kik", plek: 0, a: "ded ded kik kik" },
  4: { thuis: "sds lkl sds lkl", plek: 2, a: "sds sds lkl lkl" },
  5: { thuis: "fgf jhj fgf jhj", plek: 0, a: "fgf fgf jhj jhj" },
  6: { thuis: "qsq mlm qsq mlm", plek: 2, a: "qsq qsq mlm mlm" },
  7: { thuis: "jnj fbf jnj fbf", plek: 0, a: "jnj jnj fbf fbf" },
  8: { thuis: "qaq mpm qaq mpm", plek: 0, a: "qaq qaq mpm mpm" },
  9: { thuis: "frf juj frf juj", plek: 0, a: "frf frf juj juj" },
  10: { thuis: "ftf jyj ftf jyj", plek: 0, a: "ftf ftf jyj jyj" },
  11: { thuis: "lol szs lol szs", plek: 0, a: "lol lol szs szs" },
  12: { thuis: "fvf dcd fvf dcd", plek: 0, a: "fvf fvf dcd dcd" },
  13: { thuis: "qwq sxs qwq sxs", plek: 0, a: "qwq qwq sxs sxs" },
};
const MET_REEKSJES = Object.keys(TABEL).map(Number);

/** Alle woorden tot en met deze les: de woordenbank (tests/woordenbank.ts) en de lijsten `woorden` van de lessen. */
const woordenTot = (id: number): Set<string> => new Set([...bankTot(id), ...LESSEN.filter((l) => l.id <= id).flatMap((l) => l.woorden)]);
/** Een regel reeksjes: minstens een groepje is geen woord (zoals "jnj" of "ie"), en het is geen zin van de les. */
const isReeksjes = (regel: string, id: number): boolean => !les(id).zinnen.includes(regel) && regel.split(" ").some((groepje) => !woordenTot(id).has(groepje));

describe("twee regels reeksjes meer in les 3 tot 13 (projectdocument 100)", () => {
  it("de tabel is les 3 tot 13", () => {
    expect(MET_REEKSJES).toEqual([3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13]);
  });

  it("Oefenregels 1 heeft vier regels reeksjes voor de eerste woorden", () => {
    for (const id of MET_REEKSJES) {
      const regels = oefenregels(id)[0].regels;
      expect(regels, `les ${id}`).toHaveLength(5);
      for (const regel of regels.slice(0, 4)) expect(isReeksjes(regel, id), `les ${id}: "${regel}" is een regel reeksjes`).toBe(true);
      expect(isReeksjes(regels[4], id), `les ${id}: "${regels[4]}" heeft alleen woorden`).toBe(false);
    }
  });

  it("regel A staat meteen na de regel \"thuis, nieuw, thuis\": dezelfde beweging twee keer na elkaar", () => {
    for (const id of MET_REEKSJES) {
      const { thuis, plek, a } = TABEL[id];
      const regels = oefenregels(id)[0].regels;
      expect(regels[plek], `les ${id}`).toBe(thuis);
      expect(regels[plek + 1], `les ${id}`).toBe(a);
      // dezelfde groepjes als de regel ervoor, in de volgorde 1 1 2 2 in plaats van 1 2 1 2: er komt geen nieuw groepje bij
      const [een, twee] = thuis.split(" ");
      expect(thuis, `les ${id}`).toBe([een, twee, een, twee].join(" "));
      expect(a, `les ${id}`).toBe([een, een, twee, twee].join(" "));
      // Elk groepje gaat heen en terug: het begint en eindigt op dezelfde toets, met een nieuwe en een oude letter.
      // Meestal "thuis, nieuw, thuis" ("jnj"). In les 4 en 6 ligt de nieuwe letter zelf op de thuisrij: "sds", "qsq".
      for (const groepje of [een, twee]) {
        expect(groepje, `les ${id}`).toHaveLength(3);
        expect(groepje[0], `les ${id}: "${groepje}"`).toBe(groepje[2]);
        const nieuw = [groepje[0], groepje[1]].filter((letter) => les(id).nieuweToetsen.includes(letter));
        expect(nieuw, `les ${id}: "${groepje}" heeft een nieuwe en een oude letter`).toHaveLength(1);
        expect(nieuw[0], `les ${id}: "${groepje}"`).toBe(id === 4 || id === 6 ? groepje[0] : groepje[1]);
      }
      // de dichtere vorm ("jnjn fbfb") is niet gekozen
      expect(a).not.toMatch(/(..)\1/);
    }
  });

  it("Oefenregels 2 begint met de regel \"thuis, nieuw, thuis\", voor de woorden", () => {
    for (const id of MET_REEKSJES) {
      const regels = oefenregels(id)[1].regels;
      expect(regels[0], `les ${id}`).toBe(TABEL[id].thuis);
      expect(isReeksjes(regels[0], id), `les ${id}`).toBe(true);
      expect(regels.length, `les ${id}`).toBe(id <= 6 ? 4 : 5);
      // daarna alleen woorden en zinnen, zoals voordien
      for (const regel of regels.slice(1)) expect(isReeksjes(regel, id), `les ${id}: "${regel}"`).toBe(false);
    }
  });

  it("elke nieuwe regel heeft elke nieuwe letter twee keer (in les 4 en 6 vier keer): minstens 8 aanslagen meer op de nieuwe letters per les", () => {
    for (const id of MET_REEKSJES) {
      for (const regel of [TABEL[id].a, TABEL[id].thuis]) {
        for (const letter of les(id).nieuweToetsen) expect(regel.split(letter).length - 1, `les ${id}: ${letter} in "${regel}"`).toBe(id === 4 || id === 6 ? 4 : 2);
      }
    }
  });

  it("les 1, 2 en 14 tot 16 zijn niet veranderd", () => {
    const aantal = (id: number) => oefenregels(id).map((b) => b.regels.length);
    expect(aantal(1)).toEqual([4, 3]);
    expect(aantal(2)).toEqual([4, 3]);
    expect(aantal(14)).toEqual([5, 5]);
    expect(aantal(15)).toEqual([4, 4]);
    expect(aantal(16)).toEqual([4, 4]);
    expect(oefenregels(1)[1].regels[0]).toBe("fjf jfj fjf jfj");
    expect(oefenregels(2)[1].regels[0]).toBe("fdk jkd dfj kjf");
    expect(oefenregels(14)[1].regels[0]).toBe("Fien en Jef");
    expect(oefenregels(15)[1].regels[0]).toBe("Een kat, een hond en een vis.");
    expect(oefenregels(16)[1].regels[0]).toBe("Jef typt fijn en juist.");
  });

  it("de duur van de blokken is niet veranderd", () => {
    for (const id of MET_REEKSJES) {
      const [een, twee] = oefenregels(id);
      expect(een.duurMinuten, `les ${id}`).toBe(3);
      expect(twee.duurMinuten, `les ${id}`).toBe(id === 3 ? 2 : 3);
    }
  });

  // De tekst boven Oefenregels 2 zei "Echte woorden met de N en de B, en een zin.", maar het blok begint nu met een regel
  // reeksjes. Nick, 8 december 2026 (17.46 uur): de tekst zegt eerst wat de eerste regel is, en dan wat volgt.
  it("de tekst boven Oefenregels 2 zegt eerst dat de nieuwe letters nog een keer komen, en dan wat volgt", () => {
    for (const id of MET_REEKSJES) {
      const [a, b] = les(id).nieuweToetsen.map((letter) => letter.toUpperCase());
      const eerst = `Eerst nog een keer de ${a} en de ${b}.`;
      const dan = id === 3 ? "Dan echte woorden. Lees ze eerst, typ ze dan." : id <= 5 ? "Dan echte woorden." : id === 6 ? "Dan echte woorden met de M." : "Dan echte woorden en een zin.";
      const blok = oefenregels(id)[1];
      expect(blok.tekst, `les ${id}`).toBe(`${eerst} ${dan}`);
      // de twee letters uit de tekst staan in de eerste regel, en vanaf les 7 is de laatste regel een zin van de les
      for (const letter of les(id).nieuweToetsen) expect(blok.regels[0], `les ${id}`).toContain(letter);
      if (id >= 7) expect(les(id).zinnen, `les ${id}`).toContain(blok.regels.at(-1));
      // de tekst past op een regel van de kaart: niet langer dan de langste tekst van een eindoefening (les 5)
      expect(blok.tekst!.length, `les ${id}`).toBeLessThanOrEqual(80);
    }
    // de tekst van Oefenregels 1 en van de lessen zonder regel reeksjes is niet veranderd
    expect(oefenregels(7)[0].tekst).toBe("Naar de kelder en terug. Typ wat je ziet.");
    expect(oefenregels(14)[1].tekst).not.toMatch(/Eerst nog een keer/);
  });

  it("geen tip en geen tekst van de twee blokken noemt een aantal regels of \"de laatste regel\"", () => {
    for (const id of MET_REEKSJES) {
      for (const blok of oefenregels(id)) {
        for (const tekst of [blok.tekst ?? "", blok.tip ?? ""]) {
          expect(tekst, `les ${id}: ${blok.titel}`).not.toMatch(/laatste regel|eerste regel|\b(een|twee|drie|vier|vijf|\d+) regels?\b/i);
        }
      }
    }
  });
});
