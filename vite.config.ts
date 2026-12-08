import { defineConfig } from "vitest/config";

// base "./": de app werkt in elke map, ook op GitHub Pages
// (https://<gebruiker>.github.io/typcursus-azerty/).
export default defineConfig({
  base: "./",
  build: { target: "es2022" },
  // css: true: een test mag src/stijl.css als tekst lezen (tests/stijl.ts), om een
  // regel na te kijken of ermee te rekenen. Zonder krijgt een test een leeg bestand.
  test: { include: ["tests/**/*.test.ts"], css: true },
});
