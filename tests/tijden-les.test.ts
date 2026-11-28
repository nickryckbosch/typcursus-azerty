// @vitest-environment jsdom
//
// Tijd per les in een echte doorloop van het lesscherm: de meter start bij de
// eerste stap, en bij de afsluiter staat de tijd in de voortgang.

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { LESSEN } from "../src/content";
import type { Les } from "../src/content/types";
import { lesScherm } from "../src/schermen/les";
import { nieuweVoortgang } from "../src/logica/voortgang";

function enter(scherm: ReturnType<typeof lesScherm>) {
  scherm.opToets?.(new KeyboardEvent("keydown", { key: "Enter", code: "Enter" }));
}

describe("tijd per les in het lesscherm", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-11-30T09:00:00"));
  });
  afterEach(() => {
    vi.useRealTimers();
    document.body.replaceChildren();
  });

  it("bewaart de tijd zodra het kind bij de afsluiter komt", () => {
    const basis = LESSEN[1];
    const intro = basis.online.find((b) => b.type === "intro")!;
    const afsluiter = basis.online.find((b) => b.type === "afsluiter")!;
    const les: Les = { ...basis, online: [intro, afsluiter] };
    const app = { voortgang: nieuweVoortgang(), lessen: LESSEN, bewaar() {}, naarStart() {}, naarLeerkracht() {} };
    const wortel = document.createElement("div");
    document.body.append(wortel);
    const scherm = lesScherm(app as never, les, wortel);
    expect(app.voortgang.tijden).toHaveLength(0);
    vi.advanceTimersByTime(20_000);
    enter(scherm);
    expect(app.voortgang.tijden).toHaveLength(1);
    const tijd = app.voortgang.tijden[0];
    expect(tijd.les).toBe(1);
    expect(tijd.extra).toBe(false);
    expect(tijd.datum).toBe("2026-11-30");
    expect(tijd.blokken[0].type).toBe("intro");
    expect(tijd.blokken[0].actiefMs).toBe(20_000);
    expect(tijd.actiefMs).toBe(20_000);
    scherm.opruimen?.();
  });
});
