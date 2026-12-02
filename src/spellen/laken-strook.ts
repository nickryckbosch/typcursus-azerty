// De strook van "Wat ligt er onder het laken?" (les 6; docs/beslissingen.md, 36).
//
// Dit spel werkt anders dan de andere: er komt niets bij, er gaat iets weg.
// Op de zolder staat een draagkoffer onder een oud laken. Bij elke juiste
// toets ligt het laken een stukje verder van de koffer: naar rechts, over de
// vloer, tot het op het einde als een hoopje op de vloer ligt. De koffer komt zo
// stuk voor stuk tevoorschijn, eerst het handvat en de linkerhoek.
//
// Er beweegt niets (K16): het laken verspringt per toets een stapje, zonder
// overgang. De koffer blijft dicht: openen gebeurt in de strip (hoofdstuk 2).
//
// Drie lagen (strook-basis.ts): het decor (de zolder), de stukken (de koffer
// en het laken, als knipsels), en Fien, Jef en de hond (snuffelend). Het laken
// is een knipsel dat de app verschuift en bij de vloer afsnijdt (beslissingen 40).

import { t } from "../content";
import { svg } from "../weergave/dom";
import decor from "../beelden/spel/zolder/decor.webp";
import kofferPrent from "../beelden/spel/zolder/koffer.webp";
import lakenPrent from "../beelden/spel/zolder/laken-over-koffer.webp";
import hoopjePrent from "../beelden/spel/zolder/laken-hoopje.webp";
import type { SpelStrook } from "./typspel";
import { middenVan, strookBasis, type Staan } from "./strook-basis";

const VLOER = 500;
/** De draagkoffer midden op de vloer, onder het ronde raam: het midden, de breedte en de verhouding van het knipsel. */
const KOFFER = { midden: 1135, breedte: 260, verhouding: 0.775 };
/** Het laken over de koffer: iets breder, tot op de vloer. */
const LAKEN = { breedte: 282, verhouding: 0.75 };
/** Het hoopje op het einde, rechts van de koffer. */
const HOOPJE_MIDDEN = 1465;
const HOOPJE = { midden: HOOPJE_MIDDEN, breedte: 250, verhouding: 0.512 };
/**
 * Zo ver ligt het laken op het einde van zijn eerste plaats: naar rechts, over
 * de vloer, tot waar het hoopje komt. Met de prent schuift het laken opzij in
 * plaats van schuin naar beneden: naar beneden zakte het knipsel in de vloer.
 */
export const LAKEN_WEG = { x: HOOPJE_MIDDEN - 1135, y: 0 };

// Fien en Jef staan eerst links; op het einde rechts van de koffer, voorbij het
// hoopje. De hond snuffelt de hele tijd links voor de koffer: hij vond hem.
const START: Staan = { fien: 330, jef: 450, hond: 860, hondHouding: "snuffelend", voeten: VLOER, hoogte: 270 };
const EINDE: Staan = { fien: 1800, jef: 1915, hond: 860, hondHouding: "snuffelend", voeten: VLOER, hoogte: 270 };
export const LAKEN_FIGUREN = { start: middenVan(START), einde: middenVan(EINDE) };

let teller = 0;

function prent(href: string, midden: number, breedte: number, verhouding: number, klasse: string, onder = VLOER): SVGElement {
  const h = breedte * verhouding;
  return svg("image", { href, x: midden - breedte / 2, y: onder - h, width: breedte, height: h, class: klasse });
}

const koffer = () => prent(kofferPrent, KOFFER.midden, KOFFER.breedte, KOFFER.verhouding, "laken-koffer");
/** Het laken over de koffer: een knipsel dat de app per toets verschuift. */
const laken = () => svg("g", { class: "laken-doek" }, prent(lakenPrent, KOFFER.midden, LAKEN.breedte, LAKEN.verhouding, "laken-prent", VLOER + 4));
/** Het laken op het einde: een hoopje op de vloer, rechts van de koffer. */
const hoopje = () => svg("g", { class: "laken-hoopje" }, prent(hoopjePrent, HOOPJE.midden, HOOPJE.breedte, HOOPJE.verhouding, "laken-prent"));

/** @param aantal zoveel stapjes heeft het laken nodig: een per teken dat het kind typt */
export function lakenStrook(aantal: number): SpelStrook {
  const basis = strookBasis("laken-strook", decor);
  // Het laken wordt bij de vloer afgesneden: wat eronder zou komen, is weg.
  const knip = `laken-knip-${++teller}`;
  const doek = laken();
  const laag = svg("g", { "clip-path": `url(#${knip})` }, doek);
  basis.stukken.append(
    svg("clipPath", { id: knip }, svg("rect", { x: 0, y: 0, width: 2172, height: VLOER })),
    koffer(),
    laag,
  );

  function zet(gedaan: number): void {
    const deel = aantal > 0 ? Math.min(gedaan, aantal) / aantal : 1;
    doek.setAttribute("transform", `translate(${(LAKEN_WEG.x * deel).toFixed(1)} ${(LAKEN_WEG.y * deel).toFixed(1)})`);
    basis.element.dataset.stap = String(Math.min(gedaan, aantal));
    basis.zetLabel(t("laken.strook", { gedaan: Math.min(gedaan, aantal), totaal: aantal }));
  }

  basis.zetFiguren(START);
  zet(0);

  return {
    element: basis.element,
    zet,
    toonEinde() {
      zet(aantal);
      laag.replaceChildren(hoopje());
      laag.removeAttribute("clip-path");
      basis.zetFiguren(EINDE);
      basis.element.dataset.einde = "ja";
      basis.zetLabel(t("laken.einde"));
    },
  };
}
