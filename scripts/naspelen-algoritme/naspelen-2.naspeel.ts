// Deel 2 van 2 van het naspelen (twee delen, zodat ze tegelijk kunnen draaien).
import { expect, it } from "vitest";
import { speelDeel } from "./spelen";

it("speel de nagespeelde kinderen, deel 2 van 2", () => {
  speelDeel(1, 2);
  expect(true).toBe(true);
});
