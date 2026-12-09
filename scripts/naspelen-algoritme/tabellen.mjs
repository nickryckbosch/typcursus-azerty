// Maakt van uitkomst/deel-*.json de tabellen in uitkomst/tabellen.md.
// Draaien (na het naspelen): node scripts/naspelen-algoritme/tabellen.mjs

import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const map = join(dirname(fileURLToPath(import.meta.url)), "uitkomst");
const cellen = readdirSync(map)
  .filter((f) => /^deel-\d+\.json$/.test(f))
  .flatMap((f) => JSON.parse(readFileSync(join(map, f), "utf8")));

const VOLGORDE = ["niet", "traag", "middel", "snel", "middel, gericht telt dubbel"];
const pct = (deel, totaal, cijfers = 0) => (totaal ? `${((100 * deel) / totaal).toFixed(cijfers).replace(".", ",")}%` : "-");
const getal = (x, cijfers = 0) => (x === null || Number.isNaN(x) ? "-" : x.toFixed(cijfers).replace(".", ","));
const gem = (lijst) => (lijst.length ? lijst.reduce((s, x) => s + x, 0) / lijst.length : NaN);
const mediaan = (lijst) => {
  if (!lijst.length) return NaN;
  const s = [...lijst].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
};
const som = (lijst) => lijst.reduce((s, x) => s + x, 0);
const tabel = (kop, rijen) => [`| ${kop.join(" | ")} |`, `|${kop.map(() => "---").join("|")}|`, ...rijen.map((r) => `| ${r.join(" | ")} |`)].join("\n");
const groep = (c) => (c.richten ? "met richten" : "zonder richten");
const zoek = (kind, niveau, snelheid, richten, opnieuwTelt = true) => cellen.find((c) => c.kind === kind && c.niveau === niveau && c.snelheid === snelheid && c.richten === richten && c.opnieuwTelt === opnieuwTelt);
const top = (telling, n = 6) => Object.entries(telling).sort((a, b) => b[1] - a[1]).slice(0, n).map(([l, k]) => `${l} (${k})`).join(", ") || "-";

const uit = [];
const n = cellen[0]?.n ?? 0;
uit.push(`# Tabellen van het naspelen`, "", `Gemaakt door tabellen.mjs uit uitkomst/deel-*.json. Elk kind is ${n} keer gespeeld per groep en per snelheid.`, "");

// ---------- 1. de kinderen met een zwakke letter ----------
const zwakke = [...new Set(cellen.filter((c) => c.zwak.length > 0).map((c) => c.kind))].sort();
for (const niveau of [0.2, 0.12]) {
  uit.push(`## Kinderen met een zwakke letter, die begint op ${niveau * 100}% fouten`, "");
  for (const kind of zwakke) {
    const van = cellen.filter((c) => c.kind === kind && c.niveau === niveau && c.opnieuwTelt);
    if (van.length === 0) continue;
    uit.push(`### Kind ${kind}: ${van[0].naam}`, "");
    const rijen = [];
    const rijen2 = [];
    for (const snelheid of VOLGORDE) {
      for (const richten of [true, false]) {
        const c = van.find((x) => x.snelheid === snelheid && x.richten === richten);
        if (!c) continue;
        rijen.push([
          snelheid,
          groep(c),
          pct(c.gekozenZwak, c.beurtenNaBegin),
          getal(c.moeilijkMetAndere / c.n, 2),
          pct(c.ooitOpKaart, c.n),
          getal(mediaan(c.eersteLes)),
          pct(c.weerAf, c.ooitOpKaart),
          getal(mediaan(c.afLes)),
          pct(c.opKaartEinde, c.n),
          getal(gem(c.kerenErop), 1),
        ]);
        rijen2.push([
          snelheid,
          groep(c),
          getal(gem(c.beurtenGekozen), 1),
          getal(gem(c.aanslagenGekozen)),
          getal(gem(c.aanslagenAlles)),
          pct(c.foutkans[7], c.n, 1),
          pct(c.foutkans[11], c.n, 1),
          pct(c.foutkans[15], c.n, 1),
          c.foutkansBijAf.length ? pct(gem(c.foutkansBijAf), 1, 1) : "-",
        ]);
      }
    }
    uit.push(
      tabel(["Leert", "Groep", "Beurten (vanaf het begin van de zwakte) gericht op de zwakke letter", "Beurten gericht op een andere 'moeilijke' letter (per kind)", "Kinderen: ooit op de kaart", "Na les (mediaan)", "Daarvan: weer af", "Af na les (mediaan)", "Nog op de kaart na les 16", "Keren erop (gem.)"], rijen),
      "",
      tabel(["Leert", "Groep", "Beurten waarin gekozen (gem.)", "Aanslagen op de letter in die beurten (gem.)", "Aanslagen op de letter, hele cursus (gem.)", "Echte foutkans na les 8", "na les 12", "na les 16", "bij 'voorgoed af'"], rijen2),
      "",
    );
    // de kaart per les, bij "middel" en "niet"
    for (const snelheid of ["niet", "middel"]) {
      const met = van.find((x) => x.snelheid === snelheid && x.richten);
      const zonder = van.find((x) => x.snelheid === snelheid && !x.richten);
      if (!met || !zonder) continue;
      const nrs = Array.from({ length: 16 }, (_, i) => i).filter((i) => i + 1 >= (met.vanLes ?? 1));
      uit.push(
        `Per les, leert ${snelheid} (${niveau * 100}%):`,
        "",
        tabel(
          ["Na les", ...nrs.map((i) => i + 1)],
          [
            ["Op de kaart, met richten", ...nrs.map((i) => pct(met.kaartZwak[i], met.n))],
            ["Op de kaart, zonder richten", ...nrs.map((i) => pct(zonder.kaartZwak[i], zonder.n))],
            ["Echte foutkans, met richten", ...nrs.map((i) => pct(met.foutkans[i], met.n, 1))],
            ["Echte foutkans, zonder richten", ...nrs.map((i) => pct(zonder.foutkans[i], zonder.n, 1))],
          ],
        ),
        "",
      );
    }
  }
}

// ---------- 2. de kinderen zonder zwakke letter ----------
uit.push(`## Kinderen zonder zwakke letter`, "");
{
  const rijen = [];
  for (const c of cellen.filter((x) => x.zwak.length === 0).sort((a, b) => a.kind.localeCompare(b.kind) || Number(b.richten) - Number(a.richten))) {
    rijen.push([
      `${c.kind}: ${c.naam}`,
      groep(c),
      getal(c.beurten / c.n, 1),
      pct(c.bron.nieuwst ?? 0, c.beurten),
      pct(c.bron.moeilijk ?? 0, c.beurten, 1),
      pct(c.andersOoit, c.n),
      pct(som(c.kaartAnders), 16 * c.n, 1),
      top(c.andereLetters),
      getal(c.nietGehaald / c.n, 1),
    ]);
  }
  uit.push(tabel(["Kind", "Groep", "Beurten per kind", "Gericht op de nieuwste letters", "Gericht op 'moeilijke' letters", "Kinderen met ooit een letter op de kaart", "Lessen met een letter op de kaart", "Welke letters (aantal kinderen)", "Eindoefening niet gehaald (keer per kind)"], rijen), "");
}
uit.push(`### Onterechte letters bij de kinderen met een zwakke letter (20%, leert middel, met richten)`, "");
{
  const rijen = [];
  for (const kind of zwakke) {
    const c = zoek(kind, 0.2, "middel", true);
    if (!c) continue;
    rijen.push([`${kind} (zwak: ${c.zwak.join(", ")})`, pct(c.andersOoit, c.n), pct(som(c.kaartAnders), 16 * c.n, 1), top(c.andereLetters)]);
  }
  uit.push(tabel(["Kind", "Kinderen met ooit een andere letter op de kaart", "Lessen met een andere letter op de kaart", "Welke (aantal kinderen)"], rijen), "");
}

// ---------- 3. kind J ----------
uit.push(`## Kind J: oude lessen opnieuw voor de stempels`, "");
for (const niveau of [0.2, 0.12]) {
  const rijen = [];
  for (const snelheid of VOLGORDE) {
    for (const [kind, richten, telt, naam] of [["J", true, true, "J, zoals de app nu"], ["J", true, false, "J, zoals voor deel 1 (Opnieuw telt met eigen les)"], ["D", true, true, "D ter vergelijking (oefenpagina)"]]) {
      const c = zoek(kind, niveau, snelheid, richten, telt);
      if (!c) continue;
      rijen.push([
        snelheid,
        naam,
        pct(c.regelOoit, c.n),
        getal(mediaan(c.regelEersteLes)),
        pct(som(c.regelZwak.slice(5)), 11 * c.n),
        pct(c.ooitOpKaart, c.n),
        pct(som(c.kaartZwak.slice(5)), 11 * c.n),
        getal(c.beurten / c.n, 1),
        getal(gem(c.aanslagenAlles)),
        pct(c.foutkans[15], c.n, 1),
      ]);
    }
  }
  uit.push(
    `Zwakke s die begint op ${niveau * 100}%:`,
    "",
    tabel(["Leert", "Kind", "De regel wijst de s ooit aan", "Voor het eerst na les (mediaan)", "Lessen 6 tot 16 waarin de regel de s aanwijst", "De s stond ooit op de kaart", "Lessen 6 tot 16 met de s op de kaart", "Beurten oefenpagina per kind", "Aanslagen op de s, hele cursus", "Echte foutkans na les 16"], rijen),
    "",
  );
}

// ---------- 4. de q en de x ----------
uit.push(`## De q en de x`, "");
{
  const b = [zoek("B", 0.2, "niet", true), zoek("B", 0.2, "niet", false)];
  const per = (c, veld, i) => (c.beurtenNaLes[i] ? c[veld][i] / c.beurtenNaLes[i] : NaN);
  const aandeel = (c, veld, i) => pct(c[veld][i], c.positiesInBeurt[i], 1);
  const nrs = [5, 6, 7, 8, 9, 12, 13, 14, 15];
  uit.push(
    `Kind B (gewoon kind): hoe vaak komt de letter in een beurt "Mijn oefening van vandaag" (ongeveer 10 minuten)?`,
    "",
    tabel(
      ["Beurt na les", ...nrs.map((i) => i + 1)],
      [
        ["q per beurt, met richten", ...nrs.map((i) => getal(per(b[0], "qInBeurt", i), 1))],
        ["q per beurt, zonder richten", ...nrs.map((i) => getal(per(b[1], "qInBeurt", i), 1))],
        ["q: deel van de tekens, met richten", ...nrs.map((i) => aandeel(b[0], "qInBeurt", i))],
        ["x per beurt, met richten", ...nrs.map((i) => getal(per(b[0], "xInBeurt", i), 1))],
        ["x per beurt, zonder richten", ...nrs.map((i) => getal(per(b[1], "xInBeurt", i), 1))],
        ["x: deel van de tekens, met richten", ...nrs.map((i) => aandeel(b[0], "xInBeurt", i))],
        ["x: deel van de tekens, zonder richten", ...nrs.map((i) => aandeel(b[1], "xInBeurt", i))],
      ],
    ),
    "",
    `Hoe vaak is de letter gevraagd in pogingen die tellen (de q vanaf les 8, de x vanaf les 15)? De regel oordeelt pas vanaf 30 keer.`,
    "",
  );
  const rijen = [];
  for (const [kind, snelheid] of [["B", "niet"], ["E", "niet"], ["E", "middel"], ["X", "niet"], ["X", "middel"]]) {
    for (const richten of [true, false]) {
      const c = zoek(kind, 0.2, snelheid, richten);
      if (!c) continue;
      rijen.push([
        `${kind}, leert ${snelheid}`,
        groep(c),
        getal(c.qAlles / c.n),
        ...[7, 9, 11, 15].map((i) => `${getal(c.qTelt[i] / c.n)} (${pct(c.qGenoeg[i], c.n)})`),
        getal(c.xAlles / c.n),
        ...[14, 15].map((i) => `${getal(c.xTelt[i] / c.n)} (${pct(c.xGenoeg[i], c.n)})`),
        c.zwak.length ? pct(c.ooitOpKaart, c.n) : "-",
        c.zwak.length ? pct(c.regelOoit, c.n) : "-",
      ]);
    }
  }
  uit.push(
    tabel(["Kind", "Groep", "q in de hele cursus", "q die telt na les 8 (kinderen met 30)", "na les 10", "na les 12", "na les 16", "x in de hele cursus", "x die telt na les 15 (kinderen met 30)", "na les 16", "Zwakke letter ooit op de kaart", "De regel wijst ze ooit aan"], rijen),
    "",
  );
}

// ---------- 5. alles in een tabel (voor wie wil narekenen) ----------
uit.push(`## Alle cellen`, "");
uit.push(
  tabel(
    ["Kind", "Begin", "Leert", "Groep", "Opnieuw telt", "Beurten per kind", "nieuwst", "moeilijk", "Zwakke gekozen", "Ooit op kaart", "Na les 16 op kaart", "Foutkans na 16", "Andere letter ooit"],
    cellen
      .sort((a, b) => a.kind.localeCompare(b.kind) || b.niveau - a.niveau || VOLGORDE.indexOf(a.snelheid) - VOLGORDE.indexOf(b.snelheid) || Number(b.richten) - Number(a.richten) || Number(b.opnieuwTelt) - Number(a.opnieuwTelt))
      .map((c) => [c.kind, c.zwak.length ? pct(c.niveau, 1) : "-", c.zwak.length ? c.snelheid : "-", groep(c), c.opnieuwTelt ? "ja" : "nee", getal(c.beurten / c.n, 1), pct(c.bron.nieuwst ?? 0, c.beurten), pct(c.bron.moeilijk ?? 0, c.beurten), c.zwak.length ? pct(c.gekozenZwak, c.beurtenNaBegin) : "-", c.zwak.length ? pct(c.ooitOpKaart, c.n) : "-", c.zwak.length ? pct(c.opKaartEinde, c.n) : "-", c.zwak.length ? pct(c.foutkans[15], c.n, 1) : "-", pct(c.andersOoit, c.n)]),
  ),
  "",
);

writeFileSync(join(map, "tabellen.md"), uit.join("\n"));
console.log(`tabellen.md geschreven (${cellen.length} cellen, ${n} kinderen per cel)`);
