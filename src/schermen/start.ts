// Startscherm in stijl B (projectdocument 85, deel 3; docs/beslissingen.md, 55):
// bovenaan een balk met het logo, de tabbladen en de knoppen.
// Links een grote kaart met de titelprent van de les van nu, haar titel en de
// hoofdknop; rechts "De weg naar de stad": een tabblad per deel van het
// toetsenbordhuis en een rij per les, met haar stempels. De delen komen uit
// src/content/nl-BE/delen.json: een deel toevoegen is daar een stukje tekst,
// geen code.

import type { App, Scherm } from "../app";
import { DELEN, RUSTPUNTEN, VERHAAL, lesNaam, t, type TekstSleutel } from "../content";
import type { Deel, Les, Rustpunt } from "../content/types";
import { isBeschikbaar } from "../blokken";
import { heeftExtraOefenen } from "../logica/extraoefenen";
import { oefenLessen } from "../logica/oefenen";
import { SHIFT, kleurVanVinger, toetsVoorTeken } from "../logica/indeling";
import { staatVan } from "../logica/verhaal";
import { isRustpuntGedaan, isRustpuntOpen, rustpuntAanDeBeurt, rustpuntVan } from "../logica/rustpunt";
import { isExtraOpen, isLesOpen, legeLesVoortgang, lesAanDeBeurt, lesVoorLescode } from "../logica/voortgang";
import { el, svg } from "../weergave/dom";
import { samen, slotje, stempels, vinkje } from "../weergave/figuren";
import { titelprent } from "../weergave/prenten";
import { voorleesKnop } from "../weergave/kop";
import { toetsChip } from "../weergave/chip";

type Toestand = "klaar" | "nu" | "slot" | "binnenkort";

const pijl = () => svg("svg", { class: "icoon", viewBox: "0 0 24 24", width: 20, height: 20, "aria-hidden": "true" }, svg("path", { d: "M5 12h14" }), svg("path", { d: "M13 6l6 6-6 6" }));

/** "Nieuwe letters voor je middelvingers": afgeleid uit de vingers van de nieuwe toetsen. */
function nieuwVoor(les: Les): string {
  // Een herhalingsles leert niets nieuws (les 16).
  if (les.nieuweToetsen.length === 0) return t("start.nieuw.herhaling");
  // Shift en de leestekens zijn geen letters: ze krijgen hun eigen zin (les 14 en 15).
  if (les.nieuweToetsen.includes(SHIFT)) return t("start.nieuw.shift");
  if (les.nieuweToetsen.includes(",") || les.nieuweToetsen.includes(".")) return t("start.nieuw.leestekens");
  const kleuren = new Set(les.nieuweToetsen.map((x) => toetsVoorTeken(x)?.toets.vinger).map((v) => (v ? kleurVanVinger(v) : "")));
  const sleutel = kleuren.size === 1 ? `start.nieuw.${[...kleuren][0]}` : "start.nieuw.gemengd";
  return t(sleutel as TekstSleutel);
}

export function startScherm(app: App, wortel: HTMLElement): Scherm {
  const volgorde = app.lessen.map((l) => l.id);
  const lv = (les: Les) => app.voortgang.lessen[String(les.id)] ?? legeLesVoortgang();
  const vorigeVan = (les: Les): Les | undefined => app.lessen[app.lessen.indexOf(les) - 1];

  function toestand(les: Les): Toestand {
    if (!isBeschikbaar(les)) return "binnenkort";
    if (lv(les).afgewerkt) return "klaar";
    return isLesOpen(app.voortgang, les.id, volgorde) ? "nu" : "slot";
  }

  /** Extra oefenen (K15): open zodra de les een keer tot het einde gedaan is. Les 0 heeft er geen. */
  const magExtra = (les: Les) => heeftExtraOefenen(les) && isExtraOpen(app.voortgang, les.id);

  // Stand "woord" (projectdocument 34): de les die op het woord van de leerkracht wacht.
  const codeLesId = lesVoorLescode(app.voortgang, volgorde);
  const typHetWoord = (les: Les, klasse: string) =>
    el("button", { class: `knop ${klasse}`, type: "button", onclick: () => app.naarLescode(les) }, t("lescode.knop"));

  const beurtId = lesAanDeBeurt(app.voortgang, volgorde);
  const beurt = app.lessen.find((l) => l.id === beurtId);

  // Het rustpunt dat nu aan de beurt is (logica/rustpunt.ts): de les ervoor is
  // gedaan, het rustpunt nog niet, en het kind begon nog niet aan de volgende
  // les. Dan staat het in de kaart "Verder waar je was". Het blokkeert niets
  // (RP1): de volgende les staat gewoon in de lijst.
  const rustpuntNu = rustpuntAanDeBeurt(app.voortgang, RUSTPUNTEN, volgorde);

  // De reispas (docs/beslissingen.md, 49): te bekijken zodra het rustpunt met de reispas gedaan is.
  const magReispas = RUSTPUNTEN.some((r) => r.reispas === true && isRustpuntGedaan(app.voortgang, r));
  const heeftReispas = magReispas && app.voortgang.reispas != null;

  // ---------- de grote kaart: de les (of het rustpunt) van nu ----------

  /**
   * Het vak met de prent, 3 op 2, met linksboven een geel etiket ("Les 4").
   * Heeft de les geen titelprent, of is er geen les (een rustpunt, alles klaar),
   * dan staan Fien en Jef in lucht en gras, zoals op de intro zonder prent.
   */
  function prentVak(les: Les | undefined, etiket: string | null, pose: "wijzen" | "trots"): HTMLElement {
    const prent = les ? titelprent(les.titelprent, les.titel) : undefined;
    return el(
      "div",
      { class: prent ? "verder-prent" : "verder-prent is-leeg" },
      prent ?? samen(pose, 236),
      etiket ? el("span", { class: "verder-etiket vertelkader" }, etiket) : null,
    );
  }

  function verderKaart(): HTMLElement {
    const knoppen: HTMLElement[] = [];
    let inhoud: (Node | null)[];
    let prent: HTMLElement;
    // Wie nog nergens was, gaat niet "verder": dan staat er "Begin".
    const nieuw = Object.keys(app.voortgang.lessen).length === 0;
    if (rustpuntNu) {
      prent = prentVak(undefined, t("rustpunt.naam", { nummer: rustpuntNu.nummer }), "wijzen");
      inhoud = [el("h2", { class: "verder-titel" }, t("rustpunt.rijTitel")), el("p", { class: "verder-uitleg" }, t("rustpunt.kaartUitleg"))];
      knoppen.push(el("button", { class: "knop knop-hoofd knop-start", type: "button", onclick: () => app.naarRustpunt(rustpuntNu) }, t("rustpunt.start"), pijl()));
    } else if (!beurt) {
      // Alle lessen zijn klaar. Deed het kind ook het laatste rustpunt, dan kan het zijn reispas bekijken.
      prent = prentVak(undefined, null, "trots");
      inhoud = [el("h2", { class: "verder-titel" }, t("start.allesKlaar")), el("p", { class: "verder-uitleg" }, t(heeftReispas ? "start.allesKlaarReispas" : "start.allesKlaarUitleg"))];
      if (magReispas) knoppen.push(el("button", { class: "knop knop-hoofd knop-start", type: "button", onclick: () => app.naarReispas() }, t("reispas.bekijk")));
    } else {
      const staat = toestand(beurt);
      const bezig = lv(beurt).bezigBij;
      prent = prentVak(beurt, lesNaam(beurt.id), "wijzen");
      inhoud = [
        el("h2", { class: "verder-titel" }, beurt.titel),
        el(
          "div",
          { class: "verder-toetsen" },
          ...beurt.nieuweToetsen.map((x) => toetsChip(x, "chip-groot")),
          el("span", { class: "verder-uitleg" }, staat === "binnenkort" ? t("start.binnenkort") : nieuwVoor(beurt)),
        ),
        staat === "slot" && beurt.id === codeLesId ? el("p", { class: "verder-bezig" }, t("lescode.kaart")) : null,
        bezig !== null && staat === "nu"
          ? el("p", { class: "verder-bezig" }, t("les.bezig", { nummer: bezig + 1, totaal: beurt.online.length }))
          : null,
      ];
      if (staat === "nu") {
        knoppen.push(
          el(
            "button",
            { class: "knop knop-hoofd knop-start", type: "button", onclick: () => app.naarLes(beurt) },
            t(nieuw ? "start.beginMet" : "start.verderMet", { les: lesNaam(beurt.id, true) }),
            pijl(),
          ),
        );
      } else if (staat === "slot" && beurt.id === codeLesId) {
        knoppen.push(typHetWoord(beurt, "knop-hoofd knop-start"));
      }
    }
    // "Extra oefenen bij les X": de les die aan de beurt is als ze al eens tot het
    // einde gedaan is, anders de laatste les ervoor waar extra oefenen open is.
    const plaats = beurt ? app.lessen.indexOf(beurt) : app.lessen.length - 1;
    const extraLes = app.lessen.slice(0, plaats + 1).reverse().find(magExtra);
    if (extraLes) {
      knoppen.push(
        el(
          "button",
          { class: `knop knop-tweede ${knoppen.length === 0 ? "knop-start" : ""}`, type: "button", onclick: () => app.naarExtra(extraLes) },
          t("knop.extraBij", { nummer: extraLes.id }),
        ),
      );
    }
    return el(
      "section",
      { class: "kaart verder-kaart", "aria-label": t(nieuw ? "start.begin" : "start.verder") },
      prent,
      el("div", { class: "verder-links" }, ...inhoud, el("div", { class: "verder-knoppen" }, ...knoppen)),
    );
  }

  // ---------- "De weg naar de stad": een rij per les ----------

  /** Het aantal stempels van een les. Een les zonder meting (Start) geeft iedereen er drie. */
  function stempelsVan(les: Les): number {
    const heeftMeting = les.online.some((b) => b.type === "eindoefening" && b.doelNauwkeurigheid !== null);
    return heeftMeting ? lv(les).sterren : 3;
  }

  const slotVak = (tekst: string | null) =>
    el("span", { class: "rij-slot" }, tekst ? el("span", { class: "rij-tekst" }, tekst) : null, el("span", { role: "img", "aria-label": t("status.slot") }, slotje(20)));
  const hier = () => el("span", { class: "rij-hier" }, t("start.hier"));
  const stempelRij = (aantal: number) => el("span", { class: "stempels-klein", role: "img", "aria-label": t("les.sterren", { aantal }) }, ...stempels(aantal, 32));

  function lesRij(les: Les): HTMLElement {
    const staat = toestand(les);
    const vorige = vorigeVan(les);
    // De les van nu: "Hier ben je". Is er een rustpunt aan de beurt, dan staat dat op de rij van het rustpunt.
    const isHier = les.id === beurtId && !rustpuntNu;
    // Stand "woord": een eerdere les zonder 90% blijft open, maar is niet aan de
    // beurt. Ze toont haar lege stempels en de gewone knop "Opnieuw".
    const eerder = staat === "nu" && les.id !== beurtId;

    const midden: (Node | null)[] = [];
    if (staat === "klaar" || eerder) midden.push(stempelRij(staat === "klaar" ? stempelsVan(les) : 0));
    else if (isHier) midden.push(hier());
    else if (staat === "binnenkort") midden.push(el("span", { class: "rij-tekst" }, t("les.binnenkort")));
    else if (staat === "slot") midden.push(slotVak(les.id !== codeLesId && vorige ? t("les.na", { les: lesNaam(vorige.id, true) }) : null));

    const acties: (Node | null)[] = [];
    if (staat === "klaar" || eerder) {
      acties.push(el("button", { class: "knop knop-rij", type: "button", onclick: () => app.naarLes(les, 0) }, t("knop.lesOpnieuw")));
    } else if (staat === "nu" && !isHier) {
      // Een les die open is zonder dat ze aan de beurt is (een rustpunt gaat voor): ze start van hieruit.
      acties.push(el("button", { class: "knop knop-rij", type: "button", onclick: () => app.naarLes(les) }, t("knop.startLes")));
    } else if (staat === "slot" && les.id === codeLesId && !isHier) {
      acties.push(typHetWoord(les, "knop-rij"));
    }
    if ((staat === "klaar" || staat === "nu") && magExtra(les)) {
      // In de lijst heet de knop kort "Extra" (idee van Nick, 30 november 2026): de rij blijft rustig.
      acties.push(
        el(
          "button",
          { class: "knop knop-rij knop-rij-extra", type: "button", title: t("knop.extraKortTitel", { nummer: les.id }), onclick: () => app.naarExtra(les) },
          t("knop.extraKort"),
        ),
      );
    }

    return el(
      "li",
      { class: `les-rij les-rij-${eerder ? "eerder" : staat} ${isHier ? "is-hier" : ""}`, "data-les": les.id },
      el("span", { class: "rij-nummer" }, lesNaam(les.id)),
      el("span", { class: "rij-titel" }, les.titel),
      ...midden,
      el("span", { class: "rij-acties" }, ...acties),
    );
  }

  /**
   * De rij van het rustpunt na een les (na les 6, 9, 13 en 16), tussen de twee
   * lessen. Open zodra de les ervoor tot het einde gedaan is. Geen stempels:
   * een rustpunt geeft geen punten (gedaan is een vinkje). De rij zet geen
   * slot op de volgende les (RP1).
   */
  function rustpuntRij(les: Les): HTMLElement | null {
    const rustpunt: Rustpunt | undefined = rustpuntVan(les, RUSTPUNTEN);
    if (!rustpunt) return null;
    const gedaan = isRustpuntGedaan(app.voortgang, rustpunt);
    const open = isRustpuntOpen(app.voortgang, rustpunt);
    const nu = rustpunt === rustpuntNu;
    const staat = gedaan ? "klaar" : open ? (nu ? "nu" : "eerder") : "slot";
    const midden = gedaan
      ? el("span", { class: "rij-status", role: "img", "aria-label": t("status.klaar") }, vinkje(24))
      : nu
        ? hier()
        : open
          ? null
          : slotVak(t("les.na", { les: lesNaam(les.id, true) }));
    const actie = gedaan
      ? el("button", { class: "knop knop-rij", type: "button", onclick: () => app.naarRustpunt(rustpunt) }, t("knop.lesOpnieuw"))
      : open && !nu
        ? el("button", { class: "knop knop-rij", type: "button", onclick: () => app.naarRustpunt(rustpunt) }, t("rustpunt.rijStart"))
        : null;
    return el(
      "li",
      { class: `les-rij rustpunt-rij les-rij-${staat} ${nu ? "is-hier" : ""}`, "data-na-les": les.id },
      el("span", { class: "rij-nummer" }, t("rustpunt.naam", { nummer: rustpunt.nummer })),
      el("span", { class: "rij-titel" }, t("rustpunt.rijTitel")),
      midden,
      el(
        "span",
        { class: "rij-acties" },
        // Het rustpunt met de reispas, als het gedaan is: de reispas is van hieruit opnieuw te bekijken.
        gedaan && rustpunt.reispas ? el("button", { class: "knop knop-rij", type: "button", onclick: () => app.naarReispas() }, t("rustpunt.rijReispas")) : null,
        actie,
      ),
    );
  }

  /** Alle stempels samen: rechts van de kop "De weg naar de stad". */
  const totaal = app.lessen.filter((les) => toestand(les) === "klaar").reduce((som, les) => som + stempelsVan(les), 0);

  // ---------- tabbladen per deel ----------

  const lessenVan = (deel: Deel): Les[] => deel.lessen.map((id) => app.lessen.find((l) => l.id === id)).filter((l): l is Les => l !== undefined);
  // Een deel is op slot zolang geen enkele les ervan open of klaar is.
  const deelOpSlot = (deel: Deel) => lessenVan(deel).every((l) => toestand(l) === "slot" || toestand(l) === "binnenkort") && !lessenVan(deel).some((l) => l.id === beurtId);
  // Is er een rustpunt aan de beurt, dan opent het tabblad van de les waarna het komt: daar staat zijn rij.
  const startDeel =
    (rustpuntNu ? DELEN.find((d) => d.lessen.includes(rustpuntNu.naLes)) : undefined) ??
    DELEN.find((d) => beurtId !== null && d.lessen.includes(beurtId)) ??
    DELEN[DELEN.length - 1];

  const lijst = el("ul", { class: "les-rijen" });
  const tabs = el("div", { class: "tabs", role: "tablist", "aria-label": t("start.delen") });
  function kiesDeel(deel: Deel): void {
    // Na een les met een rustpunt komt de rij van dat rustpunt (logica/rustpunt.ts).
    lijst.replaceChildren(...lessenVan(deel).flatMap((les) => [lesRij(les), rustpuntRij(les)].filter((rij): rij is HTMLElement => rij !== null)));
    for (const knop of tabs.children) {
      const gekozen = knop.getAttribute("data-deel") === String(deel.nummer);
      knop.setAttribute("aria-selected", String(gekozen));
    }
  }
  for (const deel of DELEN) {
    const slot = deelOpSlot(deel);
    tabs.append(
      el(
        "button",
        { class: "tab", type: "button", role: "tab", "data-deel": deel.nummer, disabled: slot, onclick: () => kiesDeel(deel) },
        slot ? slotje(13) : null,
        t("start.deel", { nummer: deel.nummer, titel: deel.titel }),
      ),
    );
  }
  if (startDeel) kiesDeel(startDeel);

  wortel.append(
    el(
      "div",
      { class: "scherm scherm-start scherm-lessen" },
      startKop(app, "lessen"),
      el(
        "main",
        { class: "start-inhoud" },
        verderKaart(),
        el(
          "div",
          { class: "start-kolom" },
          el(
            "div",
            { class: "lessen-kop" },
            el("h2", {}, t("start.weg")),
            el("span", { class: "lessen-totaal" }, t(totaal === 1 ? "start.stempel" : "start.stempels", { aantal: totaal })),
          ),
          // Zolang er maar een deel is, staat er geen tabblad: er valt niets te kiezen.
          DELEN.length > 1 ? tabs : null,
          el("section", { class: "kaart lessen-kaart", "aria-label": t("start.weg") }, lijst),
        ),
      ),
    ),
  );

  // Zet de focus op de hoofdknop van de grote kaart: Enter start de les meteen.
  wortel.querySelector<HTMLButtonElement>(".knop-start")?.focus();
  return {};
}

/**
 * De bovenbalk van het startscherm en van de oefenpagina, over de hele breedte
 * met een inktlijn eronder: links het logo van Fien en Jef, rechts samen de
 * tabbladen Lessen, Oefenen en Verhaal, de knop Oefenbord en helemaal rechts
 * het luidsprekertje voor voorlezen (Nick, 4 december 2026). Niets meer
 * (projectdocument 86, deel 1): de regel "Tokkeldorp ·
 * leer tokkelen met tien vingers" en de startzin met de slogan staan er niet
 * meer. Een kind heeft hier alleen de tabbladen en de knoppen nodig; de
 * startzin hoort bij het begin van een les (Start, het houdingsblok). Het logo
 * is HTML: twee toetsen F en J met de naam (projectdocument 37, T12).
 */
export function startKop(app: App, actief: "lessen" | "oefenen"): HTMLElement {
  return el(
    "header",
    { class: "start-kop" },
    el("div", { class: "start-merk" }, logo()),
    el(
      "div",
      { class: "start-rechts" },
      modusTabs(app, actief),
      el(
        "div",
        { class: "start-knoppen" },
        el("button", { class: "knop knop-klein", type: "button", onclick: () => app.naarOefenbord() }, t("knop.oefenbord")),
        voorleesKnop(app),
      ),
    ),
  );
}

/**
 * De tabbladen Lessen · Oefenen · Verhaal, in die volgorde, in de bovenbalk
 * (later komt Spelletjes rechts ernaast; Nick, 30 november 2026). Het gekozen
 * tabblad is geel met een inktlijn.
 * - Oefenen staat er zodra extra oefenen bij minstens een les open is (K15).
 *   Oefenen hoort bij de kern: daarom staat het naast Lessen, voor Verhaal.
 * - Verhaal staat er alleen als de leerkracht de proef aanzette (projectdocument 39, V6).
 * - Is er alleen Lessen, dan staan er geen tabbladen: er valt niets te kiezen.
 */
export function modusTabs(app: App, actief: "lessen" | "oefenen"): HTMLElement | null {
  const metOefenen = oefenLessen(app.voortgang, app.lessen).length > 0;
  const metVerhaal = app.voortgang.instellingen.verhaalProef;
  if (!metOefenen && !metVerhaal) return null;
  const nieuw = metVerhaal && VERHAAL.hoofdstukken.some((h) => staatVan(h, app.voortgang) === "nieuw");
  const tab = (naam: "lessen" | "oefenen", tekst: string, actie: () => void) =>
    naam === actief
      ? el("button", { class: "modus-tab", type: "button", "aria-current": "page" }, tekst)
      : el("button", { class: "modus-tab", type: "button", onclick: actie }, tekst);
  return el(
    "nav",
    { class: "modus-tabs", "aria-label": t("start.tabs") },
    tab("lessen", t("start.tabLessen"), () => app.naarStart()),
    metOefenen ? tab("oefenen", t("start.tabOefenen"), () => app.naarOefenen()) : null,
    metVerhaal
      ? el(
          "button",
          { class: "modus-tab", type: "button", onclick: () => app.naarVerhaal() },
          t("start.tabVerhaal"),
          nieuw ? el("span", { class: "merkje-nieuw" }, t("verhaal.nieuw")) : null,
        )
      : null,
  );
}

/**
 * Het eenvoudige logo (projectdocument 37, T12; gekozen door Nick op 30 november):
 * twee toetsen F en J, met "Fien en Jef" en "fijn en juist" ernaast. In HTML en
 * CSS, in de kleuren van de stijlgids: geen prent met figuren meer, zodat het
 * logo niet botst met de nieuwe Fien en Jef. De toetsen zijn versiering; de
 * naam is gewone tekst in de kop, ook voor een schermlezer.
 */
function logo(): HTMLElement {
  return el(
    "h1",
    { class: "logo" },
    el("span", { class: "logo-toetsen", "aria-hidden": "true" }, el("span", { class: "logo-toets" }, "F"), el("span", { class: "logo-toets" }, "J")),
    el("span", { class: "logo-tekst" }, el("span", { class: "logo-naam" }, t("app.titel")), el("span", { class: "logo-slogan" }, t("app.slogan"))),
  );
}
