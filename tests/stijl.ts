// Hulp voor tests die de stijl nalezen: jsdom past src/stijl.css niet toe, dus
// een test kan niet meten hoe iets eruitziet. Wat wel kan: de regel zelf lezen
// ("heeft de gekozen rij de ring, en geen geel?") en ermee rekenen ("past de
// langste titel in de rij op 1093 px?"). Nagekeken in een echte browser staat
// telkens in docs/beslissingen.md.

import bron from "../src/stijl.css?raw";

/** De stijl zonder commentaar. */
export const STIJL = bron.replace(/\/\*[\s\S]*?\*\//g, "");

interface Regel {
  selectors: string[];
  inhoud: string;
  /** de voorwaarde van de media query waarin de regel staat, bv. "(max-width: 1280px)"; leeg erbuiten */
  media: string;
}

function lees(tekst: string, media: string, uit: Regel[]): void {
  let i = 0;
  while (i < tekst.length) {
    const open = tekst.indexOf("{", i);
    if (open < 0) break;
    const kop = tekst.slice(i, open).trim();
    // zoek de accolade die deze opent weer sluit
    let diepte = 1;
    let j = open + 1;
    while (j < tekst.length && diepte > 0) {
      if (tekst[j] === "{") diepte++;
      else if (tekst[j] === "}") diepte--;
      j++;
    }
    const inhoud = tekst.slice(open + 1, j - 1);
    if (kop.startsWith("@media")) lees(inhoud, kop.replace("@media", "").trim(), uit);
    else if (!kop.startsWith("@")) uit.push({ selectors: kop.split(",").map((s) => s.trim().replace(/\s+/g, " ")), inhoud, media });
    i = j;
  }
}

const REGELS: Regel[] = [];
lees(STIJL, "", REGELS);

/** Alle declaraties voor precies deze selector, in de volgorde van het bestand. Met `media`: alleen binnen die media query. */
export function regels(selector: string, media = ""): string[] {
  return REGELS.filter((r) => r.media === media && r.selectors.includes(selector)).map((r) => r.inhoud);
}

/** De waarde van een eigenschap voor precies deze selector (de laatste wint); undefined als ze er niet staat. */
export function waarde(selector: string, eigenschap: string, media = ""): string | undefined {
  let gevonden: string | undefined;
  for (const inhoud of regels(selector, media)) {
    for (const stuk of inhoud.split(";")) {
      const dubbelpunt = stuk.indexOf(":");
      if (dubbelpunt < 0) continue;
      if (stuk.slice(0, dubbelpunt).trim() === eigenschap) gevonden = stuk.slice(dubbelpunt + 1).trim();
    }
  }
  return gevonden;
}

/** Bestaat er een animatie of overgang in deze regel? */
export const beweegt = (inhoud: string): boolean => /(^|[;\s])(animation|transition)(-[a-z-]+)?\s*:/.test(inhoud);

/** Alle regels van het bestand (voor een test die alles naloopt). */
export const alleRegels = (): readonly Regel[] => REGELS;

/**
 * Reken een maat uit voor een venster van `venster` px breed: "8px",
 * "clamp(20px, calc(2.2 * var(--vw)), 48px)", "0 8px" (dan de laatste waarde).
 * Alleen de vormen die de stijl van de lijst gebruikt.
 */
export function px(maat: string, venster: number, hoogte = Math.round((venster * 768) / 1366)): number {
  const som = maat
    .replace(/var\(--vw\)/g, `${venster / 100}`)
    .replace(/var\(--vh\)/g, `${hoogte / 100}`)
    .replace(/px/g, "")
    .replace(/calc/g, "")
    .replace(/clamp/g, "klem");
  if (!/^[\d\s.+\-*/(),klem]+$/.test(som)) throw new Error(`Deze maat kan de test niet uitrekenen: ${maat}`);
  const klem = (min: number, x: number, max: number) => Math.min(Math.max(x, min), max);
  return new Function("klem", `return ${som};`)(klem) as number;
}
