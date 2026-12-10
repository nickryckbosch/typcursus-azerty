// @vitest-environment jsdom
// Fien en Jef op de oefenpagina in de nieuwe kleren (projectdocumenten 116 en 117,
// docs/beslissingen.md, punt 84).

import { describe, expect, it } from "vitest";
import { samen } from "../src/weergave/figuren";
import oefenen from "../src/schermen/oefenen.ts?raw";
import lescode from "../src/schermen/lescode.ts?raw";

const BESTANDEN = Object.keys(import.meta.glob("../src/beelden/samen-*.png"));

describe("Fien en Jef op de oefenpagina", () => {
  it("De prent samen-oefenen staat bij de andere prenten van Fien en Jef samen.", () => {
    expect(BESTANDEN).toContain("../src/beelden/samen-oefenen.png");
  });

  it("samen(\"oefenen\") toont die prent, als hele figuur.", () => {
    const img = samen("oefenen", 320);
    expect(img.src).toContain("samen-oefenen");
    expect(img.className).toContain("figuur-heel");
  });

  it("De oefenpagina toont samen-oefenen; de lescode houdt de zwaaiende Fien en Jef.", () => {
    expect(oefenen).toContain('samen("oefenen", 320)');
    expect(oefenen).not.toContain('samen("zwaaien"');
    expect(lescode).toContain('samen("zwaaien"');
  });
});
