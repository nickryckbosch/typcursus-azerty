// @vitest-environment jsdom
//
// De titelprent op de intro (projectdocument 39, V2) en de strook van de strip
// (V8, V11): het vak en de regels hebben altijd dezelfde opbouw, met en zonder
// prent en met en zonder openingszin, zodat er later niets verspringt.

import { describe, expect, it } from "vitest";
import { LESSEN } from "../src/content";
import type { Les, StripBlok } from "../src/content/types";
import { maakTitelprent } from "../src/blokken/intro";
import { voorleestekst } from "../src/blokken/strip";

const opbouw = (e: Element): string => [...e.children].map((k) => k.className.split(" ")[0]).join(",");

describe("de titelprent", () => {
  const les2 = LESSEN.find((l) => l.id === 2)!;

  it("toont zonder prent het lege vak met Fien en Jef erin, zonder tekst", () => {
    const blok = maakTitelprent(les2);
    const vak = blok.querySelector(".titelprent-vak")!;
    expect(vak.classList.contains("is-leeg")).toBe(true);
    expect(vak.querySelector("img")?.getAttribute("alt")).toBe("Fien en Jef");
    expect(vak.textContent).toBe("");
  });

  it("toont de titel van de les en de nieuwe toetsen", () => {
    const blok = maakTitelprent(les2);
    expect(blok.querySelector(".titelprent-titel")?.textContent).toBe(les2.titel);
    expect(blok.querySelectorAll(".titelprent-toetsen .chip").length).toBe(les2.nieuweToetsen.length);
  });

  it("heeft dezelfde opbouw met en zonder openingszin", () => {
    const zonder = maakTitelprent(les2);
    const met = maakTitelprent({ ...les2, openingszin: "Vandaag spelen ze in de wei." } as Les);
    expect(opbouw(met)).toBe(opbouw(zonder));
    expect(met.querySelector(".titelprent-zin")?.textContent).toBe("Vandaag spelen ze in de wei.");
    // leeg: de regel is er, met een harde spatie, zodat hij zijn hoogte houdt
    expect(zonder.querySelector(".titelprent-zin")?.textContent).toBe("\u00A0");
  });

  it("heeft dezelfde opbouw als de prent niet bestaat", () => {
    const blok = maakTitelprent({ ...les2, titelprent: "bestaat-niet" } as Les);
    expect(blok.querySelector(".titelprent-vak")!.classList.contains("is-leeg")).toBe(true);
    expect(opbouw(blok)).toBe(opbouw(maakTitelprent(les2)));
  });
});

describe("de strook van de strip", () => {
  it("leest prent per prent voor: eerst het vertelkader, dan de ballonnen", () => {
    const blok: StripBlok = {
      type: "strip",
      titel: "Proef",
      duurMinuten: 0.5,
      prenten: [
        { beschrijving: "een", vertel: "Dit is het dorp.", ballonnen: [{ tekst: "Hoi!", wie: "links" }] },
        { beschrijving: "twee", ballonnen: [{ tekst: "Kijk daar!", wie: "rechts" }] },
      ],
    };
    expect(voorleestekst(blok)).toBe("Dit is het dorp. Hoi! Kijk daar!");
  });
});
