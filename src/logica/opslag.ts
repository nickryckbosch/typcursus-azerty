// Voortgang bewaren in localStorage, met een versienummer.
// Elke lees- en schrijfactie zit in try/catch: localStorage kan ontbreken
// (bv. in een privevenster op sommige toestellen), vol zijn, of kapotte
// gegevens bevatten. De app werkt dan gewoon verder, zonder te bewaren.

import { legeLesVoortgang, nieuweVoortgang, VERSIE, type Voortgang } from "./voortgang";
import { leegTotaal, voegPogingToe, type GerichtBron, type PogingMeting } from "./metingen";
import { leesTijden } from "./tijden";
import { leesLessenOpenen } from "./instellingen";
import { isDag, leesBeurten } from "./beurten";
import { leesKeuze } from "./oefenen";
import { leesKaart, leesLogboek } from "./moeilijk";
import { leesDicteeDoor, leesRustpunten } from "./rustpunt";
import { leesReispas } from "./reispas";

export const SLEUTEL = "typcursus-azerty";

export type Opslag = Pick<Storage, "getItem" | "setItem" | "removeItem">;

export function standaardOpslag(): Opslag | null {
  try {
    return globalThis.localStorage ?? null;
  } catch {
    return null;
  }
}

export function leesVoortgang(opslag: Opslag | null = standaardOpslag()): Voortgang {
  if (!opslag) return nieuweVoortgang();
  try {
    const tekst = opslag.getItem(SLEUTEL);
    if (!tekst) return nieuweVoortgang();
    return zetOm(JSON.parse(tekst));
  } catch {
    return nieuweVoortgang();
  }
}

export function bewaarVoortgang(v: Voortgang, opslag: Opslag | null = standaardOpslag()): boolean {
  if (!opslag) return false;
  try {
    opslag.setItem(SLEUTEL, JSON.stringify(v));
    return true;
  } catch {
    return false;
  }
}

export function wisVoortgang(opslag: Opslag | null = standaardOpslag()): boolean {
  if (!opslag) return false;
  try {
    opslag.removeItem(SLEUTEL);
    return true;
  } catch {
    return false;
  }
}

function isObject(x: unknown): x is Record<string, unknown> {
  return typeof x === "object" && x !== null && !Array.isArray(x);
}

function getal(x: unknown, standaard: number): number {
  return typeof x === "number" && Number.isFinite(x) ? x : standaard;
}

/** Een map "toets -> aantal", zonder kapotte waarden. */
function tellingen(x: unknown): Record<string, number> {
  const uit: Record<string, number> = {};
  if (!isObject(x)) return uit;
  for (const [toets, n] of Object.entries(x)) {
    if (typeof n === "number" && Number.isFinite(n) && n > 0) uit[toets] = n;
  }
  return uit;
}

const GERICHT_BRONNEN: GerichtBron[] = ["moeilijk", "nieuwst", "rustpunt", "niets"];

function leesPoging(x: unknown): PogingMeting | null {
  if (!isObject(x) || !isObject(x.toetsen)) return null;
  const toetsen: PogingMeting["toetsen"] = {};
  for (const [toets, m] of Object.entries(x.toetsen)) {
    if (!isObject(m)) continue;
    toetsen[toets] = {
      aantal: getal(m.aantal, 0),
      fouten: getal(m.fouten, 0),
      verkeerd: tellingen(m.verkeerd),
      tijdMediaanMs: typeof m.tijdMediaanMs === "number" && Number.isFinite(m.tijdMediaanMs) ? m.tijdMediaanMs : null,
      tijdMetingen: getal(m.tijdMetingen, 0),
      langePauzes: getal(m.langePauzes, 0),
    };
  }
  const poging: PogingMeting = {
    les: getal(x.les, 0),
    blok: typeof x.blok === "string" ? x.blok : "",
    datum: typeof x.datum === "string" ? x.datum : "",
    posities: getal(x.posities, 0),
    meteenJuist: getal(x.meteenJuist, 0),
    toetsen,
  };
  // De stand bij de poging (projectdocument 34): oudere pogingen hebben ze niet.
  const openen = leesLessenOpenen(x.openen);
  if (openen) poging.openen = openen;
  // Projectdocument 110: twee velden die erbij kwamen. Oudere pogingen hebben ze niet.
  if (typeof x.meetLes === "number" && Number.isInteger(x.meetLes) && x.meetLes >= 0) poging.meetLes = x.meetLes;
  if (isObject(x.gericht) && GERICHT_BRONNEN.includes(x.gericht.bron as GerichtBron)) {
    poging.gericht = {
      letters: Array.isArray(x.gericht.letters) ? x.gericht.letters.filter((l): l is string => typeof l === "string" && l.length > 0 && l.length <= 5) : [],
      bron: x.gericht.bron as GerichtBron,
      toegepast: x.gericht.toegepast !== false,
    };
  }
  return poging;
}

/**
 * Zet gelezen gegevens om naar het huidige formaat. Onbekende of kapotte
 * velden krijgen hun standaardwaarde.
 *
 * Versie 1 naar versie 2: lessen, instellingen en toetsenbord blijven zoals
 * ze zijn. De oude tellingen per toets worden omgezet naar "metingenOuder":
 * - aantal = de juiste aanslagen (elke positie eindigt met een juiste aanslag);
 * - fouten = de verkeerde aanslagen, maar hoogstens het aantal posities. Dat is
 *   een benadering: versie 1 telde elke verkeerde aanslag, versie 2 een fout
 *   per positie;
 * - welke toets er verkeerd getypt werd en de tijd zijn niet om te zetten
 *   (versie 1 bewaarde dat niet, of mat het anders) en beginnen opnieuw.
 */
export function zetOm(ruw: unknown): Voortgang {
  const v = nieuweVoortgang();
  if (!isObject(ruw) || (ruw.versie !== VERSIE && ruw.versie !== 1)) return v;

  if (isObject(ruw.lessen)) {
    for (const [id, l] of Object.entries(ruw.lessen)) {
      if (!isObject(l)) continue;
      const leeg = legeLesVoortgang();
      v.lessen[id] = {
        afgewerkt: l.afgewerkt === true,
        pogingen: getal(l.pogingen, 0),
        mislukt: getal(l.mislukt, 0),
        besteNauwkeurigheid: typeof l.besteNauwkeurigheid === "number" ? l.besteNauwkeurigheid : null,
        sterren: getal(l.sterren, 0),
        snelheden: Array.isArray(l.snelheden) ? l.snelheden.filter((s) => typeof s === "number") : leeg.snelheden,
        bezigBij: typeof l.bezigBij === "number" && l.bezigBij > 0 ? l.bezigBij : null,
        // Oudere gegevens zonder dit veld: een les die gelukt is, is ook tot het einde gedaan.
        eindeBereikt: l.eindeBereikt === true || l.afgewerkt === true,
        // Oudere gegevens kennen de lesdag niet: dan blijft ze onbekend.
        eersteDag: isDag(l.eersteDag) ? l.eersteDag : null,
        // Oudere gegevens kennen de lescode niet: de les was al open, en blijft dat (isLesOpen).
        geopend: l.geopend === true,
      };
    }
  }

  if (ruw.versie === 1) {
    // De oude tellingen per toets: { aanslagen, fouten, totaleTijdMs, getimed }.
    if (isObject(ruw.toetsen)) {
      for (const [teken, s] of Object.entries(ruw.toetsen)) {
        if (!isObject(s)) continue;
        const verkeerdeAanslagen = getal(s.fouten, 0);
        const aantal = Math.max(0, getal(s.aanslagen, 0) - verkeerdeAanslagen);
        if (aantal === 0) continue;
        v.metingenOuder[teken] = { ...leegTotaal(), aantal, fouten: Math.min(verkeerdeAanslagen, aantal) };
      }
    }
  } else {
    if (Array.isArray(ruw.metingen)) {
      // Is de lijst te lang (bv. na een lagere grens), dan schuiven de oudste door naar metingenOuder.
      for (const x of ruw.metingen) {
        const poging = leesPoging(x);
        if (poging) voegPogingToe(v, poging);
      }
    }
    if (isObject(ruw.metingenOuder)) {
      for (const [teken, t] of Object.entries(ruw.metingenOuder)) {
        if (!isObject(t)) continue;
        const bij = (v.metingenOuder[teken] ??= leegTotaal());
        bij.aantal += getal(t.aantal, 0);
        bij.fouten += getal(t.fouten, 0);
        bij.langePauzes += getal(t.langePauzes, 0);
        for (const [toets, n] of Object.entries(tellingen(t.verkeerd))) bij.verkeerd[toets] = (bij.verkeerd[toets] ?? 0) + n;
      }
    }
  }

  if (isObject(ruw.instellingen)) {
    v.instellingen.voorlezen = ruw.instellingen.voorlezen === true;
    v.instellingen.hulpPasNaFout = ruw.instellingen.hulpPasNaFout === true;
    v.instellingen.verhaalProef = ruw.instellingen.verhaalProef === true;
    // Lessen openen (projectdocument 34): een veld dat erbij kwam. Oudere gegevens hebben het niet: dan "woord".
    v.instellingen.lessenOpenen = leesLessenOpenen(ruw.instellingen.lessenOpenen) ?? "woord";
  }
  // Het verhaal (30 november 2026): een veld dat erbij kwam. Oudere gegevens hebben het niet.
  if (isObject(ruw.verhaal)) {
    if (Array.isArray(ruw.verhaal.gelezen)) {
      v.verhaal.gelezen = [...new Set(ruw.verhaal.gelezen.filter((n): n is number => Number.isInteger(n)))];
    }
    if (isObject(ruw.verhaal.machines)) {
      for (const [id, niveau] of Object.entries(ruw.verhaal.machines)) {
        if (niveau === 1 || niveau === 2 || niveau === 3) v.verhaal.machines[id] = niveau;
      }
    }
  }
  if (ruw.toetsenbord === "ok" || ruw.toetsenbord === "fout") v.toetsenbord = ruw.toetsenbord;
  v.allesOpen = ruw.allesOpen === true;
  // Tijd per les (28 november 2026): een veld dat erbij kwam. Oudere gegevens hebben het niet; dan blijft de lijst leeg.
  v.tijden = leesTijden(ruw.tijden);
  // De oefenpagina (30 november 2026): de beurten en de laatste keuze kwamen erbij. Oudere gegevens hebben ze niet.
  v.beurten = leesBeurten(ruw.beurten);
  v.oefenkeuze = leesKeuze(ruw.oefenkeuze);
  // De rustpunten (2 december 2026): de resultaten en wie het dictee zegt. Oudere gegevens hebben ze niet.
  v.rustpunten = leesRustpunten(ruw.rustpunten);
  if (isObject(ruw.instellingen)) v.instellingen.dictee = leesDicteeDoor(ruw.instellingen.dictee) ?? "app";
  // Shift (2 december 2026): de tellingen voor de leerkracht. Oudere gegevens hebben ze niet.
  if (isObject(ruw.shift)) v.shift = { metShift: Math.max(0, getal(ruw.shift.metShift, 0)), zelfdeHand: Math.max(0, getal(ruw.shift.zelfdeHand, 0)) };
  // De reispas (2 december 2026): de naam die het kind typte na rustpunt 4. Oudere gegevens hebben ze niet.
  v.reispas = leesReispas(ruw.reispas);
  // De naam van het kind op het leerkrachtscherm (3 december 2026). Oudere gegevens hebben ze niet.
  v.kindNaam = typeof ruw.kindNaam === "string" ? ruw.kindNaam.slice(0, 30) : "";
  // De kaart "Mijn moeilijke letters" en haar logboek (3 december 2026). Oudere gegevens hebben ze niet: de kaart begint leeg.
  v.moeilijkeKaart = leesKaart(ruw.moeilijkeKaart);
  v.moeilijkLogboek = leesLogboek(ruw.moeilijkLogboek);
  return v;
}
