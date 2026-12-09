// @vitest-environment jsdom
//
// Shift, de komma en de punt, met les 14 en 15 (docs/beslissingen.md, 48;
// projectdocumenten 67, 68 en 69):
// - de regels S1 tot S8: welke Shift, de hulpzin in twee stappen, de eigen zin
//   per misser, streng in "Zoek de hoofdletter" en mild bij het typen;
// - de app ziet zelf of ze de linker- en de rechter-Shift apart krijgt;
// - de lesdata van les 14 en 15: alleen gekende tekens, woorden uit de bank of
//   namen, de regels voor voornamen, een spatie na een komma en een punt;
// - de twee spellen (namen op de borden, het kaartje), het woord "Fien" met een
//   hoofdletter, het schermtoetsenbord en het startscherm.

import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { DELEN, LESSEN, VERHAAL, t } from "../src/content";
import type { Les, SpelBlok, ZoekToetsBlok } from "../src/content/types";
import { SHIFT, isGeleerd, shiftVoor } from "../src/logica/indeling";
import { zetOm } from "../src/logica/opslag";
import { controleerRegel } from "../src/logica/regelcheck";
import { isVerkeerdeShift, resetShift, shiftBijTeken, shiftGezien, shiftNu, volgShift } from "../src/logica/shift";
import { nieuweVoortgang, type Voortgang } from "../src/logica/voortgang";
import { lesScherm } from "../src/schermen/les";
import { lescodeScherm } from "../src/schermen/lescode";
import { startScherm } from "../src/schermen/start";
import { bordenStrook, kaartjeStrook, regelEinden } from "../src/spellen/tekststrook";
import { hulpzin, hulpzinNaFout, shiftStappen } from "../src/weergave/hulpzin";
import { maakToetsenbord } from "../src/weergave/toetsenbord";
import { LICHAAM, NAMEN, NIET_OVER_PERSOON, NOOIT_ALS_DEEL, NOOIT_ALS_WOORD, TWIJFEL, VOORNAMEN, bankTot } from "./woordenbank";

const les = (id: number) => LESSEN.find((l) => l.id === id)!;
const shiftToets = (type: "keydown" | "keyup", code: string) => volgShift({ type, key: "Shift", code });

beforeEach(() => resetShift());
afterEach(() => document.body.replaceChildren());

// ---------------------------------------------------------------- de regels

describe("Shift: de regels", () => {
  it("S1: de andere hand houdt Shift vast", () => {
    expect(shiftVoor("J")).toEqual({ code: "ShiftLeft", vinger: "linkerpink", kant: "links" });
    expect(shiftVoor("F")).toEqual({ code: "ShiftRight", vinger: "rechterpink", kant: "rechts" });
    // de punt staat bovenaan op haar toets, bij de rechterhand: de linkerpink houdt Shift vast
    expect(shiftVoor(".")).toMatchObject({ kant: "links" });
    for (const teken of ["j", ",", " "]) expect(shiftVoor(teken), teken).toBeUndefined();
  });

  it("een hoofdletter of de punt mag pas als Shift geleerd is", () => {
    const voor = new Set(les(13).geleerdeToetsen);
    const na = new Set(les(14).geleerdeToetsen);
    expect(isGeleerd("F", voor)).toBe(false);
    expect(isGeleerd("F", na)).toBe(true);
    expect(isGeleerd(".", na)).toBe(false);
    expect(isGeleerd(".", new Set(les(15).geleerdeToetsen))).toBe(true);
    expect(controleerRegel("Fien", les(13).geleerdeToetsen).ok).toBe(false);
    expect(controleerRegel("Fien en Jef", les(14).geleerdeToetsen)).toEqual({ ok: true });
  });

  it("de regelcheck telt Shift als een aanslag van de pink van de andere hand", () => {
    const geleerd = les(14).geleerdeToetsen;
    // zeven letters met de linkerhand mag; een hoofdletter ervoor (de rechterpink op Shift) breekt de reeks niet te lang
    expect(controleerRegel("Staart", geleerd)).toEqual({ ok: true });
    // vier keer de m (rechterpink) en dan de A: de rechterpink houdt ook Shift vast, dat is de vijfde aanslag
    expect(controleerRegel("mmmma", geleerd).ok).toBe(true);
    expect(controleerRegel("mmmmA", geleerd).ok).toBe(false);
    expect(controleerRegel("mmmA", geleerd).ok).toBe(true);
  });

  it("S3: de hulpzin heeft twee stappen; de toets heet zoals ze op het schermtoetsenbord staat", () => {
    expect(shiftStappen("J")).toEqual(["Hou Shift vast met je linkerpink.", "Tik de j met je rechterwijsvinger."]);
    expect(shiftStappen(".")).toEqual(["Hou Shift vast met je linkerpink.", "Tik de punt met je rechtermiddelvinger."]);
    expect(shiftStappen("j")).toBeUndefined();
    expect(hulpzin("F")).toBe("1 Hou Shift vast met je rechterpink. 2 Tik de f met je linkerwijsvinger.");
    expect(hulpzin(",")).toBe("Typ de komma met je rechterwijsvinger. Dan terug naar het bultje.");
  });

  it("S7: elke misser met Shift krijgt zijn eigen zin", () => {
    expect(hulpzinNaFout("J", "j")).toBe("Dat is de kleine j. Hou eerst Shift vast met je linkerpink.");
    expect(hulpzinNaFout("j", "J")).toBe("Dat is de hoofdletter. Laat Shift los voor de kleine j.");
    expect(hulpzinNaFout(".", ";")).toBe("Dat is de puntkomma. Hou Shift vast voor de punt.");
    expect(hulpzinNaFout(",", "?")).toBe("Dat is het vraagteken. Laat Shift los voor de komma.");
    // een andere misser: de gewone hulpzin
    expect(hulpzinNaFout("J", "k")).toBe(hulpzin("J"));
  });

  it("de app volgt welke Shift vast is, en weet het niet als het toestel de kant niet doorgeeft", () => {
    expect(shiftNu()).toBe("geen");
    shiftToets("keydown", "ShiftLeft");
    expect(shiftNu()).toBe("links");
    expect(isVerkeerdeShift("links")).toBe(false);
    expect(isVerkeerdeShift("rechts")).toBe(true);
    shiftToets("keydown", "ShiftRight");
    expect(shiftNu()).toBe("beide");
    expect(isVerkeerdeShift("links")).toBe(false);
    shiftToets("keyup", "ShiftLeft");
    shiftToets("keyup", "ShiftRight");
    expect(shiftNu()).toBe("geen");
    // een hoofdletter zonder dat de app een Shift zag: onbekend, dus nooit "verkeerd"
    expect(shiftBijTeken()).toBe("onbekend");
    expect(isVerkeerdeShift("links")).toBe(false);
    // een toestel dat geen kant doorgeeft
    shiftToets("keydown", "");
    expect(shiftNu()).toBe("onbekend");
    expect(isVerkeerdeShift("rechts")).toBe(false);
    expect(shiftGezien()).toEqual({ links: true, rechts: true, zonderKant: true });
  });
});

// ---------------------------------------------------------------- in de les

function openLes(id: number, blok: number, v: Voortgang = nieuweVoortgang()) {
  const app = { voortgang: v, lessen: LESSEN, bewaar() {}, naarStart() {}, naarLeerkracht() {}, zetVoorlezen() {} };
  const wortel = document.createElement("div");
  document.body.append(wortel);
  const scherm = lesScherm(app as never, les(id), wortel, { startBlok: blok });
  const druk = (key: string, shift = false) => scherm.opToets?.(new KeyboardEvent("keydown", { key, shiftKey: shift }));
  /** een teken met een Shift die de app ziet */
  const metShift = (key: string, code: "ShiftLeft" | "ShiftRight") => {
    shiftToets("keydown", code);
    druk(key, true);
    shiftToets("keyup", code);
  };
  const hulp = () => wortel.querySelector(".hulpregel")!.textContent ?? "";
  const gemarkeerd = () => [...wortel.querySelectorAll(".toets.volgende")].map((x) => x.getAttribute("data-code") ?? x.querySelector(".toets-naam")?.textContent).sort();
  return { wortel, v, druk, metShift, hulp, gemarkeerd, scherm };
}

describe("Shift in de les", () => {
  it("\"Zoek de hoofdletter\" is streng: alleen de Shift van de andere hand telt (S6)", () => {
    const d = openLes(14, 1);
    const kaart = () => d.wortel.querySelector(".grote-toets span")!.textContent;
    expect(kaart()).toBe("J");
    // twee toetsen lichten op, en de hulpzin heeft twee stappen
    expect(d.gemarkeerd()).toEqual(["KeyJ", "Shift"]);
    expect(d.hulp()).toContain("Hou Shift vast met je linkerpink.");
    expect(d.hulp()).toContain("Tik de j met je rechterwijsvinger.");
    // S4: houdt het kind de juiste Shift vast, dan kleurt die toets vol en krijgt stap 1 een vinkje
    shiftToets("keydown", "ShiftLeft");
    expect(d.wortel.querySelector(".hulp-stap")!.classList.contains("gedaan")).toBe(true);
    expect(d.wortel.querySelectorAll(".toets.vast")).toHaveLength(1);
    shiftToets("keyup", "ShiftLeft");
    expect(d.wortel.querySelector(".hulp-stap")!.classList.contains("gedaan")).toBe(false);
    // de Shift van dezelfde hand: de kaart blijft, met een eigen zin
    d.metShift("J", "ShiftRight");
    expect(kaart()).toBe("J");
    expect(d.hulp()).toBe("Dat is de Shift van dezelfde hand. Neem de andere Shift, met je linkerpink.");
    // Shift vergeten
    d.druk("j");
    expect(kaart()).toBe("J");
    expect(d.hulp()).toBe("Dat is de kleine j. Hou eerst Shift vast met je linkerpink.");
    // de juiste Shift
    d.metShift("J", "ShiftLeft");
    expect(kaart()).toBe("j");
    // Shift te lang vast
    d.metShift("J", "ShiftLeft");
    expect(d.hulp()).toBe("Dat is de hoofdletter. Laat Shift los voor de kleine j.");
    expect(d.v.shift).toEqual({ metShift: 1, zelfdeHand: 1 });
  });

  it("ziet de app niet welke Shift, dan telt elke Shift, ook in \"Zoek de hoofdletter\"", () => {
    const d = openLes(14, 1);
    d.druk("J", true);
    expect(d.wortel.querySelector(".grote-toets span")!.textContent).toBe("j");
    expect(d.v.shift).toEqual({ metShift: 0, zelfdeHand: 0 });
  });

  it("bij het typen is de app mild: de hoofdletter telt, en de hulpzin zegt welke pink de volgende keer (S6)", () => {
    const d = openLes(14, 2);
    const cursor = () => d.wortel.querySelector(".typregel .cursor")!.textContent;
    expect(cursor()).toBe("F");
    d.metShift("F", "ShiftLeft");
    expect(cursor()).toBe("j");
    expect(d.hulp()).toBe("Juist. Probeer Shift de volgende keer met je rechterpink.");
    // de volgende toets zet de gewone hulpzin terug; de fout telt niet voor de nauwkeurigheid
    d.druk("j");
    expect(d.hulp()).not.toContain("Probeer");
    d.druk(" ");
    d.metShift("J", "ShiftLeft");
    expect(d.v.shift).toEqual({ metShift: 2, zelfdeHand: 1 });
  });

  it("de tellingen voor de leerkracht blijven bewaard", () => {
    const v = nieuweVoortgang();
    v.shift = { metShift: 12, zelfdeHand: 3 };
    expect(zetOm(JSON.parse(JSON.stringify(v))).shift).toEqual({ metShift: 12, zelfdeHand: 3 });
    const oud = JSON.parse(JSON.stringify(v)) as Record<string, unknown>;
    delete oud.shift;
    expect(zetOm(oud).shift).toEqual({ metShift: 0, zelfdeHand: 0 });
  });
});

// ---------------------------------------------------------------- de lesdata

/** Alles wat het kind in een les typt: de regels van elk blok, de woorden en de zinnen. */
function getypt(l: Les): string[] {
  const regels = [...l.groepjes, ...l.woorden, ...l.zinnen];
  for (const blok of l.online) {
    if ("regels" in blok) regels.push(...(blok.regels ?? []));
    if ("regelsKort" in blok && blok.regelsKort) regels.push(...blok.regelsKort);
  }
  return regels;
}
const woordenVan = (regel: string) => regel.split(" ").map((w) => w.replace(/[.,]$/, ""));
const LINKS = new Set("azertqsdfgwxcvb");

describe("les 14 en 15: de lesdata", () => {
  it("les 14 leert Shift, les 15 de komma en de punt; ze staan in een vierde tabblad", () => {
    expect(les(14).nieuweToetsen).toEqual([SHIFT]);
    expect(les(15).nieuweToetsen).toEqual([",", "."]);
    expect(les(14).geleerdeToetsen).toEqual([...les(13).geleerdeToetsen, SHIFT]);
    expect(les(15).geleerdeToetsen).toEqual([...les(14).geleerdeToetsen, ",", "."]);
    expect(DELEN.at(-1)).toEqual({ nummer: 4, titel: "Zinnen", lessen: [14, 15, 16] });
    expect(les(14).lescode).toBe("wolk");
    expect(les(15).lescode).toBe("Fien");
    for (const id of [14, 15]) {
      expect(les(id).online.map((b) => b.type), `les ${id}`).toEqual(["intro", "zoek-toets", "reeks", "spel", "reeks", "eindoefening", "afsluiter"]);
      expect(les(id).klassikaal.stappen.at(-1)!.titel).toBe("Wat gaan we doen?");
      expect(les(id).klassikaal.stappen.reduce((som, s) => som + s.duurMinuten, 0)).toBe(les(id).klassikaal.duurMinuten);
    }
    // hoofdstuk 6 ("Het kaartje") opent bij les 15
    expect(VERHAAL.hoofdstukken.find((h) => h.id === 6)!.naLes).toBe(15);
  });

  it("\"Zoek de hoofdletter\": eerst de vaste reeks J j J j F f F f K k D d, en streng", () => {
    const zoek = les(14).online.find((b): b is ZoekToetsBlok => b.type === "zoek-toets")!;
    expect(zoek.begin!.join(" ")).toBe("J j J j F f F f K k D d");
    expect(zoek.strengeShift).toBe(true);
    expect(zoek.aantal).toBe(24);
    // daarna alleen hoofdletters, van de twee handen
    expect(zoek.toetsen.every((x) => x === x.toUpperCase())).toBe(true);
    const kanten = zoek.toetsen.map((x) => shiftVoor(x)!.kant);
    expect(kanten).toContain("links");
    expect(kanten).toContain("rechts");
    // les 15: de komma en de punt, telkens terug naar de toets in de woonkamer
    const zoek15 = les(15).online.find((b): b is ZoekToetsBlok => b.type === "zoek-toets")!;
    expect(zoek15.begin!.join(" ")).toBe("j , j , j , j k . k . k . k");
    expect(zoek15.nadruk).toEqual([",", "."]);
  });

  it("elk woord komt uit de woordenbank, of is een naam met een hoofdletter", () => {
    const bank = bankTot(13);
    const namen = new Set([...NAMEN, ...VOORNAMEN]);
    for (const id of [14, 15]) {
      const groepjes = new Set(les(id).groepjes);
      for (const regel of getypt(les(id))) {
        expect(controleerRegel(regel, les(id).geleerdeToetsen), `les ${id}: "${regel}"`).toEqual({ ok: true });
        for (const woord of woordenVan(regel)) {
          const klein = woord.toLowerCase();
          // aan het begin van een zin krijgt een gewoon woord een hoofdletter
          const ok = groepjes.has(woord) || namen.has(woord) || bank.has(woord) || (woord !== klein && bank.has(klein)) || klein === "kaartje";
          expect(ok, `les ${id}: "${woord}" in "${regel}"`).toBe(true);
          expect([...NOOIT_ALS_WOORD, ...TWIJFEL, ...LICHAAM, ...NIET_OVER_PERSOON], `les ${id}: "${regel}"`).not.toContain(klein);
        }
        for (const deel of NOOIT_ALS_DEEL) expect(regel.toLowerCase().replace(/[ .,]/g, ""), `les ${id}: "${regel}"`).not.toContain(deel);
      }
    }
    // "pasen" komt alleen met een hoofdletter voor
    expect(NAMEN).toContain("Pasen");
    expect(JSON.stringify(LESSEN)).not.toMatch(/\bpasen\b/);
  });

  it("les 14: namen en titels, zonder punt; les 15: elke zin begint met een hoofdletter en eindigt met een punt", () => {
    for (const regel of getypt(les(14))) expect(regel, regel).not.toMatch(/[.,]/);
    const zinnen15 = les(15).zinnen;
    expect(zinnen15.length).toBeGreaterThanOrEqual(8);
    for (const zin of zinnen15) {
      expect(zin, zin).toMatch(/^[A-Z].*\.$/);
      // S9: na een komma en na een punt komt een spatie, ervoor niet
      expect(zin, zin).not.toMatch(/ [.,]|[.,][^ ]/);
    }
    // het kaartje: de zin van het verhaal, over vier regels; alleen de laatste regel eindigt met een punt
    const kaartje = les(15).online.find((b): b is SpelBlok => b.type === "spel")!;
    expect(kaartje.regels).toEqual(["Dag Tokkelstad,", "Wij zijn Fien en Jef.", "Wij hebben iets gevonden", "dat van jullie is."]);
    // elke nieuwe toets komt in de oefenregels en in de eindoefening voor
    const eind = les(15).online.find((b) => b.type === "eindoefening")!;
    if (eind.type !== "eindoefening") throw new Error();
    for (const teken of [",", "."]) {
      expect(eind.regels.join(" ")).toContain(teken);
      expect(eind.regelsKort!.join(" ")).toContain(teken);
    }
  });

  it("de handen zijn in evenwicht: tussen 35% en 65% links (K10)", () => {
    for (const id of [14, 15]) {
      const tekst = les(id).online.flatMap((b) => ("regels" in b ? (b.regels ?? []) : [])).join("").replace(/[ .,]/g, "").toLowerCase();
      const links = [...tekst].filter((c) => LINKS.has(c)).length / tekst.length;
      expect(links, `les ${id}`).toBeGreaterThan(0.35);
      expect(links, `les ${id}`).toBeLessThan(0.65);
    }
  });

  it("voornamen (projectdocument 69): de lijst van Nick, en de regels", () => {
    for (const naam of ["Fien", "Jef", "Loes", "Witse", "Flor", "Amir"]) expect(VOORNAMEN).toContain(naam);
    // 31 sinds 9 december 2026: Quinten, Max, Felix en Alex erbij (projectdocument 112, stap 3; was 27)
    expect(VOORNAMEN).toHaveLength(31);
    for (const naam of VOORNAMEN) {
      expect(naam, naam).toMatch(/^[A-Z][a-z]+$/);
      expect(controleerRegel(naam, les(14).geleerdeToetsen), naam).toEqual({ ok: true });
      expect([...NOOIT_ALS_WOORD, ...TWIJFEL, ...LICHAAM, ...NIET_OVER_PERSOON]).not.toContain(naam.toLowerCase());
    }
    // geen voornaam is het woord om een les te openen, behalve Fien
    expect(LESSEN.map((l) => l.lescode).filter((c) => c && VOORNAMEN.includes(c))).toEqual(["Fien"]);
    // de andere voornamen dan Fien en Jef staan alleen in een rij namen, nooit in een zin
    const andere = VOORNAMEN.filter((n) => n !== "Fien" && n !== "Jef");
    for (const l of LESSEN) {
      for (const regel of getypt(l)) {
        const woorden = woordenVan(regel);
        if (!woorden.some((w) => andere.includes(w))) continue;
        expect(woorden.every((w) => VOORNAMEN.includes(w)), `les ${l.id}: "${regel}"`).toBe(true);
      }
    }
    // de twee rijen namen van les 14
    const regels14 = les(14).online.flatMap((b) => (b.type === "reeks" ? b.regels : []));
    expect(regels14).toContain("Loes Witse Flor Amir");
    expect(regels14).toContain("Emma Noor Finn Lars");
  });
});

// ---------------------------------------------------------------- de spellen, het woord en het toetsenbord

describe("de spellen van les 14 en 15", () => {
  it("namen op de borden: zeven namen, en met elke naam die af is, staat ze op een bord", () => {
    const spel = les(14).online.find((b): b is SpelBlok => b.type === "spel")!;
    expect(spel.spel).toBe("borden");
    expect(spel.regels).toEqual(["Kerkstraat", "Molenweg", "Lindelaan", "Beekstraat", "Vijverpad", "Tokkeldorp", "Tokkelstad"]);
    // drie namen vragen de linker-Shift (K, M, L), vier de rechter (B, V, T, T)
    expect(spel.regels!.map((n) => shiftVoor(n[0])!.kant).filter((k) => k === "links")).toHaveLength(3);
    const einden = regelEinden(spel.regels!);
    const strook = bordenStrook(spel.regels!, einden);
    const namen = () => [...strook.element.querySelectorAll(".tekst-bord.is-vol text")].map((x) => x.textContent);
    expect(namen()).toEqual([]);
    // geen bord met een witte vorm: het volgende bord is even leeg als de andere (projectdocument 71, N3)
    expect(strook.element.querySelectorAll(".tekst-bord.is-nu")).toHaveLength(0);
    strook.zet(einden[0] - 1);
    expect(namen()).toEqual([]);
    strook.zet(einden[0]);
    expect(namen()).toEqual(["Kerkstraat"]);
    strook.zet(einden[4]);
    expect(namen()).toHaveLength(5);
    strook.toonEinde();
    expect(namen()).toEqual(spel.regels);
    expect(strook.element.dataset.einde).toBe("ja");
  });

  it("het kaartje: elke zin die af is, komt op het kaartje", () => {
    const regels = les(15).online.find((b): b is SpelBlok => b.type === "spel")!.regels!;
    const einden = regelEinden(regels);
    const strook = kaartjeStrook(regels, einden);
    const tekst = () => [...strook.element.querySelectorAll(".kaartje-regel")].map((x) => x.textContent);
    expect(tekst()).toEqual([]);
    strook.zet(einden[1]);
    expect(tekst()).toEqual(regels.slice(0, 2));
    expect(strook.element.querySelectorAll(".kaartje-lijn.is-nu")).toHaveLength(0);
    strook.toonEinde();
    expect(tekst()).toEqual(regels);
  });

  it("het spel in de les: het kind typt de namen in volgorde, en op het einde staat de slotzin er", () => {
    const d = openLes(14, 3);
    const spel = les(14).online[3] as SpelBlok;
    for (const naam of spel.regels!) for (const c of naam) d.druk(c, c !== c.toLowerCase());
    expect(d.wortel.querySelectorAll(".tekst-bord.is-vol")).toHaveLength(7);
    expect(d.wortel.textContent).toContain("Nu weet iedereen de weg. Naar Tokkelstad!");
  });
});

describe("het woord, het toetsenbord en het startscherm", () => {
  it("les 15 opent met \"Fien\": met een kleine letter zegt de app \"Met een hoofdletter.\"", () => {
    const v = nieuweVoortgang();
    const naarLes = () => {};
    const app = { voortgang: v, lessen: LESSEN, bewaar() {}, naarStart() {}, naarLes };
    const wortel = document.createElement("div");
    document.body.append(wortel);
    const scherm = lescodeScherm(app as never, les(15), wortel);
    const typ = (woord: string) => {
      for (const c of woord) scherm.opToets?.(new KeyboardEvent("keydown", { key: c, code: "KeyF", shiftKey: c !== c.toLowerCase() }));
      scherm.opToets?.(new KeyboardEvent("keydown", { key: "Enter", code: "Enter" }));
    };
    typ("fien");
    expect(wortel.querySelector(".lescode-melding")!.textContent).toBe("Met een hoofdletter.");
    expect(v.lessen["15"]?.geopend ?? false).toBe(false);
    typ("Fien");
    expect(v.lessen["15"].geopend).toBe(true);
  });

  it("het schermtoetsenbord: Shift met naam en pinkkleur vanaf les 14, twee tekens op de komma- en de punttoets vanaf les 15 (S3, S5, S8)", () => {
    const tb13 = maakToetsenbord(les(13).geleerdeToetsen).element;
    const tb14 = maakToetsenbord(les(14).geleerdeToetsen).element;
    const tb15 = maakToetsenbord(les(15).geleerdeToetsen).element;
    expect(tb13.classList.contains("met-shift")).toBe(false);
    expect(tb14.classList.contains("met-shift")).toBe(true);
    // de letters blijven klein, ook in de lessen met hoofdletters
    expect(tb14.querySelector('[data-code="KeyJ"]')!.textContent).toBe("j");
    // les 14: de kommatoets is nog niet geleerd en toont een teken
    expect(tb14.querySelector('[data-code="KeyM"] .toets-twee')).toBeNull();
    // les 15: boven wat je met Shift typt, onder wat je zonder typt; wat niet geleerd is, vaag
    const tekens = (code: string) => [...tb15.querySelectorAll(`[data-code="${code}"] .toets-twee span`)].map((x) => [x.textContent, x.classList.contains("is-vaag")]);
    expect(tekens("KeyM")).toEqual([["?", true], [",", false]]);
    expect(tekens("Comma")).toEqual([[".", false], [";", true]]);
    expect(tb15.querySelector('[data-code="Comma"]')!.classList.contains("geleerd")).toBe(true);
  });

  it("het startscherm: \"Shift\" als toets van les 14, met een eigen zin in de kaart", () => {
    const v = nieuweVoortgang();
    v.allesOpen = true;
    for (const l of LESSEN.filter((x) => x.id < 14)) v.lessen[String(l.id)] = { afgewerkt: true, pogingen: 1, mislukt: 0, besteNauwkeurigheid: 1, sterren: 3, snelheden: [], bezigBij: null, eindeBereikt: true, eersteDag: null, geopend: true };
    for (const n of [1, 2, 3]) v.rustpunten[String(n)] = { nummer: n, datum: "", keer: 1, letters: [], dictee: [], dicteeDoor: "app", overtypen: null, oefenen: [] };
    const app = { voortgang: v, lessen: LESSEN, bewaar() {}, zetVoorlezen() {}, naarStart() {}, naarLes() {}, naarLescode() {}, naarExtra() {}, naarOefenen() {}, naarOefenbord() {}, naarLeerkracht() {}, naarVerhaal() {}, naarRustpunt() {} };
    const wortel = document.createElement("div");
    document.body.append(wortel);
    startScherm(app as never, wortel);
    expect(wortel.querySelector(".verder-etiket")!.textContent).toBe("Les 14");
    expect([...wortel.querySelectorAll(".verder-toetsen .chip")].map((x) => x.textContent)).toEqual(["Shift"]);
    expect(wortel.querySelector(".verder-uitleg")!.textContent).toBe(t("start.nieuw.shift"));
    expect(wortel.querySelector('.tab[aria-selected="true"]')!.textContent).toContain("Zinnen");
    expect([...wortel.querySelectorAll(".les-rijen .les-rij:not(.rustpunt-rij) .rij-nummer")].map((x) => x.textContent)).toEqual(["Les 14", "Les 15", "Les 16"]);
  });
});
