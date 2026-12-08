// Rustpunt, deel 2: luisteren en typen (projectdocumenten 65, 67 en 68). Het
// kind hoort een letter, een woord of een zin, typt wat het hoort en drukt op
// Enter. Het ziet het item niet.
//
// Twee standen (de schakelaar staat op het leerkrachtscherm):
// - "app" (standaard, zo werkt het thuis): de stem van de app zegt elk item,
//   met de knop "Nog eens horen". Na Enter staat er "Juist!" of "Zo schrijf je
//   het: melk", zonder rood. Met Enter gaat het kind naar het volgende item.
//   De knop "Nog eens horen" staat gecentreerd onder het typvak, in een vaste
//   strook; na Enter komt in dezelfde strook de zin. Knop en zin zijn nooit
//   tegelijk te zien: er komt geen hoogte bij en er verspringt niets (K20). Zo
//   is de kolom van Jef vrij voor zijn tekstballon (Nick, 8 december 2026,
//   variant A; docs/beslissingen.md, 63). Tot dan stond de knop rechts naast
//   het vak, tot onder de ballon van Jef.
// - "juf": de juf of meester dicteert voor de hele klas. De app spreekt niet en
//   er is geen knop "Nog eens horen". Na Enter is het vak leeg en wacht het
//   kind op het volgende item; over juist of fout verschijnt niets, zodat
//   niemand voorloopt (Nick, 2 december 2026). Na het laatste item komt een
//   overzicht: wat gevraagd werd naast wat het kind typte, zonder rood.
//
// - Niets start vanzelf: de stem spreekt pas na de knop Start (K28).
// - Het kind mag wissen met Backspace. Een lege Enter doet niets, behalve een
//   rustige zin op de vaste regel onder het werk ("Typ eerst wat je hoort."):
//   zo slaat een dubbele Enter geen item over.
// - Heeft het toestel geen stem, dan werkt het dictee zoals in de stand "juf".
// - Er telt niets mee voor de metingen per toets: het kind typt vrij.

import { t, type TekstSleutel } from "../content";
import type { DicteeBlok, DicteeItem } from "../content/types";
import { RUSTPUNT, dicteeJuist, netjes, type DicteeAntwoord, type DicteeDoor } from "../logica/rustpunt";
import { teltAlsTeken } from "../logica/typen";
import { el } from "../weergave/dom";
import { vinkje } from "../weergave/figuren";
import { kanVoorlezen, zegHardop } from "../weergave/spraak";
import type { BlokFunctie } from "./context";
import { toon } from "./oefenscherm";
import { rustpuntKaart } from "./rustpuntkaart";

/** Een woord met een hoofdletter is een naam (rustpunt 4: Fien, Tokkelstad). */
const isNaam = (item: DicteeItem) => item.soort === "woord" && item.tekst !== item.tekst.toLowerCase();

/** Wat de stem zegt bij een item. De juf of meester leest hetzelfde voor (leerkrachtscherm). */
export function dicteeZin(item: DicteeItem): string {
  if (item.soort === "letter") return t("dictee.zeg.letter", { letter: item.tekst, steun: item.steun ?? "" });
  if (item.soort === "zin") return t("dictee.zeg.zin", { zin: item.tekst.replace(/\.$/, "") });
  return t(isNaam(item) ? "dictee.zeg.naam" : "dictee.zeg.woord", { woord: item.tekst, steun: item.steun ?? "" });
}

export const dictee: BlokFunctie<DicteeBlok> = (blok, ctx) => {
  const door: DicteeDoor = ctx.app.voortgang.instellingen.dictee === "juf" || !kanVoorlezen() ? "juf" : "app";
  const metStem = door === "app";
  const items = blok.items;
  const antwoorden: DicteeAntwoord[] = [];
  let fase: "voor" | "typen" | "na" | "overzicht" = "voor";
  let nummer = 0;
  let getypt = "";
  let nogEens = 0;

  const kaart = rustpuntKaart(ctx, `blok-dictee ${metStem ? "" : "door-juf"}`);
  const teller = el("p", { class: "dictee-teller onzichtbaar" }, " ");
  const letters = el("span", { class: "dictee-letters" });
  const vak = el("div", { class: "dictee-vak is-wachtend", "aria-live": "polite" }, letters, el("span", { class: "dictee-streep", "aria-hidden": "true" }));
  const horen = el(
    "button",
    {
      class: "knop knop-tweede dictee-horen onzichtbaar",
      type: "button",
      tabindex: "-1",
      onclick: () => {
        // De focus blijft niet op de knop: Enter en de spatie zijn voor het typvak.
        horen.blur();
        if (fase !== "typen") return;
        nogEens++;
        zegHardop(dicteeZin(items[nummer]));
      },
    },
    t("dictee.nogEens"),
  );
  const na = el("p", { class: "dictee-na onzichtbaar", "aria-live": "polite" }, " ");
  // De vaste strook onder het vak: de knop "Nog eens horen" tijdens het typen, de zin na Enter. Nooit samen.
  const strook = el("div", { class: "dictee-strook" }, metStem ? horen : null, na);
  const werk = el("div", { class: "dictee-werk" }, teller, vak, strook);
  kaart.veld.append(werk);

  // Zonder losse letters (rustpunt 4): "een woord of een zin" in plaats van "een letter of een woord".
  const metLetters = items.some((i) => i.soort === "letter");
  kaart.zetOpdracht(t(metStem ? (metLetters ? "dictee.uitleg" : "dictee.uitlegZin") : metLetters ? "dictee.uitlegJuf" : "dictee.uitlegZinJuf"));
  kaart.zetBallon("fien", metStem ? t("dictee.fien") : null);
  kaart.zetBallon("jef", t(metStem ? "dictee.jef" : "dictee.jefJuf"));
  kaart.voortgang.zetBalk(0, items.length);
  kaart.toonKnop("start", start);

  function toonGetypt(): void {
    letters.textContent = getypt;
  }

  function zetNa(tekst: string | null): void {
    na.textContent = tekst ?? " ";
    toon(na, tekst !== null);
  }

  // De vaste herinnering bij een item, op de regel onder het werk: een zin begint met een hoofdletter
  // en eindigt met een punt (rustpunt 4); net zo bij een naam: het dictee meet typen, geen spelling.
  function herinnering(): string | null {
    const item = items[nummer];
    return item.soort === "zin" && /[A-Z.]/.test(item.tekst) ? t("dictee.zinRegel") : isNaam(item) ? t("dictee.naamRegel") : null;
  }

  function toonItem(): void {
    fase = "typen";
    getypt = "";
    nogEens = 0;
    toonGetypt();
    vak.classList.remove("is-wachtend", "is-af");
    zetNa(null);
    kaart.verbergKnop();
    const item = items[nummer];
    teller.textContent = t(`dictee.teller.${item.soort}` as TekstSleutel, { nummer: nummer + 1, totaal: items.length });
    toon(teller);
    kaart.voortgang.zetBalk(nummer, items.length);
    kaart.zetOpdracht(t(metStem ? "dictee.opdracht" : "dictee.opdrachtJuf"), false);
    kaart.zetMelding(herinnering());
    if (metStem) {
      toon(horen);
      zegHardop(dicteeZin(item));
    }
  }

  function start(): void {
    if (fase !== "voor") return;
    toonItem();
  }

  function volgende(): void {
    if (nummer + 1 < items.length) {
      nummer++;
      toonItem();
      return;
    }
    if (metStem) return klaar();
    toonOverzicht();
  }

  function klaar(): void {
    const sessie = (ctx.sessie.rustpunt ??= {});
    sessie.dictee = antwoorden;
    sessie.dicteeDoor = door;
    ctx.volgende();
  }

  function dienIn(): void {
    const item = items[nummer];
    const antwoord = netjes(getypt);
    if (antwoord === "") {
      // Op de regel onder het werk, niet in de strook: daar staat nu de knop "Nog eens horen".
      kaart.zetMelding(t("dictee.eerstTypen"));
      return;
    }
    const juist = dicteeJuist(item, getypt);
    antwoorden.push({ soort: item.soort, gevraagd: item.tekst, getypt: antwoord, juist, nogEens });
    if (!metStem) {
      // De juf of meester dicteert: niets over juist of fout, het vak is leeg en wacht.
      volgende();
      return;
    }
    fase = "na";
    vak.classList.add("is-af");
    toon(horen, false);
    kaart.zetMelding(null);
    zetNa(juist ? t("dictee.juist") : t("dictee.zo", { tekst: item.tekst }));
    kaart.toonKnop("verder", volgende);
  }

  /** De stand "juf", na het laatste item: wat gevraagd werd naast wat het kind typte. Zonder rood. */
  function toonOverzicht(): void {
    fase = "overzicht";
    kaart.zetOpdracht(t("dictee.overzicht"));
    kaart.zetMelding(null);
    kaart.zetBallon("jef", null);
    kaart.voortgang.zetBalk(items.length, items.length);
    werk.replaceChildren(
      el(
        "table",
        { class: "dictee-overzicht" },
        el("thead", {}, el("tr", {}, el("th", { scope: "col" }, t("dictee.kolGevraagd")), el("th", { scope: "col" }, t("dictee.kolGetypt")), el("th", {}))),
        el(
          "tbody",
          {},
          ...antwoorden.map((a) =>
            el("tr", {}, el("td", {}, a.gevraagd), el("td", {}, a.getypt), el("td", { class: "dictee-vink" }, a.juist ? vinkje(22) : null)),
          ),
        ),
      ),
    );
    kaart.toonKnop("verder", klaar);
  }

  return {
    opToets(e) {
      if (e.repeat || e.ctrlKey || e.altKey || e.metaKey) return;
      if (fase === "voor") {
        if (e.key === "Enter") start();
        return;
      }
      if (fase === "na") {
        if (e.key === "Enter") volgende();
        return;
      }
      if (fase === "overzicht") {
        if (e.key === "Enter") klaar();
        return;
      }
      if (e.key === "Enter") return dienIn();
      if (e.key === "Backspace") {
        getypt = getypt.slice(0, -1);
        kaart.zetMelding(herinnering());
        toonGetypt();
        return;
      }
      if (!teltAlsTeken(e)) return;
      // Geen spatie vooraan, en geen twee spaties na elkaar.
      if (e.key === " " && (getypt === "" || getypt.endsWith(" "))) return;
      if (getypt.length >= RUSTPUNT.maxDicteeTekens) return;
      getypt += e.key;
      kaart.zetMelding(herinnering());
      toonGetypt();
    },
  };
};
