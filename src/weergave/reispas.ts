// De reispas als kaart (projectdocument 67, mock-up scherm 5): "REISPAS, van
// Tokkeldorp naar Tokkelstad", de naam van het kind, drie regels, vier stempels
// met het tandwiel, de datum en een lijn voor de juf of meester.
//
// Dezelfde kaart staat op het scherm van het kind (src/blokken/reispas.ts) en
// op het blad dat de leerkracht afdrukt (liggend A5, een blad per reispas).
// Er staat geen cijfer, geen tempo en geen ster op: elk kind dat rustpunt 4
// afwerkt, krijgt ze (docs/beslissingen.md, 49).

import { t } from "../content";
import { REISPAS, reispasDatum, type Reispas } from "../logica/reispas";
import { el, svg } from "./dom";

/** De stempel: een tandwiel, het teken van Tokkelstad. */
function stempel(): SVGElement {
  const kleur = "#b5651d";
  const tanden = [0, 45, 90, 135, 180, 225, 270, 315].map((hoek) => svg("rect", { x: 17, y: 1, width: 6, height: 8, rx: 1.5, fill: kleur, transform: `rotate(${hoek} 20 20)` }));
  return svg("svg", { class: "reispas-stempel", viewBox: "0 0 40 40", "aria-hidden": "true" }, ...tanden, svg("circle", { cx: 20, cy: 20, r: 13, fill: kleur }), svg("circle", { cx: 20, cy: 20, r: 5.5, fill: "#fffaf0" }));
}

export function reispasKaart(reispas: Reispas): HTMLElement {
  return el(
    "div",
    { class: "reispas", role: "group", "aria-label": t("reispas.titel") },
    el("div", { class: "reispas-boven" }, el("b", {}, t("reispas.titel")), el("span", {}, t("reispas.route"))),
    el("p", { class: "reispas-naam" }, reispas.naam),
    el("ul", { class: "reispas-regels" }, el("li", {}, t("reispas.regel1")), el("li", {}, t("reispas.regel2")), el("li", {}, t("reispas.regel3"))),
    el(
      "div",
      { class: "reispas-onder" },
      el("div", { class: "reispas-stempels", role: "img", "aria-label": t("reispas.stempels") }, ...Array.from({ length: REISPAS.stempels }, stempel)),
      el("p", { class: "reispas-datum" }, el("span", {}, reispasDatum(reispas.datum)), el("span", {}, t("reispas.juf"))),
    ),
  );
}

/**
 * Druk de reispas af: een blad, liggend A5 (de stijl staat in src/stijl.css,
 * bij "afdrukken"). Het blad hangt los van de app: alleen de reispas staat erop.
 */
export function drukReispasAf(reispas: Reispas): void {
  document.querySelector(".afdruk")?.remove();
  const blad = el("div", { class: "afdruk afdruk-reispas" }, reispasKaart(reispas));
  document.body.append(blad);
  document.documentElement.classList.add("drukt-af");
  const klaar = (): void => {
    document.documentElement.classList.remove("drukt-af");
    blad.remove();
    window.removeEventListener("afterprint", klaar);
  };
  window.addEventListener("afterprint", klaar);
  window.print();
}
