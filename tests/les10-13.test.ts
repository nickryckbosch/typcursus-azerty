// @vitest-environment jsdom
//
// Les 10 tot 13 met de gespiegelde lettervolgorde (projectdocument 56 en 53;
// docs/beslissingen.md, 38): les 10 t y, les 11 o z, les 12 v c, les 13 w x.
// - de lesdata: de letters, de beweging per les, de opbouw, de woorden uit de
//   woordenbank, de zinnen, het woord dat de les opent;
// - de vaste placeholderstrook: een strook voor de vier spellen, tot de prent er is;
// - de vier spellen: tot het einde, zonder dat er een toets verloren gaat;
// - het rustpunt na les 13, het derde tabblad, extra oefenen en de oefenpagina.

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { DELEN, LESSEN } from "../src/content";
import type { Blok, Les, SpelBlok, ZoekToetsBlok } from "../src/content/types";
import type { BlokContext, BlokInstantie } from "../src/blokken/context";
import { blokFunctie, isBeschikbaar, titelVan } from "../src/blokken";
import { maakExtraBeurt } from "../src/logica/extraoefenen";
import { terugNaar, toetsVoorTeken } from "../src/logica/indeling";
import { oefenLessen, soortKnoppen } from "../src/logica/oefenen";
import { controleerRegel } from "../src/logica/regelcheck";
import { rustpuntNa } from "../src/logica/rustpunt";
import type { TypOefening } from "../src/logica/typen";
import { lesVoortgang, nieuweVoortgang } from "../src/logica/voortgang";
import { SPELLEN } from "../src/spellen";
import { BREEDTE, HOOGTE } from "../src/spellen/beek-strook";
import { plaatsVanPlek, plekStrook } from "../src/spellen/plek-strook";
import { BOERDERIJ_PLEKKEN, boerderijStrook, plaatsVanSchaap } from "../src/spellen/boerderij-strook";
import { MOLEN_PLEKKEN, molenStrook, plaatsVanZak } from "../src/spellen/molen-strook";
import { VIJVER_PLEKKEN, plaatsOpBlad, vijverStrook } from "../src/spellen/vijver-strook";
import { WEGWIJZER_PLEKKEN, hoogteVanBord, plaatsVanBord, soortVanBord, wegwijzerStrook } from "../src/spellen/wegwijzer-strook";
import { DECOR, VEILIG, ZIJKANT } from "../src/spellen/strook-basis";
import { MET_PLACEHOLDERSTROOK, WOORDSPEL } from "../src/spellen/woordspel";
import { BUITEN_DE_BANK, LICHAAM, NOOIT_ALS_DEEL, NOOIT_ALS_WOORD, TWIJFEL, bankTot } from "./woordenbank";

const NIEUW = [10, 11, 12, 13];
const les = (id: number) => LESSEN.find((l) => l.id === id)!;
const spelVan = (l: Les) => l.online.find((b): b is SpelBlok => b.type === "spel")!;
const zinnen = (tekst: string) => tekst.split(/(?<=[.!?])\s+/).filter((z) => z.trim() !== "");
const toets = (teken: string) => toetsVoorTeken(teken)!.toets;
const zonderHand = (vinger: string) => vinger.replace(/^(linker|rechter)/, "");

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

describe("les 10 tot 13: de lesdata", () => {
  it("de nieuwe letters per les, en alles wat al geleerd is; na les 13 zijn dat alle zesentwintig letters", () => {
    expect(NIEUW.map((id) => les(id).nieuweToetsen.join(""))).toEqual(["ty", "oz", "vc", "wx"]);
    for (const id of NIEUW) {
      const vorige = les(id - 1).geleerdeToetsen.filter((x) => x !== " ");
      expect(les(id).geleerdeToetsen, `les ${id}`).toEqual([...vorige, ...les(id).nieuweToetsen, " "]);
    }
    expect([...les(13).geleerdeToetsen].filter((x) => x !== " ").sort().join("")).toBe("abcdefghijklmnopqrstuvwxyz");
  });

  it("les 10 en 11 zijn gespiegeld: dezelfde vinger links en rechts, op de zolder", () => {
    for (const id of [10, 11]) {
      const [een, twee] = les(id).nieuweToetsen.map(toets);
      expect([een.rij, twee.rij], `les ${id}`).toEqual(["zolder", "zolder"]);
      expect(zonderHand(een.vinger), `les ${id}`).toBe(zonderHand(twee.vinger));
      expect(new Set([een.vinger.startsWith("linker"), twee.vinger.startsWith("linker")]).size, `les ${id}: een letter per hand`).toBe(2);
    }
    expect(zonderHand(toets("t").vinger)).toBe("wijs");
    expect(zonderHand(toets("o").vinger)).toBe("ring");
  });

  it("les 12 en 13 zijn niet gespiegeld: twee vingers van de linkerhand naar de kelder, en de teksten zeggen dat", () => {
    for (const id of [12, 13]) {
      const [een, twee] = les(id).nieuweToetsen.map(toets);
      expect([een.rij, twee.rij], `les ${id}`).toEqual(["kelder", "kelder"]);
      expect(een.vinger.startsWith("linker") && twee.vinger.startsWith("linker"), `les ${id}`).toBe(true);
      expect(een.vinger, `les ${id}`).not.toBe(twee.vinger);
      const intro = les(id).online.find((b) => b.type === "intro")!.tekst!;
      expect(intro, `les ${id}`).toContain("linkerhand");
      expect(intro, `les ${id}`).toContain("de kelder, de rij onder de bultjes");
    }
  });

  it("het woord dat de les opent: huis, typen, zon, schaap", () => {
    expect(NIEUW.map((id) => les(id).lescode)).toEqual(["huis", "typen", "zon", "schaap"]);
    for (const id of NIEUW) {
      const code = les(id).lescode!;
      expect(bankTot(id - 1).has(code), `les ${id}: "${code}"`).toBe(true);
      for (const teken of code) expect(les(id - 1).geleerdeToetsen, `les ${id}: "${code}"`).toContain(teken);
      expect([...TWIJFEL, ...NOOIT_ALS_WOORD, ...LICHAAM], `les ${id}`).not.toContain(code);
    }
    const codes = LESSEN.map((l) => l.lescode).filter(Boolean);
    expect(new Set(codes).size).toBe(codes.length);
  });

  it("dezelfde opbouw als les 2 tot 9: intro, zoek de toets, oefenregels, spel, oefenregels, eindoefening met korte versie, slot", () => {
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

  it("de klassikale start: vijf stappen, met het oefenbord als vaste stap, en een dictee dat de klas al kan", () => {
    for (const id of NIEUW) {
      const k = les(id).klassikaal;
      expect(k.stappen, `les ${id}`).toHaveLength(5);
      expect(k.stappen.reduce((som, s) => som + s.duurMinuten, 0), `les ${id}`).toBe(k.duurMinuten);
      expect(k.stappen[0].titel).toMatch(/^Startzin/);
      expect(k.stappen[0].leerkracht, `les ${id}: het oefenbord`).toContain("oefenbord");
      expect(k.stappen.at(-1)!.titel).toBe("Wat gaan we doen?");
      const dictee = [...k.stappen[0].leerkracht.matchAll(/"([a-z ]+)"/g)].map((m) => m[1]);
      expect(dictee, `les ${id}`).toHaveLength(1);
      // het dictee is een zin van de vorige les
      expect(les(id - 1).zinnen, `les ${id}`).toContain(dictee[0]);
      // de zin op het bord is een zin van deze les
      const bord = /Schrijf op het bord: ([a-z ]+)\./.exec(k.materiaal)![1];
      expect(les(id).zinnen, `les ${id}`).toContain(bord);
    }
  });

  it("zoek de toets: twee reeksen van zeven die de vinger telkens laten terugkeren", () => {
    const zoek = (id: number) => les(id).online.find((b): b is ZoekToetsBlok => b.type === "zoek-toets")!;
    expect(NIEUW.map((id) => zoek(id).begin?.join(""))).toEqual(["ftftftfjyjyjyj", "lolololszszszs", "fvfvfvfdcdcdcd", "qwqwqwqsxsxsxs"]);
    for (const id of NIEUW) {
      const blok = zoek(id);
      const begin = blok.begin!;
      expect(blok.aantal).toBe(24);
      expect(blok.nadruk).toEqual(les(id).nieuweToetsen);
      for (const letter of blok.toetsen) expect(les(id).geleerdeToetsen, `les ${id}: ${letter}`).toContain(letter);
      for (const letter of les(id).nieuweToetsen) expect(begin.filter((x) => x === letter), `les ${id}: ${letter}`).toHaveLength(3);
      begin.forEach((letter, i) => {
        if (i > 0) expect(letter, `les ${id}: twee keer ${letter}`).not.toBe(begin[i - 1]);
        if (les(id).nieuweToetsen.includes(letter)) expect(begin[i + 1], `les ${id}: na de ${letter}`).toBe(terugNaar(toets(letter))!.basis);
      });
      expect(terugNaar(toets(begin.at(-1)!))).toBeUndefined();
    }
  });

  it("elke opdracht, doelzin en slotzin telt hoogstens drie zinnen (K26)", () => {
    for (const id of NIEUW) {
      const spel = spelVan(les(id));
      expect(zinnen(spel.doel).length, `les ${id}: doelzin`).toBeLessThanOrEqual(3);
      expect(spel.slot?.trim(), `les ${id}: slotzin`).toBeTruthy();
      expect(zinnen(spel.slot!).length, `les ${id}: slotzin`).toBeLessThanOrEqual(3);
      for (const blok of les(id).online) if (blok.tekst && blok.type !== "intro" && blok.type !== "afsluiter") expect(zinnen(blok.tekst).length, `les ${id}: ${blok.titel}`).toBeLessThanOrEqual(3);
    }
  });

  it("geen klemtoonaccenten, en de rijen heten zolder, woonkamer en kelder", () => {
    for (const id of NIEUW) {
      expect(JSON.stringify(les(id)), `les ${id}`).not.toMatch(/[éèëáàóòúíï]/);
      expect(JSON.stringify(les(id).online), `les ${id}`).not.toMatch(/bovenste|onderste|middelste|terug naar huis/i);
    }
  });

  it("het verhaal wordt niet verklapt: geen typemachine, kaartje, machine of verkenner in de teksten van de lessen", () => {
    for (const id of NIEUW) {
      expect(JSON.stringify(les(id)).toLowerCase(), `les ${id}`).not.toMatch(/typemachine|kaartje|verkenner|lantaarn|afgescheurd/);
      const spel = spelVan(les(id));
      const kind = [spel.titel, spel.doel, spel.slot, spel.tekst, les(id).klassikaal.stappen.at(-1)!.leerkracht].join(" ").toLowerCase();
      expect(kind, `les ${id}`).not.toMatch(/typemachine|kaartje|speurhond|lantaarn|machine|verkenner|ridder/);
    }
    // "speurhond" en "machine" zijn woorden uit de bank (les 11 en 12): ze mogen in de lijst, niet in een zin
    for (const id of NIEUW) for (const zin of les(id).zinnen) expect(zin, `les ${id}`).not.toMatch(/speurhond|machine|ridder|wegwijzer/);
  });

  it("het slot van les 13 belooft geen volgende les: daar komt eerst een rustpunt", () => {
    expect(rustpuntNa(les(13))).toBe(true);
    expect(les(13).online.at(-1)!.tekst).not.toMatch(/volgende keer/i);
    for (const id of [10, 11, 12]) {
      expect(rustpuntNa(les(id))).toBe(false);
      expect(les(id).online.at(-1)!.tekst, `les ${id}`).toMatch(/Volgende keer/);
    }
  });
});

// ---------------------------------------------------------------- de woorden en de zinnen

describe("les 10 tot 13: de woorden en de zinnen", () => {
  it("elk woord komt uit de woordenbank van de les of van een vorige les; de lijst van de les is haar deel van de bank", () => {
    for (const id of NIEUW) {
      const bank = bankTot(id);
      const g = getypt(les(id));
      for (const woord of [...g.woorden, ...g.spelWoorden]) expect(bank.has(woord), `les ${id}: "${woord}" staat niet in de woordenbank`).toBe(true);
      // elk woord van de lijst heeft een nieuwe letter: anders hoorde het bij een vorige les
      for (const woord of g.woorden) expect(les(id).nieuweToetsen.some((x) => woord.includes(x)), `les ${id}: "${woord}"`).toBe(true);
      expect(g.woorden.length, `les ${id}`).toBeGreaterThanOrEqual(50);
    }
    // alle woorden van de bank zijn typbaar: 806 sinds versie 3 (projectdocument 59), 821 sinds versie 5 (projectdocument 112, stap 3)
    expect(bankTot(13).size).toBe(821);
  });

  it("elke les oefent haar eigen woorden, en elke nieuwe letter komt overal voor", () => {
    for (const id of NIEUW) {
      const nieuw = les(id).nieuweToetsen;
      const g = getypt(les(id));
      const met = g.spelWoorden.filter((w) => nieuw.some((x) => w.includes(x)));
      expect(met.length / g.spelWoorden.length, `les ${id}`).toBeGreaterThanOrEqual(0.75);
      const eind = les(id).online.find((b) => b.type === "eindoefening")!;
      if (eind.type !== "eindoefening") throw new Error();
      for (const letter of nieuw) {
        expect(g.spelWoorden.join(" "), `les ${id}: ${letter} in het spel`).toContain(letter);
        expect(eind.regels.join(" "), `les ${id}: ${letter} in de eindoefening`).toContain(letter);
        expect(eind.regelsKort!.join(" "), `les ${id}: ${letter} in de korte versie`).toContain(letter);
      }
    }
  });

  it("in een oefenregel staat een woord uit de woordenbank, een zin van de les, of een groepje om een beweging in te oefenen", () => {
    const groepjes: Record<number, string[]> = {
      10: ["ftf", "jyj", "ft", "jy", "tf", "yj", "ty", "yt", "tyt", "yty"],
      11: ["lol", "szs", "lo", "sz", "ol", "zs", "oz", "oe", "oo", "ou"],
      12: ["fvf", "dcd", "fv", "dc", "vf", "cd", "vc", "cv", "vcv", "cvc"],
      13: ["qwq", "sxs", "qw", "sx", "wq", "xs", "wx", "xw", "wxw", "xwx"],
    };
    for (const id of NIEUW) {
      const bank = bankTot(id);
      const l = les(id);
      for (const regel of getypt(l).regels) {
        if (l.zinnen.includes(regel)) continue;
        for (const woord of regel.split(" ")) expect(bank.has(woord) || groepjes[id].includes(woord), `les ${id}: "${woord}" in "${regel}"`).toBe(true);
      }
      expect(l.groepjes).toEqual([]);
    }
  });

  it("de zinnen: klein, zonder hoofdletter en zonder punt, met alleen woorden uit de woordenbank", () => {
    expect(BUITEN_DE_BANK).toEqual([]);
    for (const id of NIEUW) {
      const l = les(id);
      const bank = bankTot(id);
      expect(l.zinnen.length, `les ${id}`).toBeGreaterThanOrEqual(10);
      expect(new Set(l.zinnen).size).toBe(l.zinnen.length);
      for (const zin of l.zinnen) {
        expect(zin, `les ${id}`).toMatch(/^[a-z]+( [a-z]+){2,}$/);
        expect(zin.length, `les ${id}: "${zin}"`).toBeLessThanOrEqual(25);
        for (const woord of zin.split(" ")) expect(bank.has(woord), `les ${id}: "${woord}" in "${zin}"`).toBe(true);
        expect(l.nieuweToetsen.some((x) => zin.includes(x)), `les ${id}: "${zin}"`).toBe(true);
        for (const woord of zin.split(" ")) expect(LICHAAM, `les ${id}: "${zin}"`).not.toContain(woord);
      }
      const eind = l.online.find((b) => b.type === "eindoefening")!;
      if (eind.type !== "eindoefening") throw new Error();
      expect(eind.regels.filter((r) => l.zinnen.includes(r)).length, `les ${id}`).toBeGreaterThanOrEqual(2);
      expect(eind.regelsKort!.filter((r) => l.zinnen.includes(r)).length, `les ${id}`).toBe(1);
    }
  });

  it("geen verboden woorden, geen twijfelgevallen, ook niet over de spaties heen", () => {
    for (const id of NIEUW) {
      const g = getypt(les(id));
      for (const item of [...g.regels, ...g.spelWoorden, ...g.woorden, ...g.zinnen]) {
        for (const deel of NOOIT_ALS_DEEL) expect(item.replace(/ /g, ""), `les ${id}: "${item}"`).not.toContain(deel);
        for (const woord of item.split(" ")) {
          expect(NOOIT_ALS_WOORD, `les ${id}: "${item}"`).not.toContain(woord);
          expect(TWIJFEL, `les ${id}: "${item}"`).not.toContain(woord);
        }
      }
    }
  });

  it("de regels van de oefenregels gelden voor alles wat het kind typt", () => {
    for (const id of NIEUW) {
      const g = getypt(les(id));
      for (const item of [...g.regels, ...g.spelWoorden, ...g.woorden, ...g.zinnen]) {
        expect(controleerRegel(item, les(id).geleerdeToetsen), `les ${id}: "${item}"`).toEqual({ ok: true });
      }
    }
  });
});

// ---------------------------------------------------------------- de vaste placeholderstrook

describe("de stroken van les 10 tot 13: les 10 tot 12 met prent, les 13 met de vaste placeholderstrook", () => {
  const tel = (e: Element, kies: string) => e.querySelectorAll(kies).length;
  const getal = (e: Element | null, naam: string) => Number(e!.getAttribute(naam));

  it("elke les heeft haar eigen spel met een eigen naam, doelzin en slotzin, en haar eigen strook met prent", () => {
    expect(NIEUW.map((id) => spelVan(les(id)).spel)).toEqual(["molen", "vijver", "boerderij", "wegwijzer"]);
    expect(MET_PLACEHOLDERSTROOK).toEqual([]);
    for (const id of NIEUW) {
      const spel = spelVan(les(id));
      expect(SPELLEN[spel.spel], spel.spel).toBeDefined();
      expect(titelVan(spel)).toBe(spel.titel);
    }
    for (const veld of ["titel", "doel", "slot"] as const) expect(new Set(NIEUW.map((id) => spelVan(les(id))[veld])).size, veld).toBe(4);
  });

  it("les 10 tot 12: het decor is de prent, de stukken liggen op vaste plekken in de prent, er komt er een bij om de aantal/plekken tekens", () => {
    const stroken = [
      { maak: molenStrook, plaats: plaatsVanZak, n: MOLEN_PLEKKEN },
      { maak: vijverStrook, plaats: plaatsOpBlad, n: VIJVER_PLEKKEN },
      { maak: boerderijStrook, plaats: plaatsVanSchaap, n: BOERDERIJ_PLEKKEN },
    ];
    expect(stroken.map((s) => s.n)).toEqual([12, 7, 12]);
    for (const s of stroken) {
      const strook = s.maak(54);
      expect(strook.element.children[0].tagName).toBe("image");
      expect(strook.element.querySelector(".strook-hond")!.tagName).toBe("image");
      for (let i = 0; i < s.n; i++) {
        const p = s.plaats(i);
        expect(p.y - p.r).toBeGreaterThanOrEqual(VEILIG.boven);
        // het blad vooraan in de vijver ligt op 517: het dier staat er met zijn onderkant op (beslissingen 40)
        expect(p.y + p.r).toBeLessThanOrEqual(VEILIG.onder + 10);
        expect(p.x - p.r).toBeGreaterThanOrEqual(ZIJKANT);
      }
      for (let gedaan = 0; gedaan < 54; gedaan++) {
        strook.zet(gedaan);
        expect(tel(strook.element, ".strook-stuk")).toBe(Math.floor((gedaan * s.n) / 54));
      }
      strook.toonEinde();
      expect(tel(strook.element, ".strook-stuk")).toBe(s.n);
      expect(strook.element.textContent).toBe("");
    }
  });

  it("les 13: de wegwijzer herstellen (beslissingen 43): zeven borden aan de paal, van onder naar boven; het laatste is de grote pijl naar links", () => {
    expect(WEGWIJZER_PLEKKEN).toBe(7);
    const borden = Array.from({ length: WEGWIJZER_PLEKKEN }, (_, i) => ({ p: plaatsVanBord(i), soort: soortVanBord(i) }));
    for (const [i, { p, soort }] of borden.entries()) {
      // elk bord hangt aan de paal (het midden op 1105): een bord naar links eindigt rechts aan de paal, een bord naar rechts begint er
      if (soort === "links") expect(p.x + p.r, `bord ${i}`).toBeGreaterThan(1105);
      if (soort === "rechts") expect(p.x - p.r, `bord ${i}`).toBeLessThan(1105);
      const { boven, onder } = hoogteVanBord(i);
      expect(onder, `bord ${i}`).toBeLessThanOrEqual(VEILIG.onder);
      expect(boven, `bord ${i}`).toBeGreaterThanOrEqual(VEILIG.boven);
      // de plek (en dus de kleine kring van een bord dat later komt) ligt op het bord zelf
      expect(p.y).toBeGreaterThan(boven);
      expect(p.y).toBeLessThan(onder);
      // van onder naar boven
      if (i > 0) expect(onder, `bord ${i}`).toBeLessThanOrEqual(hoogteVanBord(i - 1).onder);
    }
    const laatste = borden.at(-1)!;
    expect(laatste.soort).toBe("links");
    expect(laatste.p.r).toBe(Math.max(...borden.map((b) => b.p.r)));
    const strook = wegwijzerStrook(54);
    expect(strook.element.children[0].tagName).toBe("image");
    for (let gedaan = 0; gedaan < 54; gedaan++) {
      strook.zet(gedaan);
      expect(tel(strook.element, ".wegwijzer-bord")).toBe(Math.floor((gedaan * 7) / 54));
    }
    strook.toonEinde();
    expect(tel(strook.element, ".wegwijzer-bord")).toBe(7);
    expect(tel(strook.element, ".bord-links")).toBe(3);
    expect(strook.element.getAttribute("aria-label")).toContain("naar het dorp");
  });

  it("les 13: de slotzin sluit aan bij hoofdstuk 5 (de wegwijzer wijst de verkeerde kant op)", () => {
    const spel = spelVan(les(13));
    expect(spel.titel).toBe("De wegwijzer herstellen");
    expect(spel.doel).toContain("Hang de borden terug aan de wegwijzer");
    expect(spel.slot).toBe("De wegwijzer staat er weer. Maar hij wijst naar ons huis!");
  });

  it("de placeholderstrook (voor een les die nog op haar prent wacht): drie lagen, een egaal vlak, de plekken, en Fien, Jef en de hond; geen tekst in het vlak", () => {
    const strook = plekStrook(50);
    const lagen = [...strook.element.children];
    expect(lagen).toHaveLength(3);
    expect(lagen[0].tagName).toBe("rect");
    expect(lagen[0].getAttribute("fill")).toMatch(/^#[0-9a-f]{6}$/);
    expect(lagen[1].classList.contains("strook-stukken")).toBe(true);
    for (const naam of [".strook-fien", ".strook-jef", ".strook-hond"]) expect(lagen[2].querySelector(naam)).not.toBeNull();
    for (const stand of [0, 20, 50]) {
      strook.zet(stand);
      expect(strook.element.querySelector("text, tspan, foreignObject")).toBeNull();
      expect(strook.element.textContent).toBe("");
    }
    expect(strook.element.getAttribute("aria-label")!.length).toBeGreaterThan(20);
    expect(strook.element.innerHTML).not.toMatch(/animate|transition/);
  });

  it("dezelfde band en dezelfde veilige zone als de stroken van les 6 tot 9", () => {
    const { element } = plekStrook(50);
    const [x, y, breedte, hoogte] = element.getAttribute("viewBox")!.split(" ").map(Number);
    expect([x, breedte]).toEqual([0, DECOR.breedte]);
    expect(breedte / hoogte).toBeCloseTo(BREEDTE / HOOGTE, 5);
    expect(y).toBeLessThan(VEILIG.boven);
    expect(y + hoogte).toBeGreaterThan(VEILIG.onder);
    expect(element.classList.contains("strook-veilig")).toBe(true);
  });

  it("een plek per stap, alles in de veilige zone; elke plek die nog komt, is dezelfde lichte kring", () => {
    for (const aantal of [1, 2, 30, 45, 54, 60, 70]) {
      const plekken = Array.from({ length: aantal }, (_, i) => plaatsVanPlek(i, aantal));
      for (const [i, p] of plekken.entries()) {
        expect(p.r, `${aantal}`).toBeGreaterThan(4);
        expect(p.y - p.r).toBeGreaterThanOrEqual(VEILIG.boven);
        expect(p.y + p.r).toBeLessThanOrEqual(VEILIG.onder);
        expect(p.x - p.r).toBeGreaterThanOrEqual(ZIJKANT);
        expect(p.x + p.r).toBeLessThanOrEqual(DECOR.breedte - ZIJKANT);
        for (const q of plekken.slice(0, i)) expect(Math.hypot(p.x - q.x, p.y - q.y), `${aantal}: plek ${i}`).toBeGreaterThan(p.r);
      }
    }
    const strook = plekStrook(54);
    for (let gevuld = 0; gevuld < 54; gevuld++) {
      strook.zet(gevuld);
      expect(tel(strook.element, ".strook-stuk")).toBe(gevuld);
      expect(tel(strook.element, ".strook-plek-later")).toBe(54 - gevuld);
    }
    // geen witte vorm voor de plek die aan de beurt is (projectdocument 71, N3)
    expect(strook.element.innerHTML).not.toContain("#ffffff");
    strook.toonEinde();
    expect(tel(strook.element, ".strook-stuk")).toBe(54);
    expect(tel(strook.element, ".strook-plek-later")).toBe(0);
    expect(strook.element.dataset.einde).toBe("ja");
  });

  it("Fien staat links van Jef, eerst links in de strook en op het einde rechts", () => {
    const strook = plekStrook(50);
    const fienX = () => getal(strook.element.querySelector(".strook-fien"), "x");
    const start = fienX();
    expect(start).toBeLessThan(getal(strook.element.querySelector(".strook-jef"), "x"));
    strook.toonEinde();
    expect(fienX()).toBeGreaterThan(start + 1000);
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

describe("de spellen van les 10 tot 13: tot het einde, zonder een toets te verliezen", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  const stand = (podium: HTMLElement) => Number((podium.querySelector(".strook") as SVGSVGElement).dataset.stap);

  for (const id of NIEUW) {
    it(`les ${id}: elke toets 30 ms na de vorige telt, ook over de grens van een regel`, () => {
      const l = les(id);
      const blok = spelVan(l);
      const { ctx, podium, aanslagen, regels, aantalVolgende } = maakContext(l);
      const inst = blokFunctie(blok as Blok)!(blok as Blok, ctx);
      expect(podium.querySelector(".opdracht-tekst")!.textContent).toBe("Typ wat je ziet.");
      expect(podium.querySelector(".spel-doel")!.textContent).toBe(blok.doel);
      expect(podium.querySelector(".spelkaart")!.classList.contains("spel-veilig")).toBe(true);
      expect(podium.querySelector(".strook")!.classList.contains(`${blok.spel}-strook`)).toBe(true);
      let getypt = 0;
      let spaties = 0;
      while (bezig(podium)) {
        // de strook telt woorden: een stap na de spatie na een woord (projectdocument 71, N4)
        expect(stand(podium), `voor toets ${getypt + 1}`).toBe(spaties);
        const teken = cursor(podium);
        druk(inst, teken);
        if (teken === " ") spaties++;
        getypt++;
        expect(getypt).toBeLessThan(200);
      }
      const getypteRegels = regels().map((r) => r.doel);
      expect(getypteRegels).toHaveLength(WOORDSPEL.regels);
      for (const regel of getypteRegels) {
        expect(regel).toMatch(/^[a-z]+ [a-z]+ $/);
        for (const woord of regel.trim().split(" ")) expect(blok.woorden).toContain(woord);
      }
      expect(getypt).toBe(getypteRegels.join("").length);
      expect(aanslagen()).toHaveLength(getypt);
      expect(aanslagen().every((a) => a.juist)).toBe(true);
      expect(podium.querySelector(".spel-slotzin")!.textContent).toBe(blok.slot);
      expect((podium.querySelector(".strook") as SVGSVGElement).dataset.einde).toBe("ja");
      druk(inst, "f");
      expect(aantalVolgende()).toBe(0);
      druk(inst, "Enter");
      expect(aantalVolgende()).toBe(1);
    });

    it(`les ${id}: een foute toets verandert de strook niet`, () => {
      const l = les(id);
      const blok = spelVan(l);
      const { ctx, podium, aantalFouten } = maakContext(l);
      const inst = blokFunctie(blok as Blok)!(blok as Blok, ctx);
      const eerste = cursor(podium);
      druk(inst, eerste);
      const voor = podium.querySelector(".strook")!.innerHTML;
      const juist = cursor(podium);
      druk(inst, juist === "q" ? "m" : "q");
      expect(aantalFouten()).toBe(1);
      expect(podium.querySelector(".strook")!.innerHTML).toBe(voor);
      druk(inst, juist);
      expect(stand(podium)).toBe([eerste, juist].filter((c) => c === " ").length);
    });
  }

  it("de woorden van een spel zijn kort (hoogstens vijf letters), en er zijn er genoeg", () => {
    for (const id of NIEUW) {
      const woorden = spelVan(les(id)).woorden!;
      expect(woorden.length, `les ${id}`).toBeGreaterThanOrEqual(WOORDSPEL.regels * WOORDSPEL.woordenPerRegel);
      expect(new Set(woorden).size).toBe(woorden.length);
      for (const woord of woorden) expect(woord.length, `les ${id}: "${woord}"`).toBeLessThanOrEqual(5);
    }
  });
});

// ---------------------------------------------------------------- het startscherm, extra oefenen en de oefenpagina

describe("les 10 tot 13: het derde tabblad, extra oefenen en de oefenpagina", () => {
  function toeval(zaad: number) {
    let s = zaad;
    return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
  }

  it("les 10 tot 13 staan in een derde tabblad", () => {
    expect(DELEN[2]).toEqual({ nummer: 3, titel: "Alle letters", lessen: NIEUW });
    expect(DELEN.flatMap((d) => d.lessen)).toEqual(LESSEN.map((l) => l.id));
  });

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
      expect(uitLes / totaal, `les ${id}`).toBeGreaterThan(0.6);
    }
  });

  it("de oefenpagina volgt de les: woorden en zinnen bij elke nieuwe les", () => {
    const v = nieuweVoortgang();
    for (const l of LESSEN) lesVoortgang(v, l.id).eindeBereikt = true;
    const open = oefenLessen(v, LESSEN);
    expect(open.map((l) => l.id)).toEqual(LESSEN.filter((l) => l.id > 0).map((l) => l.id));
    for (const id of NIEUW) {
      const knoppen = soortKnoppen({ bron: "les", les: id }, open, LESSEN);
      expect(knoppen.map((k) => k.kan), `les ${id}`).toEqual([true, true, true]);
    }
  });
});
