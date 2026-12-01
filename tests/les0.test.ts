// @vitest-environment jsdom
//
// Les 0, de oriëntatieles in het klein (docs/beslissingen.md, 12u): het gedrag
// van de stappen Goed zitten, Toetsenjacht, Voel de bultjes en Links, rechts,
// duim, en het einde van de les. De app werkt met toetscodes; een aanslag gaat
// nooit verloren en een ingehouden toets telt een keer. Een bewuste
// uitzondering: het aftellen tussen twee beurten van Voel de bultjes (12y).

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { LESSEN } from "../src/content";
import type { Blok } from "../src/content/types";
import type { BlokContext, BlokInstantie } from "../src/blokken/context";
import { afsluiter } from "../src/blokken/afsluiter";
import { bultjes, STAP_MS, THUISTOETSEN } from "../src/blokken/bultjes";
import { houding } from "../src/blokken/houding";
import { tik } from "../src/blokken/tik";
import { toetsenjacht } from "../src/blokken/toetsenjacht";
import { isLesOpen, nieuweVoortgang } from "../src/logica/voortgang";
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

const KEY: Record<string, string> = { Space: " ", Enter: "Enter", NumpadEnter: "Enter", Backspace: "Backspace", ShiftLeft: "Shift", ShiftRight: "Shift", KeyF: "f", KeyJ: "j", KeyS: "s", KeyK: "k", KeyQ: "a" };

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
  it("toont de opdracht, de tekstballon en drie kaartjes; alleen Enter gaat verder", () => {
    const { ctx, tekst, aantalVolgende } = maakContext();
    const inst = houding(blokVan("houding"), ctx);
    expect(tekst(".opdracht-tekst")).toBe("Ga goed zitten. Zit je klaar? Druk dan op Verder.");
    expect(tekst(".doel-ballon")).toBe("Voeten plat, rug recht, schouders los!");
    expect([...ctx.podium.querySelectorAll(".zit-kaartje b")].map((e) => e.textContent)).toEqual(["Voeten plat", "Rug recht", "Schouders los"]);
    expect(ctx.podium.querySelector(".lamp-tekening")).toBeNull();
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

describe("les 0, stap 5: Toetsenjacht", () => {
  const start = () => {
    const c = maakContext();
    const inst = toetsenjacht(blokVan("toetsenjacht"), c.ctx);
    return { ...c, inst };
  };
  const REEKS = ["Space", "Enter", "Backspace", "ShiftLeft", "Backspace", "Enter", "Space", "ShiftRight"];

  it("vraagt acht toetsen: eerst de vier met hun zin, daarna dezelfde vier door elkaar", () => {
    const { inst, tekst, aantalVolgende } = start();
    const namen: string[] = [];
    const zinnen: string[] = [];
    for (const code of REEKS) {
      namen.push(tekst(".jacht-naam"));
      zinnen.push(tekst(".doel-ballon"));
      druk(inst, code);
    }
    expect(namen).toEqual(["De spatiebalk", "Enter", "Backspace", "Shift", "Backspace", "Enter", "De spatiebalk", "Shift"]);
    expect(zinnen.slice(0, 4)).toEqual([
      "De spatiebalk maakt een witruimte tussen twee woorden.",
      "Met Enter ga je verder. In een tekst begint Enter een nieuwe regel.",
      "Backspace wist het laatste teken: een stap terug.",
      "Shift maakt een hoofdletter.",
    ]);
    // het slot: de slotzin in de tekstballon, de opdracht weg, de knop Verder erbij
    expect(tekst(".doel-ballon")).toBe("Knap! Je kent al vier toetsen bij naam.");
    expect(aantalVolgende()).toBe(0);
    druk(inst, "Enter");
    expect(aantalVolgende()).toBe(1);
  });

  it("acht juiste toetsen 30 ms na elkaar tellen allemaal", () => {
    const { inst, tekst, zichtbaar } = start();
    expect(zichtbaar(".enter-rij")).toBe(false);
    for (const code of REEKS) druk(inst, code);
    expect(tekst(".voortgang-teller")).toBe("8 van 8");
    expect(zichtbaar(".enter-rij")).toBe(true);
  });

  it("de eerste vier keer wijst het schermtoetsenbord de toets aan, daarna pas na een fout", () => {
    const { inst, aangewezen, tekst, zichtbaar } = start();
    expect(aangewezen()).toBe(1); // de spatiebalk
    druk(inst, "Space");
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
    druk(inst, "Enter"); // gevraagd: de spatiebalk
    expect(aantalVolgende()).toBe(0);
    expect(tekst(".jacht-naam")).toBe("De spatiebalk");
    expect(zichtbaar(".wachtzin")).toBe(true);
    druk(inst, "Space");
    druk(inst, "NumpadEnter"); // de Enter van het cijferblok is ook Enter
    expect(tekst(".jacht-naam")).toBe("Backspace");
    expect(aantalVolgende()).toBe(0);
  });

  it("de linker en de rechter Shift zijn allebei goed", () => {
    for (const shift of ["ShiftLeft", "ShiftRight"]) {
      const { inst, tekst } = start();
      for (const code of ["Space", "Enter", "Backspace"]) druk(inst, code);
      expect(tekst(".jacht-naam")).toBe("Shift");
      druk(inst, shift);
      expect(tekst(".voortgang-teller")).toBe("5 van 8");
    }
  });

  it("een ingehouden toets telt een keer", () => {
    const { inst, tekst } = start();
    druk(inst, "Space");
    for (let i = 0; i < 5; i++) druk(inst, "Space", true);
    expect(tekst(".jacht-naam")).toBe("Enter");
    expect(tekst(".wachtzin").trim()).toBe(""); // geen foutmelding door het inhouden
  });

  it("de toets die het kind indrukt, licht een halve seconde op", () => {
    const { inst, brandt } = start();
    inst.opToets?.({ key: " ", code: "Space", repeat: false } as KeyboardEvent);
    expect(brandt()).toBe(1);
    vi.advanceTimersByTime(400);
    expect(brandt()).toBe(1);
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

describe("les 0, stap 6: Voel de bultjes", () => {
  const start = () => {
    const c = maakContext();
    const inst = bultjes(blokVan("bultjes"), c.ctx);
    const blauw = () => c.ctx.podium.querySelectorAll(".bult-kaart.aan").length;
    return { ...c, inst, blauw };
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

  it("de bultjes blijven branden tot ze allebei gevonden zijn; dan staat er een seconde \"Gevonden!\"", () => {
    const { inst, blauw, brandt, tekst, zichtbaar } = start();
    expect(zichtbaar(".bult-zin")).toBe(false);
    expect(zichtbaar(".bult-cijfer")).toBe(false);
    druk(inst, "KeyF");
    expect(blauw()).toBe(1);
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
    expect(tekst(".voortgang-teller")).toBe("2 van 3");
  });

  it("telt af tussen twee beurten: 3, 2, 1, elk een seconde, en dan \"Ogen dicht. Zoek de bultjes.\"", () => {
    const { inst, blauw, brandt, tekst, zichtbaar } = start();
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
    expect(tekst(".voortgang-teller")).toBe("3 van 3");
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
    expect(tekst(".wachtzin")).toBe("Eerst je handen in je schoot.");
    expect(zichtbaar(".wachtzin")).toBe(true);
    expect(tekst(".bult-zin")).toBe("Gevonden!");
    expect(tekst(".voortgang-teller")).toBe("2 van 3");
    vi.advanceTimersByTime(STAP_MS - 60); // een seconde na "Gevonden!": het cijfer 3 verschijnt
    expect(tekst(".bult-cijfer")).toBe("3");
    vi.advanceTimersByTime(500);
    druk(inst, "KeyJ"); // een bultje tijdens het aftellen
    druk(inst, "KeyS"); // een andere toets tijdens het aftellen
    expect(tekst(".wachtzin")).toBe("Eerst je handen in je schoot.");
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
    expect(tekst(".voortgang-teller")).toBe("2 van 3");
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

  it("een andere toets: de melding, en de twee toetsen lichten op het schermtoetsenbord op", () => {
    const { inst, aangewezen, tekst, zichtbaar, blauw } = start();
    druk(inst, "KeyS");
    expect(tekst(".wachtzin")).toBe("Nog niet. Voel verder over de woonkamer.");
    expect(zichtbaar(".wachtzin")).toBe(true);
    expect(aangewezen()).toBe(2);
    expect(blauw()).toBe(0);
    druk(inst, "KeyJ");
    expect(zichtbaar(".wachtzin")).toBe(false);
    expect(blauw()).toBe(1);
  });

  /** een beurt: de twee bultjes, en dan wachten tot het aftellen voorbij is */
  const beurt = (inst: BlokInstantie, wachten = true) => {
    druk(inst, "KeyF");
    druk(inst, "KeyJ");
    if (wachten) vi.advanceTimersByTime(4 * STAP_MS);
  };

  it("na de derde keer komt het slot, zonder aftellen: Fien en Jef in het midden, alle vingers en alle thuistoetsen in kleur", () => {
    const { ctx, inst, brandt, toets, tekst, aantalVolgende, zichtbaar, actieveVingers, alleVingers, gezegd } = start();
    beurt(inst);
    beurt(inst);
    expect(actieveVingers()).toBe(2); // tot het slot: alleen de twee wijsvingers
    beurt(inst, false);
    const slot =
      "Je wijsvingers liggen op de bultjes. Leg je andere vingers ernaast, en je duimen op de spatiebalk. Zo liggen je vingers thuis.";
    // Fien en Jef samen in het midden, hun zin in een tekstballon erboven (slotscherm)
    expect(ctx.podium.querySelector(".oefenkaart-toren.blok-thuis")).not.toBeNull();
    expect(tekst(".blok-thuis .ballon")).toBe(slot);
    expect(gezegd.at(-1)).toBe(slot);
    // geen "Gevonden!", geen cijfer en geen kaartjes meer
    expect(ctx.podium.querySelector(".bult-zin")).toBeNull();
    expect(ctx.podium.querySelector(".bult-kaart")).toBeNull();
    // de getekende handen: alle tien de vingers in kleur (vier vingers en een duim per hand)
    expect(alleVingers()).toBe(10);
    expect(actieveVingers()).toBe(10);
    // op het schermtoetsenbord branden de acht thuistoetsen en de spatiebalk, elk in de kleur van zijn vinger
    expect(THUISTOETSEN).toEqual(["KeyA", "KeyS", "KeyD", "KeyF", "KeyJ", "KeyK", "KeyL", "Semicolon", "Space"]);
    expect(brandt()).toBe(9);
    for (const code of THUISTOETSEN) expect(toets(code)[0].classList.contains("gedrukt")).toBe(true);
    expect(toets("KeyG")[0].classList.contains("gedrukt")).toBe(false);
    expect(toets("KeyA")[0].classList.contains("kleur-paars")).toBe(true);
    expect(toets("KeyS")[0].classList.contains("kleur-groen")).toBe(true);
    expect(toets("KeyD")[0].classList.contains("kleur-oranje")).toBe(true);
    expect(toets("KeyF")[0].classList.contains("kleur-blauw")).toBe(true);
    expect(zichtbaar(".knop-verder")).toBe(true);
    expect(aantalVolgende()).toBe(0);
    // ook later komt er geen aftellen meer, en de toetsen blijven branden
    vi.advanceTimersByTime(10 * STAP_MS);
    expect(brandt()).toBe(9);
    druk(inst, "Enter");
    expect(aantalVolgende()).toBe(1);
    // opruimen dooft de toetsen
    inst.opruimen?.();
    expect(brandt()).toBe(0);
  });

  it("zes juiste toetsen 30 ms na elkaar: alleen de eerste beurt telt, de rest valt in het aftellen", () => {
    const { inst, tekst, zichtbaar } = start();
    for (const code of ["KeyF", "KeyJ", "KeyJ", "KeyF", "KeyF", "KeyJ"]) druk(inst, code);
    expect(tekst(".voortgang-teller")).toBe("2 van 3");
    expect(tekst(".wachtzin")).toBe("Eerst je handen in je schoot.");
    expect(zichtbaar(".enter-rij")).toBe(false);
  });

  it("een ingehouden toets telt een keer, en geeft tijdens het aftellen geen melding", () => {
    const { inst, blauw, tekst, zichtbaar } = start();
    druk(inst, "KeyF");
    druk(inst, "KeyJ");
    for (let i = 0; i < 5; i++) druk(inst, "KeyJ", true); // de vinger blijft liggen
    expect(blauw()).toBe(2);
    expect(tekst(".voortgang-teller")).toBe("2 van 3");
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

describe("les 0, stap 7: Links, rechts, duim", () => {
  const start = () => {
    const c = maakContext();
    const inst = tik(blokVan("tik"), c.ctx);
    return { ...c, inst };
  };
  const CODE: Record<string, string> = { Links: "KeyF", Rechts: "KeyJ", Duim: "Space" };
  const HULP: Record<string, string> = {
    Links: "linkerwijsvinger, op het bultje",
    Rechts: "rechterwijsvinger, op het bultje",
    Duim: "duim, op de spatiebalk",
  };

  it("twaalf keer, in de volgorde van de oriëntatieles; 30 ms na elkaar telt elke tik", () => {
    const { inst, tekst, aantalVolgende, zichtbaar, hulp, hulpzinnen } = start();
    const reeks: string[] = [];
    for (let i = 0; i < 12; i++) {
      const woord = tekst(".tik-kaart");
      reeks.push(woord[0]);
      // de hulpregel onder de kaart past bij de kaart
      expect(hulpzinnen.at(-1)).toBe(HULP[woord]);
      druk(inst, CODE[woord]);
    }
    expect(reeks.join(" ")).toBe("L R D L D R R L D L R D");
    // op het einde is de hulpregel leeg, en er stond nooit een letter in
    expect(hulpzinnen.at(-1)).toBeNull();
    expect(hulpzinnen.filter((z) => z !== null)).toHaveLength(12);
    for (const z of hulpzinnen) expect(z ?? "").not.toMatch(/\b[fj]\b/);
    expect(tekst(".doel-ballon")).toBe("Goed zo! Je vingers vinden hun plek.");
    expect(zichtbaar(".enter-rij")).toBe(true);
    expect(hulp).toEqual([]); // nooit de hulpzin met een letter ("Typ de f met je ...")
    expect(aantalVolgende()).toBe(0);
    druk(inst, "Enter");
    expect(aantalVolgende()).toBe(1);
  });

  it("de opdracht zegt wat, waarmee en waar, en verwijst naar de getekende handen", () => {
    const { tekst } = start();
    expect(tekst(".opdracht-tekst")).toBe(
      "Laat je vingers thuis liggen. Tik met de vinger op de kaart. In de getekende handen naast het toetsenbord heeft die vinger kleur.",
    );
  });

  it("de getekende hand toont een vinger in kleur, en het toetsenbord wijst zijn toets aan in dezelfde kleur", () => {
    const { inst, actieveVingers, aangewezen, toets } = start();
    expect(actieveVingers()).toBe(1);
    expect(document.querySelector(".hand-linker .vinger-vlak.actief")).not.toBeNull();
    // Links: de toets met het bultje onder de linkerwijsvinger, blauw zoals de wijsvinger
    expect(aangewezen()).toBe(1);
    expect(toets("KeyF")[0].classList.contains("volgende")).toBe(true);
    expect(toets("KeyF")[0].classList.contains("kleur-blauw")).toBe(true);
    druk(inst, "KeyF");
    // Rechts: alleen de nieuwe toets is aangewezen
    expect(aangewezen()).toBe(1);
    expect(toets("KeyJ")[0].classList.contains("volgende")).toBe(true);
    druk(inst, "KeyJ");
    // Duim: de spatiebalk, grijs zoals de duim
    expect(aangewezen()).toBe(1);
    expect(toets("Space")[0].classList.contains("volgende")).toBe(true);
    expect(toets("Space")[0].classList.contains("kleur-grijs")).toBe(true);
  });

  it("de wijsvinger van de verkeerde hand: \"Andere hand!\"; een andere toets: \"Andere vinger. Kijk naar de getekende handen.\"", () => {
    const { inst, tekst, aangewezen, zichtbaar, toets } = start();
    expect(tekst(".tik-kaart")).toBe("Links");
    expect(zichtbaar(".wachtzin")).toBe(false);
    druk(inst, "KeyJ");
    expect(tekst(".wachtzin")).toBe("Andere hand!");
    expect(zichtbaar(".wachtzin")).toBe(true);
    // de app wacht op de juiste toets; die blijft aangewezen en licht even sterker op
    expect(tekst(".tik-kaart")).toBe("Links");
    expect(aangewezen()).toBe(1);
    expect(toets("KeyF")[0].classList.contains("volgende")).toBe(true);
    expect(toets("KeyF")[0].classList.contains("nadruk")).toBe(true);
    druk(inst, "KeyK");
    expect(tekst(".wachtzin")).toBe("Andere vinger. Kijk naar de getekende handen.");
    druk(inst, "Space");
    expect(tekst(".wachtzin")).toBe("Andere vinger. Kijk naar de getekende handen.");
    druk(inst, "KeyF");
    expect(zichtbaar(".wachtzin")).toBe(false);
    expect(tekst(".tik-kaart")).toBe("Rechts");
    expect(aangewezen()).toBe(1);
    expect(toets("KeyJ")[0].classList.contains("volgende")).toBe(true);
  });

  it("bij \"Duim\" is een wijsvinger een andere vinger, geen andere hand", () => {
    const { inst, tekst } = start();
    druk(inst, "KeyF");
    druk(inst, "KeyJ");
    expect(tekst(".tik-kaart")).toBe("Duim");
    druk(inst, "KeyF");
    expect(tekst(".wachtzin")).toBe("Andere vinger. Kijk naar de getekende handen.");
  });

  it("een ingehouden toets telt een keer", () => {
    const { inst, tekst, zichtbaar } = start();
    druk(inst, "KeyF");
    for (let i = 0; i < 5; i++) druk(inst, "KeyF", true);
    expect(tekst(".tik-kaart")).toBe("Rechts");
    expect(tekst(".voortgang-teller")).toBe("2 van 12");
    expect(zichtbaar(".wachtzin")).toBe(false);
  });
});

describe("les 0, stap 8: Goed gedaan", () => {
  it("er wordt niets gemeten: aan het einde is les 0 af en gaat les 1 open", () => {
    const { ctx, app } = maakContext();
    expect(isLesOpen(app.voortgang, 1, [0, 1])).toBe(false);
    afsluiter(blokVan("afsluiter"), ctx);
    expect(app.voortgang.lessen[0]?.afgewerkt).toBe(true);
    expect(isLesOpen(app.voortgang, 1, [0, 1])).toBe(true);
    expect(ctx.sessie.resultaat?.sterren).toBe(3);
    expect(ctx.podium.textContent).toContain("Je kent ons huis, en je vingers vinden de bultjes.");
    expect(ctx.podium.textContent).toContain("In les 1 leer je wie er op de bultjes woont.");
  });
});
