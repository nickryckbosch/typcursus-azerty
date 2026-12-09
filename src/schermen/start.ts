// Startscherm in stijl B (projectdocument 85, deel 3; docs/beslissingen.md, 55):
// bovenaan een balk met het logo, de tabbladen en de knoppen.
// Links een grote kaart met de titelprent van de les van nu, haar titel en de
// hoofdknop; rechts "De weg naar de stad": een tabblad per deel van het
// toetsenbordhuis en een rij per les, met haar stempels. Een klik op een rij
// toont die les op de kaart; alleen op de kaart start je iets (document 87).
// Sinds 8 december 2026 (docs/beslissingen.md, 60, 62 en 66): de grote kaart en
// de hoofdknop hebben de dikke lijn met de slagschaduw; de lijst heeft een lichte
// lijn; de gekozen rij en het gekozen deel hebben de inktlijn van "gekozen", even
// dik als het kader van de grote kaart; "Hier ben je" is een klein geel etiket;
// het etiket op de prent staat in typemachineletters. De delen komen uit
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
import { samen, slotje, stempelIcoon, stempels, vinkje } from "../weergave/figuren";
import { titelprent } from "../weergave/prenten";
import { voorleesKnop } from "../weergave/kop";
import { toetsChip } from "../weergave/chip";

type Toestand = "klaar" | "nu" | "slot" | "binnenkort";

const pijl = () => svg("svg", { class: "icoon", viewBox: "0 0 24 24", width: 20, height: 20, "aria-hidden": "true" }, svg("path", { d: "M5 12h14" }), svg("path", { d: "M13 6l6 6-6 6" }));
const terugPijl = () => svg("svg", { class: "icoon", viewBox: "0 0 24 24", width: 18, height: 18, "aria-hidden": "true" }, svg("path", { d: "M19 12H5" }), svg("path", { d: "M11 6l-6 6 6 6" }));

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

  const beurtId = lesAanDeBeurt(app.voortgang, volgorde);
  const beurt = app.lessen.find((l) => l.id === beurtId);

  // Het rustpunt dat nu aan de beurt is (logica/rustpunt.ts): de les ervoor is
  // gedaan, het rustpunt nog niet, en het kind begon nog niet aan de volgende
  // les. Dan staat het op de grote kaart. Het blokkeert niets (RP1): de
  // volgende les staat gewoon in de lijst.
  const rustpuntNu = rustpuntAanDeBeurt(app.voortgang, RUSTPUNTEN, volgorde);

  // De reispas (docs/beslissingen.md, 49): te bekijken zodra het rustpunt met de reispas gedaan is.
  const magReispas = RUSTPUNTEN.some((r) => r.reispas === true && isRustpuntGedaan(app.voortgang, r));
  const heeftReispas = magReispas && app.voortgang.reispas != null;

  // ---------- wat de grote kaart toont (projectdocument 87) ----------
  //
  // Een klik op een rij kiest die les of dat rustpunt; de kaart toont het dan.
  // "Thuis" is de les (of het rustpunt) van nu: die toont de kaart bij het
  // openen, altijd. De keuze wordt nergens bewaard (K1).

  type Keuze = { soort: "les"; les: Les } | { soort: "rustpunt"; rustpunt: Rustpunt; naLes: Les } | null;
  const naLesVan = (r: Rustpunt) => app.lessen.find((l) => l.id === r.naLes);
  const thuis: Keuze = rustpuntNu
    ? { soort: "rustpunt", rustpunt: rustpuntNu, naLes: naLesVan(rustpuntNu)! }
    : beurt
      ? { soort: "les", les: beurt }
      : null;
  let gekozen: Keuze = thuis;
  const zelfde = (a: Keuze, b: Keuze) =>
    a === null || b === null ? a === b : a.soort === "les" && b.soort === "les" ? a.les === b.les : a.soort === "rustpunt" && b.soort === "rustpunt" && a.rustpunt === b.rustpunt;
  // De naam van thuis in "Terug naar les 4" en "Terug naar rustpunt 1".
  const thuisNaam = !thuis
    ? null
    : thuis.soort === "les"
      ? lesNaam(thuis.les.id, true)
      : t("rustpunt.naamKlein", { nummer: thuis.rustpunt.nummer });

  /**
   * Het vak met de prent, 3 op 2, met linksboven een etiket in typemachineletters
   * ("LES 4", "RUSTPUNT 1"; zonder nul voor het nummer). In de pagina staat
   * "Les 4": de hoofdletters zet de stijl (.etiket).
   * Een les of een rustpunt toont zijn titelprent. Heeft het er (nog) geen, of
   * is er niets aan de beurt (alles klaar), dan staan Fien en Jef in lucht en
   * gras, zoals op de intro zonder prent.
   */
  function prentVak(bron: { titelprent?: string; titel: string } | undefined, etiket: string | null, pose: "wijzen" | "trots"): HTMLElement {
    const prent = bron ? titelprent(bron.titelprent, bron.titel) : undefined;
    return el(
      "div",
      { class: prent ? "verder-prent" : "verder-prent is-leeg" },
      prent ?? samen(pose, 236),
      etiket ? el("span", { class: "verder-etiket etiket" }, etiket) : null,
    );
  }

  const hoofdKnop = (tekst: string, actie: () => void, metPijl = false) =>
    el("button", { class: "knop knop-hoofd knop-start", type: "button", onclick: actie }, tekst, metPijl ? pijl() : null);
  const tweedeKnop = (tekst: string, actie: () => void) => el("button", { class: "knop knop-tweede", type: "button", onclick: actie }, tekst);
  /**
   * "Na les 4", met het slotje ervoor: op de plaats van de knoppen van een les
   * op slot. Zo staat "Terug naar les 4" op elke kaart op dezelfde hoogte.
   */
  const slotZin = (tekst: string) => el("p", { class: "verder-bezig verder-slot" }, el("span", { "aria-hidden": "true" }, slotje(18)), tekst);
  /** De titel en de toetsen van een les, met de zin eronder. */
  const lesToetsen = (les: Les) =>
    el(
      "div",
      { class: "verder-toetsen" },
      ...les.nieuweToetsen.map((x) => toetsChip(x, "chip-groot")),
      el("span", { class: "verder-uitleg" }, toestand(les) === "binnenkort" ? t("start.binnenkort") : nieuwVoor(les)),
    );

  interface Kaart {
    prent: HTMLElement;
    titel: string;
    etiket: string;
    rest: (Node | null)[];
    knoppen: HTMLElement[];
  }

  /** De kaart van thuis: de les (of het rustpunt) van nu, zoals voor projectdocument 87. */
  function thuisKaart(): Kaart {
    const knoppen: HTMLElement[] = [];
    // Wie nog nergens was, gaat niet "verder": dan staat er "Begin".
    const nieuw = Object.keys(app.voortgang.lessen).length === 0;
    let kaart: Kaart;
    if (rustpuntNu) {
      const naam = t("rustpunt.naam", { nummer: rustpuntNu.nummer });
      kaart = { prent: prentVak({ titelprent: rustpuntNu.titelprent, titel: naam }, naam, "wijzen"), titel: t("rustpunt.rijTitel"), etiket: naam, rest: [el("p", { class: "verder-uitleg" }, t("rustpunt.kaartUitleg"))], knoppen };
      knoppen.push(hoofdKnop(t("rustpunt.start"), () => app.naarRustpunt(rustpuntNu), true));
    } else if (!beurt) {
      // Alle lessen zijn klaar. Deed het kind ook het laatste rustpunt, dan kan het zijn reispas bekijken.
      kaart = {
        prent: prentVak(undefined, null, "trots"),
        titel: t("start.allesKlaar"),
        etiket: t("start.verder"),
        rest: [el("p", { class: "verder-uitleg" }, t(heeftReispas ? "start.allesKlaarReispas" : "start.allesKlaarUitleg"))],
        knoppen,
      };
      if (magReispas) knoppen.push(hoofdKnop(t("reispas.bekijk"), () => app.naarReispas()));
    } else {
      const staat = toestand(beurt);
      const bezig = lv(beurt).bezigBij;
      kaart = {
        prent: prentVak(beurt, lesNaam(beurt.id), "wijzen"),
        titel: beurt.titel,
        etiket: t(nieuw ? "start.begin" : "start.verder"),
        rest: [
          lesToetsen(beurt),
          staat === "slot" && beurt.id === codeLesId ? el("p", { class: "verder-bezig" }, t("lescode.kaart")) : null,
          bezig !== null && staat === "nu" ? el("p", { class: "verder-bezig" }, t("les.bezig", { nummer: bezig + 1, totaal: beurt.online.length })) : null,
        ],
        knoppen,
      };
      if (staat === "nu") {
        knoppen.push(hoofdKnop(t(nieuw ? "start.beginMet" : "start.verderMet", { les: lesNaam(beurt.id, true) }), () => app.naarLes(beurt), true));
      } else if (staat === "slot" && beurt.id === codeLesId) {
        knoppen.push(hoofdKnop(t("lescode.knop"), () => app.naarLescode(beurt)));
      }
    }
    // "Extra oefenen bij les X" (K3): de les die aan de beurt is als ze al eens
    // tot het einde gedaan is, anders de laatste les ervoor waar extra oefenen open is.
    const plaats = beurt ? app.lessen.indexOf(beurt) : app.lessen.length - 1;
    const extraLes = app.lessen.slice(0, plaats + 1).reverse().find(magExtra);
    if (extraLes) {
      const knop = tweedeKnop(t("knop.extraBij", { nummer: extraLes.id }), () => app.naarExtra(extraLes));
      // Is er geen hoofdknop, dan krijgt deze knop de focus.
      if (knoppen.length === 0) knop.classList.add("knop-start");
      knoppen.push(knop);
    }
    return kaart;
  }

  /** De kaart van een les die niet thuis is (de tabel van projectdocument 87, deel 1). */
  function lesKaart(les: Les): Kaart {
    const staat = toestand(les);
    const vorige = vorigeVan(les);
    const knoppen: HTMLElement[] = [];
    const rest: (Node | null)[] = [lesToetsen(les)];
    if (staat === "klaar") {
      // K2: extra oefenen is de grootste knop; een hele les opnieuw is zeldzamer.
      if (magExtra(les)) {
        knoppen.push(hoofdKnop(t("knop.extra"), () => app.naarExtra(les)));
        knoppen.push(tweedeKnop(t("knop.lesOpnieuw"), () => app.naarLes(les, 0)));
      } else {
        knoppen.push(hoofdKnop(t("knop.lesOpnieuw"), () => app.naarLes(les, 0)));
      }
    } else if (staat === "nu") {
      // Open, maar niet aan de beurt: een eerdere les in stand "woord" (vanaf het
      // begin, zoals Opnieuw), of de les na een rustpunt dat voorgaat.
      const eerder = les.id !== beurtId;
      knoppen.push(hoofdKnop(t("knop.startLes"), () => (eerder ? app.naarLes(les, 0) : app.naarLes(les))));
      if (magExtra(les)) knoppen.push(tweedeKnop(t("knop.extra"), () => app.naarExtra(les)));
    } else if (staat === "slot" && les.id === codeLesId) {
      rest.push(el("p", { class: "verder-bezig" }, t("lescode.kaart")));
      knoppen.push(hoofdKnop(t("lescode.knop"), () => app.naarLescode(les)));
    } else if (staat === "slot") {
      // K5: een les op slot mag je bekijken, maar niet starten.
      if (vorige) knoppen.push(slotZin(t("les.na", { les: lesNaam(vorige.id, true) })));
    }
    return { prent: prentVak(les, lesNaam(les.id), "wijzen"), titel: les.titel, etiket: lesNaam(les.id), rest, knoppen };
  }

  /** De kaart van een rustpunt dat niet thuis is. */
  function rustpuntKaart(rustpunt: Rustpunt, naLes: Les): Kaart {
    const gedaan = isRustpuntGedaan(app.voortgang, rustpunt);
    const open = isRustpuntOpen(app.voortgang, rustpunt);
    const naam = t("rustpunt.naam", { nummer: rustpunt.nummer });
    const knoppen: HTMLElement[] = [];
    const rest: (Node | null)[] = [el("p", { class: "verder-uitleg verder-regel" }, t("rustpunt.kaartUitleg"))];
    if (gedaan) {
      knoppen.push(hoofdKnop(t("knop.lesOpnieuw"), () => app.naarRustpunt(rustpunt)));
      // Het rustpunt met de reispas: de reispas is van hieruit opnieuw te bekijken.
      if (rustpunt.reispas) knoppen.push(tweedeKnop(t("rustpunt.rijReispas"), () => app.naarReispas()));
    } else if (open) {
      knoppen.push(hoofdKnop(t("rustpunt.start"), () => app.naarRustpunt(rustpunt), true));
    } else {
      knoppen.push(slotZin(t("les.na", { les: lesNaam(naLes.id, true) })));
    }
    return { prent: prentVak({ titelprent: rustpunt.titelprent, titel: naam }, naam, gedaan ? "trots" : "wijzen"), titel: t("rustpunt.rijTitel"), etiket: naam, rest, knoppen };
  }

  // De kaart bestaat een keer; bij een andere keuze wisselt haar inhoud. De
  // titel blijft hetzelfde element, zodat een schermlezer de nieuwe les meldt.
  // aria-live alleen op de titel, niet op de hele kaart (deel 3).
  const kaartTitel = el("h2", { class: "verder-titel", "aria-live": "polite" });
  const kaartRest = el("div", { class: "verder-rest" });
  let kaartPrent: HTMLElement = el("div", { class: "verder-prent" });
  const kaart = el("section", { class: "kaart verder-kaart" }, kaartPrent, el("div", { class: "verder-links" }, kaartTitel, kaartRest));

  function toonKaart(): void {
    const k = zelfde(gekozen, thuis)
      ? thuisKaart()
      : gekozen!.soort === "les"
        ? lesKaart(gekozen!.les)
        : rustpuntKaart(gekozen!.rustpunt, gekozen!.naLes);
    kaartPrent.replaceWith(k.prent);
    kaartPrent = k.prent;
    kaartTitel.textContent = k.titel;
    kaart.setAttribute("aria-label", k.etiket);
    // "Terug naar les 4" (K1): op elke kaart behalve die van thuis. Zijn alle
    // lessen klaar, dan is er geen les van nu: dan heet de knop gewoon "Terug".
    // Een echte tweede knop met een pijl naar links, op een vaste plaats onder
    // de knoppen (Nick, 5 en 8 december 2026; docs/beslissingen.md, 62).
    const terug = zelfde(gekozen, thuis)
      ? null
      : el(
          "button",
          { class: "knop knop-tweede knop-terug-kaart", type: "button", onclick: naarThuis },
          el("span", { "aria-hidden": "true" }, terugPijl()),
          thuisNaam ? t("start.terugNaar", { les: thuisNaam }) : t("start.terug"),
        );
    kaartRest.replaceChildren(...k.rest.filter((x): x is Node => x !== null), el("div", { class: "verder-knoppen" }, ...k.knoppen), terug ?? "");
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

  /**
   * Een rij is een knop over de hele rij: een klik kiest de rij, en de kaart
   * toont die les. Een klik start nooit iets (projectdocument 87, deel 1).
   * Voor een schermlezer zegt het label alles in een keer; de toetsjes en de
   * stempels in de knop zijn dan versiering (deel 3).
   */
  function rijKnop(keuze: Keuze, label: string, ...inhoud: (Node | null)[]): HTMLButtonElement {
    const isGekozen = zelfde(keuze, gekozen);
    return el(
      "button",
      { class: `rij-knop ${isGekozen ? "is-gekozen" : ""}`, type: "button", "aria-pressed": String(isGekozen), "aria-label": label, onclick: () => kiesRij(keuze) },
      ...inhoud,
    );
  }

  /** "nieuwe letters e en i", "nieuwe toets spatiebalk", "nieuwe tekens komma en punt"; leeg zonder nieuwe toetsen. */
  function toetsenLabel(les: Les): string | null {
    const naam = (x: string) => (x === " " ? t("rij.spatie") : x === SHIFT ? t("toets.shift") : x === "," ? t("teken.komma") : x === "." ? t("teken.punt") : x);
    const namen = les.nieuweToetsen.map(naam);
    if (namen.length === 0) return null;
    const lijst = namen.length === 1 ? namen[0] : t("start.rijEn", { a: namen.slice(0, -1).join(", "), b: namen[namen.length - 1] });
    if (les.nieuweToetsen.every((x) => /^[a-z]$/.test(x))) return t("start.rijLetters", { letters: lijst });
    return t(namen.length === 1 ? "start.rijToets" : "start.rijTekens", { toets: lijst, tekens: lijst });
  }
  const label = (...stukken: (string | null)[]) => stukken.filter((x): x is string => !!x).join(", ");

  function lesRij(les: Les): HTMLElement {
    const staat = toestand(les);
    const vorige = vorigeVan(les);
    // De les van nu: "Hier ben je". Is er een rustpunt aan de beurt, dan staat dat op de rij van het rustpunt.
    const isHier = les.id === beurtId && !rustpuntNu;
    // Stand "woord": een eerdere les zonder 90% blijft open, maar is niet aan de beurt. Ze toont haar lege stempels.
    const eerder = staat === "nu" && les.id !== beurtId;

    let rechts: Node | null = null;
    let status: string | null = null;
    if (staat === "klaar" || eerder) {
      const aantal = staat === "klaar" ? stempelsVan(les) : 0;
      rechts = stempelRij(aantal);
      status = t("les.sterren", { aantal });
    } else if (isHier) {
      rechts = hier();
      status = t("start.rijHier");
    } else if (staat === "binnenkort") {
      rechts = el("span", { class: "rij-tekst" }, t("les.binnenkort"));
      status = t("start.rijBinnenkort");
    } else if (staat === "slot") {
      const na = les.id !== codeLesId && vorige ? lesNaam(vorige.id, true) : null;
      rechts = slotVak(na ? t("les.na", { les: na }) : null);
      status = na ? t("start.rijSlotNa", { les: na }) : t("start.rijSlot");
    }

    return el(
      "li",
      { class: `les-rij les-rij-${eerder ? "eerder" : staat} ${isHier ? "is-hier" : ""}`, "data-les": les.id },
      rijKnop(
        { soort: "les", les },
        label(lesNaam(les.id), les.titel, toetsenLabel(les), status),
        el("span", { class: "rij-nummer" }, lesNaam(les.id)),
        el("span", { class: "rij-titel" }, les.titel),
        // De nieuwe toetsen als kleine toetsjes (projectdocument 87, deel 2; K6): de juf zegt
        // "we oefenen de s en de l", en een kind vindt de les zonder de titel te lezen.
        el("span", { class: "rij-toetsen", "aria-hidden": "true" }, ...les.nieuweToetsen.map((x) => toetsChip(x, "chip-klein"))),
        el("span", { class: "rij-rechts", "aria-hidden": "true" }, rechts),
      ),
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
    const rechts = gedaan
      ? el("span", { class: "rij-status", role: "img", "aria-label": t("status.klaar") }, vinkje(24))
      : nu
        ? hier()
        : open
          ? null
          : slotVak(t("les.na", { les: lesNaam(les.id, true) }));
    return el(
      "li",
      { class: `les-rij rustpunt-rij les-rij-${staat} ${nu ? "is-hier" : ""}`, "data-na-les": les.id },
      rijKnop(
        { soort: "rustpunt", rustpunt, naLes: les },
        label(
          t("rustpunt.naam", { nummer: rustpunt.nummer }),
          t("rustpunt.rijTitel"),
          gedaan ? t("start.rijKlaar") : nu ? t("start.rijHier") : open ? null : t("start.rijSlotNa", { les: lesNaam(les.id, true) }),
        ),
        el("span", { class: "rij-nummer" }, t("rustpunt.naam", { nummer: rustpunt.nummer })),
        el("span", { class: "rij-titel" }, t("rustpunt.rijTitel")),
        // Een rustpunt leert geen nieuwe toetsen: de plek blijft leeg (K4).
        el("span", { class: "rij-toetsen", "aria-hidden": "true" }),
        el("span", { class: "rij-rechts", "aria-hidden": "true" }, rechts),
      ),
    );
  }

  /** Alle stempels samen: rechts van de kop "De weg naar de stad". */
  const totaal = app.lessen.filter((les) => toestand(les) === "klaar").reduce((som, les) => som + stempelsVan(les), 0);

  /**
   * Het totaal van de stempels (Nick, 8 december 2026, variant B; projectdocument
   * 103, O10): het stempelicoon uit de lijst (30 px, iets scheef), het getal vet
   * in het blauw van een stempel, en het woord in de leesletter, grijs. Het icoon
   * is versiering; het getal en het woord blijven een zin ("38 stempels"), ook
   * voor een schermlezer. De zin komt uit teksten.json, met het getal op zijn
   * plaats: zo kan een andere taal een andere volgorde hebben.
   */
  function stempelTotaal(): HTMLElement {
    const zin = t(totaal === 1 ? "start.stempel" : "start.stempels", { aantal: "\u0000" });
    const [voor, na = ""] = zin.split("\u0000");
    const icoon = stempelIcoon(true, 0, 30);
    icoon.style.transform = "rotate(-8deg)";
    const woord = (tekst: string) => (tekst.trim() ? el("span", { class: "totaal-woord" }, tekst) : null);
    return el(
      "span",
      { class: "lessen-totaal stempel-totaal" },
      el("span", { class: "totaal-icoon", "aria-hidden": "true" }, icoon),
      woord(voor),
      el("span", { class: "totaal-getal" }, String(totaal)),
      woord(na),
    );
  }

  // ---------- tabbladen per deel ----------

  const lessenVan = (deel: Deel): Les[] => deel.lessen.map((id) => app.lessen.find((l) => l.id === id)).filter((l): l is Les => l !== undefined);
  // Een deel is op slot zolang geen enkele les ervan open of klaar is.
  const deelOpSlot = (deel: Deel) => lessenVan(deel).every((l) => toestand(l) === "slot" || toestand(l) === "binnenkort") && !lessenVan(deel).some((l) => l.id === beurtId);
  /** Het deel waarin de rij van een keuze staat. Een rustpunt staat bij de les waarna het komt. */
  const deelVan = (keuze: Keuze): Deel | undefined =>
    keuze === null ? undefined : DELEN.find((d) => d.lessen.includes(keuze.soort === "les" ? keuze.les.id : keuze.rustpunt.naLes));
  const startDeel = deelVan(thuis) ?? DELEN[DELEN.length - 1];

  const lijst = el("ul", { class: "les-rijen" });
  const tabs = el("div", { class: "tabs", role: "tablist", "aria-label": t("start.delen") });
  let huidigDeel: Deel | undefined = startDeel;

  function tekenLijst(): void {
    if (!huidigDeel) return;
    // Na een les met een rustpunt komt de rij van dat rustpunt (logica/rustpunt.ts).
    lijst.replaceChildren(...lessenVan(huidigDeel).flatMap((les) => [lesRij(les), rustpuntRij(les)].filter((rij): rij is HTMLElement => rij !== null)));
  }

  /** Een ander tabblad per deel: de lijst wisselt, de kaart niet. */
  function kiesDeel(deel: Deel): void {
    huidigDeel = deel;
    tekenLijst();
    for (const knop of tabs.children) {
      const gekozenTab = knop.getAttribute("data-deel") === String(deel.nummer);
      knop.setAttribute("aria-selected", String(gekozenTab));
    }
  }

  /** De knop van de gekozen rij in de lijst die nu getoond wordt (of niets, in een ander deel). */
  const gekozenRij = () => lijst.querySelector<HTMLButtonElement>('.rij-knop[aria-pressed="true"]');

  /** Een klik op een rij: de kaart toont die les of dat rustpunt. De focus blijft op de rij (deel 3). */
  function kiesRij(keuze: Keuze): void {
    gekozen = keuze;
    toonKaart();
    tekenLijst();
    gekozenRij()?.focus();
  }

  /** "Terug naar les 4": dezelfde kaart als bij het openen, met het tabblad van haar deel. */
  function naarThuis(): void {
    gekozen = thuis;
    toonKaart();
    const deel = deelVan(thuis);
    if (deel && deel !== huidigDeel) kiesDeel(deel);
    else tekenLijst();
    // De focus gaat naar de hoofdknop van de kaart (deel 3); heeft de kaart er geen, naar de gele rij.
    (kaart.querySelector<HTMLButtonElement>(".knop-start") ?? gekozenRij())?.focus();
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
  toonKaart();
  if (startDeel) kiesDeel(startDeel);

  wortel.append(
    el(
      "div",
      { class: "scherm scherm-start scherm-lessen" },
      startKop(app, "lessen"),
      el(
        "main",
        { class: "start-inhoud" },
        kaart,
        el(
          "div",
          { class: "start-kolom" },
          el(
            "div",
            { class: "lessen-kop" },
            el("h2", {}, t("start.weg")),
            stempelTotaal(),
          ),
          // Zolang er maar een deel is, staat er geen tabblad: er valt niets te kiezen.
          DELEN.length > 1 ? tabs : null,
          // Een lichte lijn: op de lijst valt niets te starten; de grote kaart is de blikvanger.
          el("section", { class: "kaart kaart-licht lessen-kaart", "aria-label": t("start.weg") }, lijst),
        ),
      ),
    ),
  );

  // Zet de focus op de hoofdknop van de grote kaart: Enter start de les meteen.
  wortel.querySelector<HTMLButtonElement>(".knop-start")?.focus();
  return {};
}

/**
 * De bovenbalk van het startscherm, de oefenpagina en het verhaal (sinds
 * 8 december 2026; projectdocument 103, O1), over de hele breedte
 * met een inktlijn eronder: links het logo van Fien en Jef, rechts samen de
 * tabbladen Lessen, Oefenen en Verhaal, de knop Oefenbord en helemaal rechts
 * het luidsprekertje voor voorlezen (Nick, 4 december 2026). Niets meer
 * (projectdocument 86, deel 1): de regel "Tokkeldorp ·
 * leer tokkelen met tien vingers" en de startzin met de slogan staan er niet
 * meer. Een kind heeft hier alleen de tabbladen en de knoppen nodig; de
 * startzin hoort bij het begin van een les (Start, het houdingsblok). Het logo
 * is HTML: twee toetsen F en J met de naam (projectdocument 37, T12).
 */
export function startKop(app: App, actief: ModusTab): HTMLElement {
  const tabs = modusTabs(app, actief);
  return el(
    "header",
    { class: "start-kop" },
    el("div", { class: "start-merk" }, logo()),
    el(
      "div",
      { class: "start-rechts" },
      tabs,
      // Een zacht streepje tussen de tabbladen en de knoppen (projectdocument 103, O8; mock-up "B + rust").
      tabs ? el("span", { class: "kop-streep", "aria-hidden": "true" }) : null,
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
 * (later komt Spelletjes rechts ernaast; Nick, 30 november 2026). Het tabblad
 * waar je bent, is klein geel met een inktlijn: geel betekent "hier ben je".
 * - Oefenen staat er zodra extra oefenen bij minstens een les open is (K15).
 *   Oefenen hoort bij de kern: daarom staat het naast Lessen, voor Verhaal.
 * - Verhaal staat er alleen als de leerkracht de proef aanzette (projectdocument 39, V6).
 * - Is er alleen Lessen, dan staan er geen tabbladen: er valt niets te kiezen.
 */
export type ModusTab = "lessen" | "oefenen" | "verhaal";

export function modusTabs(app: App, actief: ModusTab): HTMLElement | null {
  const metOefenen = oefenLessen(app.voortgang, app.lessen).length > 0;
  const metVerhaal = app.voortgang.instellingen.verhaalProef;
  if (!metOefenen && !metVerhaal) return null;
  const nieuw = metVerhaal && VERHAAL.hoofdstukken.some((h) => staatVan(h, app.voortgang) === "nieuw");
  const tab = (naam: ModusTab, tekst: string, actie: () => void, ...extra: (Node | null)[]) =>
    naam === actief
      ? el("button", { class: "modus-tab", type: "button", "aria-current": "page" }, tekst, ...extra)
      : el("button", { class: "modus-tab", type: "button", onclick: actie }, tekst, ...extra);
  return el(
    "nav",
    { class: "modus-tabs", "aria-label": t("start.tabs") },
    tab("lessen", t("start.tabLessen"), () => app.naarStart()),
    metOefenen ? tab("oefenen", t("start.tabOefenen"), () => app.naarOefenen()) : null,
    metVerhaal ? tab("verhaal", t("start.tabVerhaal"), () => app.naarVerhaal(), nieuw ? el("span", { class: "merkje-nieuw" }, t("verhaal.nieuw")) : null) : null,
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
