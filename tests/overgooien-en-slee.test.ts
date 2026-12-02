// @vitest-environment jsdom
//
// De twee spellen die anders werken (projectdocumenten 10 en 19; docs/beslissingen.md, 41):
// - Overgooien (les 2): de bal ligt bij wie aan de beurt is, Fien voor de
//   linkerhand, Jef voor de rechterhand, en wisselt per juiste toets van kant;
// - Met de slee naar beneden (les 4): de slee met Jef gaat per woord een
//   vlaggetje verder, en dat vlaggetje krijgt zijn kleur.

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { LESSEN } from "../src/content";
import type { Blok, Les, SpelBlok } from "../src/content/types";
import type { BlokContext, BlokInstantie } from "../src/blokken/context";
import { blokFunctie } from "../src/blokken";
import { toetsVoorTeken } from "../src/logica/indeling";
import { controleerRegel } from "../src/logica/regelcheck";
import type { TypOefening } from "../src/logica/typen";
import { nieuweVoortgang } from "../src/logica/voortgang";
import { BAL, OVERGOOIEN, OVERGOOIEN_FIGUREN, isLinks, overgooiRegels, overgooienStrook, plaatsInTeller } from "../src/spellen/overgooien";
import { SLEE, SLEE_FIGUREN, baan, plaatsVanSlee, plaatsVanVlag, sleeHoogte, sleeStrook, vlagHoogte, woordEinden } from "../src/spellen/slee";
import { DECOR, VEILIG, ZIJKANT } from "../src/spellen/strook-basis";

const les = (id: number) => LESSEN.find((l) => l.id === id)!;
const spelVan = (l: Les) => l.online.find((b): b is SpelBlok => b.type === "spel")!;
const tel = (e: Element, kies: string) => e.querySelectorAll(kies).length;
const getal = (e: Element | null, naam: string) => Number(e!.getAttribute(naam));
function toeval(zaad: number) {
  let s = zaad;
  return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
}

// ---------------------------------------------------------------- Overgooien

describe("Overgooien (les 2): de regels", () => {
  const blok = spelVan(les(2));

  it("drie regels van tien letters, om en om links en rechts, te beginnen bij Fien", () => {
    for (let zaad = 1; zaad <= 50; zaad++) {
      const regels = overgooiRegels(blok.tekens, les(2).nieuweToetsen, toeval(zaad));
      expect(regels).toHaveLength(OVERGOOIEN.regels);
      const tekst = regels.join("");
      expect(tekst).toHaveLength(30);
      [...tekst].forEach((letter, i) => {
        expect(blok.tekens, `zaad ${zaad}`).toContain(letter);
        expect(isLinks(letter), `zaad ${zaad}: letter ${i} (${letter})`).toBe(i % 2 === 0);
      });
      for (const regel of regels) expect(controleerRegel(regel, les(2).geleerdeToetsen)).toEqual({ ok: true });
    }
  });

  it("de eerste regel heeft alleen de nieuwe letters (d en k); daarna komen alle vier de letters voor", () => {
    let metAlleVier = 0;
    for (let zaad = 1; zaad <= 50; zaad++) {
      const regels = overgooiRegels(blok.tekens, les(2).nieuweToetsen, toeval(zaad));
      expect(regels[0]).toBe("dkdkdkdkdk");
      if (["d", "f", "k", "j"].every((x) => (regels[1] + regels[2]).includes(x))) metAlleVier++;
      // na de eerste regel (vijf letters per kant): nooit drie keer dezelfde letter na elkaar aan dezelfde kant
      for (const kant of [0, 1]) {
        const rij = [...regels.join("")].filter((_, i) => i % 2 === kant);
        for (let i = 5; i < rij.length; i++) expect(rij[i] === rij[i - 1] && rij[i] === rij[i - 2], `zaad ${zaad}, kant ${kant}, letter ${i}`).toBe(false);
      }
    }
    expect(metAlleVier).toBeGreaterThan(45);
  });

  it("d en f zijn van Fien (links), k en j van Jef (rechts)", () => {
    expect(["d", "f", "k", "j"].map(isLinks)).toEqual([true, true, false, false]);
  });

  it("de doelzin zegt waar de bal ligt, en de slotzin is die van projectdocument 19", () => {
    expect(blok.doel).toContain("De bal ligt bij wie aan de beurt is");
    expect(blok.doel.split(/(?<=[.!?])\s+/)).toHaveLength(3);
    expect(blok.slot).toBe("Dertig keer gevangen!");
  });
});

describe("Overgooien (les 2): de strook", () => {
  const tekst = "dkdkdkdkdk" + "fjdkfkdjfj" + "dkfjdjfkdk";
  const balX = (e: Element) => getal(e.querySelector(".overgooien-bal"), "x") + getal(e.querySelector(".overgooien-bal"), "width") / 2;

  it("drie lagen: de prent, de teller en de bal, en Fien en Jef ver uit elkaar; geen hond (die komt in les 5)", () => {
    const { element } = overgooienStrook(tekst);
    const lagen = [...element.children];
    expect(lagen).toHaveLength(3);
    expect(lagen[0].tagName).toBe("image");
    expect(lagen[0].classList.contains("strook-decor")).toBe(true);
    const fien = getal(element.querySelector(".strook-fien"), "x");
    const jef = getal(element.querySelector(".strook-jef"), "x");
    expect(jef - fien).toBeGreaterThan(1200);
    expect(element.querySelector(".strook-hond")).toBeNull();
    expect(element.textContent).toBe("");
    expect(element.innerHTML).not.toMatch(/animate|transition/);
  });

  it("de bal ligt bij wie aan de beurt is: bij Fien voor de linkerhand, bij Jef voor de rechterhand", () => {
    const strook = overgooienStrook(tekst);
    for (let gedaan = 0; gedaan < tekst.length; gedaan++) {
      strook.zet(gedaan);
      const links = isLinks(tekst[gedaan]);
      expect(strook.element.dataset.bal, `na ${gedaan}`).toBe(links ? "fien" : "jef");
      expect(balX(strook.element)).toBe(links ? BAL.bijFien : BAL.bijJef);
      // er is altijd precies een bal
      expect(tel(strook.element, ".overgooien-bal")).toBe(1);
      expect(strook.element.getAttribute("aria-label")).toContain(links ? "bij Fien" : "bij Jef");
    }
    // de bal ligt tussen Fien en Jef, aan de kant van de ander
    expect(BAL.bijFien).toBeGreaterThan(getal(strook.element.querySelector(".strook-fien"), "x"));
    expect(BAL.bijJef).toBeLessThan(getal(strook.element.querySelector(".strook-jef"), "x"));
  });

  it("na elke juiste toets ligt de bal aan de andere kant", () => {
    const strook = overgooienStrook(tekst);
    let vorige = strook.element.dataset.bal;
    for (let gedaan = 1; gedaan < tekst.length; gedaan++) {
      strook.zet(gedaan);
      expect(strook.element.dataset.bal, `na ${gedaan}`).not.toBe(vorige);
      vorige = strook.element.dataset.bal;
    }
  });

  it("de teller: een kleine bal per worp, drie rijen van tien, geen plek met een rand (een signaal tegelijk)", () => {
    const strook = overgooienStrook(tekst);
    for (let gedaan = 0; gedaan <= tekst.length; gedaan++) {
      strook.zet(gedaan);
      expect(tel(strook.element, ".strook-stuk")).toBe(gedaan);
      expect(tel(strook.element, ".strook-plek-later")).toBe(30 - gedaan);
      expect(tel(strook.element, ".strook-plek-nu")).toBe(0);
    }
    const plekken = Array.from({ length: 30 }, (_, i) => plaatsInTeller(i, 30));
    expect(new Set(plekken.map((p) => p.y)).size).toBe(3);
    for (const p of plekken) {
      expect(p.y - p.r).toBeGreaterThanOrEqual(VEILIG.boven);
      expect(p.y + p.r).toBeLessThanOrEqual(VEILIG.onder);
      // de teller ligt tussen de twee plaatsen van de bal
      expect(p.x - p.r).toBeGreaterThan(BAL.bijFien + BAL.r);
      expect(p.x + p.r).toBeLessThan(BAL.einde - BAL.r);
    }
  });

  it("het einde: dertig keer gevangen, Fien staat bij Jef rechts met de bal, en de slotzin hangt rechts", () => {
    const strook = overgooienStrook(tekst);
    strook.toonEinde();
    expect(tel(strook.element, ".strook-stuk")).toBe(30);
    expect(strook.element.dataset.einde).toBe("ja");
    expect(strook.element.dataset.bal).toBe("einde");
    const fien = getal(strook.element.querySelector(".strook-fien"), "x");
    expect(fien).toBeGreaterThan(1500);
    expect(fien).toBeLessThan(getal(strook.element.querySelector(".strook-jef"), "x"));
    expect(OVERGOOIEN_FIGUREN.einde).toBeGreaterThan(0.8);
    expect(OVERGOOIEN_FIGUREN.start).toBeLessThan(0.3);
  });
});

// ---------------------------------------------------------------- de slee

describe("Met de slee naar beneden (les 4): de strook", () => {
  const regels = ["les ", "ijs ", "slee ", "elf ", "ski ", "fles ", "lief ", "lied ", "kleed ", "is "];
  const einden = woordEinden(regels);
  const totaal = einden.at(-1)!;
  const sleeX = (e: Element) => getal(e.querySelector(".slee-prent"), "x") + getal(e.querySelector(".slee-prent"), "width") / 2;

  it("na zoveel tekens is elk woord af: het woord en zijn spatie", () => {
    expect(einden).toEqual([4, 8, 13, 17, 21, 26, 31, 36, 42, 45]);
  });

  it("drie lagen: de prent, de vlaggetjes en de slee, en Fien die beneden wacht; Jef zit op de slee", () => {
    const { element } = sleeStrook(einden);
    const lagen = [...element.children];
    expect(lagen).toHaveLength(3);
    expect(lagen[0].tagName).toBe("image");
    expect(element.querySelector(".strook-fien")).not.toBeNull();
    expect(element.querySelector(".strook-jef")).toBeNull();
    expect(tel(element, ".slee-prent")).toBe(1);
    expect(tel(element, ".slee-vlag")).toBe(SLEE.woorden);
    expect(element.textContent).toBe("");
    expect(element.innerHTML).not.toMatch(/animate|transition/);
  });

  it("de slee blijft staan tijdens een woord en gaat een vlaggetje verder als het woord af is, met zijn spatie", () => {
    const strook = sleeStrook(einden);
    let woorden = 0;
    for (let gedaan = 0; gedaan <= totaal; gedaan++) {
      strook.zet(gedaan);
      if (einden.includes(gedaan)) woorden++;
      expect(strook.element.dataset.woorden, `na ${gedaan} tekens`).toBe(String(woorden));
      expect(sleeX(strook.element)).toBeCloseTo(plaatsVanSlee(woorden, 10).x, 5);
      expect(tel(strook.element, ".slee-vlag.is-gekleurd")).toBe(woorden);
      expect(tel(strook.element, ".slee-vlag.is-bleek")).toBe(10 - woorden);
      // het vlaggetje waar de slee naartoe gaat, is er altijd precies een, tot het laatste woord af is
      expect(tel(strook.element, ".strook-plek-nu")).toBe(woorden < 10 ? 1 : 0);
    }
  });

  it("de baan loopt naar rechts en naar beneden; de slee en de vlaggetjes staan in de veilige zone", () => {
    for (let x = 500; x < 1800; x += 50) expect(baan(x + 50)).toBeGreaterThanOrEqual(baan(x));
    let vorige = plaatsVanSlee(0, 10);
    for (let w = 0; w <= 10; w++) {
      const p = plaatsVanSlee(w, 10);
      expect(p.onder - sleeHoogte(p.x), `slee ${w}`).toBeGreaterThanOrEqual(VEILIG.boven);
      // beneden is de slee dichterbij en dus groter
      if (w > 0) expect(sleeHoogte(p.x)).toBeGreaterThan(sleeHoogte(vorige.x));
      expect(p.onder).toBeLessThanOrEqual(VEILIG.onder);
      expect(p.x - 70).toBeGreaterThanOrEqual(ZIJKANT);
      if (w > 0) {
        expect(p.x - vorige.x).toBeCloseTo(112, 5);
        expect(p.onder).toBeGreaterThanOrEqual(vorige.onder);
      }
      vorige = p;
    }
    for (let i = 0; i < 10; i++) {
      const v = plaatsVanVlag(i, 10);
      expect(v.voet - vlagHoogte(v.x), `vlag ${i}`).toBeGreaterThanOrEqual(VEILIG.boven);
      expect(v.voet).toBeLessThanOrEqual(VEILIG.onder);
      // het vlaggetje staat net voorbij de plek waar de slee stopt
      expect(v.x).toBeGreaterThan(plaatsVanSlee(i + 1, 10).x + 60);
      expect(v.x).toBeLessThan(DECOR.breedte - ZIJKANT);
    }
  });

  it("het einde: Jef is beneden bij Fien, alle vlaggetjes hebben hun kleur, en de slotzin hangt rechts", () => {
    const strook = sleeStrook(einden);
    strook.toonEinde();
    expect(strook.element.dataset.einde).toBe("ja");
    expect(tel(strook.element, ".slee-vlag.is-gekleurd")).toBe(10);
    expect(tel(strook.element, ".strook-plek-nu")).toBe(0);
    const fien = getal(strook.element.querySelector(".strook-fien"), "x");
    expect(sleeX(strook.element)).toBeLessThan(fien);
    expect(fien - sleeX(strook.element)).toBeLessThan(300);
    // het laatste vlaggetje staat tussen de slee en Fien
    expect(plaatsVanVlag(9, 10).x + 70).toBeLessThan(fien);
    expect(SLEE_FIGUREN.einde).toBeGreaterThan(0.8);
    expect(SLEE_FIGUREN.start).toBeLessThan(0.27);
  });

  it("de doelzin en de slotzin van les 4", () => {
    const blok = spelVan(les(4));
    expect(blok.doel).toContain("tien vlaggetjes");
    expect(blok.slot).toBe("Jef is beneden. Goed gestuurd!");
    expect(blok.tekst).toBe("Typ het woord dat je ziet.");
    expect(blok.woorden!.length).toBeGreaterThanOrEqual(SLEE.woorden);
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

describe("Overgooien en de slee: tot het einde, zonder een toets te verliezen", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());
  const strookVan = (podium: HTMLElement) => podium.querySelector(".strook") as SVGSVGElement;

  it("Overgooien: dertig worpen, de bal ligt telkens aan de kant van de hand die typt", () => {
    const l = les(2);
    const blok = spelVan(l);
    const { ctx, podium, aanslagen, regels, aantalVolgende, aantalFouten } = maakContext(l);
    const inst = blokFunctie(blok as Blok)!(blok as Blok, ctx);
    expect(podium.querySelector(".opdracht-tekst")!.textContent).toBe("Typ de letter die je ziet.");
    expect(podium.querySelector(".spel-doel")!.textContent).toBe(blok.doel);
    expect(podium.querySelector(".spelkaart")!.classList.contains("spel-veilig")).toBe(true);
    let getypt = 0;
    while (bezig(podium)) {
      const teken = cursor(podium);
      expect(strookVan(podium).dataset.stap).toBe(String(getypt));
      expect(strookVan(podium).dataset.bal, `toets ${getypt + 1} (${teken})`).toBe(isLinks(teken) ? "fien" : "jef");
      if (getypt === 3) {
        // een foute toets: de bal blijft liggen
        const voor = strookVan(podium).innerHTML;
        druk(inst, teken === "d" ? "k" : "d");
        expect(aantalFouten()).toBe(1);
        expect(strookVan(podium).innerHTML).toBe(voor);
      }
      druk(inst, teken);
      getypt++;
      expect(getypt).toBeLessThanOrEqual(30);
    }
    expect(getypt).toBe(30);
    expect(regels().map((r) => r.doel.length)).toEqual([10, 10, 10]);
    expect(aanslagen().filter((a) => a.juist)).toHaveLength(30);
    expect(podium.querySelector(".spel-slotzin")!.textContent).toBe("Dertig keer gevangen!");
    expect(strookVan(podium).dataset.einde).toBe("ja");
    expect(podium.querySelector(".spelkaart")!.classList.contains("einde-rechts")).toBe(true);
    druk(inst, "f");
    expect(aantalVolgende()).toBe(0);
    druk(inst, "Enter");
    expect(aantalVolgende()).toBe(1);
  });

  it("de slee: tien woorden, een per regel; de slee gaat pas verder na de spatie", () => {
    const l = les(4);
    const blok = spelVan(l);
    const { ctx, podium, aanslagen, regels, aantalVolgende, aantalFouten } = maakContext(l);
    const inst = blokFunctie(blok as Blok)!(blok as Blok, ctx);
    expect(podium.querySelector(".spel-doel")!.textContent).toBe(blok.doel);
    let getypt = 0;
    let woorden = 0;
    while (bezig(podium)) {
      const teken = cursor(podium);
      expect(strookVan(podium).dataset.woorden, `voor toets ${getypt + 1}`).toBe(String(woorden));
      if (getypt === 1) {
        // een foute letter: de slee blijft staan
        const voor = strookVan(podium).innerHTML;
        druk(inst, "q");
        expect(aantalFouten()).toBe(1);
        expect(strookVan(podium).innerHTML).toBe(voor);
      }
      druk(inst, teken);
      getypt++;
      if (teken === " ") woorden++;
      expect(getypt).toBeLessThan(120);
    }
    expect(woorden).toBe(SLEE.woorden);
    const getypteRegels = regels().map((r) => r.doel);
    expect(getypteRegels).toHaveLength(10);
    for (const regel of getypteRegels) {
      expect(regel).toMatch(/^[a-z]+ $/);
      expect(blok.woorden).toContain(regel.trim());
    }
    expect(new Set(getypteRegels).size).toBe(10);
    expect(aanslagen().filter((a) => a.juist)).toHaveLength(getypt);
    expect(podium.querySelector(".spel-slotzin")!.textContent).toBe(blok.slot);
    expect(strookVan(podium).dataset.einde).toBe("ja");
    expect(podium.querySelector(".spelkaart")!.classList.contains("einde-rechts")).toBe(true);
    druk(inst, "Enter");
    expect(aantalVolgende()).toBe(1);
  });
});
