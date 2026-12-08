// Projectdocument 100, wijziging 3 (docs/beslissingen.md, punt 65):
// twee regels reeksjes meer in les 3 tot 13.
// - Regel A, in Oefenregels 1: meteen na de regel "thuis, nieuw, thuis"
//   ("jnj fbf jnj fbf") komt dezelfde beweging twee keer na elkaar ("jnj jnj fbf fbf").
// - Regel B, in Oefenregels 2: het blok na het spel begint met de regel
//   "thuis, nieuw, thuis", voor de woorden.
// Projectdocument 104, deel 8 (Nick, 8 december 2026, 19.12 uur: "Zet ze er maar
// bij."; docs/beslissingen.md, 75): Oefenregels 2 begint met twee regels
// reeksjes, in dezelfde vorm als in Oefenregels 1: eerst "thuis, nieuw, thuis",
// dan regel A ("jnj fbf jnj fbf", "jnj jnj fbf fbf"). Geen nieuw groepje. De
// tekst boven het blok zegt "Eerst twee korte regels met de N en de B."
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

  it("Oefenregels 2 begint met twee regels reeksjes: \"thuis, nieuw, thuis\" en dan regel A, voor de woorden (projectdocument 104, deel 8)", () => {
    for (const id of MET_REEKSJES) {
      const regels = oefenregels(id)[1].regels;
      expect(regels[0], `les ${id}`).toBe(TABEL[id].thuis);
      // de tweede regel: dezelfde groepjes in de volgorde 1 1 2 2, zoals in Oefenregels 1; geen nieuw groepje
      expect(regels[1], `les ${id}`).toBe(TABEL[id].a);
      for (const regel of regels.slice(0, 2)) expect(isReeksjes(regel, id), `les ${id}: "${regel}"`).toBe(true);
      expect(regels.length, `les ${id}`).toBe(id <= 6 ? 5 : 6);
      // daarna alleen woorden en zinnen, zoals voordien
      for (const regel of regels.slice(2)) expect(isReeksjes(regel, id), `les ${id}: "${regel}"`).toBe(false);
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

  // De tekst boven Oefenregels 2. Tot 8 december 2026 (avond): "Eerst nog een keer de R en de U. Dan echte woorden en
  // een zin." Dat klonk als een lange oefening op de letters (Nick, 19.10 uur: "Het lijkt alsof je de regel eerst veel
  // gaat oefenen en dan pas woorden en een zin krijgt."). Nu (projectdocument 104, deel 8): "Eerst twee korte regels met
  // de R en de U." Het woord "kort" is bewust: het zegt dat het niet lang duurt.
  it("de tekst boven Oefenregels 2 begint met \"Eerst twee korte regels met de X en de Y.\", en zegt dan wat volgt", () => {
    for (const id of MET_REEKSJES) {
      const [a, b] = les(id).nieuweToetsen.map((letter) => letter.toUpperCase());
      const eerst = `Eerst twee korte regels met de ${a} en de ${b}.`;
      const dan = id === 3 ? "Dan echte woorden. Lees ze eerst, typ ze dan." : id <= 5 ? "Dan echte woorden." : id === 6 ? "Dan echte woorden met de M." : "Dan echte woorden en een zin.";
      const blok = oefenregels(id)[1];
      expect(blok.tekst, `les ${id}`).toBe(`${eerst} ${dan}`);
      // de twee letters uit de tekst staan in de twee regels reeksjes, en vanaf les 7 is de laatste regel een zin van de les
      for (const regel of blok.regels.slice(0, 2)) for (const letter of les(id).nieuweToetsen) expect(regel, `les ${id}`).toContain(letter);
      if (id >= 7) expect(les(id).zinnen, `les ${id}`).toContain(blok.regels.at(-1));
      // de tekst blijft kort; de langste (les 3, met "Lees ze eerst, typ ze dan.") is nagekeken op 1366 x 768 en 125 %
      expect(blok.tekst!.length, `les ${id}`).toBeLessThanOrEqual(id === 3 ? 90 : 80);
    }
    // de tekst van Oefenregels 1 en van de lessen zonder regels reeksjes is niet veranderd
    expect(oefenregels(7)[0].tekst).toBe("Naar de kelder en terug. Typ wat je ziet.");
    expect(oefenregels(14)[1].tekst).not.toMatch(/Eerst (nog een keer|twee korte regels)/);
  });

  it("de tip in les 3 gaat over de beweging, niet meer over het lezen van woorden (projectdocument 104, deel 8)", () => {
    // De eerste twee regels hebben geen woorden ("ded kik ded kik"). "Terug naar je plek", niet "terug naar huis": het huis is
    // het hele toetsenbord (tests/inhoud.test.ts).
    expect(oefenregels(3)[1].tip).toBe("Na de e en de i komt je middelvinger meteen terug naar je plek.");
    // de tips van les 4 tot 13 gaan al over de beweging of de bultjes: geen enkele vraagt nog om eerst een woord te lezen
    for (const id of MET_REEKSJES) expect(oefenregels(id)[1].tip, `les ${id}`).not.toMatch(/lees|woord/i);
  });

  // Behalve "twee korte regels" boven Oefenregels 2 (een keuze van Nick, projectdocument 104, deel 8): dat aantal klopt met
  // het blok (de test hierboven), en geen ander aantal of "de laatste regel".
  it("geen tip en geen tekst van de twee blokken noemt een ander aantal regels of \"de laatste regel\"", () => {
    for (const id of MET_REEKSJES) {
      for (const blok of oefenregels(id)) {
        for (const tekst of [(blok.tekst ?? "").replace(/^Eerst twee korte regels /, ""), blok.tip ?? ""]) {
          expect(tekst, `les ${id}: ${blok.titel}`).not.toMatch(/laatste regel|eerste regel|\b(een|twee|drie|vier|vijf|\d+) (korte )?regels?\b/i);
        }
      }
    }
  });
});
