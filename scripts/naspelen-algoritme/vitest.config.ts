import { defineConfig } from "vitest/config";

// Een eigen configuratie: zo draait het naspelen niet mee met `npm test`.
// Draaien: npx vitest run --config scripts/naspelen-algoritme/vitest.config.ts
export default defineConfig({
  test: {
    include: ["scripts/naspelen-algoritme/*.naspeel.ts"],
    environment: "jsdom",
    css: true,
    testTimeout: 3 * 60 * 60 * 1000,
    hookTimeout: 3 * 60 * 60 * 1000,
  },
});
