// Oefenregels typen, gebruikt door "reeks" (oefenregels), "eindoefening" en
// extra oefenen. Links staat een stilstaand figuurtje met een korte tip in een
// tekstballon. In de witte kaart: de opdracht, "Regel 2 van 4", de afgewerkte
// regel grijs met een vinkje, de huidige regel groot en de volgende regels.
// Bij een fout blijft de cursor staan en lichten de juiste toets en vinger op.
// Er beweegt niets (docs/stijlgids.md, deel 1).

import { kleurVanVinger, toetsVoorTeken } from "../logica/indeling";
import { nieuweOefening, teltAlsTeken, typ, volgendTeken, type TypOefening } from "../logica/typen";
import { el } from "../weergave/dom";
import { fienOfJef, vinkje } from "../weergave/figuren";
import type { BlokContext, BlokInstantie } from "./context";
import { maakVoortgang } from "./oefenscherm";

/** Vanaf zoveel tekens is een regel lang: de oefening krijgt dan kleinere letters. */
export const LANGE_REGEL = 28;

export function typRegels(
  ctx: BlokContext,
  regels: string[],
  opdracht: string,
  opKlaar: (oefeningen: TypOefening[]) => void,
  tip?: string,
): BlokInstantie {
  const oefeningen = regels.map((r) => nieuweOefening(r));
  let r = 0;
  let hulpTimer: number | undefined;
  let klaar = false;

  const voortgang = maakVoortgang();
  const vorigeTekst = el("span", {});
  const vorige = el("p", { class: "regel-klaar", "aria-hidden": "true" }, vinkje(), vorigeTekst);
  const huidige = el("div", { class: "typregel", "aria-hidden": "true" });
  const volgende = el("div", { class: "volgende-regels", "aria-hidden": "true" });
  const voorlezer = el("p", { class: "verborgen" });
  ctx.podium.append(
    el(
      "div",
      { class: "blok-typen" },
      tip
        ? el(
            "aside",
            { class: "tip-zijde" },
            el("p", { class: "ballon staart-onder tip" }, tip),
            // een bovenlijf: op een dunne lijn, zodat het niet afgeknipt lijkt
            el("div", { class: "op-lijn" }, fienOfJef(ctx.blokNummer(), "duim", 150)),
          )
        : null,
      el(
        "section",
        // Een lange regel (vanaf les 14: een zin van meer dan 28 tekens) krijgt kleinere letters, zodat ze op een
        // regel past. Dat geldt dan voor alle regels van de oefening: zo verspringt er niets tussen twee regels.
        { class: regels.some((regel) => regel.length > LANGE_REGEL) ? "kaart typkaart lange-regels" : "kaart typkaart" },
        el("div", { class: "typkaart-kop" }, el("p", { class: "opdracht" }, opdracht)),
        vorige,
        huidige,
        volgende,
        voorlezer,
        voortgang.element,
      ),
    ),
  );

  function cursorKlasse(teken: string): string {
    const gevonden = toetsVoorTeken(teken);
    return gevonden ? `cursor kleur-${kleurVanVinger(gevonden.toets.vinger)}` : "cursor";
  }

  function tekenRegel(): void {
    const oef = oefeningen[r];
    huidige.replaceChildren(
      ...[...oef.doel].map((teken, i) =>
        el(
          "span",
          {
            class: ["teken", teken === " " ? "is-spatie" : "", i < oef.positie ? "gedaan" : "", i === oef.positie ? cursorKlasse(teken) : ""].join(" "),
          },
          teken === " " ? "\u00A0" : teken,
        ),
      ),
    );
    vorige.classList.toggle("onzichtbaar", r === 0);
    vorigeTekst.textContent = r > 0 ? regels[r - 1] : "\u00A0";
    // Altijd twee regels hoog, ook als er geen volgende regels meer zijn: zo verspringt er niets.
    volgende.replaceChildren(...[1, 2].map((n) => el("div", {}, regels[r + n] ?? "\u00A0")));
    voortgang.zetBalk(klaar ? regels.length : r, regels.length);
    voorlezer.textContent = oef.doel;
  }

  function huidigTeken(): HTMLElement | null {
    return huidige.children[oefeningen[r].positie] as HTMLElement | null;
  }

  /** Hulp altijd zichtbaar (standaard), of pas na een tijdje wachten (instelling). */
  function toonOfWacht(): void {
    clearTimeout(hulpTimer);
    const teken = volgendTeken(oefeningen[r]);
    if (ctx.hulpAltijd) {
      ctx.toonHulp(teken);
    } else {
      ctx.toonHulp(null);
      hulpTimer = window.setTimeout(() => ctx.toonHulp(volgendTeken(oefeningen[r])), ctx.hulpNaMs);
    }
  }

  tekenRegel();
  toonOfWacht();
  ctx.zeg(opdracht);

  return {
    opToets(e) {
      if (klaar || !teltAlsTeken(e)) return;
      const oef = oefeningen[r];
      // Een spatie voor de eerste letter van een regel telt niet: wie uit
      // gewoonte een spatie typt na het laatste groepje van de vorige regel
      // (of van de vorige oefening), maakt geen fout. In de eindoefening kostte
      // dat anders een ster (test van 28 november 2026).
      if (e.key === " " && oef.aanslagen.length === 0 && volgendTeken(oef) !== " ") return;
      const verwacht = volgendTeken(oef);
      const { juist, klaar: regelKlaar } = typ(oef, e.key, performance.now());
      if (!juist) {
        clearTimeout(hulpTimer);
        ctx.toonFout(volgendTeken(oef), e.key);
        return;
      }
      if (!regelKlaar) {
        const vorig = huidige.children[oef.positie - 1];
        if (vorig) vorig.className = `teken gedaan ${vorig.classList.contains("is-spatie") ? "is-spatie" : ""}`;
        const nu = huidigTeken();
        const teken = volgendTeken(oef);
        if (nu && teken !== null) nu.className = `teken ${teken === " " ? "is-spatie" : ""} ${cursorKlasse(teken)}`;
        toonOfWacht();
        if (verwacht !== null) ctx.naJuist?.(verwacht);
        return;
      }
      // Een beurt met een tijd (de oefenpagina): is de tijd om, dan was dit de laatste regel.
      if (r + 1 < regels.length && !ctx.tijdOm?.()) {
        r++;
        tekenRegel();
        toonOfWacht();
        if (verwacht !== null) ctx.naJuist?.(verwacht);
      } else {
        if (verwacht !== null) ctx.naJuist?.(verwacht);
        // Meteen verder: er is geen wachttijd waarin een toets verloren kan gaan.
        klaar = true;
        clearTimeout(hulpTimer);
        ctx.toonHulp(null);
        opKlaar(oefeningen.slice(0, r + 1));
      }
    },
    opruimen() {
      clearTimeout(hulpTimer);
    },
  };
}
