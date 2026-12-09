// @vitest-environment jsdom
//
// Les 6 tot 9 (projectdocument 53; docs/beslissingen.md, 36). Sinds 2 december
// 2026 met de gespiegelde lettervolgorde: les 7 n b, les 8 a p, les 9 r u
// (projectdocument 56; docs/beslissingen.md, 37):
// - de lesdata: de letters, de opbouw, de woorden uit de woordenbank, de zinnen
//   vanaf les 7, het woord dat de les opent;
// - de vier spellen: tot het einde, zonder dat er een toets verloren gaat;
// - de stroken: drie lagen, geen tekst in het vlak, alles in de veilige zone;
// - les 4 ("kei") en les 5 (de hond in plaats van de egel);
// - waar de rustpunten komen (de rustpunten zelf: tests/rustpunt.test.ts);
// - extra oefenen en de oefenpagina met de nieuwe lessen.

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { DELEN, LESSEN } from "../src/content";
import type { Blok, Les, SpelBlok, ZoekToetsBlok } from "../src/content/types";
import type { BlokContext, BlokInstantie } from "../src/blokken/context";
import { blokFunctie, isBeschikbaar, titelVan } from "../src/blokken";
import { maakExtraBeurt } from "../src/logica/extraoefenen";
import { terugNaar, toetsVoorTeken } from "../src/logica/indeling";
import { oefenLessen, soortKnoppen } from "../src/logica/oefenen";
import { controleerRegel } from "../src/logica/regelcheck";
import { rustpuntLessen } from "../src/logica/rustpunt";
import type { TypOefening } from "../src/logica/typen";
import { lesVoortgang, nieuweVoortgang } from "../src/logica/voortgang";
import { startScherm } from "../src/schermen/start";
import { SPELLEN } from "../src/spellen";
import { APPELS_PLEKKEN, appelsStrook, plaatsVanAppel } from "../src/spellen/appels-strook";
import { BREEDTE, HOOGTE } from "../src/spellen/beek-strook";
import { LAKEN_WEG, lakenStrook } from "../src/spellen/laken-strook";
import { LICHTJES_PLEKKEN, lichtjesStrook, plaatsVanLichtje } from "../src/spellen/lichtjes-strook";
import { MARKT_PLEKKEN, marktStrook, plaatsOpKraam } from "../src/spellen/markt-strook";
import { DECOR, VEILIG, ZIJKANT, stukkenVoor, type Plek, VOORAAN, BAND_BOVEN, BAND_HOOGTE } from "../src/spellen/strook-basis";
import type { SpelStrook } from "../src/spellen/typspel";
import { WOORDSPEL } from "../src/spellen/woordspel";
import { BUITEN_DE_BANK, LICHAAM, NAMEN, NIET_OVER_PERSOON, NOOIT_ALS_DEEL, NOOIT_ALS_WOORD, TWIJFEL, WACHT_OP_HOOFDLETTER, WOORDENBANK, bankTot } from "./woordenbank";

const NIEUW = [6, 7, 8, 9];
const les = (id: number) => LESSEN.find((l) => l.id === id)!;
const spelVan = (l: Les) => l.online.find((b): b is SpelBlok => b.type === "spel")!;
const zinnen = (tekst: string) => tekst.split(/(?<=[.!?])\s+/).filter((z) => z.trim() !== "");

/** Alles wat het kind in een les typt, per soort. */
function getypt(l: Les) {
  const regels: string[] = [];
  for (const blok of l.online) {
    if ("regels" in blok) regels.push(...(blok.regels ?? []));
    if ("regelsKort" in blok && blok.regelsKort) regels.push(...blok.regelsKort);
  }
  return { regels, spelWoorden: spelVan(l)?.woorden ?? [], woorden: l.woorden, zinnen: l.zinnen, groepjes: l.groepjes };
}

// ---------------------------------------------------------------- de lesdata

describe("les 6 tot 9: de lesdata", () => {
  it("de nieuwe letters per les, en alles wat al geleerd is", () => {
    expect(NIEUW.map((id) => les(id).nieuweToetsen.join(""))).toEqual(["qm", "nb", "ap", "ru"]);
    for (const id of NIEUW) {
      const vorige = les(id - 1).geleerdeToetsen.filter((x) => x !== " ");
      expect(les(id).geleerdeToetsen, `les ${id}`).toEqual([...vorige, ...les(id).nieuweToetsen, " "]);
    }
  });

  // De gespiegelde volgorde (projectdocument 56; docs/beslissingen.md, 37).
  it("les 7 tot 9: een beweging met beide handen, dezelfde vinger links en rechts, in dezelfde rij", () => {
    const toets = (teken: string) => toetsVoorTeken(teken)!.toets;
    const rijen: Record<number, string> = { 7: "kelder", 8: "zolder", 9: "zolder" };
    for (const id of [7, 8, 9]) {
      const [een, twee] = les(id).nieuweToetsen.map(toets);
      expect(les(id).nieuweToetsen, `les ${id}`).toHaveLength(2);
      expect([een.rij, twee.rij], `les ${id}`).toEqual([rijen[id], rijen[id]]);
      expect(een.vinger.replace(/^(linker|rechter)/, ""), `les ${id}`).toBe(twee.vinger.replace(/^(linker|rechter)/, ""));
      expect(new Set([een.vinger.startsWith("linker"), twee.vinger.startsWith("linker")]).size, `les ${id}: een letter per hand`).toBe(2);
    }
    // de t, de o en de v komen later (les 10, 11 en 12)
    for (const letter of "tov") expect(les(9).geleerdeToetsen).not.toContain(letter);
  });

  it("het woord dat de les opent: egel, melk, blij, lamp; en kei voor les 4", () => {
    expect(les(4).lescode).toBe("kei");
    expect(NIEUW.map((id) => les(id).lescode)).toEqual(["egel", "melk", "blij", "lamp"]);
  });

  it("een woord om een les te openen is een woord uit de woordenbank, geen twijfelgeval en geen woord over het lichaam", () => {
    for (const l of LESSEN.filter((x) => x.id >= 4)) {
      const code = l.lescode!;
      // vanaf les 15 kan het woord een naam zijn, met een hoofdletter ("Fien")
      expect(bankTot(l.id - 1).has(code) || (l.id >= 15 && NAMEN.includes(code)), `les ${l.id}: "${code}" staat niet in de woordenbank tot les ${l.id - 1}`).toBe(true);
      expect(TWIJFEL, `les ${l.id}`).not.toContain(code);
      expect(NOOIT_ALS_WOORD, `les ${l.id}`).not.toContain(code);
      expect(LICHAAM, `les ${l.id}`).not.toContain(code);
    }
    // "dik" mag getypt worden, maar is niet meer het woord van een les (projectdocument 53)
    expect(LESSEN.map((l) => l.lescode)).not.toContain("dik");
  });

  it("dezelfde opbouw als les 2 tot 5: intro, zoek de toets, oefenregels, spel, oefenregels, eindoefening met korte versie, slot", () => {
    for (const id of NIEUW) {
      const l = les(id);
      expect(l.online.map((b) => b.type), `les ${id}`).toEqual(les(5).online.map((b) => b.type));
      const eind = l.online.find((b) => b.type === "eindoefening")!;
      expect(eind.type === "eindoefening" && eind.doelNauwkeurigheid).toBe(0.9);
      expect(eind.type === "eindoefening" && eind.regelsKort?.length, `les ${id}: korte versie`).toBe(2);
      expect(isBeschikbaar(l), `les ${id}: elk blok is gebouwd`).toBe(true);
      // de titelprent van 9 december (projectdocument 108); de openingszin blijft leeg (die schrijft de projectchat)
      expect(l.titelprent, `les ${id}: titelprent`).toMatch(new RegExp(`^les-${id}-`));
      expect(l.openingszin).toBeUndefined();
    }
  });

  it("de klassikale start: vijf stappen zoals les 2 tot 5, met het oefenbord als vaste stap", () => {
    for (const id of NIEUW) {
      const k = les(id).klassikaal;
      expect(k.stappen, `les ${id}`).toHaveLength(5);
      expect(k.stappen.reduce((som, s) => som + s.duurMinuten, 0), `les ${id}`).toBe(k.duurMinuten);
      expect(k.stappen[0].titel).toMatch(/^Startzin/);
      expect(k.stappen[0].leerkracht, `les ${id}: het oefenbord`).toContain("oefenbord");
      expect(k.stappen.at(-1)!.titel).toBe("Wat gaan we doen?");
      // wat de leerkracht laat typen, kan de klas al
      const dictee = [...k.stappen[0].leerkracht.matchAll(/"([a-z ]+)"/g)].map((m) => m[1]);
      for (const zin of dictee) for (const teken of zin) expect(les(id - 1).geleerdeToetsen, `les ${id}: "${zin}"`).toContain(teken);
    }
  });

  it("zoek de toets: les 7, 8 en 9 beginnen met een vaste reeks die de vinger telkens laat terugkeren; in les 6 verlaat geen vinger zijn plek", () => {
    const zoek = (id: number) => les(id).online.find((b): b is ZoekToetsBlok => b.type === "zoek-toets")!;
    const toets = (teken: string) => toetsVoorTeken(teken)!.toets;
    // les 6: de q en de m zijn de plek van de pinken (zoals de s en de l in les 4)
    expect(zoek(6).begin).toBeUndefined();
    for (const letter of les(6).nieuweToetsen) expect(terugNaar(toets(letter))).toBeUndefined();
    // elke les een beweging met beide handen: twee reeksen van zeven, een per hand
    expect(zoek(7).begin?.join("")).toBe("jnjnjnjfbfbfbf");
    expect(zoek(8).begin?.join("")).toBe("qaqaqaqmpmpmpm");
    expect(zoek(9).begin?.join("")).toBe("frfrfrfjujujuj");
    for (const id of [7, 8, 9]) {
      const blok = zoek(id);
      const begin = blok.begin!;
      expect(blok.aantal).toBe(24);
      for (const letter of les(id).nieuweToetsen) expect(begin.filter((x) => x === letter), `les ${id}: ${letter}`).toHaveLength(3);
      begin.forEach((letter, i) => {
        if (i > 0) expect(letter, `les ${id}: twee keer ${letter}`).not.toBe(begin[i - 1]);
        // weg van je plek met een nieuwe letter, en de volgende kaart is de plek van die vinger
        if (les(id).nieuweToetsen.includes(letter)) expect(begin[i + 1], `les ${id}: na de ${letter}`).toBe(terugNaar(toets(letter))!.basis);
      });
      // de laatste kaart is een plek in de woonkamer
      expect(terugNaar(toets(begin.at(-1)!))).toBeUndefined();
    }
  });

  it("elke opdracht, doelzin en slotzin telt hoogstens drie zinnen (K26)", () => {
    for (const id of [5, ...NIEUW]) {
      const spel = spelVan(les(id));
      expect(zinnen(spel.doel).length, `les ${id}: doelzin`).toBeLessThanOrEqual(3);
      expect(spel.slot?.trim(), `les ${id}: slotzin`).toBeTruthy();
      expect(zinnen(spel.slot!).length, `les ${id}: slotzin`).toBeLessThanOrEqual(3);
      for (const blok of les(id).online) if (blok.tekst && blok.type !== "intro" && blok.type !== "afsluiter") expect(zinnen(blok.tekst).length, `les ${id}: ${blok.titel}`).toBeLessThanOrEqual(3);
    }
  });

  it("geen klemtoonaccenten in de teksten", () => {
    for (const id of [4, 5, ...NIEUW]) expect(JSON.stringify(les(id)), `les ${id}`).not.toMatch(/[éèëáàóòúíï]/);
  });

  it("de rijen heten zolder, woonkamer en kelder; de kelder krijgt de eerste keer haar plaats erbij (les 7)", () => {
    for (const id of NIEUW) expect(JSON.stringify(les(id).online), `les ${id}`).not.toMatch(/bovenste|onderste|middelste|terug naar huis/i);
    const intro7 = les(7).online.find((b) => b.type === "intro")!.tekst!;
    expect(intro7).toContain("de kelder, de rij onder de bultjes");
  });

  // "De zolder" is een rij van het toetsenbord (stijlgids, deel 9). In het spel
  // van les 6 is het de zolder van het huis van Fien en Jef: dat staat er dan bij.
  it("les 6: het woord zolder slaat alleen op de zolder van het huis, en dat staat erbij", () => {
    const l = les(6);
    const kind = l.online.flatMap((b) => [b.titel, b.tekst, "tip" in b ? b.tip : "", "doel" in b ? b.doel : "", "slot" in b ? b.slot : ""]).join(" ");
    const keren = kind.match(/zolder/gi) ?? [];
    expect(keren).toHaveLength(1);
    expect(kind).toContain("de zolder van ons huis");
    expect(l.klassikaal.stappen.at(-1)!.leerkracht).toContain("de zolder van het huis van Fien en Jef");
  });

  it("het verhaal wordt niet verklapt: geen typemachine, kaartje, speurhond of lantaarn in de teksten van de lessen", () => {
    for (const id of NIEUW) expect(JSON.stringify(les(id)).toLowerCase(), `les ${id}`).not.toMatch(/typemachine|kaartje|speurhond \w+ in het spel|lantaarn \w+ in het spel|afgescheurd/);
    for (const id of NIEUW) {
      const spel = spelVan(les(id));
      const kind = [spel.titel, spel.doel, spel.slot, spel.tekst, les(id).klassikaal.stappen.at(-1)!.leerkracht].join(" ").toLowerCase();
      expect(kind, `les ${id}`).not.toMatch(/typemachine|kaartje|speurhond|lantaarn|machine/);
    }
  });
});

// ---------------------------------------------------------------- de woorden en de zinnen

describe("les 6 tot 9: de woorden en de zinnen", () => {
  it("elk woord komt uit de woordenbank van de les of van een vorige les", () => {
    for (const id of NIEUW) {
      const bank = bankTot(id);
      const g = getypt(les(id));
      for (const woord of [...g.woorden, ...g.spelWoorden]) expect(bank.has(woord), `les ${id}: "${woord}" staat niet in de woordenbank`).toBe(true);
      expect(g.woorden.length, `les ${id}`).toBeGreaterThanOrEqual(15);
    }
  });

  it("elke les oefent haar eigen woorden: in het spel en in de oefenregels staan vooral woorden met een nieuwe letter", () => {
    for (const id of NIEUW) {
      const nieuw = les(id).nieuweToetsen;
      const g = getypt(les(id));
      const met = g.spelWoorden.filter((w) => nieuw.some((x) => w.includes(x)));
      expect(met.length / g.spelWoorden.length, `les ${id}: woorden in het spel met een nieuwe letter`).toBeGreaterThanOrEqual(0.75);
      // elke nieuwe letter komt in de oefenregels en in de eindoefening voor
      const eind = les(id).online.find((b) => b.type === "eindoefening")!;
      for (const letter of nieuw) {
        expect(g.regels.join(" "), `les ${id}: ${letter}`).toContain(letter);
        expect(eind.type === "eindoefening" && eind.regels.join(" "), `les ${id}: ${letter} in de eindoefening`).toContain(letter);
        expect(eind.type === "eindoefening" && eind.regelsKort!.join(" "), `les ${id}: ${letter} in de korte versie`).toContain(letter);
      }
    }
  });

  it("in een oefenregel staat een woord uit de woordenbank, een zin van de les, of een groepje om een beweging in te oefenen", () => {
    // De groepjes: alleen de nieuwe letters, de plek van hun vinger, en in les 9 de klanken met de u.
    const groepjes: Record<number, string[]> = {
      6: ["qq", "mm", "qm", "mq", "qs", "ml", "qf", "mj", "qsq", "mlm"],
      7: ["jnj", "fbf", "jn", "fb", "nj", "bf", "nb", "bn", "nbn", "bnb"],
      8: ["qaq", "mpm", "qa", "mp", "aq", "pm", "ap", "pa", "apa"],
      9: ["frf", "juj", "fr", "ju", "rf", "uj", "ru", "ur", "eu", "uu"],
    };
    for (const id of NIEUW) {
      const bank = bankTot(id);
      const l = les(id);
      for (const regel of getypt(l).regels) {
        if (l.zinnen.includes(regel)) continue;
        for (const woord of regel.split(" ")) {
          expect(bank.has(woord) || groepjes[id].includes(woord), `les ${id}: "${woord}" in "${regel}"`).toBe(true);
        }
      }
      for (const groepje of l.groepjes) expect(bank.has(groepje), `les ${id}: "${groepje}" is een woord, geen groepje`).toBe(false);
    }
  });

  it("zinnen vanaf les 7: klein, zonder hoofdletter en zonder punt, met woorden uit de woordenbank", () => {
    expect(les(6).zinnen).toEqual([]);
    for (const regel of getypt(les(6)).regels) expect(les(4).zinnen.concat(les(5).zinnen)).not.toContain(regel);
    for (const id of [7, 8, 9]) {
      const l = les(id);
      const bank = bankTot(id);
      expect(l.zinnen.length, `les ${id}`).toBeGreaterThanOrEqual(8);
      for (const zin of l.zinnen) {
        expect(zin, `les ${id}`).toMatch(/^[a-z]+( [a-z]+){2,}$/);
        // een zin past op een regel van extra oefenen
        expect(zin.length, `les ${id}: "${zin}"`).toBeLessThanOrEqual(25);
        for (const teken of zin) expect(l.geleerdeToetsen, `les ${id}: "${zin}"`).toContain(teken);
        for (const woord of zin.split(" ")) expect(bank.has(woord) || BUITEN_DE_BANK.includes(woord), `les ${id}: "${woord}" in "${zin}"`).toBe(true);
        // elke zin oefent een nieuwe letter
        expect(l.nieuweToetsen.some((x) => zin.includes(x)), `les ${id}: "${zin}"`).toBe(true);
      }
      // de eindoefening heeft zinnen, en de korte versie ook
      const eind = l.online.find((b) => b.type === "eindoefening")!;
      if (eind.type !== "eindoefening") throw new Error();
      expect(eind.regels.filter((r) => l.zinnen.includes(r)).length, `les ${id}`).toBeGreaterThanOrEqual(2);
      expect(eind.regelsKort!.filter((r) => l.zinnen.includes(r)).length, `les ${id}`).toBe(1);
      // elke zin in de les staat ook in de lijst van de les
      for (const regel of getypt(l).regels) if (regel.split(" ").length >= 3 && regel.split(" ").every((w) => bank.has(w) || BUITEN_DE_BANK.includes(w)) && regel.includes(" is ")) expect(l.zinnen, `les ${id}`).toContain(regel);
    }
  });

  it("de voorbeeldzinnen van projectdocument 56 staan in de eindoefening", () => {
    const eind = (id: number) => {
      const b = les(id).online.find((x) => x.type === "eindoefening")!;
      return b.type === "eindoefening" ? b.regels : [];
    };
    expect(eind(7)).toContain("fien is blij");
    expect(eind(8)).toContain("de banaan is geel");
    expect(eind(9)).toContain("de uil is bruin");
  });

  it("geen verboden woorden, geen twijfelgevallen", () => {
    for (const id of NIEUW) {
      const g = getypt(les(id));
      const alles = [...g.regels, ...g.spelWoorden, ...g.woorden, ...g.zinnen, ...g.groepjes];
      for (const item of alles) {
        for (const deel of NOOIT_ALS_DEEL) expect(item.replace(/ /g, ""), `les ${id}: "${item}"`).not.toContain(deel);
        for (const deel of NOOIT_ALS_DEEL) expect(item, `les ${id}: "${item}"`).not.toContain(deel);
        for (const woord of item.split(" ")) {
          expect(NOOIT_ALS_WOORD, `les ${id}: "${item}"`).not.toContain(woord);
          expect(TWIJFEL, `les ${id}: "${item}"`).not.toContain(woord);
        }
      }
    }
  });

  it("het lichaam en \"dik\": geen zin over iemands lichaam, en \"dik\" nooit over een persoon", () => {
    for (const l of LESSEN) {
      for (const zin of l.zinnen) {
        const woorden = zin.split(" ");
        if (woorden.includes("dik") || woorden.includes("dikke")) expect(zin, `les ${l.id}`).not.toMatch(/\b(jef|fien|ik|jij|je|hij|kind|meisje|meid|juf|mama|oma|mens|mensen|kinderen)\b/);
        if (!NIEUW.includes(l.id)) continue;
        for (const woord of woorden) expect(LICHAAM, `les ${l.id}: "${zin}"`).not.toContain(woord);
        // "mes" mag als woord, maar niet in een zin
        expect(woorden, `les ${l.id}: "${zin}"`).not.toContain("mes");
      }
    }
  });

  it("dik, dun, slank, blind en lijf: in geen enkele zin, en nooit het woord om een les te openen (projectdocument 59)", () => {
    // Een test kan niet raden of een zin over een persoon gaat. Daarom staan deze woorden in geen enkele zin.
    // In een woordenrij (zoals "die dik fee kei") mogen ze wel.
    // Een uitzondering: "de eik is dik" (les 4), het voorbeeld dat Nick op 1 december 2026 goedkeurde.
    const UITZONDERING = ["de eik is dik"];
    for (const l of LESSEN) {
      expect(NIET_OVER_PERSOON, `les ${l.id}`).not.toContain(l.lescode);
      for (const zin of l.zinnen) {
        if (UITZONDERING.includes(zin)) continue;
        for (const woord of zin.split(" ")) expect(NIET_OVER_PERSOON, `les ${l.id}: "${zin}"`).not.toContain(woord);
      }
    }
  });

  it("de woordenbank zelf: geen verboden woord, geen twijfelgeval, en pasen wacht op de hoofdletters", () => {
    const alles = Object.values(WOORDENBANK).flatMap((w) => w.split(" "));
    expect(new Set(alles).size, "elk woord staat maar bij een les").toBe(alles.length);
    for (const woord of alles) {
      expect([...NOOIT_ALS_WOORD, ...TWIJFEL, ...WACHT_OP_HOOFDLETTER], woord).not.toContain(woord);
      for (const deel of NOOIT_ALS_DEEL) expect(woord, woord).not.toContain(deel);
    }
    for (const woord of [...LICHAAM, ...NIET_OVER_PERSOON]) if (woord !== "dikke") expect(alles, woord).toContain(woord);
    // 821 sinds versie 5 (projectdocument 112, stap 3; was 806)
    expect(alles.length).toBe(821);
  });

  it("de regels van de oefenregels gelden voor alles wat het kind typt", () => {
    for (const id of NIEUW) {
      const g = getypt(les(id));
      for (const item of [...g.regels, ...g.spelWoorden, ...g.woorden, ...g.zinnen, ...g.groepjes]) {
        expect(controleerRegel(item, les(id).geleerdeToetsen), `les ${id}: "${item}"`).toEqual({ ok: true });
      }
    }
  });
});

// ---------------------------------------------------------------- les 5: de hond

describe("les 5: de hond met de koperen stofbril in plaats van de egel", () => {
  const l = les(5);
  const spel = spelVan(l);

  it("het spel heet \"De hond vindt de weg\", met een doelzin en een slotzin over de hond", () => {
    expect(spel.titel).toBe("De hond vindt de weg");
    expect(spel.spel).toBe("hond");
    expect(spel.doel).toContain("hond met een koperen stofbril");
    expect(spel.slot).toContain("hond");
    expect(SPELLEN.hond).toBeDefined();
    expect(SPELLEN.egel).toBeUndefined();
  });

  it("geen egel meer in de klassikale start, de intro, het spel en het slot", () => {
    const teksten = [
      ...l.klassikaal.stappen.filter((s) => s.titel === "Wat gaan we doen?").map((s) => s.leerkracht),
      ...l.online.filter((b) => b.type === "intro" || b.type === "afsluiter").map((b) => b.tekst ?? ""),
      spel.titel,
      spel.doel,
      spel.slot ?? "",
      spel.beschrijving ?? "",
    ];
    // \\b: "tegel" is geen egel
    for (const tekst of teksten) expect(tekst.toLowerCase()).not.toMatch(/\begel/);
    expect(l.klassikaal.stappen.at(-1)!.leerkracht).toContain("verdwaalde hond");
  });

  it("\"egel\" blijft een gewoon woord, en \"hond\" wordt in les 5 nog niet getypt", () => {
    expect(l.woorden).toContain("egel");
    expect(spel.woorden).toContain("egel");
    expect(l.zinnen).toContain("kijk die egel");
    const g = getypt(l);
    for (const item of [...g.regels, ...g.spelWoorden, ...g.woorden, ...g.zinnen]) expect(item.split(" ")).not.toContain("hond");
    // de n komt pas in les 7, de o in les 11
    expect(l.geleerdeToetsen).not.toContain("o");
  });

  it("les 5 heeft sinds 2 december haar eigen strook: de tuin met tegels (projectdocument 57)", () => {
    expect(titelVan(spel)).toBe("De hond vindt de weg");
    expect(spel.doel).toContain("tegels");
  });

  it("vanaf les 6 mag de hond in de teksten: hij heeft geen naam", () => {
    expect(spelVan(les(6)).doel).toContain("De hond");
    for (const id of NIEUW) expect(JSON.stringify(les(id))).not.toMatch(/hond(je)? (heet|genaamd)/i);
  });
});

// ---------------------------------------------------------------- de stroken

// Sinds 2 december 2026 (projectdocument 57; docs/beslissingen.md, 40) liggen de
// stukken op vaste plekken in de prent: er komt er een bij om de aantal/plekken tekens.
const STROKEN: { id: number; spel: string; maak: (aantal: number) => SpelStrook; plaats?: (i: number) => Plek; plekken?: number }[] = [
  { id: 6, spel: "laken", maak: lakenStrook },
  { id: 7, spel: "appels", maak: appelsStrook, plaats: plaatsVanAppel, plekken: APPELS_PLEKKEN },
  { id: 8, spel: "markt", maak: marktStrook, plaats: plaatsOpKraam, plekken: MARKT_PLEKKEN },
  { id: 9, spel: "lichtjes", maak: lichtjesStrook, plaats: plaatsVanLichtje, plekken: LICHTJES_PLEKKEN },
];
const tel = (e: Element, kies: string) => e.querySelectorAll(kies).length;
const getal = (e: Element | null, naam: string) => Number(e!.getAttribute(naam));

describe("de stroken van les 6 tot 9", () => {
  it("elke les heeft haar eigen spel, niet meer de beek", () => {
    expect(NIEUW.map((id) => spelVan(les(id)).spel)).toEqual(STROKEN.map((s) => s.spel));
    for (const s of STROKEN) {
      expect(titelVan(spelVan(les(s.id)))).toBe(spelVan(les(s.id)).titel);
    }
    expect(new Set(STROKEN.map((s) => SPELLEN[s.spel])).size).toBe(4);
  });

  it("drie lagen: het decor (de prent), de stukken, en Fien, Jef en de hond (als prent)", () => {
    for (const s of STROKEN) {
      const { element } = s.maak(50);
      const lagen = [...element.children];
      expect(lagen, s.spel).toHaveLength(3);
      expect(lagen[0].tagName).toBe("image");
      expect(lagen[0].classList.contains("strook-decor")).toBe(true);
      expect(lagen[0].getAttribute("href"), s.spel).toBeTruthy();
      expect(lagen[2].querySelector(".strook-hond")!.tagName, s.spel).toBe("image");
      expect(lagen[1].classList.contains("strook-stukken")).toBe(true);
      expect(lagen[2].querySelector(".strook-fien")).not.toBeNull();
      expect(lagen[2].querySelector(".strook-jef")).not.toBeNull();
      expect(lagen[2].querySelector(".strook-hond")).not.toBeNull();
    }
  });

  it("er staat geen tekst in het vlak: geen beschrijving, geen letters", () => {
    for (const s of STROKEN) {
      const strook = s.maak(50);
      for (const stand of [0, 20, 50]) {
        strook.zet(stand);
        expect(strook.element.querySelector("text, tspan, foreignObject"), s.spel).toBeNull();
        expect(strook.element.textContent, s.spel).toBe("");
      }
      strook.toonEinde();
      expect(strook.element.textContent, s.spel).toBe("");
      // wie de strook niet ziet, hoort wat erop staat
      expect(strook.element.getAttribute("aria-label")!.length).toBeGreaterThan(20);
    }
  });

  it("de strook toont een band van 1270 op 230 uit een decor van 3 op 1, en snijdt op een lager scherm boven en onder bij", () => {
    for (const s of STROKEN) {
      const { element } = s.maak(50);
      const [x, y, breedte, hoogte] = element.getAttribute("viewBox")!.split(" ").map(Number);
      expect(x).toBe(0);
      expect(breedte).toBe(DECOR.breedte);
      expect(breedte / hoogte).toBeCloseTo(BREEDTE / HOOGTE, 5);
      // de band ligt in het midden van het decor, rond de veilige zone
      expect(y + hoogte / 2).toBeCloseTo(DECOR.hoogte / 2, 5);
      expect(y).toBeLessThan(VEILIG.boven);
      expect(y + hoogte).toBeGreaterThan(VEILIG.onder);
      expect(element.getAttribute("preserveAspectRatio")).toBe("xMidYMid slice");
      expect(element.classList.contains("strook-veilig")).toBe(true);
    }
    expect(DECOR.breedte / DECOR.hoogte).toBe(3);
  });

  it("Fien staat links van Jef, eerst links in de strook en op het einde rechts, met de voeten vooraan op de grond", () => {
    for (const s of STROKEN) {
      const strook = s.maak(50);
      const meet = () => {
        const fien = strook.element.querySelector(".strook-fien")!;
        const jef = strook.element.querySelector(".strook-jef")!;
        for (const f of [fien, jef]) {
          expect(getal(f, "y"), s.spel).toBeGreaterThanOrEqual(VEILIG.boven);
          // de voeten vooraan op de grond, vlak boven de onderrand van de band; de schaduw blijft zichtbaar (projectdocument 71, N6)
          expect(getal(f, "y") + getal(f, "height"), s.spel).toBeLessThanOrEqual(VOORAAN);
          expect(VOORAAN + 10, s.spel).toBeLessThanOrEqual(BAND_BOVEN + BAND_HOOGTE);
          expect(getal(f, "x"), s.spel).toBeGreaterThanOrEqual(ZIJKANT);
          expect(getal(f, "x") + getal(f, "width"), s.spel).toBeLessThanOrEqual(DECOR.breedte - ZIJKANT);
        }
        expect(getal(fien, "x")).toBeLessThan(getal(jef, "x"));
        return getal(fien, "x");
      };
      const start = meet();
      strook.toonEinde();
      expect(meet(), s.spel).toBeGreaterThan(start + 1000);
      expect(strook.element.dataset.einde).toBe("ja");
    }
  });

  it("de stukken liggen op vaste plekken in de prent, alles in de veilige zone; er komt er een bij om de aantal/plekken stappen", () => {
    for (const s of STROKEN.filter((x) => x.plaats)) {
      const n = s.plekken!;
      const plekken = Array.from({ length: n }, (_, i) => s.plaats!(i));
      for (const [i, p] of plekken.entries()) {
        expect(Number.isFinite(p.x) && Number.isFinite(p.y) && p.r > 4, s.spel).toBe(true);
        expect(p.y - p.r, `${s.spel}: stuk ${i} te hoog`).toBeGreaterThanOrEqual(VEILIG.boven);
        expect(p.y + p.r, `${s.spel}: stuk ${i} te laag`).toBeLessThanOrEqual(VEILIG.onder);
        expect(p.x - p.r, s.spel).toBeGreaterThanOrEqual(ZIJKANT);
        expect(p.x + p.r, s.spel).toBeLessThanOrEqual(DECOR.breedte - ZIJKANT);
        // twee stukken liggen nooit op dezelfde plaats
        for (const q of plekken.slice(0, i)) expect(Math.hypot(p.x - q.x, p.y - q.y), `${s.spel}: stuk ${i}`).toBeGreaterThan(p.r);
      }
      for (const aantal of [n, 54, 70]) {
        const strook = s.maak(aantal);
        let vorige = 0;
        for (let gedaan = 0; gedaan < aantal; gedaan++) {
          strook.zet(gedaan);
          const stukken = tel(strook.element, ".strook-stuk");
          expect(stukken, `${s.spel} ${aantal}`).toBe(stukkenVoor(gedaan, aantal, n));
          // nooit een stuk minder, en hoogstens een erbij per toets
          expect(stukken - vorige, `${s.spel} ${aantal}`).toBeGreaterThanOrEqual(0);
          expect(stukken - vorige, `${s.spel} ${aantal}`).toBeLessThanOrEqual(1);
          vorige = stukken;
          // elke plek die nog komt, ook de volgende, is dezelfde lichte kring (projectdocument 71, N3)
          expect(tel(strook.element, ".strook-plek-later"), s.spel).toBe(n - stukken);
          expect(strook.element.dataset.stap).toBe(String(gedaan));
        }
        strook.toonEinde();
        expect(tel(strook.element, ".strook-stuk")).toBe(n);
        expect(tel(strook.element, ".strook-plek-later")).toBe(0);
      }
      // geen witte vorm voor de plek die aan de beurt is
      expect(s.maak(54).element.innerHTML, s.spel).not.toContain("#ffffff");
    }
  });

  describe("het laken van les 6: er komt niets bij, er gaat iets weg", () => {
    const plaats = (e: Element) => {
      const m = /translate\(([-\d.]+) ([-\d.]+)\)/.exec(e.querySelector(".laken-doek")!.getAttribute("transform")!)!;
      return { x: Number(m[1]), y: Number(m[2]) };
    };

    it("bij de start ligt het laken over de koffer; de koffer staat er al onder", () => {
      const { element } = lakenStrook(50);
      expect(plaats(element)).toEqual({ x: 0, y: 0 });
      expect(element.querySelector(".laken-koffer")).not.toBeNull();
      // het laken ligt boven de koffer in de volgorde van de lagen: het bedekt hem
      const stukken = [...element.querySelector(".strook-stukken")!.children];
      expect(stukken.findIndex((x) => x.classList.contains("laken-koffer"))).toBeLessThan(stukken.findIndex((x) => x.querySelector(".laken-doek")));
      expect(element.querySelector(".laken-hoopje")).toBeNull();
    });

    it("elke juiste toets legt het laken een even groot stapje verder: naar rechts, over de vloer (beslissingen 40)", () => {
      const strook = lakenStrook(50);
      let vorige = plaats(strook.element);
      for (let gedaan = 1; gedaan <= 50; gedaan++) {
        strook.zet(gedaan);
        const nu = plaats(strook.element);
        expect(nu.x - vorige.x).toBeCloseTo(LAKEN_WEG.x / 50, 0);
        expect(nu.y - vorige.y).toBeCloseTo(LAKEN_WEG.y / 50, 0);
        expect(strook.element.dataset.stap).toBe(String(gedaan));
        vorige = nu;
      }
      expect(vorige).toEqual({ x: LAKEN_WEG.x, y: LAKEN_WEG.y });
    });

    it("er komt geen stuk bij en geen plek: alleen het laken verandert van plaats", () => {
      const strook = lakenStrook(50);
      const aantal = strook.element.querySelectorAll("*").length;
      for (const gedaan of [1, 10, 49]) {
        strook.zet(gedaan);
        expect(strook.element.querySelectorAll("*").length).toBe(aantal);
        expect(tel(strook.element, ".strook-stuk, .strook-plek-later")).toBe(0);
      }
    });

    it("het laken wordt bij de vloer afgesneden, en er is geen overgang: het verspringt, het schuift niet", () => {
      const { element } = lakenStrook(50);
      const laag = element.querySelector(".laken-doek")!.parentElement!;
      const knip = /url\(#(.+)\)/.exec(laag.getAttribute("clip-path")!)![1];
      const vak = element.querySelector(`#${knip} rect`)!;
      expect(getal(vak, "y") + getal(vak, "height")).toBe(500);
      expect(element.innerHTML).not.toMatch(/animate|transition/);
    });

    it("het einde: het laken ligt als een hoopje op de vloer, de koffer staat er helemaal en is dicht", () => {
      const strook = lakenStrook(50);
      strook.toonEinde();
      expect(strook.element.querySelector(".laken-doek")).toBeNull();
      expect(strook.element.querySelector(".laken-hoopje")).not.toBeNull();
      expect(strook.element.querySelector(".laken-koffer")).not.toBeNull();
      expect(strook.element.getAttribute("aria-label")).toContain("koffer");
      expect(strook.element.getAttribute("aria-label")).not.toMatch(/typemachine/i);
    });

    it("twee stroken op een pagina hebben elk hun eigen knipvak", () => {
      const id = (e: Element) => e.querySelector("clipPath")!.id;
      expect(id(lakenStrook(10).element)).not.toBe(id(lakenStrook(10).element));
    });
  });
});

// ---------------------------------------------------------------- de spellen spelen

const TUSSENTIJD = 30;

function maakContext(l: Les) {
  const podium = document.createElement("main");
  document.body.replaceChildren(podium);
  const regels: TypOefening[] = [];
  let volgende = 0;
  let fouten = 0;
  const ctx: BlokContext = {
    app: { voortgang: nieuweVoortgang(), bewaar() {}, lessen: LESSEN } as unknown as BlokContext["app"],
    les: l,
    podium,
    toetsenbord: { element: document.createElement("div"), markeer() {}, flits() {}, lichtOp() {}, doof() {}, lichtRijOp() {}, toonEnter() {}, benadruk() {}, toonHuis() {}, toonRij() {} } as unknown as BlokContext["toetsenbord"],
    handen: { toon() {}, benadruk() {} } as unknown as BlokContext["handen"],
    toonHulp() {},
    toonFout: () => void fouten++,
    toonHulpzin() {},
    hulpAltijd: true,
    hulpNaMs: 3000,
    extra: false,
    blokNummer: () => 0,
    zeg() {},
    volgende: () => void volgende++,
    gaNaar() {},
    indexVan: () => 0,
    bewaarPoging: (r) => {
      regels.push(...r);
      return 1;
    },
    toonToetsenbord() {},
    naastToetsenbord() {},
    later: (fn, ms) => void setTimeout(fn, ms),
    sessie: {},
  };
  return { ctx, podium, aanslagen: () => regels.flatMap((r) => r.aanslagen), regels: () => regels, aantalVolgende: () => volgende, aantalFouten: () => fouten };
}

function druk(blok: BlokInstantie, teken: string): void {
  const code = toetsVoorTeken(teken)?.toets.code ?? "";
  blok.opToets?.({ key: teken, code, repeat: false, ctrlKey: false, altKey: false, metaKey: false } as KeyboardEvent);
  vi.advanceTimersByTime(TUSSENTIJD);
}

const cursor = (podium: HTMLElement) => {
  const teken = podium.querySelector(".spel-regel .cursor")!.textContent!;
  return teken === " " ? " " : teken;
};
const bezig = (podium: HTMLElement) => podium.querySelector(".spel-slot")!.classList.contains("onzichtbaar");

describe("de spellen van les 6 tot 9: tot het einde, zonder een toets te verliezen", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  /** Hoe ver staat de strook (data-stap)? Bij het laken het aantal juiste tekens; in de andere spellen het aantal woorden dat af is, met zijn spatie (projectdocument 71, N4). */
  const stand = (podium: HTMLElement, _spel: string) =>
    Number((podium.querySelector(".strook") as SVGSVGElement).dataset.stap);
  /** wat de strook moet tonen na deze getypte tekens */
  const verwacht = (spel: string, getypt: string[]) => (spel === "laken" ? getypt.length : getypt.filter((c) => c === " ").length);

  for (const s of STROKEN) {
    it(`les ${s.id} (${s.spel}): elke toets 30 ms na de vorige telt, ook over de grens van een regel`, () => {
      const l = les(s.id);
      const blok = spelVan(l);
      const { ctx, podium, aanslagen, regels, aantalVolgende } = maakContext(l);
      const inst = blokFunctie(blok as Blok)!(blok as Blok, ctx);
      // de opdracht en de doelzin staan er het hele spel
      expect(podium.querySelector(".opdracht-tekst")!.textContent).toBe("Typ wat je ziet.");
      expect(podium.querySelector(".spel-doel")!.textContent).toBe(blok.doel);
      expect(podium.querySelector(".spelkaart")!.classList.contains("spel-veilig")).toBe(true);
      let getypt = 0;
      const tekst: string[] = [];
      while (bezig(podium)) {
        expect(stand(podium, s.spel), `${s.spel}: voor toets ${getypt + 1}`).toBe(verwacht(s.spel, tekst));
        const teken = cursor(podium);
        tekst.push(teken);
        druk(inst, teken);
        getypt++;
        expect(getypt).toBeLessThan(200);
      }
      // vijf regels van twee woorden, elke regel eindigt op een spatie
      const getypteRegels = regels().map((r) => r.doel);
      expect(getypteRegels).toHaveLength(WOORDSPEL.regels);
      for (const regel of getypteRegels) {
        expect(regel).toMatch(/^[a-z]+ [a-z]+ $/);
        for (const woord of regel.trim().split(" ")) expect(blok.woorden).toContain(woord);
      }
      // geen woord twee keer
      const woorden = getypteRegels.flatMap((r) => r.trim().split(" "));
      expect(new Set(woorden).size).toBe(woorden.length);
      // geen toets verloren: evenveel aanslagen als tekens, allemaal juist
      expect(getypt).toBe(getypteRegels.join("").length);
      expect(aanslagen()).toHaveLength(getypt);
      expect(aanslagen().every((a) => a.juist)).toBe(true);
      // het slot: de slotzin uit de lesdata boven Fien en Jef, de knop Verder, de opdracht weg
      expect(podium.querySelector(".spel-slotzin")!.textContent).toBe(blok.slot);
      expect(podium.querySelector(".spel-slotzin")!.classList.contains("onzichtbaar")).toBe(false);
      expect(podium.querySelector(".opdracht-tekst")!.classList.contains("onzichtbaar")).toBe(true);
      expect((podium.querySelector(".strook") as SVGSVGElement).dataset.einde).toBe("ja");
      // Fien en Jef staan dan rechts: de slotzin hangt aan de rechterrand
      expect(podium.querySelector(".spelkaart")!.classList.contains("einde-rechts")).toBe(true);
      // een toets na het einde doet niets, Enter gaat een keer verder
      druk(inst, "f");
      expect(aantalVolgende()).toBe(0);
      druk(inst, "Enter");
      expect(aantalVolgende()).toBe(1);
    });

    it(`les ${s.id} (${s.spel}): een foute toets verandert de strook niet en geeft de letter een stippelrand`, () => {
      const l = les(s.id);
      const blok = spelVan(l);
      const { ctx, podium, aantalFouten } = maakContext(l);
      const inst = blokFunctie(blok as Blok)!(blok as Blok, ctx);
      const eerste = cursor(podium);
      druk(inst, eerste);
      const voor = podium.querySelector(".strook")!.innerHTML;
      const juist = cursor(podium);
      druk(inst, juist === "x" ? "w" : "x");
      expect(aantalFouten()).toBe(1);
      expect(podium.querySelector(".strook")!.innerHTML).toBe(voor);
      expect(podium.querySelector(".spel-regel .cursor")!.classList.contains("fout")).toBe(true);
      druk(inst, juist);
      expect(stand(podium, s.spel)).toBe(verwacht(s.spel, [eerste, juist]));
      expect(podium.querySelector(".spel-regel .fout")).toBeNull();
    });
  }

  it("de woorden van een spel zijn kort (hoogstens vijf letters): twee woorden passen naast de tekstballon", () => {
    for (const id of NIEUW) {
      const woorden = spelVan(les(id)).woorden!;
      expect(woorden.length, `les ${id}`).toBeGreaterThanOrEqual(WOORDSPEL.regels * WOORDSPEL.woordenPerRegel);
      expect(new Set(woorden).size).toBe(woorden.length);
      for (const woord of woorden) expect(woord.length, `les ${id}: "${woord}"`).toBeLessThanOrEqual(5);
    }
  });
});

// ---------------------------------------------------------------- de rustpunten en de tabbladen

describe("de rustpunten en de tabbladen", () => {
  it("een rustpunt na les 6, na les 9, na les 13 en na les 16", () => {
    expect(rustpuntLessen(LESSEN)).toEqual([6, 9, 13, 16]);
  });

  it("in de lijst staan de lessen, met na les 6, 9, 13 en 16 de rij van een rustpunt", () => {
    const v = { ...nieuweVoortgang(), allesOpen: true };
    for (const l of LESSEN) lesVoortgang(v, l.id).eindeBereikt = true;
    const wortel = document.createElement("div");
    const app = { voortgang: v, lessen: LESSEN, bewaar() {}, zetVoorlezen() {}, naarStart() {}, naarLes() {}, naarLescode() {}, naarExtra() {}, naarOefenen() {}, naarOefenbord() {}, naarLeerkracht() {}, naarVerhaal() {}, naarRustpunt() {} };
    startScherm(app as never, wortel);
    let lessen = 0;
    let rustpunten = 0;
    for (const tab of wortel.querySelectorAll<HTMLButtonElement>(".tabs .tab")) {
      tab.click();
      rustpunten += wortel.querySelectorAll(".les-rijen > li.rustpunt-rij").length;
      lessen += wortel.querySelectorAll(".les-rijen > li:not(.rustpunt-rij)").length;
      // meer dan zeven rijen passen niet op een Chromebook
      expect(wortel.querySelectorAll(".les-rijen > li").length).toBeLessThanOrEqual(7);
    }
    expect(lessen).toBe(LESSEN.length);
    expect(rustpunten).toBe(4);
    expect(wortel.textContent).not.toMatch(/tussenstop/i);
  });

  it("les 6 tot 9 staan in een tweede tabblad en les 10 tot 13 in een derde: meer dan zeven rijen passen niet op een Chromebook", () => {
    expect(DELEN.map((d) => d.lessen)).toEqual([[0, 1, 2, 3, 4, 5], [6, 7, 8, 9], [10, 11, 12, 13], [14, 15, 16]]);
    for (const deel of DELEN) expect(deel.lessen.length).toBeLessThanOrEqual(7);
  });
});

// ---------------------------------------------------------------- extra oefenen en de oefenpagina

describe("extra oefenen en de oefenpagina met les 6 tot 9", () => {
  function toeval(zaad: number) {
    let s = zaad;
    return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
  }

  it("\"Extra\" bij een nieuwe les: vier regels met alleen geleerde letters, vooral uit de les zelf", () => {
    for (const id of NIEUW) {
      const l = les(id);
      const vroegere = LESSEN.filter((x) => x.id < id && x.id > 0);
      let uitLes = 0;
      let totaal = 0;
      for (let zaad = 1; zaad <= 40; zaad++) {
        const beurt = maakExtraBeurt(l, vroegere, toeval(zaad));
        expect(beurt.regels).toHaveLength(4);
        for (const regel of beurt.regels) {
          expect(controleerRegel(regel, l.geleerdeToetsen), `les ${id}: "${regel}"`).toEqual({ ok: true });
          expect(regel.length).toBeLessThanOrEqual(25);
        }
        for (const item of beurt.items.flat()) {
          totaal++;
          if (item.uit === "huidig") uitLes++;
        }
      }
      // Les 6 heeft geen zinnen: de zinnen in haar extra regels komen uit les 4 en 5.
      expect(uitLes / totaal, `les ${id}`).toBeGreaterThan(id === 6 ? 0.5 : 0.6);
    }
  });

  it("les 6: de q zit in geen enkel woord, dus extra oefenen neemt ook groepjes met de q", () => {
    const l = les(6);
    expect(l.woorden.some((w) => w.includes("q"))).toBe(false);
    expect(l.groepjes.filter((g) => g.includes("q")).length).toBeGreaterThanOrEqual(4);
    let metQ = 0;
    for (let zaad = 1; zaad <= 40; zaad++) {
      if (maakExtraBeurt(l, LESSEN.filter((x) => x.id < 6 && x.id > 0), toeval(zaad)).regels.join(" ").includes("q")) metQ++;
    }
    expect(metQ).toBeGreaterThan(20);
  });

  it("de oefenpagina volgt de les: een nieuwe les staat er pas als ze tot het einde gedaan is", () => {
    const v = nieuweVoortgang();
    for (const id of [0, 1, 2, 3, 4, 5]) lesVoortgang(v, id).eindeBereikt = true;
    expect(oefenLessen(v, LESSEN).map((l) => l.id)).toEqual([1, 2, 3, 4, 5]);
    lesVoortgang(v, 6).eindeBereikt = true;
    expect(oefenLessen(v, LESSEN).map((l) => l.id)).toEqual([1, 2, 3, 4, 5, 6]);
    for (const id of [7, 8, 9]) lesVoortgang(v, id).eindeBereikt = true;
    const open = oefenLessen(v, LESSEN);
    expect(open.map((l) => l.id)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9]);
    // "Een les": woorden kan altijd; zinnen ook bij les 6, met de zinnen van les 4 en 5
    for (const id of NIEUW) {
      const knoppen = soortKnoppen({ bron: "les", les: id }, open, LESSEN);
      expect(knoppen.map((k) => k.kan), `les ${id}`).toEqual([true, true, true]);
      expect(knoppen[1].groepjes, `les ${id}: de knop heet Woorden`).toBe(false);
    }
  });
});
