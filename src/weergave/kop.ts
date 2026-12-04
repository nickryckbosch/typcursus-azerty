// De balk bovenaan elk scherm: links de knop "Lessen", in het midden de titel
// (in een les ook de balkjes voor de blokken), rechts de knoppen voor voorlezen.

import type { App } from "../app";
import { t } from "../content";
import { el, svg } from "./dom";
import { kanVoorlezen } from "./spraak";

function luidspreker(aan: boolean): SVGSVGElement {
  return svg(
    "svg",
    { class: "icoon", viewBox: "0 0 24 24", width: 24, height: 24, "aria-hidden": "true" },
    svg("path", { d: "M11 5L6 9H3v6h3l5 4V5z" }),
    aan ? svg("path", { d: "M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13" }) : svg("path", { d: "M16 9l5 6M21 9l-5 6" }),
  );
}

/**
 * De knop die voorlezen aan of uit zet: alleen een luidsprekertje, zonder zin
 * (Nick, 4 december 2026). Aan: de luidspreker met een geluidsgolf, geel
 * zoals een gekozen tabblad. Uit: de luidspreker met een kruisje. De zin
 * "Voorlezen aan" of "Voorlezen uit" staat in aria-label (voor een
 * schermlezer) en in title (als je erover gaat).
 */
export function voorleesKnop(app: App, opAan?: () => void): HTMLButtonElement {
  const knop = el("button", { class: "knop knop-klein knop-voorlezen", type: "button" });
  const werkBij = () => {
    const aan = app.voortgang.instellingen.voorlezen;
    const zin = t(aan ? "voorlezen.aan" : "voorlezen.uit");
    knop.setAttribute("aria-pressed", String(aan));
    knop.setAttribute("aria-label", zin);
    knop.title = zin;
    knop.replaceChildren(luidspreker(aan));
  };
  knop.addEventListener("click", () => {
    app.zetVoorlezen(!app.voortgang.instellingen.voorlezen);
    werkBij();
    if (app.voortgang.instellingen.voorlezen) opAan?.();
  });
  werkBij();
  if (!kanVoorlezen()) knop.hidden = true;
  return knop;
}

/** Waar de knop links in de balk naartoe gaat. Standaard: naar de lessen. */
export interface Terug {
  tekst: string;
  titel: string;
  actie: () => void;
}

/** midden: een titel (tekst) of een eigen element (titel met balkjes). */
export function kop(app: App, midden: string | Node, ...rechts: (Node | null)[]): HTMLElement {
  return kopMetTerug({ tekst: t("knop.lessen"), titel: t("knop.terugTitel"), actie: () => app.naarStart() }, midden, ...rechts);
}

/** Dezelfde balk, met een eigen knop links (in een hoofdstuk: terug naar het verhaal). */
export function kopMetTerug(terug: Terug, midden: string | Node, ...rechts: (Node | null)[]): HTMLElement {
  return el(
    "header",
    { class: "kop" },
    el(
      "button",
      { class: "knop knop-klein knop-terug", type: "button", title: terug.titel, onclick: terug.actie },
      svg("svg", { class: "icoon", viewBox: "0 0 24 24", width: 18, height: 18, "aria-hidden": "true" }, svg("path", { d: "M15 18l-6-6 6-6" })),
      terug.tekst,
    ),
    el("div", { class: "kop-midden" }, typeof midden === "string" ? el("h1", { class: "kop-titel" }, midden) : midden),
    el("div", { class: "kop-rechts" }, ...rechts),
  );
}
