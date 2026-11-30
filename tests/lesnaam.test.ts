// Les 0 heet voor het kind en de leerkracht "Start" (beslist door Nick,
// 30 november 2026; docs/beslissingen.md, 28). De andere lessen houden hun nummer.
import { describe, expect, it } from "vitest";
import { lesNaam, t } from "../src/content";

describe("de naam van een les", () => {
  it("les 0 heet Start, de andere lessen Les 1, Les 2 ...", () => {
    expect(lesNaam(0)).toBe("Start");
    expect(lesNaam(1)).toBe("Les 1");
    expect(lesNaam(5)).toBe("Les 5");
  });
  it("midden in een zin: Na Start, Na les 3", () => {
    expect(t("les.na", { les: lesNaam(0, true) })).toBe("Na Start");
    expect(t("les.na", { les: lesNaam(3, true) })).toBe("Na les 3");
  });
  it("de kop boven een stap", () => {
    expect(t("les.kop", { les: lesNaam(0), titel: "Goed zitten" })).toBe("Start · Goed zitten");
    expect(t("les.kop", { les: lesNaam(2), titel: "Intro" })).toBe("Les 2 · Intro");
  });
});
