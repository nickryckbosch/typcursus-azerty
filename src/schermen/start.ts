// Startscherm (K18): bovenaan het logo en de startzin met de slogan, links Fien en Jef met
// een tekstballon, rechts de kaart "Verder waar je was" en daaronder "Alle
// lessen", met een tabblad per deel van het toetsenbordhuis en een compacte
// rij per les. De delen komen uit src/content/nl-BE/delen.json: een deel
// toevoegen is daar een stukje tekst, geen code.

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
import { samen, slotje, sterIcoon, vinkje } from "../weergave/figuren";
import { voorleesKnop } from "../weergave/kop";
import { toetsChip } from "../weergave/chip";

type Toestand = "klaar" | "nu" | "slot" | "binnenkort";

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

  // ---------- kaart "Verder waar je was" ----------

  function verderKaart(): HTMLElement {
    const knoppen: HTMLElement[] = [];
    let inhoud: (Node | null)[];
    if (rustpuntNu) {
      inhoud = [
        el("h2", { class: "verder-titel" }, t("rustpunt.naam", { nummer: rustpuntNu.nummer })),
        el("p", { class: "verder-uitleg" }, t("rustpunt.kaartUitleg")),
      ];
      knoppen.push(
        el(
          "button",
          { class: "knop knop-hoofd knop-start", type: "button", onclick: () => app.naarRustpunt(rustpuntNu) },
          t("rustpunt.start"),
          svg("svg", { class: "icoon", viewBox: "0 0 24 24", width: 20, height: 20, "aria-hidden": "true" }, svg("path", { d: "M9 6l6 6-6 6" })),
        ),
      );
    } else if (!beurt) {
      // Alle lessen zijn klaar. Deed het kind ook het laatste rustpunt, dan kan het zijn reispas bekijken.
      inhoud = [el("h2", { class: "verder-titel" }, t("start.allesKlaar")), el("p", { class: "verder-uitleg" }, t(heeftReispas ? "start.allesKlaarReispas" : "start.allesKlaarUitleg"))];
      if (magReispas) knoppen.push(el("button", { class: "knop knop-hoofd knop-start", type: "button", onclick: () => app.naarReispas() }, t("reispas.bekijk")));
    } else {
      const staat = toestand(beurt);
      const bezig = lv(beurt).bezigBij;
      inhoud = [
        el("h2", { class: "verder-titel" }, t("les.kop", { les: lesNaam(beurt.id), titel: beurt.titel })),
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
            t("knop.startLes"),
            svg("svg", { class: "icoon", viewBox: "0 0 24 24", width: 20, height: 20, "aria-hidden": "true" }, svg("path", { d: "M9 6l6 6-6 6" })),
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
    // Wie nog nergens was, kan niet "verder waar je was": dan staat er "Begin hier".
    const label = t(Object.keys(app.voortgang.lessen).length === 0 ? "start.begin" : "start.verder");
    return el(
      "section",
      { class: "kaart verder-kaart", "aria-label": label },
      el("div", { class: "verder-links" }, el("p", { class: "verder-label" }, label), ...inhoud),
      el("div", { class: "verder-knoppen" }, ...knoppen),
    );
  }

  // ---------- "Alle lessen": een rij per les ----------

  function lesRij(les: Les): HTMLElement {
    const staat = toestand(les);
    const voortgang = lv(les);
    const heeftMeting = les.online.some((b) => b.type === "eindoefening" && b.doelNauwkeurigheid !== null);
    const vorige = vorigeVan(les);
    // Een les zonder meting (les 0) geeft iedereen drie sterren.
    const sterren = heeftMeting ? voortgang.sterren : 3;
    // Stand "woord": een eerdere les zonder 90% blijft open, maar is niet aan de
    // beurt. Ze krijgt een open stip en de gewone knop "Opnieuw": een rij tegelijk valt op.
    const eerder = staat === "nu" && les.id !== beurtId;

    const icoon =
      staat === "klaar"
        ? el("span", { class: "rij-status", role: "img", "aria-label": t("status.klaar") }, vinkje(22))
        : staat === "nu"
          ? el("span", { class: "rij-status", role: "img", "aria-label": t("status.nu") }, el("span", { class: eerder ? "stip-nu stip-open" : "stip-nu" }))
          : el("span", { class: "rij-status", role: "img", "aria-label": t("status.slot") }, slotje(18));

    const acties: (Node | null)[] = [];
    if (staat === "klaar") {
      acties.push(el("button", { class: "knop knop-rij", type: "button", onclick: () => app.naarLes(les, 0) }, t("knop.lesOpnieuw")));
    } else if (eerder) {
      acties.push(el("button", { class: "knop knop-rij", type: "button", onclick: () => app.naarLes(les, 0) }, t("knop.lesOpnieuw")));
    } else if (staat === "nu") {
      acties.push(el("button", { class: "knop knop-rij knop-hoofd", type: "button", onclick: () => app.naarLes(les) }, t("knop.startLes")));
    } else if (staat === "binnenkort") {
      acties.push(el("span", { class: "rij-tekst" }, t("les.binnenkort")));
    } else if (les.id === codeLesId) {
      acties.push(typHetWoord(les, "knop-rij"));
    } else if (vorige) {
      acties.push(el("span", { class: "rij-tekst" }, t("les.na", { les: lesNaam(vorige.id, true) })));
    }
    if ((staat === "klaar" || staat === "nu") && magExtra(les)) {
      // In de lijst heet de knop kort "Extra" (idee van Nick, 30 november 2026): de rij blijft rustig.
      acties.push(
        el(
          "button",
          { class: "knop knop-rij knop-tweede", type: "button", title: t("knop.extraKortTitel", { nummer: les.id }), onclick: () => app.naarExtra(les) },
          t("knop.extraKort"),
        ),
      );
    }

    return el(
      "li",
      { class: `les-rij les-rij-${eerder ? "eerder" : staat}` },
      icoon,
      el("span", { class: "rij-nummer" }, lesNaam(les.id)),
      el("span", { class: "rij-titel" }, les.titel),
      el("span", { class: "rij-toetsen" }, ...les.nieuweToetsen.map((x) => toetsChip(x))),
      el(
        "span",
        { class: "rij-sterren" },
        staat === "klaar"
          ? el(
              "span",
              { class: "sterren-klein", role: "img", "aria-label": t("les.sterren", { aantal: sterren }) },
              ...[1, 2, 3].map((i) => sterIcoon(i <= sterren, 18)),
            )
          : null,
      ),
      el("span", { class: "rij-acties" }, ...acties),
    );
  }

  /**
   * De rij van het rustpunt na een les (na les 6, 9 en 13), tussen de twee
   * lessen. Open zodra de les ervoor tot het einde gedaan is. Geen toetsen en
   * geen sterren: een rustpunt geeft geen punten. De rij zet geen slot op de
   * volgende les (RP1).
   */
  function rustpuntRij(les: Les): HTMLElement | null {
    const rustpunt: Rustpunt | undefined = rustpuntVan(les, RUSTPUNTEN);
    if (!rustpunt) return null;
    const gedaan = isRustpuntGedaan(app.voortgang, rustpunt);
    const open = isRustpuntOpen(app.voortgang, rustpunt);
    const nu = rustpunt === rustpuntNu;
    const staat = gedaan ? "klaar" : open ? (nu ? "nu" : "eerder") : "slot";
    const icoon = gedaan
      ? el("span", { class: "rij-status", role: "img", "aria-label": t("status.klaar") }, vinkje(22))
      : open
        ? el("span", { class: "rij-status", role: "img", "aria-label": t("status.nu") }, el("span", { class: nu ? "stip-nu" : "stip-nu stip-open" }))
        : el("span", { class: "rij-status", role: "img", "aria-label": t("status.slot") }, slotje(18));
    const actie = gedaan
      ? el("button", { class: "knop knop-rij", type: "button", onclick: () => app.naarRustpunt(rustpunt) }, t("knop.lesOpnieuw"))
      : open
        ? el("button", { class: `knop knop-rij ${nu ? "knop-hoofd" : ""}`, type: "button", onclick: () => app.naarRustpunt(rustpunt) }, t("rustpunt.rijStart"))
        : el("span", { class: "rij-tekst" }, t("les.na", { les: lesNaam(les.id, true) }));
    return el(
      "li",
      { class: `les-rij rustpunt-rij les-rij-${staat}`, "data-na-les": les.id },
      icoon,
      el("span", { class: "rij-nummer" }, t("rustpunt.naam", { nummer: rustpunt.nummer })),
      el("span", { class: "rij-titel" }, t("rustpunt.rijTitel")),
      el(
        "span",
        { class: "rij-acties" },
        // Het rustpunt met de reispas, als het gedaan is: de reispas is van hieruit opnieuw te bekijken.
        gedaan && rustpunt.reispas ? el("button", { class: "knop knop-rij", type: "button", onclick: () => app.naarReispas() }, t("rustpunt.rijReispas")) : null,
        actie,
      ),
    );
  }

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

  // ---------- Fien en Jef met een tekstballon ----------

  const begroeting = rustpuntNu
    ? t("rustpunt.begroeting")
    : !beurt
    ? t("begroeting.allesKlaar")
    : toestand(beurt) === "binnenkort"
      ? t("begroeting.binnenkort")
      : (beurt.begroeting ?? t("begroeting.standaard"));

  wortel.append(
    el(
      "div",
      { class: "scherm scherm-start" },
      startKop(app),
      el(
        "main",
        { class: "start-inhoud" },
        el(
          "aside",
          { class: "start-figuren" },
          el("p", { class: "ballon staart-onder" }, begroeting),
          el("div", { class: "figuren" }, samen("zwaaien", 320)),
        ),
        el(
          "div",
          { class: "start-kolom" },
          modusTabs(app, "lessen"),
          verderKaart(),
          el(
            "section",
            { class: "kaart lessen-kaart", "aria-label": t("start.alleLessen") },
            // Zolang er maar een deel is, staat er geen tabblad: er valt niets te kiezen,
            // en "Woonkamer" klopte niet (les 3 gaat al naar de zolder, voor de e en de i).
            el("div", { class: "lessen-kop" }, el("h2", {}, t("start.alleLessen")), DELEN.length > 1 ? tabs : null),
            lijst,
          ),
        ),
      ),
    ),
  );

  // Zet de focus op "Start de les": Enter start ze meteen.
  (wortel.querySelector<HTMLButtonElement>(".knop-start") ?? wortel.querySelector<HTMLButtonElement>(".les-rij-nu .knop"))?.focus();
  return {};
}

/**
 * De bovenbalk van het startscherm en van de oefenpagina: links het merk (het
 * logo van Fien en Jef, met eronder het deel: Tokkeldorp), in het midden de
 * startzin met de slogan, rechts de twee knoppen: drie rustige blokken. Het
 * logo is sinds 30 november geen prent meer maar HTML: twee toetsen F en J
 * met de naam (projectdocument 37, T12).
 */
export function startKop(app: App): HTMLElement {
  return el(
    "header",
    { class: "start-kop" },
    el("div", { class: "start-merk" }, el("div", { class: "start-titel" }, logo(), el("p", {}, t("app.ondertitel")))),
    el("p", { class: "startzin" }, t("startzin"), " ", el("strong", { class: "slogan" }, t("slogan"))),
    el(
      "div",
      { class: "start-knoppen" },
      voorleesKnop(app),
      el("button", { class: "knop knop-klein", type: "button", onclick: () => app.naarOefenbord() }, t("knop.oefenbord")),
    ),
  );
}

/**
 * De tabbladen Lessen · Oefenen · Verhaal, in die volgorde (later komt
 * Spelletjes rechts ernaast; Nick, 30 november 2026).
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
