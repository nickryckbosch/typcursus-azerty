// @vitest-environment jsdom
//
// Start (les 0) na de klastest van 30 november (projectdocument 44;
// docs/beslissingen.md, punt 31): het gedrag van de stappen Goed zitten, Jouw
// toetsenbord, Toetsenjacht, Het toetsenbordhuis, De bultjes en Vingers thuis,
// en het einde van de les. De app werkt met toetscodes; een aanslag gaat
// nooit verloren en een ingehouden toets telt een keer. Bewuste
// uitzonderingen: het aftellen tussen twee beurten van De bultjes (12y) en de
// korte rust na een verkeerde rij in Het toetsenbordhuis (rammen helpt niet).

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { LESSEN } from "../src/content";
import type { Blok } from "../src/content/types";
import type { BlokContext, BlokInstantie } from "../src/blokken/context";
import { afsluiter } from "../src/blokken/afsluiter";
import { bultjes, STAP_MS, THUISTOETSEN } from "../src/blokken/bultjes";
import { eigenToetsenbord } from "../src/blokken/eigentoetsenbord";
import { houding } from "../src/blokken/houding";
import { huis } from "../src/blokken/huis";
import { thuis } from "../src/blokken/thuis";
import { toetsenjacht } from "../src/blokken/toetsenjacht";
import { isLesOpen, nieuweVoortgang } from "../src/logica/voortgang";
import { lesScherm } from "../src/schermen/les";
import { maakHanden } from "../src/weergave/handen";
import { maakToetsenbord } from "../src/weergave/toetsenbord";

const LES0 = LESSEN[0];
const blokVan = <T extends Blok["type"]>(type: T) => LES0.online.find((b) => b.type === type) as Extract<Blok, { type: T }>;

function maakContext() {
  const podium = document.createElement("main");
  const toetsenbord = maakToetsenbord(LES0.geleerdeToetsen);
  const handen = maakHanden("linkerhand", "rechterhand");
  document.body.replaceChildren(podium, toetsenbord.element, handen.links, handen.rechts);
  let volgende = 0;
  const hulp: (string | null)[] = [];
  const hulpzinnen: (string | null)[] = [];
  const gezegd: string[] = [];
  const app = { voortgang: nieuweVoortgang(), bewaar() {}, lessen: LESSEN, toonStart() {}, startLes() {} };
  const ctx: BlokContext = {
    app: app as unknown as BlokContext["app"],
    les: LES0,
    podium,
    toetsenbord,
    handen,
    toonHulp: (teken) => void hulp.push(teken),
    toonFout: (teken) => void hulp.push(teken),
    toonHulpzin: (tekst) => void hulpzinnen.push(tekst),
    hulpAltijd: true,
    hulpNaMs: 3000,
    extra: false,
    blokNummer: () => 0,
    zeg: (tekst) => void gezegd.push(tekst),
    volgende: () => void volgende++,
    gaNaar() {},
    indexVan: () => 0,
    bewaarPoging: () => 1,
    toonToetsenbord() {},
    // zoals het lesscherm: wat een blok naast het toetsenbord zet (de gevel), komt erachter te staan
    naastToetsenbord: (node) => void (node && toetsenbord.element.after(node)),
    later: (fn, ms) => void setTimeout(fn, ms),
    sessie: {},
  };
  const toets = (code: string) => [...toetsenbord.element.querySelectorAll<HTMLElement>(".toets")].filter((x) => x.dataset.code === code);
  return {
    ctx,
    app,
    aantalVolgende: () => volgende,
    hulp,
    /** de eigen zinnen in de hulpregel onder de kaart (zonder letters), in volgorde */
    hulpzinnen,
    /** wat de app voorleest als voorlezen aan staat, in volgorde */
    gezegd,
    tekst: (selector: string) => podium.querySelector(selector)?.textContent ?? "",
    zichtbaar: (selector: string) => {
      const e = podium.querySelector(selector);
      return !!e && !e.classList.contains("onzichtbaar");
    },
    /** de toetsen die op het schermtoetsenbord aangewezen worden */
    aangewezen: () => toetsenbord.element.querySelectorAll(".toets.volgende").length,
    /** de toetsen die op het schermtoetsenbord branden */
    brandt: () => toetsenbord.element.querySelectorAll(".toets.gedrukt").length,
    toets,
    actieveVingers: () => document.querySelectorAll(".vinger-vlak.actief").length,
    alleVingers: () => document.querySelectorAll(".vinger-vlak").length,
  };
}

const KEY: Record<string, string> = { Space: " ", Enter: "Enter", NumpadEnter: "Enter", Backspace: "Backspace", ShiftLeft: "Shift", ShiftRight: "Shift", KeyF: "f", KeyJ: "j", KeyS: "s", KeyK: "k", KeyQ: "a", KeyE: "e", KeyR: "r", KeyC: "c" };

function druk(inst: BlokInstantie, code: string, repeat = false): void {
  inst.opToets?.({ key: KEY[code], code, repeat, ctrlKey: false, altKey: false, metaKey: false } as KeyboardEvent);
  vi.advanceTimersByTime(30);
}

beforeEach(() => {
  vi.useFakeTimers();
  window.requestAnimationFrame ??= ((fn: FrameRequestCallback) => setTimeout(() => fn(0), 0)) as typeof requestAnimationFrame;
});
afterEach(() => vi.useRealTimers());

describe("les 0, stap 2: Goed zitten", () => {
  it("toont de opdracht, de tekstballon en drie kaartjes, elk met zijn prent boven de titel; alleen Enter gaat verder", () => {
    const { ctx, tekst, aantalVolgende } = maakContext();
    const inst = houding(blokVan("houding"), ctx);
    expect(tekst(".opdracht-tekst")).toBe("Ga goed zitten. Zit je klaar? Druk dan op Verder.");
    expect(tekst(".doel-ballon")).toBe("Voeten plat, rug recht, schouders los!");
    expect([...ctx.podium.querySelectorAll(".zit-kaartje b")].map((e) => e.textContent)).toEqual(["Voeten plat", "Rug recht", "Schouders los"]);
    expect(ctx.podium.querySelector(".lamp-tekening")).toBeNull();
    // Elk kaartje heeft zijn prent boven de titel (H1 tot H3, projectdocument 44, K5), even hoog door de stijl van .zit-prent.
    const kaartjes = [...ctx.podium.querySelectorAll(".zit-kaartje")];
    for (const kaartje of kaartjes) {
      expect(kaartje.children).toHaveLength(3);
      expect(kaartje.children[0].matches("img.zit-prent")).toBe(true);
    }
    // Fien en Jef met alleen hun bovenlijf staan op een dunne lijn (beslissingen 30).
    expect(ctx.podium.querySelector(".op-lijn .figuur-gezicht")).not.toBeNull();
    druk(inst, "Space");
    druk(inst, "KeyF");
    druk(inst, "Enter", true); // een ingehouden Enter van het vorige scherm
    expect(aantalVolgende()).toBe(0);
    druk(inst, "Enter");
    expect(aantalVolgende()).toBe(1);
  });
});

describe("les 0, stap 4: Jouw toetsenbord", () => {
  const start = () => {
    const c = maakContext();
    const inst = eigenToetsenbord(blokVan("eigen-toetsenbord"), c.ctx);
    return { ...c, inst };
  };

  it("eerst tonen: Fien en Jef zeggen het, de spatiebalk staat groot getekend en het schermtoetsenbord wijst ze aan", () => {
    const { ctx, tekst, aangewezen, toets, gezegd } = start();
    expect(tekst(".doel-ballon")).toBe("Kijk naar je eigen toetsenbord. Op het scherm zie je het ook.");
    expect(tekst(".opdracht-tekst")).toBe("Druk op de spatiebalk: de lange toets onderaan.");
    expect(tekst(".jacht-naam")).toBe("De spatiebalk");
    expect(ctx.podium.querySelector(".jacht-vak svg")).not.toBeNull();
    expect(aangewezen()).toBe(1);
    expect(toets("Space")[0].classList.contains("volgende")).toBe(true);
    // voorlezen: de zin van Fien en Jef en de opdracht, een keer
    expect(gezegd).toHaveLength(1);
    expect(gezegd[0]).toContain("Kijk naar je eigen toetsenbord.");
  });

  it("een andere toets: de melding, en de app wacht op de spatiebalk", () => {
    const { inst, tekst, zichtbaar, aantalVolgende } = start();
    expect(zichtbaar(".wachtzin")).toBe(false);
    druk(inst, "KeyF");
    expect(zichtbaar(".wachtzin")).toBe(true);
    expect(tekst(".wachtzin")).toBe("Nog niet. Zoek de lange toets onderaan.");
    druk(inst, "Enter"); // Enter is hier nog geen Verder
    expect(aantalVolgende()).toBe(0);
    expect(zichtbaar(".enter-rij")).toBe(false);
    expect(tekst(".jacht-naam")).toBe("De spatiebalk");
  });

  it("de spatiebalk: ze blijft op het scherm branden, Fien en Jef zeggen wat het kind zag, en Verder komt erbij", () => {
    const { ctx, inst, tekst, zichtbaar, brandt, aangewezen, toets, aantalVolgende } = start();
    druk(inst, "KeyF");
    druk(inst, "Space");
    expect(tekst(".doel-ballon")).toBe("Zie je? Wat je drukt, licht hier op.");
    expect(zichtbaar(".wachtzin")).toBe(false);
    expect(aangewezen()).toBe(0);
    // ze dooft niet na een halve seconde: het kind leest eerst de zin en kijkt dan naar het scherm
    vi.advanceTimersByTime(5000);
    expect(brandt()).toBe(1);
    expect(toets("Space")[0].classList.contains("gedrukt")).toBe(true);
    expect(ctx.podium.querySelector(".jacht-vak .vinkje")).not.toBeNull();
    expect(zichtbaar(".enter-rij")).toBe(true);
    expect(aantalVolgende()).toBe(0);
    druk(inst, "Enter");
    expect(aantalVolgende()).toBe(1);
  });

  it("daarna licht elke toets die het kind drukt even op: wat je drukt, licht hier op", () => {
    const { inst, toets, aantalVolgende } = start();
    druk(inst, "Space");
    inst.opToets?.({ key: "f", code: "KeyF", repeat: false } as KeyboardEvent);
    expect(toets("KeyF")[0].classList.contains("gedrukt")).toBe(true);
    vi.advanceTimersByTime(600);
    expect(toets("KeyF")[0].classList.contains("gedrukt")).toBe(false);
    expect(toets("Space")[0].classList.contains("gedrukt")).toBe(true);
    expect(aantalVolgende()).toBe(0);
  });

  it("een ingehouden toets telt niet, en opruimen dooft het toetsenbord", () => {
    const { inst, tekst, zichtbaar, brandt } = start();
    druk(inst, "Space", true); // een ingehouden spatiebalk van het vorige scherm
    expect(tekst(".jacht-naam")).toBe("De spatiebalk");
    expect(zichtbaar(".enter-rij")).toBe(false);
    druk(inst, "Space");
    expect(brandt()).toBe(1);
    inst.opruimen?.();
    expect(brandt()).toBe(0);
  });
});

describe("les 0, stap 5: Toetsenjacht", () => {
  const start = () => {
    const c = maakContext();
    const inst = toetsenjacht(blokVan("toetsenjacht"), c.ctx);
    return { ...c, inst };
  };
  const REEKS = ["Enter", "Backspace", "ShiftLeft", "Backspace", "Enter", "Space", "ShiftRight"];

  it("vraagt zeven toetsen: eerst de drie nieuwe met hun zin, daarna de vier door elkaar (met de spatiebalk van de vorige stap)", () => {
    const { inst, tekst, aantalVolgende } = start();
    const namen: string[] = [];
    const zinnen: string[] = [];
    for (const code of REEKS) {
      namen.push(tekst(".jacht-naam"));
      zinnen.push(tekst(".doel-ballon"));
      druk(inst, code);
    }
    expect(namen).toEqual(["Enter", "Backspace", "Shift", "Backspace", "Enter", "De spatiebalk", "Shift"]);
    expect(zinnen.slice(0, 3)).toEqual([
      "Met Enter ga je verder. In een tekst begint Enter een nieuwe regel.",
      "Backspace wist het laatste teken: een stap terug.",
      "Shift maakt een hoofdletter.",
    ]);
    // de spatiebalk kent het kind al: ze heeft in de herhaling haar naam en haar zin
    expect(zinnen[5]).toBe("De spatiebalk maakt een witruimte tussen twee woorden.");
    // het slot: de slotzin in de tekstballon, de opdracht weg, de knop Verder erbij
    expect(tekst(".doel-ballon")).toBe("Knap! Je kent al vier toetsen bij naam.");
    expect(aantalVolgende()).toBe(0);
    druk(inst, "Enter");
    expect(aantalVolgende()).toBe(1);
  });

  it("elke toets van de herhaling heeft een naam en een zin", () => {
    const blok = blokVan("toetsenjacht");
    const gekend = [...(blok.bekend ?? []), ...blok.naamtoetsen].map((x) => x.toets);
    for (const soort of blok.herhaling) expect(gekend, soort).toContain(soort);
  });

  it("zeven juiste toetsen 30 ms na elkaar tellen allemaal", () => {
    const { inst, tekst, zichtbaar } = start();
    expect(zichtbaar(".enter-rij")).toBe(false);
    for (const code of REEKS) druk(inst, code);
    expect(tekst(".voortgang-teller")).toBe("7 van 7");
    expect(zichtbaar(".enter-rij")).toBe(true);
  });

  it("de eerste drie keer wijst het schermtoetsenbord de toets aan, daarna pas na een fout", () => {
    const { inst, aangewezen, tekst, zichtbaar } = start();
    expect(aangewezen()).toBe(2); // Enter bestaat uit twee delen
    druk(inst, "Enter");
    expect(aangewezen()).toBe(1); // Backspace
    druk(inst, "Backspace");
    expect(aangewezen()).toBe(2); // de linker en de rechter Shift
    druk(inst, "ShiftLeft");
    // de herhaling: geen hulp
    expect(aangewezen()).toBe(0);
    expect(zichtbaar(".wachtzin")).toBe(false);
    druk(inst, "KeyQ"); // een andere toets
    expect(aangewezen()).toBe(1);
    expect(zichtbaar(".wachtzin")).toBe(true);
    expect(tekst(".wachtzin")).toBe("Nog niet. Kijk op het toetsenbord.");
    expect(tekst(".jacht-naam")).toBe("Backspace"); // de app wacht op de juiste toets
    druk(inst, "Backspace");
    expect(zichtbaar(".wachtzin")).toBe(false);
    expect(tekst(".jacht-naam")).toBe("Enter");
  });

  it("Enter is hier geen Verder: het is een toets van de oefening", () => {
    const { inst, tekst, aantalVolgende, zichtbaar } = start();
    druk(inst, "Space"); // gevraagd: Enter
    expect(tekst(".jacht-naam")).toBe("Enter");
    expect(zichtbaar(".wachtzin")).toBe(true);
    druk(inst, "NumpadEnter"); // de Enter van het cijferblok is ook Enter
    expect(tekst(".jacht-naam")).toBe("Backspace");
    druk(inst, "Enter"); // gevraagd: Backspace
    expect(aantalVolgende()).toBe(0);
    expect(tekst(".jacht-naam")).toBe("Backspace");
    expect(zichtbaar(".wachtzin")).toBe(true);
  });

  it("de linker en de rechter Shift zijn allebei goed", () => {
    for (const shift of ["ShiftLeft", "ShiftRight"]) {
      const { inst, tekst } = start();
      for (const code of ["Enter", "Backspace"]) druk(inst, code);
      expect(tekst(".jacht-naam")).toBe("Shift");
      druk(inst, shift);
      expect(tekst(".voortgang-teller")).toBe("4 van 7");
    }
  });

  it("een ingehouden toets telt een keer", () => {
    const { inst, tekst } = start();
    druk(inst, "Enter");
    for (let i = 0; i < 5; i++) druk(inst, "Enter", true);
    expect(tekst(".jacht-naam")).toBe("Backspace");
    expect(tekst(".wachtzin").trim()).toBe(""); // geen foutmelding door het inhouden
  });

  it("de toets die het kind indrukt, licht een halve seconde op", () => {
    const { inst, brandt } = start();
    inst.opToets?.({ key: "Enter", code: "Enter", repeat: false } as KeyboardEvent);
    expect(brandt()).toBe(2); // Enter bestaat uit twee delen
    vi.advanceTimersByTime(400);
    expect(brandt()).toBe(2);
    vi.advanceTimersByTime(150);
    expect(brandt()).toBe(0);
  });

  it("toont de namen van Shift, Enter en Backspace alleen in deze stap", () => {
    const { inst, ctx } = start();
    expect(ctx.toetsenbord.element.classList.contains("met-naamtoetsen")).toBe(true);
    inst.opruimen?.();
    expect(ctx.toetsenbord.element.classList.contains("met-naamtoetsen")).toBe(false);
  });
});

describe("les 0, stap 6: Het toetsenbordhuis", () => {
  const LETTER: Record<string, string> = { zolder: "KeyE", woonkamer: "KeyF", kelder: "KeyC" };
  const start = () => {
    const c = maakContext();
    const blok = blokVan("toetsenbordhuis");
    const inst = huis(blok, c.ctx);
    const gevel = () => document.querySelector(".gevel")!;
    /** de rij die op het schermtoetsenbord oplicht (de klasse van haar rij), of null */
    const rijHulp = () => {
      const rij = c.ctx.toetsenbord.element.querySelector(".tb-rij.rij-hulp");
      return rij ? ["zolder", "woonkamer", "kelder"].find((r) => rij.classList.contains(`tb-rij-${r}`)) ?? "?" : null;
    };
    /** de verdieping van de gevel die dezelfde rand heeft, of null */
    const aanDeBeurt = () => {
      const laag = gevel().querySelector(".gevel-laag.aan-de-beurt");
      return laag ? ["zolder", "woonkamer", "kelder"].find((r) => laag.classList.contains(`gevel-${r}`))! : null;
    };
    const genoemd = () => [...gevel().querySelectorAll(".gevel-laag.genoemd")].map((l) => [...l.classList].find((k) => k.startsWith("gevel-") && k !== "gevel-laag")!.slice(6));
    const ramenAan = (rij?: string) => gevel().querySelectorAll(`${rij ? `.gevel-${rij} ` : ""}.raam.aan`).length;
    /** de rij uit de opdracht bovenaan */
    const gevraagd = () => ["zolder", "woonkamer", "kelder"].find((r) => c.tekst(".opdracht-tekst").includes(r));
    return { ...c, blok, inst, gevel, rijHulp, aanDeBeurt, genoemd, ramenAan, gevraagd };
  };

  it("eerst kijken: de gevel staat naast het toetsenbord, alle ramen uit en nog geen namen; een letter doet nog niets", () => {
    const { ctx, inst, gevel, tekst, zichtbaar, rijHulp, genoemd, ramenAan, gezegd, aantalVolgende } = start();
    expect(tekst(".doel-ballon")).toBe("Het toetsenbord is zoals een huis. Kijk maar.");
    expect(gezegd).toEqual(["Het toetsenbord is zoals een huis. Kijk maar."]);
    expect(gevel().previousElementSibling).toBe(ctx.toetsenbord.element);
    expect(gevel().querySelectorAll(".raam")).toHaveLength(6); // twee ramen per verdieping
    expect(ramenAan()).toBe(0);
    expect(genoemd()).toEqual([]);
    expect(rijHulp()).toBeNull();
    // het toetsenbord toont de cijferrij (het dak) als lege toetsen
    expect(ctx.toetsenbord.element.classList.contains("met-huis")).toBe(true);
    expect(ctx.toetsenbord.element.querySelector(".tb-rij-cijfers")!.textContent).toBe("");
    expect(zichtbaar(".enter-rij")).toBe(true);
    druk(inst, "KeyF");
    expect(ramenAan()).toBe(0);
    expect(tekst(".opdracht-tekst").trim()).toBe("");
    expect(aantalVolgende()).toBe(0);
  });

  it("dan per rij, van boven naar beneden: de rij licht op, de verdieping krijgt dezelfde rand en haar naam, en een letter doet een raam aan", () => {
    const { blok, inst, tekst, zichtbaar, rijHulp, aanDeBeurt, genoemd, ramenAan, gezegd } = start();
    druk(inst, "Enter");
    expect(zichtbaar(".enter-rij")).toBe(false);
    const rijen = ["zolder", "woonkamer", "kelder"];
    rijen.forEach((rij, i) => {
      expect(tekst(".doel-ballon")).toBe(blok.rijen[i].zegt);
      expect(tekst(".opdracht-tekst")).toBe(`Druk op een letter van de ${rij}.`);
      expect(rijHulp()).toBe(rij);
      expect(aanDeBeurt()).toBe(rij);
      // de naam komt erbij als de verdieping voorgesteld wordt, en blijft daarna staan
      expect(genoemd()).toEqual(rijen.slice(0, i + 1));
      expect(tekst(".voortgang-teller")).toBe(`${i + 1} van 6`);
      druk(inst, LETTER[rij]);
      expect(ramenAan(rij)).toBe(1);
    });
    // voorgelezen: de zin van Fien en Jef met de opdracht erachter, een keer per ronde
    expect(gezegd[1]).toBe("Dit is de zolder: de bovenste rij letters. Druk op een letter van de **zolder**.");
  });

  it("elke letter van de rij is goed; Shift en Enter tellen niet mee", () => {
    const { inst, ramenAan, hulpzinnen, gevraagd } = start();
    druk(inst, "Enter");
    druk(inst, "ShiftLeft");
    druk(inst, "Enter");
    expect(ramenAan()).toBe(0);
    expect(hulpzinnen.filter(Boolean)).toEqual([]);
    druk(inst, "KeyR"); // een andere letter van de zolder
    expect(ramenAan("zolder")).toBe(1);
    expect(gevraagd()).toBe("woonkamer");
  });

  it("een toets van een andere rij: de melding in de hulpregel, er gaat niets verloren, en even telt niets (rammen helpt niet)", () => {
    const { inst, ramenAan, hulpzinnen, gevraagd, rijHulp, tekst } = start();
    druk(inst, "Enter");
    druk(inst, "KeyF"); // woonkamer, gevraagd: zolder
    expect(hulpzinnen.at(-1)).toBe("Nog niet. Kijk naar de rij die oplicht.");
    expect(ramenAan()).toBe(0);
    expect(gevraagd()).toBe("zolder");
    expect(rijHulp()).toBe("zolder");
    expect(tekst(".voortgang-teller")).toBe("1 van 6");
    druk(inst, "KeyE"); // 30 ms later: telt nog niet
    expect(ramenAan()).toBe(0);
    vi.advanceTimersByTime(900);
    druk(inst, "KeyE");
    expect(ramenAan("zolder")).toBe(1);
    expect(hulpzinnen.at(-1)).toBeNull(); // de melding is weg
    expect(gevraagd()).toBe("woonkamer");
  });

  it("daarna dezelfde rijen door elkaar, zonder hulp vooraf: die komt na een fout of na even wachten", () => {
    const { blok, ctx, inst, tekst, rijHulp, aanDeBeurt, gevraagd, ramenAan } = start();
    druk(inst, "Enter");
    for (const rij of ["zolder", "woonkamer", "kelder"]) druk(inst, LETTER[rij]);
    // ronde 4: de eerste rij van "door elkaar", zonder dat ze oplicht
    expect(gevraagd()).toBe(blok.doorElkaar[0]);
    expect(tekst(".doel-ballon")).toBe("Weet je het nog? Kijk naar het huis.");
    expect(tekst(".voortgang-teller")).toBe("4 van 6");
    expect(rijHulp()).toBeNull();
    expect(aanDeBeurt()).toBeNull();
    // na even wachten: de rij en haar verdieping lichten op
    vi.advanceTimersByTime(ctx.hulpNaMs - 31);
    expect(rijHulp()).toBeNull();
    vi.advanceTimersByTime(1);
    expect(rijHulp()).toBe(blok.doorElkaar[0]);
    expect(aanDeBeurt()).toBe(blok.doorElkaar[0]);
    druk(inst, LETTER[blok.doorElkaar[0]]);
    expect(ramenAan(blok.doorElkaar[0])).toBe(2);
    // ronde 5: een toets van een andere rij, en de hulp komt meteen
    const rij5 = blok.doorElkaar[1];
    expect(rijHulp()).toBeNull();
    druk(inst, LETTER[rij5 === "woonkamer" ? "zolder" : "woonkamer"]);
    expect(rijHulp()).toBe(rij5);
    expect(aanDeBeurt()).toBe(rij5);
    // de hulp van daarnet komt niet nog eens na het wachten: de timer is gestopt
    vi.advanceTimersByTime(1000);
    druk(inst, LETTER[rij5]);
    expect(rijHulp()).toBeNull();
  });

  it("het einde: alle ramen branden, Fien en Jef zeggen het slot, en Enter gaat verder", () => {
    const { blok, inst, tekst, zichtbaar, ramenAan, rijHulp, aantalVolgende, gezegd } = start();
    druk(inst, "Enter");
    for (const rij of ["zolder", "woonkamer", "kelder", ...blok.doorElkaar]) druk(inst, LETTER[rij]);
    expect(ramenAan()).toBe(6);
    expect(rijHulp()).toBeNull();
    expect(tekst(".doel-ballon")).toBe("Je kent ons huis! In de woonkamer wonen je vingers.");
    expect(gezegd.at(-1)).toBe("Je kent ons huis! In de woonkamer wonen je vingers.");
    expect(tekst(".voortgang-teller")).toBe("6 van 6");
    expect(zichtbaar(".enter-rij")).toBe(true);
    // een letter doet nu niets meer; er komt ook geen hulp meer na het wachten
    druk(inst, "KeyF");
    vi.advanceTimersByTime(10_000);
    expect(rijHulp()).toBeNull();
    expect(aantalVolgende()).toBe(0);
    druk(inst, "Enter");
    expect(aantalVolgende()).toBe(1);
  });

  it("zes juiste toetsen 30 ms na elkaar tellen allemaal; een ingehouden toets telt een keer", () => {
    const { blok, inst, ramenAan, gevraagd } = start();
    druk(inst, "Enter");
    druk(inst, "KeyE");
    for (let i = 0; i < 5; i++) druk(inst, "KeyE", true); // de vinger blijft liggen: geen fout voor de woonkamer
    expect(gevraagd()).toBe("woonkamer");
    expect(ramenAan()).toBe(1);
    for (const rij of ["woonkamer", "kelder", ...blok.doorElkaar]) druk(inst, LETTER[rij]);
    expect(ramenAan()).toBe(6);
  });

  it("er verspringt niets tussen de rondes (K20): de tekstballon, de opdracht en de gevel blijven dezelfde elementen", () => {
    const { ctx, blok, inst, gevel } = start();
    druk(inst, "Enter");
    const ballon = ctx.podium.querySelector(".doel-ballon");
    const opdracht = ctx.podium.querySelector(".opdracht-tekst");
    const huisje = gevel();
    const aantal = huisje.querySelectorAll("*").length;
    for (const rij of ["zolder", "woonkamer", "kelder", ...blok.doorElkaar]) {
      druk(inst, LETTER[rij]);
      expect(ctx.podium.querySelector(".doel-ballon")).toBe(ballon);
      expect(ctx.podium.querySelector(".opdracht-tekst")).toBe(opdracht);
      expect(gevel()).toBe(huisje);
      expect(huisje.querySelectorAll("*").length).toBe(aantal);
    }
  });

  it("opruimen: het toetsenbord is weer gewoon en er komt geen hulp meer", () => {
    const { ctx, inst, rijHulp, hulpzinnen } = start();
    druk(inst, "Enter");
    for (const rij of ["zolder", "woonkamer", "kelder"]) druk(inst, LETTER[rij]);
    inst.opruimen?.();
    expect(ctx.toetsenbord.element.classList.contains("met-huis")).toBe(false);
    expect(hulpzinnen.at(-1)).toBeNull();
    vi.advanceTimersByTime(10_000);
    expect(rijHulp()).toBeNull();
    expect(vi.getTimerCount()).toBe(0);
  });
});

describe("les 0, stap 7: De bultjes", () => {
  const OPEN = "In de woonkamer zitten twee toetsen met een klein bultje. Leg je wijsvingers erop en druk ze allebei in.";
  const DICHT = "Sluit je ogen. Voel met je wijsvingers de twee bultjes. Druk ze allebei in.";
  const start = () => {
    const c = maakContext();
    const inst = bultjes(blokVan("bultjes"), c.ctx);
    const blauw = () => c.ctx.podium.querySelectorAll(".bult-kaart.aan").length;
    return { ...c, inst, blauw };
  };
  /** na de beurt met open ogen en het aftellen: de eerste beurt met de ogen dicht */
  const startDicht = () => {
    const c = start();
    druk(c.inst, "KeyF");
    druk(c.inst, "KeyJ");
    vi.advanceTimersByTime(4 * STAP_MS);
    return c;
  };

  it("toont de twee wijsvingers in kleur en noemt geen letters", () => {
    const { ctx, actieveVingers, hulp, inst } = start();
    expect(actieveVingers()).toBe(2);
    expect(ctx.podium.querySelectorAll(".bult-kaart")).toHaveLength(2);
    expect(ctx.podium.querySelector(".bult-kaartjes")!.textContent).toBe("");
    druk(inst, "KeyS");
    druk(inst, "KeyF");
    // de hulpregel ("Typ de f met je ...") wordt hier nooit gebruikt
    expect(hulp).toEqual([]);
    expect(ctx.podium.textContent).not.toMatch(/\b[fj]\b/);
  });

  it("eerst met open ogen: het schermtoetsenbord wijst de twee toetsen met een bultje aan tot ze gevonden zijn", () => {
    const { inst, tekst, zichtbaar, aangewezen, blauw, brandt, toets } = start();
    expect(tekst(".opdracht-tekst")).toBe(OPEN);
    expect(tekst(".voortgang-teller")).toBe("1 van 4");
    expect(aangewezen()).toBe(2);
    expect(toets("KeyF")[0].classList.contains("volgende")).toBe(true);
    expect(toets("KeyJ")[0].classList.contains("volgende")).toBe(true);
    druk(inst, "KeyS"); // een andere toets
    expect(tekst(".wachtzin")).toBe("Nog niet. Voel over de woonkamer.");
    expect(zichtbaar(".wachtzin")).toBe(true);
    expect(aangewezen()).toBe(2);
    druk(inst, "KeyF");
    expect(zichtbaar(".wachtzin")).toBe(false);
    expect(blauw()).toBe(1);
    expect(aangewezen()).toBe(1); // de andere toets blijft aangewezen
    expect(toets("KeyJ")[0].classList.contains("volgende")).toBe(true);
    druk(inst, "KeyJ");
    expect(aangewezen()).toBe(0);
    expect(brandt()).toBe(2);
    expect(tekst(".bult-zin")).toBe("Gevonden!");
    expect(tekst(".voortgang-teller")).toBe("2 van 4");
    // de opdracht van de ogen dicht komt als de handen weggaan, niet eerder
    expect(tekst(".opdracht-tekst")).toBe(OPEN);
    vi.advanceTimersByTime(STAP_MS - 30);
    expect(tekst(".opdracht-tekst")).toBe(DICHT);
    expect(tekst(".bult-zin")).toBe("Handen in je schoot.");
  });

  it("met de ogen dicht wijst het toetsenbord niets aan; de bultjes blijven branden tot ze allebei gevonden zijn, dan staat er een seconde \"Gevonden!\"", () => {
    const { inst, blauw, brandt, tekst, zichtbaar, aangewezen } = startDicht();
    expect(tekst(".opdracht-tekst")).toBe(DICHT);
    expect(tekst(".bult-zin")).toBe("Ogen dicht. Zoek de bultjes.");
    expect(zichtbaar(".bult-cijfer")).toBe(false);
    expect(aangewezen()).toBe(0);
    expect(brandt()).toBe(0);
    druk(inst, "KeyF");
    expect(blauw()).toBe(1);
    expect(aangewezen()).toBe(0);
    vi.advanceTimersByTime(2000); // langer dan een halve seconde
    expect(brandt()).toBe(1);
    druk(inst, "KeyF"); // twee keer hetzelfde bultje: het telt een keer
    expect(blauw()).toBe(1);
    druk(inst, "KeyJ");
    expect(blauw()).toBe(2);
    expect(brandt()).toBe(2);
    expect(zichtbaar(".bult-zin")).toBe(true);
    expect(tekst(".bult-zin")).toBe("Gevonden!");
    expect(zichtbaar(".bult-cijfer")).toBe(false);
    expect(tekst(".voortgang-teller")).toBe("3 van 4");
  });

  it("telt af tussen twee beurten: 3, 2, 1, elk een seconde, en dan \"Ogen dicht. Zoek de bultjes.\"", () => {
    const { inst, blauw, brandt, tekst, zichtbaar } = start();
    expect(zichtbaar(".bult-zin")).toBe(false);
    expect(zichtbaar(".bult-cijfer")).toBe(false);
    inst.opToets?.({ key: "f", code: "KeyF", repeat: false } as KeyboardEvent);
    inst.opToets?.({ key: "j", code: "KeyJ", repeat: false } as KeyboardEvent);
    const beeld = () => [tekst(".bult-zin"), zichtbaar(".bult-cijfer") ? tekst(".bult-cijfer") : ""];
    expect(beeld()).toEqual(["Gevonden!", ""]);
    vi.advanceTimersByTime(STAP_MS - 1);
    expect(beeld()).toEqual(["Gevonden!", ""]);
    vi.advanceTimersByTime(1);
    // de handen gaan weg: de kaartjes en de toetsen doven
    expect(beeld()).toEqual(["Handen in je schoot.", "3"]);
    expect(blauw()).toBe(0);
    expect(brandt()).toBe(0);
    vi.advanceTimersByTime(STAP_MS);
    expect(beeld()).toEqual(["Handen in je schoot.", "2"]);
    vi.advanceTimersByTime(STAP_MS);
    expect(beeld()).toEqual(["Handen in je schoot.", "1"]);
    vi.advanceTimersByTime(STAP_MS - 1);
    expect(beeld()).toEqual(["Handen in je schoot.", "1"]);
    vi.advanceTimersByTime(1);
    expect(beeld()).toEqual(["Ogen dicht. Zoek de bultjes.", ""]);
    // die zin blijft staan tot het kind de twee bultjes gevonden heeft
    vi.advanceTimersByTime(60_000);
    expect(beeld()).toEqual(["Ogen dicht. Zoek de bultjes.", ""]);
    expect(zichtbaar(".bult-zin")).toBe(true);
    druk(inst, "KeyJ");
    expect(beeld()).toEqual(["Ogen dicht. Zoek de bultjes.", ""]);
    expect(blauw()).toBe(1);
    druk(inst, "KeyF");
    expect(beeld()).toEqual(["Gevonden!", ""]);
    expect(tekst(".voortgang-teller")).toBe("3 van 4");
  });

  it("de zin en het cijfer staan er van bij het begin: er komt geen element bij of weg", () => {
    const { inst, ctx } = start();
    const zin = ctx.podium.querySelector(".bult-zin");
    const cijfer = ctx.podium.querySelector(".bult-cijfer");
    const aantal = ctx.podium.querySelectorAll("*").length;
    expect(zin).not.toBeNull();
    expect(cijfer).not.toBeNull();
    druk(inst, "KeyF");
    druk(inst, "KeyJ");
    for (let i = 0; i < 5; i++) {
      vi.advanceTimersByTime(STAP_MS);
      expect(ctx.podium.querySelector(".bult-zin")).toBe(zin);
      expect(ctx.podium.querySelector(".bult-cijfer")).toBe(cijfer);
      expect(ctx.podium.querySelectorAll("*").length).toBe(aantal);
    }
  });

  it("een toets tijdens \"Gevonden!\" of het aftellen telt niet, en het aftellen begint niet opnieuw", () => {
    const { inst, blauw, brandt, tekst, zichtbaar, aangewezen } = start();
    druk(inst, "KeyF");
    druk(inst, "KeyJ"); // "Gevonden!" staat er 30 ms
    expect(tekst(".bult-zin")).toBe("Gevonden!");
    druk(inst, "KeyF"); // tijdens "Gevonden!": nu 60 ms
    // er verschijnt geen extra zin: het aftellen zegt het al (projectdocument 71, N1)
    expect(zichtbaar(".wachtzin")).toBe(false);
    expect(tekst(".bult-zin")).toBe("Gevonden!");
    expect(tekst(".voortgang-teller")).toBe("2 van 4");
    vi.advanceTimersByTime(STAP_MS - 60); // een seconde na "Gevonden!": het cijfer 3 verschijnt
    expect(tekst(".bult-cijfer")).toBe("3");
    vi.advanceTimersByTime(500);
    druk(inst, "KeyJ"); // een bultje tijdens het aftellen
    druk(inst, "KeyS"); // een andere toets tijdens het aftellen
    expect(zichtbaar(".wachtzin")).toBe(false);
    expect(tekst(".bult-cijfer")).toBe("3"); // 560 ms: nog altijd de 3
    expect(blauw()).toBe(0);
    expect(brandt()).toBe(0);
    expect(aangewezen()).toBe(0);
    vi.advanceTimersByTime(STAP_MS - 561);
    expect(tekst(".bult-cijfer")).toBe("3");
    vi.advanceTimersByTime(1);
    expect(tekst(".bult-cijfer")).toBe("2"); // precies een seconde na de 3: niet opnieuw begonnen
    vi.advanceTimersByTime(STAP_MS);
    expect(tekst(".bult-cijfer")).toBe("1");
    vi.advanceTimersByTime(STAP_MS);
    // de volgende beurt: de melding is weg, en geen van de toetsen van daarnet telde
    expect(tekst(".bult-zin")).toBe("Ogen dicht. Zoek de bultjes.");
    expect(zichtbaar(".wachtzin")).toBe(false);
    expect(blauw()).toBe(0);
    expect(tekst(".voortgang-teller")).toBe("2 van 4");
    druk(inst, "KeyF");
    expect(blauw()).toBe(1);
  });

  it("leest het aftellen voor als voorlezen aan staat", () => {
    const { inst, gezegd } = start();
    gezegd.length = 0;
    druk(inst, "KeyF");
    druk(inst, "KeyJ");
    vi.advanceTimersByTime(5 * STAP_MS);
    expect(gezegd).toEqual(["Gevonden!", "Handen in je schoot.", "3", "2", "1", "Ogen dicht. Zoek de bultjes."]);
  });

  it("met de ogen dicht, een andere toets: de melding, en de twee toetsen lichten op het schermtoetsenbord op", () => {
    const { inst, aangewezen, tekst, zichtbaar, blauw } = startDicht();
    druk(inst, "KeyS");
    expect(tekst(".wachtzin")).toBe("Nog niet. Voel over de woonkamer.");
    expect(zichtbaar(".wachtzin")).toBe(true);
    expect(aangewezen()).toBe(2);
    expect(blauw()).toBe(0);
    druk(inst, "KeyJ");
    expect(zichtbaar(".wachtzin")).toBe(false);
    expect(blauw()).toBe(1);
    expect(aangewezen()).toBe(0);
  });

  /** een beurt: de twee bultjes, en dan wachten tot het aftellen voorbij is */
  const beurt = (inst: BlokInstantie, wachten = true) => {
    druk(inst, "KeyF");
    druk(inst, "KeyJ");
    if (wachten) vi.advanceTimersByTime(4 * STAP_MS);
  };

  // Nick, 1 december: na de laatste "Gevonden!" gaat het vanzelf naar "Vingers
  // thuis" ("Ja, vanzelf"). Zo blijven de wijsvingers op de bultjes liggen.
  it("na de laatste keer: een seconde \"Gevonden!\", zonder aftellen en zonder knop, en dan gaat het vanzelf verder", () => {
    const { ctx, inst, brandt, tekst, aantalVolgende, zichtbaar, actieveVingers } = start();
    beurt(inst); // open ogen
    beurt(inst);
    beurt(inst);
    beurt(inst, false);
    expect(tekst(".voortgang-teller")).toBe("4 van 4");
    expect(tekst(".bult-zin")).toBe("Gevonden!");
    expect(zichtbaar(".bult-cijfer")).toBe(false);
    expect(zichtbaar(".enter-rij")).toBe(false);
    expect(ctx.podium.querySelector(".blok-thuis")).toBeNull();
    expect(actieveVingers()).toBe(2);
    // Enter of een andere toets slaat die seconde niet over
    druk(inst, "Enter");
    druk(inst, "KeyF");
    expect(aantalVolgende()).toBe(0);
    vi.advanceTimersByTime(STAP_MS - 91);
    expect(aantalVolgende()).toBe(0);
    vi.advanceTimersByTime(1);
    expect(aantalVolgende()).toBe(1);
    // de wijsvingers liggen nog op de bultjes: de twee toetsen branden tot het blok opruimt
    expect(brandt()).toBe(2);
    expect(zichtbaar(".bult-cijfer")).toBe(false);
    vi.advanceTimersByTime(10 * STAP_MS);
    expect(aantalVolgende()).toBe(1);
    inst.opruimen?.();
    expect(brandt()).toBe(0);
  });

  // De bouwsteen kan ook nog zelf afsluiten (pull request 40), voor een les
  // zonder de stap "Vingers thuis": met een slotzin in de lesdata.
  it("met een eigen slotzin: Fien en Jef in het midden, alle vingers en alle thuistoetsen in kleur, en de knop Verder", () => {
    const c = maakContext();
    const slot = "Zo liggen je vingers thuis.";
    const inst = bultjes({ ...blokVan("bultjes"), slot }, c.ctx);
    const { ctx, brandt, toets, tekst, aantalVolgende, zichtbaar, actieveVingers, alleVingers, gezegd } = c;
    for (let i = 0; i < 3; i++) beurt(inst);
    beurt(inst, false);
    expect(ctx.podium.querySelector(".oefenkaart-toren.blok-thuis")).not.toBeNull();
    expect(tekst(".blok-thuis .ballon")).toBe(slot);
    expect(gezegd.at(-1)).toBe(slot);
    expect(ctx.podium.querySelector(".bult-kaart")).toBeNull();
    expect(alleVingers()).toBe(10);
    expect(actieveVingers()).toBe(10);
    expect(brandt()).toBe(9);
    for (const code of THUISTOETSEN) expect(toets(code)[0].classList.contains("gedrukt")).toBe(true);
    expect(zichtbaar(".knop-verder")).toBe(true);
    vi.advanceTimersByTime(10 * STAP_MS);
    expect(aantalVolgende()).toBe(0);
    druk(inst, "Enter");
    expect(aantalVolgende()).toBe(1);
  });

  it("zes juiste toetsen 30 ms na elkaar: alleen de eerste beurt telt, de rest valt in het aftellen", () => {
    const { inst, tekst, zichtbaar } = start();
    for (const code of ["KeyF", "KeyJ", "KeyJ", "KeyF", "KeyF", "KeyJ"]) druk(inst, code);
    expect(tekst(".voortgang-teller")).toBe("2 van 4");
    expect(zichtbaar(".wachtzin")).toBe(false);
    expect(zichtbaar(".enter-rij")).toBe(false);
  });

  it("tijdens \"Gevonden!\" en het aftellen is de opdracht weg, haar plaats blijft; daarna komt ze terug", () => {
    const { inst, ctx, tekst, zichtbaar } = start();
    const opdracht = () => ctx.podium.querySelector(".opdracht-tekst")!;
    expect(zichtbaar(".opdracht-tekst")).toBe(true);
    druk(inst, "KeyF");
    druk(inst, "KeyJ");
    // "Gevonden!": de opdracht is onzichtbaar, maar staat er nog (geen verspringen)
    expect(zichtbaar(".opdracht-tekst")).toBe(false);
    expect(opdracht().classList.contains("onzichtbaar")).toBe(true);
    vi.advanceTimersByTime(STAP_MS);
    expect(tekst(".bult-zin")).toBe("Handen in je schoot.");
    expect(zichtbaar(".opdracht-tekst")).toBe(false);
    vi.advanceTimersByTime(3 * STAP_MS);
    expect(tekst(".bult-zin")).toBe("Ogen dicht. Zoek de bultjes.");
    // na het aftellen: de opdracht van de beurten met de ogen dicht staat er weer
    expect(zichtbaar(".opdracht-tekst")).toBe(true);
    expect(opdracht().textContent).toBe("Sluit je ogen. Voel met je wijsvingers de twee bultjes. Druk ze allebei in.");
  });

  it("een ingehouden toets telt een keer, en geeft tijdens het aftellen geen melding", () => {
    const { inst, blauw, tekst, zichtbaar } = start();
    druk(inst, "KeyF");
    druk(inst, "KeyJ");
    for (let i = 0; i < 5; i++) druk(inst, "KeyJ", true); // de vinger blijft liggen
    expect(blauw()).toBe(2);
    expect(tekst(".voortgang-teller")).toBe("2 van 4");
    expect(zichtbaar(".wachtzin")).toBe(false);
  });

  it("opruimen stopt het aftellen", () => {
    const { inst, tekst } = start();
    druk(inst, "KeyF");
    druk(inst, "KeyJ");
    inst.opruimen?.();
    vi.advanceTimersByTime(10 * STAP_MS);
    expect(tekst(".bult-zin")).toBe("Gevonden!");
    expect(vi.getTimerCount()).toBe(0);
  });
});

describe("les 0, stap 8: Vingers thuis", () => {
  const OPDRACHT =
    "Je wijsvingers liggen op de bultjes. Leg je andere vingers op de gekleurde toetsen, en je duimen op de spatiebalk. Druk dan met je duim op de spatiebalk.";
  const SLOT = "Zo liggen je vingers thuis. Nu ken je de hele startzin: voeten plat, rug recht, schouders los, vingers thuis!";
  const start = () => {
    const c = maakContext();
    const inst = thuis(blokVan("thuis"), c.ctx);
    /** de knop Verder staat er altijd; hij is zichtbaar als geen van zijn ouders verborgen is */
    const knopZichtbaar = () => c.ctx.podium.querySelector(".knop-verder")!.closest(".onzichtbaar") === null;
    return { ...c, inst, knopZichtbaar };
  };

  it("Fien en Jef in het midden, alle vingers in kleur, en de thuistoetsen en de spatiebalk branden in de kleur van hun vinger", () => {
    const { ctx, tekst, brandt, toets, actieveVingers, alleVingers, knopZichtbaar } = start();
    expect(ctx.podium.querySelector(".oefenkaart-toren.blok-thuis")).not.toBeNull();
    expect(tekst(".blok-thuis .ballon")).toBe(OPDRACHT);
    // de getekende handen: alle tien de vingers in kleur (vier vingers en een duim per hand)
    expect(alleVingers()).toBe(10);
    expect(actieveVingers()).toBe(10);
    expect(THUISTOETSEN).toEqual(["KeyA", "KeyS", "KeyD", "KeyF", "KeyJ", "KeyK", "KeyL", "Semicolon", "Space"]);
    expect(brandt()).toBe(9);
    for (const code of THUISTOETSEN) expect(toets(code)[0].classList.contains("gedrukt")).toBe(true);
    expect(toets("KeyG")[0].classList.contains("gedrukt")).toBe(false);
    expect(toets("KeyA")[0].classList.contains("kleur-paars")).toBe(true);
    expect(toets("KeyS")[0].classList.contains("kleur-groen")).toBe(true);
    expect(toets("KeyD")[0].classList.contains("kleur-oranje")).toBe(true);
    expect(toets("KeyF")[0].classList.contains("kleur-blauw")).toBe(true);
    // de knop Verder staat er al, maar is nog niet te zien (K20)
    expect(knopZichtbaar()).toBe(false);
    // de toetsen blijven branden
    vi.advanceTimersByTime(10_000);
    expect(brandt()).toBe(9);
  });

  it("alleen de spatiebalk telt: een andere toets doet niets en geeft geen fout, en Enter gaat nog niet verder", () => {
    const { inst, tekst, aantalVolgende, knopZichtbaar, hulpzinnen, ctx } = start();
    for (const code of ["KeyF", "KeyJ", "KeyS", "Enter"]) druk(inst, code);
    druk(inst, "Space", true); // een ingehouden spatiebalk telt niet
    expect(tekst(".blok-thuis .ballon")).toBe(OPDRACHT);
    expect(aantalVolgende()).toBe(0);
    expect(knopZichtbaar()).toBe(false);
    expect(hulpzinnen.filter(Boolean)).toEqual([]);
    expect(ctx.podium.querySelector(".wachtzin")).toBeNull();
  });

  it("na de spatiebalk zeggen Fien en Jef de hele startzin, en Verder komt erbij", () => {
    const { ctx, inst, tekst, aantalVolgende, knopZichtbaar, gezegd, brandt } = start();
    const ballon = ctx.podium.querySelector(".blok-thuis .ballon");
    const knop = ctx.podium.querySelector(".knop-verder");
    druk(inst, "Space");
    expect(tekst(".blok-thuis .ballon")).toBe(SLOT);
    expect(gezegd.at(-1)).toBe(SLOT);
    // dezelfde tekstballon en dezelfde knop: er verspringt niets (K20)
    expect(ctx.podium.querySelector(".blok-thuis .ballon")).toBe(ballon);
    expect(ctx.podium.querySelector(".knop-verder")).toBe(knop);
    expect(knopZichtbaar()).toBe(true);
    expect(brandt()).toBe(9);
    expect(aantalVolgende()).toBe(0);
    druk(inst, "Space"); // nog een spatie doet niets
    expect(aantalVolgende()).toBe(0);
    druk(inst, "Enter");
    expect(aantalVolgende()).toBe(1);
    inst.opruimen?.();
    expect(brandt()).toBe(0);
  });
});

describe("les 0, stap 9: Goed gedaan", () => {
  it("er wordt niets gemeten: aan het einde is les 0 af en gaat les 1 open", () => {
    const { ctx, app } = maakContext();
    expect(isLesOpen(app.voortgang, 1, [0, 1])).toBe(false);
    afsluiter(blokVan("afsluiter"), ctx);
    expect(app.voortgang.lessen[0]?.afgewerkt).toBe(true);
    expect(isLesOpen(app.voortgang, 1, [0, 1])).toBe(true);
    expect(ctx.sessie.resultaat?.sterren).toBe(3);
    expect(ctx.podium.textContent).toContain("Je vingers weten waar ze thuis liggen: in de woonkamer.");
    expect(ctx.podium.textContent).toContain("In les 1 tik je je eerste letters.");
  });
});

// De stappen na elkaar op het echte lesscherm: wat een blok naast het
// toetsenbord zet, gaat bij de volgende stap vanzelf weer weg, en na de bultjes
// komt "Vingers thuis" zonder dat het kind iets drukt.
describe("les 0 op het lesscherm", () => {
  afterEach(() => document.body.replaceChildren());

  function start(type: Blok["type"]) {
    const app = { voortgang: nieuweVoortgang(), lessen: LESSEN, bewaar() {}, naarStart() {}, naarLeerkracht() {} };
    const wortel = document.createElement("div");
    document.body.append(wortel);
    const scherm = lesScherm(app as never, LES0, wortel, { startBlok: LES0.online.findIndex((b) => b.type === type) });
    const druk = (code: string) => {
      scherm.opToets?.(new KeyboardEvent("keydown", { key: KEY[code], code }));
      vi.advanceTimersByTime(30);
    };
    /** de titel van de stap, zonder "Start · " ervoor */
    const titel = () => (wortel.querySelector(".kop-titel")?.textContent ?? "").split(" · ").at(-1);
    return { wortel, scherm, druk, titel };
  }

  it("Het toetsenbordhuis: de gevel staat rechts naast het toetsenbord in plaats van de getekende handen, en is weg bij de volgende stap", () => {
    const { wortel, scherm, druk, titel } = start("toetsenbordhuis");
    const toetsenbord = wortel.querySelector(".toetsenbord")!;
    expect(titel()).toBe("Het toetsenbordhuis");
    expect(toetsenbord.nextElementSibling?.classList.contains("gevel")).toBe(true);
    expect(toetsenbord.parentElement!.classList.contains("met-naast")).toBe(true);
    expect(toetsenbord.classList.contains("met-huis")).toBe(true);
    druk("Enter");
    for (const code of ["KeyE", "KeyF", "KeyC", "KeyC", "KeyE", "KeyF"]) druk(code);
    expect(wortel.querySelectorAll(".gevel .raam.aan")).toHaveLength(6);
    druk("Enter");
    expect(titel()).toBe("De bultjes");
    expect(wortel.querySelector(".gevel")).toBeNull();
    expect(toetsenbord.parentElement!.classList.contains("met-naast")).toBe(false);
    expect(toetsenbord.classList.contains("met-huis")).toBe(false);
    expect(wortel.querySelector(".tb-rij.rij-hulp")).toBeNull();
    scherm.opruimen?.();
  });

  it("De bultjes: na de laatste \"Gevonden!\" komt vanzelf \"Vingers thuis\", en daar gaat de spatiebalk naar het slot", () => {
    const { wortel, scherm, druk, titel } = start("bultjes");
    for (let beurt = 0; beurt < 4; beurt++) {
      expect(titel()).toBe("De bultjes");
      druk("KeyF");
      druk("KeyJ");
      vi.advanceTimersByTime(beurt < 3 ? 4 * STAP_MS : STAP_MS - 30);
    }
    expect(titel()).toBe("Vingers thuis");
    expect(wortel.querySelectorAll(".toets.gedrukt")).toHaveLength(9);
    // de vingers liggen op de toetsen: een toets die mee ingedrukt wordt, doet niets
    druk("KeyF");
    expect(titel()).toBe("Vingers thuis");
    druk("Space");
    expect(wortel.querySelector(".blok-thuis .ballon")!.textContent).toContain("Nu ken je de hele startzin");
    druk("Enter");
    expect(titel()).toBe("Goed gedaan");
    scherm.opruimen?.();
  });
});
