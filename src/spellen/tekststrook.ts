// De spellen van les 14 en 15 (projectdocument 67): het kind typt vaste regels
// in volgorde, en met elke regel die af is, zet de app die regel als tekst op
// de strook: een naam op een bord (les 14), een zin op het kaartje (les 15).
//
// Beide stroken zijn de vaste placeholderstrook (projectdocument 07): een
// egaal vlak, tot de prent er is. De app schrijft de tekst zelf (geen knipsel):
// een prent heeft nooit tekst (projectdocument 37, T7). Komt de prent, dan
// blijven de plaatsen van de tekst en wordt alleen het decor een prent.
//
// De stap is een regel, zoals de slee van les 4 per woord een vlaggetje
// verder gaat. Het bord of de regel die nu aan de beurt is, heeft een witte
// rand: het enige teken van waar de tekst komt.

import { t } from "../content";
import type { BlokFunctie } from "../blokken/context";
import type { SpelBlok } from "../content/types";
import { svg } from "../weergave/dom";
import { LIJN, PLEK_NU, middenVan, strookBasis, type Staan } from "./strook-basis";
import { typSpel, type SpelStrook } from "./typspel";

const GROND = 500;
const START: Staan = { fien: 250, jef: 370, hond: 510, voeten: GROND, hoogte: 270 };
const EINDE: Staan = { fien: 1850, jef: 1965, hond: 1725, voeten: GROND, hoogte: 270 };
export const TEKST_FIGUREN = { start: middenVan(START), einde: middenVan(EINDE) };
const LETTER = "Andika, system-ui, sans-serif";

/** Na hoeveel tekens is elke regel af? (zoals woordEinden in slee.ts) */
export function regelEinden(regels: string[]): number[] {
  let som = 0;
  return regels.map((r) => (som += r.length));
}

/** Een vak waar tekst op komt: het midden, de breedte en de hoogte, in de maat van het decor. */
export interface TekstVak {
  x: number;
  y: number;
  breedte: number;
  hoogte: number;
  /** de lettergrootte van de tekst */
  letter: number;
}

// ---------------------------------------------------------------- les 14: namen op de borden

/**
 * Zeven borden: zes in twee rijen van drie, en onderaan in het midden het
 * grote bord met de pijl (het laatste: Tokkelstad). Alles in de veilige zone.
 */
export function plaatsVanBord(nummer: number, aantal: number): TekstVak {
  if (nummer === aantal - 1) return { x: 1086, y: 452, breedte: 520, hoogte: 92, letter: 58 };
  const kolom = nummer % 3;
  const rij = Math.floor(nummer / 3);
  return { x: 746 + kolom * 340, y: 258 + rij * 88, breedte: 310, hoogte: 70, letter: 42 };
}

function bord(vak: TekstVak, tekst: string | null, nu: boolean, pijl: boolean): SVGElement {
  const links = vak.x - vak.breedte / 2;
  const boven = vak.y - vak.hoogte / 2;
  const punt = pijl ? vak.hoogte * 0.55 : 0;
  // het grote bord heeft rechts een punt: de pijl naar de stad
  const vorm = pijl
    ? svg("path", { d: `M ${links} ${boven} H ${links + vak.breedte - punt} L ${links + vak.breedte} ${vak.y} L ${links + vak.breedte - punt} ${boven + vak.hoogte} H ${links} Z` })
    : svg("rect", { x: links, y: boven, width: vak.breedte, height: vak.hoogte, rx: 10 });
  if (tekst !== null) {
    for (const [k, v] of Object.entries({ fill: "#f3d9a4", stroke: LIJN, "stroke-width": 3 })) vorm.setAttribute(k, String(v));
  } else if (nu) {
    for (const [k, v] of Object.entries(PLEK_NU)) vorm.setAttribute(k, String(v));
  } else {
    for (const [k, v] of Object.entries({ fill: "#eef1e6", stroke: "#9aa38b", "stroke-width": 2.5, "stroke-dasharray": "10 8" })) vorm.setAttribute(k, String(v));
  }
  const g = svg("g", { class: tekst !== null ? "tekst-bord is-vol" : nu ? "tekst-bord is-nu" : "tekst-bord" }, vorm);
  if (tekst !== null) {
    const letters = svg("text", { x: vak.x - punt / 2, y: vak.y, "text-anchor": "middle", "dominant-baseline": "central", "font-family": LETTER, "font-size": vak.letter, "font-weight": 700, fill: LIJN });
    letters.textContent = tekst;
    g.append(letters);
  }
  return g;
}

/** @param namen de namen in volgorde: een per bord @param einden na hoeveel tekens elke naam af is */
export function bordenStrook(namen: string[], einden: number[]): SpelStrook {
  const aantal = namen.length;
  const basis = strookBasis("borden-strook", "#e3e8d8");
  const laag = svg("g", {});
  basis.stukken.append(laag);

  function zet(gedaan: number, metVolgende = true): void {
    const af = einden.filter((e) => e <= gedaan).length;
    laag.replaceChildren(...namen.map((naam, i) => bord(plaatsVanBord(i, aantal), i < af ? naam : null, metVolgende && i === af, i === aantal - 1)));
    basis.element.dataset.stap = String(af);
    basis.zetLabel(t("borden.strook", { gedaan: af, totaal: aantal }));
  }
  basis.zetFiguren(START);
  zet(0);
  return {
    element: basis.element,
    zet: (gedaan) => zet(gedaan),
    toonEinde() {
      zet(einden[aantal - 1] ?? 0, false);
      basis.zetFiguren(EINDE);
      basis.element.dataset.einde = "ja";
      basis.zetLabel(t("borden.einde"));
    },
  };
}

// ---------------------------------------------------------------- les 15: het kaartje

const KAART = { x: 1086, boven: 222, breedte: 800, hoogte: 284, letter: 44, regel: 62 };

/** Waar regel `nummer` op het kaartje staat. */
export function plaatsVanRegel(nummer: number): TekstVak {
  return { x: KAART.x, y: KAART.boven + 50 + nummer * KAART.regel, breedte: KAART.breedte - 80, hoogte: KAART.regel, letter: KAART.letter };
}

/** @param regels de zinnen in volgorde: een per regel op het kaartje */
export function kaartjeStrook(regels: string[], einden: number[]): SpelStrook {
  const aantal = regels.length;
  const basis = strookBasis("kaartje-strook", "#e3e8d8");
  const laag = svg("g", {});
  basis.stukken.append(
    // het lege kaartje: een wit blad met een dunne rand, in de veilige zone
    svg("rect", { x: KAART.x - KAART.breedte / 2, y: KAART.boven, width: KAART.breedte, height: KAART.hoogte, rx: 14, fill: "#fffdf6", stroke: LIJN, "stroke-width": 3 }),
    laag,
  );

  function zet(gedaan: number, metVolgende = true): void {
    const af = einden.filter((e) => e <= gedaan).length;
    const delen: SVGElement[] = [];
    for (let i = 0; i < aantal; i++) {
      const vak = plaatsVanRegel(i);
      const links = vak.x - vak.breedte / 2;
      if (i < af) {
        const letters = svg("text", { class: "kaartje-regel", x: links, y: vak.y, "dominant-baseline": "central", "font-family": LETTER, "font-size": vak.letter, "font-weight": 400, fill: LIJN });
        letters.textContent = regels[i];
        delen.push(letters);
      } else {
        // een lege schrijflijn; de lijn die nu aan de beurt is, is donker en dik
        const nu = metVolgende && i === af;
        delen.push(svg("line", { class: nu ? "kaartje-lijn is-nu" : "kaartje-lijn", x1: links, x2: links + vak.breedte, y1: vak.y + 20, y2: vak.y + 20, stroke: nu ? PLEK_NU.stroke : "#c9c2b4", "stroke-width": nu ? 5 : 2.5, "stroke-linecap": "round" }));
      }
    }
    laag.replaceChildren(...delen);
    basis.element.dataset.stap = String(af);
    basis.zetLabel(t("kaartje.strook", { gedaan: af, totaal: aantal }));
  }
  basis.zetFiguren(START);
  zet(0);
  return {
    element: basis.element,
    zet: (gedaan) => zet(gedaan),
    toonEinde() {
      zet(einden[aantal - 1] ?? 0, false);
      basis.zetFiguren(EINDE);
      basis.element.dataset.einde = "ja";
      basis.zetLabel(t("kaartje.einde"));
    },
  };
}

// ---------------------------------------------------------------- de twee spellen

function tekstSpel(naam: string, strook: (regels: string[], einden: number[]) => SpelStrook): BlokFunctie<SpelBlok> {
  return (blok, ctx) => {
    const regels = blok.regels ?? [];
    return typSpel(blok, ctx, regels, {
      doel: blok.doel,
      slot: blok.slot ?? t("spel.klaar"),
      strook: () => strook(regels, regelEinden(regels)),
      figuren: TEKST_FIGUREN,
      klasse: `spel-veilig spel-${naam} ${regels.some((r) => r.length > 14) ? "spel-lange-regel" : ""}`,
    });
  };
}

/** Les 14: met elke naam die het kind typt, krijgt een bord van de wegwijzer zijn naam. */
export const borden = tekstSpel("borden", bordenStrook);
/** Les 15: elke zin die het kind typt, komt op het kaartje voor de stad. */
export const kaartje = tekstSpel("kaartje", kaartjeStrook);
