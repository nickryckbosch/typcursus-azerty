// De oefenpagina (tabblad Oefenen; docs/beslissingen.md, punt 26): het kind
// kiest wat het extra oefent en hoe lang, en drukt dan zelf op Start.
//
//   +-----------+---------------------------------------------------+
//   | ballon    |  [Lessen] [Oefenen] [Verhaal]                     |
//   |           |  +---------------------------------------------+  |
//   | Fien en   |  | FIEN EN JEF KIEZEN VOOR JOU                 |  |
//   | Jef       |  | Mijn oefening van vandaag                   |  |
//   |           |  +---------------------------------------------+  |
//   |           |  Of kies zelf                                     |
//   |           |  [ Een les ] [ Alle letters ] [ Moeilijke letters]|
//   |           |  +---------------------------------------------+  |
//   |           |  | Wat typ je?   Hoe lang?     [Start · 10 min]|  |
//   |           |  +---------------------------------------------+  |
//   +-----------+---------------------------------------------------+
//
// Regels: op deze pagina kiest het kind, het typt er niet. Toch beweegt er niets
// en start er niets vanzelf (K16, K28; docs/stijlgids.md, deel 1): kiezen moet
// rustig blijven. Elke kaart en elke knop staat er van bij het begin en houdt
// zijn plaats en maat: kiezen verandert alleen een lijn of een woord. Is er
// geen kaart "Mijn moeilijke letters", dan staat op haar plaats een leeg vak.
//
// Sinds 8 december 2026, avond (docs/beslissingen.md, 68; projectdocument 104,
// deel 3): "Mijn oefening van vandaag" heeft altijd de inktlijn met de
// slagschaduw, gekozen of niet: ze is de blikvanger. De andere kaarten houden
// hun lichte lijn. Een gekozen kaart krijgt geen extra lijn, maar het donkere
// etiket "GEKOZEN" op haar bovenrand. Een keuzeknop heeft geen lijn maar een
// licht vlak; gekozen is hij donker met witte letters. Minder inktlijnen, en
// gekozen blijft duidelijk (Nick: "We gaan voor C.").

import type { App, Scherm } from "../app";
import { t, type TekstSleutel } from "../content";
import { OEFENEN } from "../logica/instellingen";
import { geldigeKeuze, geleerdeLetters, oefenLessen, soortKnoppen, type OefenKeuze, type Soort } from "../logica/oefenen";
import { kaartLetters, werkKaartBij } from "../logica/moeilijk";
import { toetsChip } from "../weergave/chip";
import { tekenInZin } from "../weergave/hulpzin";
import { el } from "../weergave/dom";
import { gekozenEtiket, samen } from "../weergave/figuren";
import { spreek } from "../weergave/spraak";
import { opsomming } from "../weergave/tekst";
import { startKop } from "./start";

/** De titel van een keuze, voor de bovenbalk van de beurt ("Oefenen · Les 4"). */
export function keuzeTitel(keuze: OefenKeuze): string {
  return t("oefenen.kop", { keuze: t(`oefenen.keuze.${keuze.bron}` as TekstSleutel, { nummer: keuze.les ?? "" }) });
}

export function oefenScherm(app: App, wortel: HTMLElement): Scherm {
  const open = oefenLessen(app.voortgang, app.lessen);
  const letters = geleerdeLetters(open);
  // De oefenpagina openen werkt de kaart "Mijn moeilijke letters" bij; daarna lezen we ze alleen nog.
  if (werkKaartBij(app.voortgang, app.lessen, letters)) app.bewaar();
  const moeilijk = kaartLetters(app.voortgang);
  let keuze = geldigeKeuze(app.voortgang.oefenkeuze, open, app.lessen, moeilijk);
  /** de les die de kaart "Een les" kiest als het kind op de kaart zelf klikt */
  let lesNummer = keuze.les ?? open[open.length - 1]?.id ?? null;

  function kies(wijziging: Partial<OefenKeuze>): void {
    keuze = geldigeKeuze({ ...keuze, ...wijziging }, open, app.lessen, moeilijk);
    if (keuze.les !== null) lesNummer = keuze.les;
    // De pagina onthoudt de laatste keuze op dit toestel.
    app.voortgang.oefenkeuze = keuze;
    app.bewaar();
    werkBij();
    if (app.voortgang.instellingen.voorlezen) spreek(ballon.textContent ?? "");
  }

  // ---------- de kaarten ----------

  const vandaag = el(
    "button",
    { class: "kaart kaart-licht kies-kaart kies-vandaag", type: "button", onclick: () => kies({ bron: "vandaag" }) },
    el("span", { class: "etiket" }, t("oefenen.vandaagLabel")),
    el("span", { class: "kies-titel kies-titel-groot" }, t("oefenen.vandaagTitel")),
    el("span", { class: "kies-zin" }, moeilijk.length > 0 ? t("oefenen.vandaagZinLetters", { letters: opsomming(moeilijk) }) : t("oefenen.vandaagZin")),
    gekozenEtiket(t("etiket.gekozen")),
  );

  const lesKnoppen = open.map((les) =>
    el(
      "button",
      {
        class: "keuze-knop keuze-les",
        type: "button",
        "data-les": les.id,
        "aria-label": t("oefenen.lesKnop", { nummer: les.id }),
        onclick: (e) => {
          e.stopPropagation();
          kies({ bron: "les", les: les.id });
        },
      },
      String(les.id),
    ),
  );
  // Boven de gekozen les staan haar nieuwe letters (idee van Nick, 30 november
  // 2026): het kind ziet welke letters het oefent, naast wat de ballon zegt.
  // De rij is er altijd, ook als ze leeg is: er verspringt niets. Bij de eerste
  // les staan de letters links uitgelijnd (er is links geen plaats), bij de
  // andere lessen gecentreerd boven het nummer.
  const lesKolommen = open.map((les, i) =>
    el(
      "span",
      { class: `les-kolom ${i === 0 ? "les-kolom-eerste" : ""}` },
      el("span", { class: "les-boven", "aria-hidden": "true" }, ...les.nieuweToetsen.filter((x) => x !== " ").map((x) => toetsChip(x))),
      lesKnoppen[i],
    ),
  );
  // Geen knop maar een vak met knoppen erin: een klik op het vak kiest de les die het laatst gekozen was.
  const lesKaart = el(
    "div",
    { class: "kaart kaart-licht kies-kaart kies-les", onclick: () => kies({ bron: "les", les: lesNummer }) },
    el("span", { class: "kies-titel" }, t("oefenen.lesTitel")),
    el("span", { class: "kies-zin" }, t("oefenen.lesZin")),
    el("span", { class: "les-knoppen" }, ...lesKolommen),
    gekozenEtiket(t("etiket.gekozen")),
  );

  const allesKaart = el(
    "button",
    { class: "kaart kaart-licht kies-kaart kies-alles", type: "button", onclick: () => kies({ bron: "alles" }) },
    el("span", { class: "kies-titel" }, t("oefenen.allesTitel")),
    el("span", { class: "kies-letters" }, ...letters.map((x) => toetsChip(x))),
    gekozenEtiket(t("etiket.gekozen")),
  );

  // Zolang er geen moeilijke letter is (of te weinig metingen), staat de kaart
  // er niet. Op haar plaats staat een leeg vak: de andere kaarten houden hun breedte.
  const moeilijkKaart =
    moeilijk.length > 0
      ? el(
          "button",
          { class: "kaart kaart-licht kies-kaart kies-moeilijk", type: "button", onclick: () => kies({ bron: "moeilijk" }) },
          el("span", { class: "kies-titel" }, t("oefenen.moeilijkTitel")),
          el("span", { class: "kies-zin" }, t("oefenen.moeilijkZin")),
          el("span", { class: "kies-letters" }, ...moeilijk.map((x) => toetsChip(x, "chip-groot"))),
          gekozenEtiket(t("etiket.gekozen")),
        )
      : el("div", { class: "kies-leeg", "aria-hidden": "true" });

  // ---------- de balk onderaan: wat, hoe lang, Start ----------

  const soortKnop = (soort: Soort) => el("button", { class: "keuze-knop", type: "button", "data-soort": soort, onclick: () => kies({ soort }) });
  const soorten: Record<Soort, HTMLButtonElement> = { toetsen: soortKnop("toetsen"), woorden: soortKnop("woorden"), zinnen: soortKnop("zinnen") };
  const soortRij = el("div", { class: "keuze-rij" }, soorten.toetsen, soorten.woorden, soorten.zinnen);
  // Bij "Mijn oefening van vandaag" kiezen Fien en Jef: op de plaats van de knoppen staat "Van alles een beetje".
  const vanAlles = el("p", { class: "van-alles" }, t("oefenen.vanAlles"));

  const minutenKnoppen = OEFENEN.minuten.map((minuten) =>
    el("button", { class: "keuze-knop", type: "button", "data-minuten": minuten, onclick: () => kies({ minuten }) }, t("oefenen.minuten", { minuten })),
  );

  function start(): void {
    app.voortgang.oefenkeuze = keuze;
    app.bewaar();
    app.naarOefenbeurt(keuze);
  }
  const startKnop = el("button", { class: "knop knop-hoofd oefen-start", type: "button", onclick: start });

  // ---------- Fien en Jef: de ballon volgt de keuze ----------

  const ballon = el("p", { class: "ballon staart-onder", "aria-live": "polite" });
  function ballonTekst(): string {
    if (keuze.bron === "les") {
      const les = open.find((l) => l.id === keuze.les);
      return t("oefenen.ballon.les", { nummer: keuze.les ?? "", letters: opsomming((les?.nieuweToetsen ?? []).filter((x) => x !== " ").map(tekenInZin)) });
    }
    if (keuze.bron === "alles") return t("oefenen.ballon.alles");
    if (keuze.bron === "moeilijk") return t(moeilijk.length === 1 ? "oefenen.ballon.moeilijk1" : "oefenen.ballon.moeilijk2", { letters: opsomming(moeilijk) });
    return moeilijk.length > 0 ? t("oefenen.ballon.vandaagLetters", { letters: opsomming(moeilijk) }) : t("oefenen.ballon.vandaag");
  }

  /** Zet wat gekozen is. Er komt niets bij en er gaat niets weg: alleen randen, kleuren en woorden veranderen. */
  function werkBij(): void {
    const gekozen = (element: Element, aan: boolean) => {
      element.classList.toggle("is-gekozen", aan);
      if (element instanceof HTMLButtonElement) element.setAttribute("aria-pressed", String(aan));
    };
    gekozen(vandaag, keuze.bron === "vandaag");
    gekozen(lesKaart, keuze.bron === "les");
    gekozen(allesKaart, keuze.bron === "alles");
    gekozen(moeilijkKaart, keuze.bron === "moeilijk");
    for (const knop of lesKnoppen) gekozen(knop, keuze.bron === "les" && knop.getAttribute("data-les") === String(keuze.les));
    lesKolommen.forEach((kolom, i) => kolom.classList.toggle("toon-letters", lesKnoppen[i].classList.contains("is-gekozen")));

    const zelf = keuze.bron !== "vandaag";
    soortRij.classList.toggle("onzichtbaar", !zelf);
    vanAlles.classList.toggle("onzichtbaar", zelf);
    for (const knop of soortKnoppen(keuze, open, app.lessen)) {
      const element = soorten[knop.soort];
      element.textContent = t(knop.soort === "woorden" && knop.groepjes ? "oefenen.soort.groepjes" : (`oefenen.soort.${knop.soort}` as TekstSleutel));
      // Wat niet kan, is grijs en niet te kiezen (bv. zinnen voor les 4).
      element.disabled = !knop.kan || !zelf;
      gekozen(element, zelf && keuze.soort === knop.soort);
    }
    for (const knop of minutenKnoppen) gekozen(knop, knop.getAttribute("data-minuten") === String(keuze.minuten));
    startKnop.textContent = t("oefenen.start", { minuten: keuze.minuten });
    ballon.textContent = ballonTekst();
  }
  werkBij();

  wortel.append(
    el(
      "div",
      { class: "scherm scherm-start scherm-oefenen" },
      startKop(app, "oefenen"),
      el(
        "main",
        { class: "start-inhoud" },
        el("aside", { class: "start-figuren" }, ballon, el("div", { class: "figuren" }, samen("oefenen", 320))),
        el(
          "div",
          { class: "start-kolom oefen-kolom" },
          vandaag,
          el("p", { class: "oefen-label" }, t("oefenen.ofKiesZelf")),
          el("div", { class: "kies-raster" }, lesKaart, allesKaart, moeilijkKaart),
          el(
            "section",
            { class: "kaart kaart-licht oefen-balk", "aria-label": t("oefenen.titel") },
            el("div", { class: "balk-groep" }, el("p", { class: "balk-label" }, t("oefenen.wat")), el("div", { class: "keuze-stapel" }, soortRij, vanAlles)),
            el("div", { class: "balk-groep" }, el("p", { class: "balk-label" }, t("oefenen.hoeLang")), el("div", { class: "keuze-rij" }, ...minutenKnoppen)),
            startKnop,
          ),
        ),
      ),
    ),
  );

  // Enter kiest Start. De focus komt pas na een korte tijd: een Enter die nog bij
  // het vorige scherm hoorde, start zo niets voor het kind de pagina zag (K28).
  const focusTimer = window.setTimeout(() => startKnop.focus(), 700);
  return {
    opruimen() {
      clearTimeout(focusTimer);
    },
  };
}
