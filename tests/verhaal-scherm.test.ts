// @vitest-environment jsdom
//
// De proef van de verhaalmodus op het scherm (projectdocument 39, V6 tot V9):
// - zolang de leerkracht de proef niet aanzette, ziet de klas er niets van;
// - een hoofdstuk lezen en een machine wekken verandert niets aan de lessen;
// - winnen bewaart de machine, verliezen neemt niets af.

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { LESSEN, VERHAAL } from "../src/content";
import { blokkenVan, lesVan, NIVEAUS } from "../src/logica/verhaal";
import { nieuweVoortgang, type Voortgang } from "../src/logica/voortgang";
import { lesScherm } from "../src/schermen/les";
import { startScherm } from "../src/schermen/start";
import { verhaalScherm } from "../src/schermen/verhaal";

function maakApp(voortgang: Voortgang) {
  return {
    voortgang,
    lessen: LESSEN,
    bewaar() {},
    zetVoorlezen() {},
    naarStart: vi.fn(),
    naarLes: vi.fn(),
    naarExtra: vi.fn(),
    naarOefenbord: vi.fn(),
    naarLeerkracht: vi.fn(),
    naarVerhaal: vi.fn(),
    naarHoofdstuk: vi.fn(),
  };
}

const toets = (key: string) => new KeyboardEvent("keydown", { key });
let wortel: HTMLElement;

beforeEach(() => {
  vi.useFakeTimers();
  wortel = document.createElement("div");
  document.body.replaceChildren(wortel);
});
afterEach(() => vi.useRealTimers());

describe("de schakelaar van de proef", () => {
  it("uit (standaard): op het startscherm staat niets van het verhaal", () => {
    const app = maakApp({ ...nieuweVoortgang(), allesOpen: true });
    startScherm(app as never, wortel);
    expect(wortel.querySelector(".modus-tabs")).toBeNull();
    expect(wortel.textContent).not.toContain("Verhaal");
  });

  it("aan: de tabbladen Lessen en Verhaal, in die volgorde; Verhaal opent het verhaal", () => {
    const v = nieuweVoortgang();
    v.instellingen.verhaalProef = true;
    const app = maakApp(v);
    startScherm(app as never, wortel);
    const tabs = [...wortel.querySelectorAll<HTMLButtonElement>(".modus-tab")];
    expect(tabs.map((t) => t.firstChild?.textContent)).toEqual(["Lessen", "Verhaal"]);
    expect(tabs[0].getAttribute("aria-current")).toBe("page");
    tabs[1].click();
    expect(app.naarVerhaal).toHaveBeenCalled();
  });
});

describe("het verhaaloverzicht", () => {
  it("toont zeven hoofdstukken; een dicht hoofdstuk heeft geen prent en geen knop om te lezen", () => {
    const app = maakApp(nieuweVoortgang());
    verhaalScherm(app as never, wortel);
    expect(wortel.querySelectorAll(".weg-knop").length).toBe(7);
    expect(wortel.querySelector(".weg-knop img")).toBeNull();
    expect(wortel.querySelector(".knop-lees")).toBeNull();
    expect(wortel.querySelector(".paneel-zin")?.textContent).toContain("na les 0");
  });

  it("een open hoofdstuk heeft een knop 'Lees de strip'; het lied telt de machines die wakker zijn", () => {
    const v = { ...nieuweVoortgang(), allesOpen: true };
    v.verhaal.machines.speurhond = 1;
    const app = maakApp(v);
    verhaalScherm(app as never, wortel, 3);
    wortel.querySelector<HTMLButtonElement>(".knop-lees")!.click();
    expect(app.naarHoofdstuk).toHaveBeenCalledWith(VERHAAL.hoofdstukken.find((h) => h.id === 3));
    expect(wortel.querySelector(".lied-titel p")?.textContent).toBe("1 van de 4 stukjes");
    // drie noten vooraf, en vier per stukje
    expect(wortel.querySelectorAll(".lied .noot.is-gevuld").length).toBe(7);
  });
});

describe("een hoofdstuk met een machine", () => {
  const h3 = VERHAAL.hoofdstukken.find((h) => h.id === 3)!;

  function open(v: Voortgang) {
    const app = maakApp(v);
    const gelezen = vi.fn();
    const einde = vi.fn();
    const scherm = lesScherm(app as never, lesVan(h3, LESSEN), wortel, {
      startBlok: 0,
      verhaal: { hoofdstuk: h3, blokken: blokkenVan(h3, VERHAAL, LESSEN), opGelezen: gelezen, terug: vi.fn(), einde },
    });
    return { app, scherm, gelezen, einde };
  }

  /** Lees de stroken tot aan de strook met het wek-vak (de laatste van het hoofdstuk). */
  function openBijWekvak(v: Voortgang) {
    const geopend = open(v);
    while (!wortel.querySelector(".wek-vak") && wortel.querySelector(".blok-strip")) geopend.scherm.opToets!(toets("Enter"));
    return geopend;
  }

  const woord = () => wortel.querySelector(".machine-wek .verborgen")!.textContent!;
  function typWoord(scherm: ReturnType<typeof open>["scherm"]) {
    for (const letter of woord()) scherm.opToets!(toets(letter));
  }
  function maakFout(scherm: ReturnType<typeof open>["scherm"]) {
    const juist = wortel.querySelector(".machine-wek .cursor")!.textContent!;
    scherm.opToets!(toets(juist === "x" ? "q" : "x"));
  }

  it("een vak zonder prent toont in het verhaal wat er moet komen; de tekst staat er al", () => {
    open(nieuweVoortgang());
    const leeg = wortel.querySelector(".strip-prent.is-leeg");
    expect(leeg).not.toBeNull();
    expect(leeg!.querySelector(".strip-schets")?.textContent).toContain("opwindsleutel");
    expect(leeg!.querySelectorAll(".strip-ballon").length).toBe(2);
  });

  it("de strook toont het wek-vak; Enter gaat naar 'Hoe moeilijk?' en er start niets vanzelf", () => {
    const { scherm, gelezen } = openBijWekvak(nieuweVoortgang());
    expect(wortel.querySelector(".wek-vak.is-slaapt")).not.toBeNull();
    expect(wortel.querySelector(".kop-titel")?.textContent).toBe("Hoofdstuk 3 · Iets op de weg");
    expect(gelezen).not.toHaveBeenCalled();
    scherm.opToets!(toets("Enter"));
    expect(gelezen).toHaveBeenCalled();
    expect(wortel.querySelectorAll(".niveau-kaart").length).toBe(3);
    // een, twee en drie tandwielen
    expect([...wortel.querySelectorAll(".niveau-kaart")].map((k) => k.querySelectorAll(".tandwiel").length)).toEqual([1, 2, 3]);
    vi.advanceTimersByTime(5000);
    expect(wortel.querySelector(".machine-wek")).toBeNull();
  });

  it("alle woorden juist: de machine is wakker, en aan de lessen verandert niets", () => {
    const v = nieuweVoortgang();
    const { scherm, einde } = openBijWekvak(v);
    scherm.opToets!(toets("Enter"));
    wortel.querySelector<HTMLButtonElement>('.niveau-kaart[data-niveau="1"]')!.click();
    expect(wortel.classList.contains("zonder-toetsenbord") || wortel.querySelector(".zonder-toetsenbord")).toBeFalsy();
    for (let i = 0; i < NIVEAUS[1].woorden; i++) {
      // een spatie uit gewoonte voor het woord is geen fout
      scherm.opToets!(toets(" "));
      typWoord(scherm);
    }
    expect(v.verhaal.machines).toEqual({ speurhond: 1 });
    expect(wortel.querySelector(".machine-einde.is-wakker")).not.toBeNull();
    expect(wortel.querySelector(".machine-einde .machine-prent")?.getAttribute("style")).toContain("--grijs:0");
    expect(v.lessen).toEqual({});
    expect(v.tijden).toEqual([]);
    // de metingen per toets tellen wel mee
    expect(v.metingen.length).toBe(1);
    expect(v.metingen[0].blok).toBe("machine");
    wortel.querySelector<HTMLButtonElement>(".machine-einde .knop-hoofd")!.click();
    expect(einde).toHaveBeenCalled();
  });

  it("een fout kost een vel papier, maar een letter kost er hoogstens een", () => {
    const { scherm } = openBijWekvak(nieuweVoortgang());
    scherm.opToets!(toets("Enter"));
    wortel.querySelector<HTMLButtonElement>('.niveau-kaart[data-niveau="1"]')!.click();
    const over = () => wortel.querySelectorAll(".vel:not(.is-weg)").length;
    expect(over()).toBe(NIVEAUS[1].vellen);
    maakFout(scherm);
    maakFout(scherm);
    maakFout(scherm);
    expect(over()).toBe(NIVEAUS[1].vellen - 1);
    expect(wortel.querySelector(".machine-wek .cursor.fout")).not.toBeNull();
  });

  it("papier op: de machine slaapt verder, er wordt niets afgenomen, en het kind mag opnieuw", () => {
    const v = nieuweVoortgang();
    const { scherm } = openBijWekvak(v);
    scherm.opToets!(toets("Enter"));
    wortel.querySelector<HTMLButtonElement>('.niveau-kaart[data-niveau="3"]')!.click();
    // moeilijk: zonder schermtoetsenbord
    expect(wortel.querySelector(".scherm-les")?.classList.contains("zonder-toetsenbord")).toBe(true);
    for (let i = 0; i < NIVEAUS[3].vellen; i++) {
      maakFout(scherm);
      if (i < NIVEAUS[3].vellen - 1) scherm.opToets!(toets(wortel.querySelector(".machine-wek .cursor")!.textContent!));
    }
    expect(wortel.querySelector(".machine-einde.is-slaapt")).not.toBeNull();
    expect(v.verhaal.machines).toEqual({});
    const knoppen = [...wortel.querySelectorAll<HTMLButtonElement>(".machine-einde .knop")];
    expect(knoppen.map((k) => k.firstChild?.textContent)).toEqual(["Probeer opnieuw", "Kies opnieuw hoe moeilijk", "Naar het verhaal"]);
    knoppen[0].click();
    expect(wortel.querySelectorAll(".vel:not(.is-weg)").length).toBe(NIVEAUS[3].vellen);
  });

  it("is de machine al wakker, dan staat ze in kleur in de strook en slaat Enter het spel over", () => {
    const v = nieuweVoortgang();
    v.verhaal.machines.speurhond = 2;
    const { scherm, einde } = openBijWekvak(v);
    expect(wortel.querySelector(".wek-vak.is-wakker")).not.toBeNull();
    scherm.opToets!(toets("Enter"));
    expect(einde).toHaveBeenCalled();
  });
});
