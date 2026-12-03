// @vitest-environment jsdom
//
// De kop van het slotscherm hangt af van het resultaat (beslissingen 46,
// projectdocument 63): doel gehaald "Les 1 · Goed gedaan", niet gehaald
// "Les 1 · Nog eens proberen". Wie na "Opnieuw" wel slaagt, ziet weer "Goed gedaan".

import { afterEach, describe, expect, it } from "vitest";
import { LESSEN, t } from "../src/content";
import type { Les } from "../src/content/types";
import { lesScherm } from "../src/schermen/les";
import { nieuweVoortgang } from "../src/logica/voortgang";
import { klik } from "./klik";

const CODE: Record<string, string> = { f: "KeyF", j: "KeyJ", " ": "Space", Enter: "Enter" };

function maak() {
  const basis = LESSEN.find((l) => l.id === 1)!;
  const eind = basis.online.find((b) => b.type === "eindoefening")!;
  const afsluiter = basis.online.find((b) => b.type === "afsluiter")!;
  if (eind.type !== "eindoefening") throw new Error();
  const les: Les = { ...basis, online: [{ ...eind, regels: ["fj jf fj jf"], regelsKort: ["fj jf"] }, afsluiter] };
  const app = { voortgang: nieuweVoortgang(), lessen: LESSEN, bewaar() {}, naarStart() {}, naarLeerkracht() {}, naarExtra() {} };
  const wortel = document.createElement("div");
  document.body.append(wortel);
  const scherm = lesScherm(app as never, les, wortel);
  const druk = (key: string) => scherm.opToets?.(new KeyboardEvent("keydown", { key, code: CODE[key] }));
  const kop = () => wortel.querySelector(".kop-titel")?.textContent;
  const start = () => [...wortel.querySelectorAll("button")].find((b) => /^Start/.test(b.textContent ?? ""))?.click();
  /** de eindoefening typen; met fout = true eerst telkens de verkeerde toets */
  const typ = (fout: boolean) => {
    start();
    for (const teken of "fj jf fj jf") {
      if (fout && teken !== " ") druk(teken === "f" ? "j" : "f");
      druk(teken);
    }
    // naar het slotscherm, als er nog een knop of Enter tussen zit
    for (let i = 0; i < 3 && !wortel.querySelector(".blok-afsluiter, .slotscherm"); i++) druk("Enter");
  };
  return { kop, typ, wortel };
}

describe("de kop van het slotscherm", () => {
  afterEach(() => document.body.replaceChildren());

  it("doel gehaald: Goed gedaan", () => {
    const s = maak();
    s.typ(false);
    expect(s.kop()).toBe("Les 1 · Goed gedaan");
  });

  it("doel niet gehaald: Nog eens proberen; na Opnieuw en wel gehaald weer Goed gedaan", () => {
    const s = maak();
    s.typ(true);
    expect(s.kop()).toBe(`Les 1 · ${t("eind.titelNietGehaald")}`);
    expect(s.kop()).toBe("Les 1 · Nog eens proberen");
    const opnieuw = [...s.wortel.querySelectorAll("button")].find((b) => b.textContent === t("knop.opnieuw"))!;
    klik(opnieuw);
    s.typ(false);
    expect(s.kop()).toBe("Les 1 · Goed gedaan");
  });
});
