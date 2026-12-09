// Speel elk kind een paar honderd keer, per groep en per snelheid, en tel op
// wat projectdocument 110 (deel 2) wil zien. De uitkomst gaat als JSON naar
// uitkomst/; tabellen.mjs maakt er tabellen van.

import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { speelCursus, type Verloop } from "./cursus";
import { KINDEREN, NIVEAUS, SNELHEDEN, type Kind, type Leren } from "./kinderen";

export interface Cel {
  kind: Kind;
  niveau: number;
  leren: Leren;
  richten: boolean;
  /** false: de vergelijking "een les opnieuw doen telt met haar eigen nummer" (zoals voor deel 1) */
  opnieuwTelt: boolean;
}

/** Alle combinaties die gespeeld worden. */
export function cellen(): Cel[] {
  const uit: Cel[] = [];
  for (const kind of KINDEREN) {
    const heeftZwak = kind.zwak.length > 0;
    // Zonder zwakke letter maken het niveau en de snelheid niets uit: een keer per groep.
    const niveaus = !heeftZwak ? [NIVEAUS[0]] : kind.code === "X" ? [NIVEAUS[0]] : NIVEAUS;
    const snelheden = heeftZwak ? SNELHEDEN : [SNELHEDEN[0]];
    for (const niveau of niveaus)
      for (const leren of snelheden)
        for (const richten of [true, false]) {
          // "gericht telt dubbel" verandert niets zonder richten: die groep is dezelfde als bij "middel".
          if (!richten && leren.gerichtTelt !== undefined) continue;
          uit.push({ kind, niveau, leren, richten, opnieuwTelt: true });
        }
  }
  const j = KINDEREN.find((k) => k.code === "J")!;
  for (const leren of SNELHEDEN) if (leren.gerichtTelt === undefined) uit.push({ kind: j, niveau: NIVEAUS[0], leren, richten: true, opnieuwTelt: false });
  return uit;
}

const LESSEN_NRS = Array.from({ length: 16 }, (_, i) => i + 1);
const nul = () => LESSEN_NRS.map(() => 0);
const tel = (doel: Record<string, number>, sleutel: string, n = 1) => (doel[sleutel] = (doel[sleutel] ?? 0) + n);

/** Wat we per cel optellen. Lijsten hebben een waarde per gespeeld kind (voor de mediaan). */
export interface Uitkomst {
  kind: string;
  naam: string;
  zwak: string[];
  vanLes: number | null;
  niveau: number;
  snelheid: string;
  halfwaarde: number | null;
  richten: boolean;
  opnieuwTelt: boolean;
  n: number;
  // --- de beurten "Mijn oefening van vandaag"
  beurten: number;
  bron: Record<string, number>;
  /** beurten vanaf de les waarin de zwakte begint, en in hoeveel daarvan de zwakke letter gekozen is als moeilijke letter */
  beurtenNaBegin: number;
  gekozenZwak: number;
  /** beurten met reden "moeilijk": met de zwakke letter erbij, en met (ook) een andere letter */
  moeilijkMetZwak: number;
  moeilijkMetAndere: number;
  /** welke letters de reden "moeilijk" koos */
  letters: Record<string, number>;
  // --- de kaart
  ooitOpKaart: number;
  eersteLes: number[];
  /** kinderen waar de letter op de kaart kwam en er op het einde niet meer op staat */
  weerAf: number;
  afLes: number[];
  /** de echte foutkans op het moment dat de letter voorgoed van de kaart ging */
  foutkansBijAf: number[];
  /** hoe vaak de letter op de kaart kwam (erop, eraf, erop telt als twee) */
  kerenErop: number[];
  opKaartEinde: number;
  /** per les (1 tot 16): bij hoeveel kinderen staat de zwakke letter op de kaart, zegt de regel het, staat er een andere letter */
  kaartZwak: number[];
  regelZwak: number[];
  kaartAnders: number[];
  regelAnders: number[];
  /** per les: de som van de echte foutkans van de zwakke letter(s) */
  foutkans: number[];
  /** de echte foutkans na les 16, per kind */
  foutkansEinde: number[];
  /** kinderen bij wie ooit een andere dan de zwakke letter op de kaart stond; en welke */
  andersOoit: number;
  andereLetters: Record<string, number>;
  /** de regel (zonder de kaart): de eerste les waarna ze de zwakke letter aanwijst; en bij hoeveel kinderen ooit */
  regelOoit: number;
  regelEersteLes: number[];
  // --- de aanslagen
  /** aanslagen op de zwakke letter(s) in beurten waarin het algoritme ze koos, en het aantal van die beurten */
  aanslagenGekozen: number[];
  beurtenGekozen: number[];
  /** aanslagen op de zwakke letter(s) in de hele cursus */
  aanslagenAlles: number[];
  // --- de q en de x
  /** per les: de som van de keren q en x in de beurten na die les, de posities, en het aantal beurten */
  qInBeurt: number[];
  xInBeurt: number[];
  positiesInBeurt: number[];
  beurtenNaLes: number[];
  /** in de hele cursus */
  qAlles: number;
  xAlles: number;
  /** per les: bij hoeveel kinderen is de q (x) al 30 keer gevraagd in pogingen die tellen (vanaf les 8, resp. 15); en de som van die keren */
  qGenoeg: number[];
  xGenoeg: number[];
  qTelt: number[];
  xTelt: number[];
  // --- de rest
  nietGehaald: number;
  pogingen: number;
}

function leeg(cel: Cel, n: number): Uitkomst {
  return {
    kind: cel.kind.code, naam: cel.kind.naam, zwak: cel.kind.zwak.map((z) => z.letter), vanLes: cel.kind.zwak[0]?.vanLes ?? null,
    niveau: cel.niveau, snelheid: cel.leren.naam, halfwaarde: cel.leren.halfwaarde, richten: cel.richten, opnieuwTelt: cel.opnieuwTelt, n,
    beurten: 0, bron: {}, beurtenNaBegin: 0, gekozenZwak: 0, moeilijkMetZwak: 0, moeilijkMetAndere: 0, letters: {},
    ooitOpKaart: 0, eersteLes: [], weerAf: 0, afLes: [], foutkansBijAf: [], kerenErop: [], opKaartEinde: 0,
    kaartZwak: nul(), regelZwak: nul(), kaartAnders: nul(), regelAnders: nul(), foutkans: nul(), foutkansEinde: [],
    andersOoit: 0, andereLetters: {}, regelOoit: 0, regelEersteLes: [],
    aanslagenGekozen: [], beurtenGekozen: [], aanslagenAlles: [],
    qInBeurt: nul(), xInBeurt: nul(), positiesInBeurt: nul(), beurtenNaLes: nul(), qAlles: 0, xAlles: 0,
    qGenoeg: nul(), xGenoeg: nul(), qTelt: nul(), xTelt: nul(), nietGehaald: 0, pogingen: 0,
  };
}

function telOp(u: Uitkomst, cel: Cel, r: Verloop): void {
  const zwak = cel.kind.zwak.map((z) => z.letter);
  const vanLes = cel.kind.zwak[0]?.vanLes ?? Infinity;
  const isZwak = (l: string) => zwak.includes(l);
  const gemiddeld = (f: Record<string, number>) => (zwak.length === 0 ? 0 : zwak.reduce((s, l) => s + (f[l] ?? 0), 0) / zwak.length);

  // de beurten
  let aanslagenGekozen = 0;
  let beurtenGekozen = 0;
  for (const b of r.beurten) {
    u.beurten++;
    tel(u.bron, b.gekozen.bron);
    const metZwak = b.gekozen.letters.some(isZwak);
    if (b.naLes >= vanLes) {
      u.beurtenNaBegin++;
      if (metZwak && b.gekozen.bron === "moeilijk") u.gekozenZwak++;
    }
    if (b.gekozen.bron === "moeilijk") {
      if (metZwak) u.moeilijkMetZwak++;
      if (b.gekozen.letters.some((l) => !isZwak(l))) u.moeilijkMetAndere++;
      for (const l of b.gekozen.letters) tel(u.letters, l);
      if (metZwak) {
        beurtenGekozen++;
        for (const l of zwak) if (b.gekozen.letters.includes(l)) aanslagenGekozen += b.aantal[l] ?? 0;
      }
    }
    const i = b.naLes - 1;
    u.qInBeurt[i] += b.aantal.q ?? 0;
    u.xInBeurt[i] += b.aantal.x ?? 0;
    u.positiesInBeurt[i] += b.posities;
    u.beurtenNaLes[i]++;
  }
  u.aanslagenGekozen.push(aanslagenGekozen);
  u.beurtenGekozen.push(beurtenGekozen);
  u.aanslagenAlles.push(zwak.reduce((s, l) => s + (r.gevraagd[l] ?? 0) + (r.gevraagd[l.toUpperCase()] ?? 0), 0));

  // de kaart, telkens als ze bijgewerkt werd
  let eerste: number | null = null;
  let keren = 0;
  let stond = false;
  let af: { les: number; foutkans: number } | null = null;
  let anders = false;
  for (const m of r.kaartMomenten) {
    const staat = m.letters.some(isZwak);
    if (staat && !stond) {
      keren++;
      eerste ??= m.naLes;
      af = null;
    }
    if (!staat && stond) af = { les: m.naLes, foutkans: gemiddeld(m.foutkans) };
    stond = staat;
    for (const l of m.letters) if (!isZwak(l)) anders = true;
  }
  // welke andere letters: een keer per kind
  for (const l of new Set(r.kaartMomenten.flatMap((m) => m.letters.filter((x) => !isZwak(x))))) tel(u.andereLetters, l);
  if (anders) u.andersOoit++;
  if (eerste !== null) {
    u.ooitOpKaart++;
    u.eersteLes.push(eerste);
    u.kerenErop.push(keren);
    if (af) {
      u.weerAf++;
      u.afLes.push(af.les);
      u.foutkansBijAf.push(af.foutkans);
    }
  }

  // de stand na elke les
  let regelEerste: number | null = null;
  for (const s of r.standen) {
    const i = s.les - 1;
    if (s.kaart.some(isZwak)) u.kaartZwak[i]++;
    if (s.regel.some(isZwak)) {
      u.regelZwak[i]++;
      regelEerste ??= s.les;
    }
    if (s.kaart.some((l) => !isZwak(l))) u.kaartAnders[i]++;
    if (s.regel.some((l) => !isZwak(l))) u.regelAnders[i]++;
    u.foutkans[i] += gemiddeld(s.foutkans);
  }
  const einde = r.standen[r.standen.length - 1];
  if (einde.kaart.some(isZwak)) u.opKaartEinde++;
  u.foutkansEinde.push(gemiddeld(einde.foutkans));
  if (regelEerste !== null) {
    u.regelOoit++;
    u.regelEersteLes.push(regelEerste);
  }

  // de q en de x: hoe vaak gevraagd in pogingen die tellen (de q vanaf les 8, de x vanaf les 15)
  u.qAlles += r.gevraagd.q ?? 0;
  u.xAlles += r.gevraagd.x ?? 0;
  const q = nul();
  const x = nul();
  for (const p of r.v.metingen) {
    const nr = p.meetLes ?? p.les;
    if (nr >= 8) q[nr - 1] += p.toetsen.q?.aantal ?? 0;
    if (nr >= 15) x[nr - 1] += p.toetsen.x?.aantal ?? 0;
  }
  let qSom = 0;
  let xSom = 0;
  for (let i = 0; i < 16; i++) {
    qSom += q[i];
    xSom += x[i];
    u.qTelt[i] += qSom;
    u.xTelt[i] += xSom;
    if (qSom >= 30) u.qGenoeg[i]++;
    if (xSom >= 30) u.xGenoeg[i]++;
  }
  u.nietGehaald += r.nietGehaald;
  u.pogingen += r.v.metingen.length;
}

export function speelCel(cel: Cel, n: number): Uitkomst {
  const u = leeg(cel, n);
  for (let zaad = 1; zaad <= n; zaad++) telOp(u, cel, speelCursus({ kind: cel.kind, niveau: cel.niveau, leren: cel.leren, richten: cel.richten, zaad, opnieuwTelt: cel.opnieuwTelt }));
  return u;
}

/** Speel de cellen van een deel (zo kunnen twee delen tegelijk draaien) en schrijf uitkomst/deel-<deel>.json. */
export function speelDeel(deel: number, delen: number): void {
  const n = Number(process.env.AANTAL ?? 300);
  const mijn = cellen().filter((_, i) => i % delen === deel);
  const uit = mijn.map((cel) => speelCel(cel, n));
  // Draai vanuit de hoofdmap van de repository (zoals `npm test`).
  const map = join(process.cwd(), "scripts", "naspelen-algoritme", "uitkomst");
  mkdirSync(map, { recursive: true });
  writeFileSync(join(map, `deel-${deel + 1}.json`), JSON.stringify(uit));
}
