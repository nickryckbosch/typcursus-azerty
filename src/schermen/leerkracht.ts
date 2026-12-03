// Leerkrachtscherm (verborgen, Ctrl+Shift+L), in drie tabbladen
// (projectdocumenten 73 en 74; docs/beslissingen.md, 52):
//
// 1. Dit toestel (het scherm opent hier): een tabel met per les de tijd, het
//    tempo, juist getypt en de pogingen, met de naam van het kind en de datum
//    erboven. Bedoeld om er per Chromebook een foto van te nemen. Achter "Meer
//    cijfers": de voortgang per les, de tijd per stap, extra oefenen deze week,
//    de metingen per toets en de tellingen voor Shift.
// 2. Lessen: de lessen in groepen (een groep loopt tot en met een rustpunt),
//    per les het woord en de stand, de fiche achter een knop, en elk rustpunt
//    als rij op zijn plek, met zijn resultaten, de dicteekeuze en de
//    voorleeslijst (bij het laatste rustpunt ook de reispas).
// 3. Instellingen: hoe de volgende les opent, de andere schakelaars, het
//    toetsenbord van dit toestel, en apart onder "Opgelet": voortgang wissen.
//
// Elk tabblad past op 1366 x 768: de pagina zelf schuift niet, alleen het vak
// van het tabblad als er iets openklapt. Alle onderdelen staan altijd in de
// pagina; wat niet bij het gekozen tabblad hoort, is verborgen (hidden). Het
// scherm tekent zichzelf opnieuw na een keuze, en onthoudt het tabblad tot het
// sluit. Geen knop krijgt vanzelf de focus.

import type { App, Scherm } from "../app";
import { RUSTPUNTEN, lesNaam, t, type TekstSleutel } from "../content";
import { soortFout } from "../logica/foutsoort";
import { OEFENEN } from "../logica/instellingen";
import { foutAandeel, meestVerkeerd, overzichtPerToets } from "../logica/metingen";
import { wisVoortgang } from "../logica/opslag";
import { bolletjesDezeWeek, weekTelling } from "../logica/beurten";
import { isLesOpen, nieuweVoortgang, verderZonder90, type LessenOpenen } from "../logica/voortgang";
import { minSec, tijdenVan } from "../logica/tijden";
import type { DicteeDoor } from "../logica/rustpunt";
import { toetsVoorTeken } from "../logica/indeling";
import { opShift, shiftGezien } from "../logica/shift";
import { dicteeZin } from "../blokken/dictee";
import { lettersInZin } from "../blokken/rustpunt-slot";
import { titelVan } from "../blokken";
import { el } from "../weergave/dom";
import { kop } from "../weergave/kop";
import { tekenTonen } from "../weergave/tekens";
import { tekenInZin } from "../weergave/hulpzin";
import { drukReispasAf, reispasKaart } from "../weergave/reispas";
import { reispasDatum } from "../logica/reispas";

/** 0.5 wordt "0,5" (een komma, zoals in het Nederlands). */
function kommagetal(x: number): string {
  return String(Math.round(x * 10) / 10).replace(".", ",");
}

function procent(x: number | null): string {
  return x === null ? "-" : `${Math.round(x * 100)}%`;
}

export type LeerkrachtTab = "toestel" | "lessen" | "instellingen";
const TABS: LeerkrachtTab[] = ["toestel", "lessen", "instellingen"];

/** Tekens per minuut uit woorden per minuut: een woord telt als vijf tekens (logica/typen.ts). */
export function tekensPerMinuut(wpm: number): number {
  return Math.round(wpm * 5);
}

/** De groepen van het tabblad Lessen: elke groep loopt tot en met de les voor een rustpunt. */
export function lesGroepen(lesIds: number[], naLessen: number[]): number[][] {
  const groepen: number[][] = [[]];
  for (const id of lesIds) {
    groepen[groepen.length - 1].push(id);
    if (naLessen.includes(id) && id !== lesIds[lesIds.length - 1]) groepen.push([]);
  }
  return groepen.filter((g) => g.length > 0);
}

export function leerkrachtScherm(app: App, wortel: HTMLElement): Scherm {
  const volgorde = app.lessen.map((l) => l.id);
  const GROEPEN = lesGroepen(volgorde, RUSTPUNTEN.map((r) => r.naLes));
  // Wat het scherm onthoudt tot het sluit: het tabblad, de groep lessen, wat openstaat.
  const eersteOpen = app.lessen.find((l) => !app.voortgang.lessen[String(l.id)]?.afgewerkt) ?? app.lessen[app.lessen.length - 1];
  const staat: { tab: LeerkrachtTab; groep: number; open: string | null; meer: boolean } = {
    tab: "toestel",
    groep: Math.max(0, GROEPEN.findIndex((g) => g.includes(eersteOpen.id))),
    open: null,
    meer: false,
  };
  let stopShift: () => void = () => {};

  /** Teken het scherm opnieuw, na een keuze. Het tabblad en wat openstaat, blijven. */
  function herteken(): void {
    stopShift();
    const schuif = wortel.querySelector(".lk-paneel:not([hidden])")?.scrollTop ?? 0;
    wortel.replaceChildren(bouw());
    const paneel = wortel.querySelector<HTMLElement>(".lk-paneel:not([hidden])");
    if (paneel) paneel.scrollTop = schuif;
  }

  function bouw(): HTMLElement {
  const v = app.voortgang;

  const toetsenbordStatus = el(
    "section",
    {},
    el("h2", {}, t("leerkracht.toetsenbordTitel")),
    el("p", {}, t(`leerkracht.toetsenbord.${v.toetsenbord}`)),
    el("p", {}, t("leerkracht.toetsenbordInstellen")),
  );

  const lesRijen = app.lessen.map((les) => {
    const lv = v.lessen[String(les.id)];
    const snelheid = lv && lv.snelheden.length > 0 ? lv.snelheden[lv.snelheden.length - 1].toFixed(1) : "-";
    return el(
      "tr",
      {},
      el("td", {}, lesNaam(les.id)),
      el(
        "td",
        {},
        lv?.afgewerkt ? t("leerkracht.ja") : t("leerkracht.nee"),
        verderZonder90(v, les.id, volgorde) ? el("span", { class: "merk-geen90" }, t("leerkracht.geen90")) : null,
      ),
      el("td", {}, String(lv?.pogingen ?? 0)),
      el("td", {}, procent(lv?.besteNauwkeurigheid ?? null)),
      el("td", {}, String(lv?.sterren ?? 0)),
      el("td", {}, snelheid),
    );
  });

  // Metingen per toets (projectdocument 12). Alleen voor de leerkracht: het kind ziet dit nooit.
  const toetsRijen = Object.entries(overzichtPerToets(v))
    .sort(([, a], [, b]) => foutAandeel(b) - foutAandeel(a) || b.aantal - a.aantal)
    .map(([teken, s]) => {
      const vaakst = meestVerkeerd(s.verkeerd);
      let verkeerd = "-";
      if (vaakst) {
        const soort = soortFout(teken, vaakst.toets);
        verkeerd = t("leerkracht.verkeerd", { toets: tekenTonen(vaakst.toets), aantal: vaakst.aantal });
        if (soort !== "ander") verkeerd += ` (${t(`leerkracht.fout.${soort}` as TekstSleutel)})`;
      }
      return el(
        "tr",
        {},
        el("td", {}, tekenTonen(teken)),
        el("td", {}, String(s.aantal)),
        el("td", {}, String(s.fouten)),
        el("td", {}, procent(foutAandeel(s))),
        el("td", {}, verkeerd),
        el("td", {}, s.tijdMediaanMs === null ? "-" : `${s.tijdMediaanMs} ms`),
        el("td", {}, String(s.langePauzes)),
      );
    });

  // Tijd per les (src/logica/tijden.ts): de laatste doorloop van elke les, met de
  // actieve tijd per stap naast de geplande tijd uit de lesdata. Een tabel, zodat
  // de leerkracht er een foto van kan nemen.
  const stappenMax = Math.max(0, ...app.lessen.map((les) => les.online.filter((b) => b.type !== "afsluiter").length));
  const tijdRijen = app.lessen.map((les) => {
    const metingen = tijdenVan(v, les.id, false);
    const laatste = metingen[metingen.length - 1];
    const extraMetingen = tijdenVan(v, les.id, true);
    const extraLaatste = extraMetingen[extraMetingen.length - 1];
    const gepland = les.online.reduce((som, b) => som + b.duurMinuten, 0);
    const stappen = laatste ? laatste.blokken.filter((b) => b.type !== "afsluiter") : [];
    const lesCel = el("td", {}, lesNaam(les.id));
    if (laatste && laatste.vanafBlok > 0) lesCel.append(el("br"), el("span", { class: "klein" }, t("leerkracht.tijdVanaf", { nummer: laatste.vanafBlok + 1 })));
    // De stand toen de tijd gemeten werd (projectdocument 34): zo zijn de tijden van kinderen die mochten doorwerken apart te lezen.
    if (laatste?.openen) lesCel.append(el("br"), el("span", { class: "klein tijd-stand" }, t(laatste.openen === "90" ? "leerkracht.tijdStand90" : "leerkracht.tijdStandWoord")));
    return el(
      "tr",
      {},
      lesCel,
      el("td", {}, String(metingen.length)),
      el("td", {}, laatste ? minSec(laatste.actiefMs) : "-"),
      el("td", {}, laatste ? minSec(laatste.stilMs) : "-"),
      el("td", {}, t("leerkracht.tijdMinuten", { minuten: kommagetal(gepland) })),
      ...Array.from({ length: stappenMax }, (_, i) => {
        const b = stappen[i];
        if (!b) return el("td", {}, laatste && i < les.online.length - 1 ? "-" : "");
        return el(
          "td",
          { title: b.titel },
          laatste && i < laatste.vanafBlok ? "-" : minSec(b.actiefMs),
          el("br"),
          el("span", { class: "klein" }, t("leerkracht.tijdMinuten", { minuten: kommagetal(b.geplandMin) })),
        );
      }),
      el(
        "td",
        {},
        extraLaatste ? minSec(extraLaatste.actiefMs) : "-",
        ...(extraLaatste ? [el("br"), el("span", { class: "klein" }, t("leerkracht.tijdKeer", { aantal: extraMetingen.length }))] : []),
      ),
    );
  });
  // Welke stap is welke? Een regel per groep lessen na elkaar met dezelfde opbouw
  // (les 0; les 1 tot 5). Verschilt de titel van een stap binnen de groep (het spel,
  // de intro), dan staat er de soort stap in plaats van de titel.
  const stappenVan = (les: (typeof app.lessen)[number]) => les.online.filter((b) => b.type !== "afsluiter");
  const groepen: (typeof app.lessen)[] = [];
  for (const les of app.lessen) {
    const vorige = groepen[groepen.length - 1];
    const opbouw = (l: (typeof app.lessen)[number]) => l.online.map((b) => b.type).join(",");
    if (vorige && opbouw(vorige[0]) === opbouw(les)) vorige.push(les);
    else groepen.push([les]);
  }
  const tijdLegende = groepen.map((groep) => {
    const titels = stappenVan(groep[0]).map((b, i) => {
      const allemaalGelijk = groep.every((l) => titelVan(stappenVan(l)[i]) === titelVan(b));
      const naam = allemaalGelijk ? titelVan(b) : t(`leerkracht.stapSoort.${b.type}` as TekstSleutel);
      return `${i + 1} ${naam}`;
    });
    const lessen = groep.length === 1 ? lesNaam(groep[0].id) : t("leerkracht.tijdLessen", { van: groep[0].id, tot: groep[groep.length - 1].id });
    return el("p", { class: "klein" }, t("leerkracht.tijdStappen", { les: lessen, stappen: titels.join(", ") }));
  });

  // Extra oefenen deze week (docs/beslissingen.md, punt 26): een regel voor de
  // oefenpagina en een voor "Extra" bij een les. Klein gehouden; de echte
  // leerkrachtpagina komt later (projectdocument 36).
  const oefenRijen = ([false, true] as const).map((extra) => {
    const telling = weekTelling(v, extra);
    return el(
      "tr",
      {},
      el("td", {}, t(extra ? "leerkracht.oefenExtra" : "leerkracht.oefenPagina")),
      el("td", {}, String(telling.af)),
      el("td", {}, String(telling.gestopt)),
      el("td", {}, minSec(telling.actiefMs)),
    );
  });

  const tabel = (koppen: string[], rijen: HTMLElement[]) =>
    el("table", {}, el("thead", {}, el("tr", {}, ...koppen.map((k) => el("th", { scope: "col" }, k)))), el("tbody", {}, ...rijen));

  // Lesfiches: het klassikale deel van elke les, uit dezelfde JSON.
  const fiches = app.lessen.map((les) =>
    el(
      "details",
      { class: "lesfiche" },
      // Les 0 heeft geen eigen klassikale start (de oriëntatieles komt ervoor in de plaats): geen duur, geen lijst.
      el("summary", {}, `${lesNaam(les.id)}: ${les.titel}${les.klassikaal.stappen.length > 0 ? ` (${les.klassikaal.duurMinuten} min)` : ""}`),
      el("p", {}, les.klassikaal.materiaal),
      el(
        "ol",
        { ...(les.klassikaal.stappen.length === 0 ? { hidden: true } : {}) },
        ...les.klassikaal.stappen.map((s) =>
          el(
            "li",
            {},
            el("strong", {}, `${s.titel} (${s.duurMinuten} min)`),
            el("p", {}, el("em", {}, t("leerkracht.jij")), " ", s.leerkracht),
            el("p", {}, el("em", {}, t("leerkracht.kinderen")), " ", s.kinderen),
          ),
        ),
      ),
      el("p", {}, el("strong", {}, t("leerkracht.tip")), " ", les.tipLeerkracht),
    ),
  );

  // De rustpunten (projectdocumenten 65, 67 en 68): per rustpunt drie vakken in de
  // volgorde van het rustpunt, elk met een groot getal en de uitzonderingen
  // eronder, en een voorstel in een zin. Geen "geslaagd", geen drempel. Per
  // toestel, zoals alles op dit scherm; er wordt niets doorgestuurd.
  const rustpuntVak = (titel: string, getal: string, ...regels: (string | null)[]) =>
    el("div", { class: "rustpunt-lk-vak" }, el("h4", {}, titel), el("p", { class: "rustpunt-lk-getal" }, getal), ...regels.filter((r): r is string => r !== null).map((r) => el("p", { class: "klein" }, r)));
  const rustpuntBlokken = RUSTPUNTEN.map((rp) => {
    const r = v.rustpunten[String(rp.nummer)];
    const kop = el("h3", {}, t("leerkracht.rustpuntKop", { nummer: rp.nummer, les: rp.naLes }));
    if (!r) return el("div", { class: "rustpunt-lk", "data-rustpunt": rp.nummer }, kop, el("p", {}, t("leerkracht.rustpuntNogNiet")));
    const extra = r.letters.filter((m) => m.missers > 0).map((m) => tekenInZin(m.teken));
    const dicteeFout = r.dictee.filter((a) => !a.juist);
    const nogEens = r.dictee.reduce((som, a) => som + a.nogEens, 0);
    const o = r.overtypen;
    const foutToetsen = o ? Object.entries(o.fouten).sort(([, a], [, b]) => b - a).map(([teken, n]) => `${tekenInZin(tekenTonen(teken))} (${n})`) : [];
    return el(
      "div",
      { class: "rustpunt-lk", "data-rustpunt": rp.nummer },
      kop,
      el("p", { class: "klein" }, t("leerkracht.rustpuntKeer", { datum: r.datum.replace("T", " ").slice(0, 16), keer: r.keer })),
      el(
        "div",
        { class: "rustpunt-lk-vakken" },
        r.letters.length === 0
          ? rustpuntVak(t("leerkracht.rustpuntLetters"), "-", t("leerkracht.rustpuntGeenDeel"))
          : rustpuntVak(
              t("leerkracht.rustpuntLetters"),
              t("leerkracht.rustpuntLettersGetal", { juist: r.letters.length - extra.length, totaal: r.letters.length }),
              extra.length > 0 ? t("leerkracht.rustpuntExtra", { letters: extra.join(", ") }) : t("leerkracht.rustpuntExtraGeen"),
            ),
        r.dictee.length === 0
          ? rustpuntVak(t("leerkracht.rustpuntDictee"), "-", t("leerkracht.rustpuntGeenDeel"))
          : rustpuntVak(
              t("leerkracht.rustpuntDictee"),
              t("leerkracht.rustpuntDicteeGetal", { juist: r.dictee.length - dicteeFout.length, totaal: r.dictee.length }),
              ...(dicteeFout.length > 0 ? dicteeFout.map((a) => t("leerkracht.rustpuntDicteeFout", { gevraagd: a.gevraagd, getypt: a.getypt })) : [t("leerkracht.rustpuntDicteeGoed")]),
              r.dicteeDoor === "juf" ? t("leerkracht.rustpuntDoorJuf") : t("leerkracht.rustpuntNogEens", { aantal: nogEens }),
            ),
        o === null
          ? rustpuntVak(t("leerkracht.rustpuntOvertypen"), "-", t("leerkracht.rustpuntGeenDeel"))
          : rustpuntVak(
              t("leerkracht.rustpuntOvertypen"),
              t("leerkracht.rustpuntOvertypGetal", { procent: procent(o.nauwkeurigheid) }),
              t("leerkracht.rustpuntOvertypTempo", { wpm: kommagetal(o.wpm) }),
              foutToetsen.length > 0 ? t("leerkracht.rustpuntOvertypFout", { toetsen: foutToetsen.join(", ") }) : t("leerkracht.rustpuntOvertypGoed"),
              // Het laatste rustpunt: het doel van de cursus ernaast, zonder "geslaagd" (docs/beslissingen.md, 49).
              rp.reispas ? t("leerkracht.rustpuntDoel") : null,
            ),
      ),
      rp.reispas ? el("p", { class: "klein" }, t("leerkracht.rustpuntReispas")) : null,
      el("p", { class: "rustpunt-lk-voorstel" }, r.oefenen.length > 0 ? t(rp.reispas ? "leerkracht.rustpuntVoorstelLaatste" : "leerkracht.rustpuntVoorstel", { letters: lettersInZin(r.oefenen) }) : t("leerkracht.rustpuntVoorstelGeen")),
    );
  });

  // De reispas (docs/beslissingen.md, 49): de naam die het kind typte na rustpunt 4, en de knop om af te drukken.
  const pas = v.reispas;
  const reispasSectie = el(
    "section",
    { class: "reispas-lk" },
    el("h2", {}, t("leerkracht.reispasTitel")),
    el("p", {}, t("leerkracht.reispasUitleg")),
    ...(pas
      ? [
          el("p", {}, t("leerkracht.reispasVan", { naam: pas.naam, datum: reispasDatum(pas.datum) })),
          reispasKaart(pas),
          el("div", { class: "knoppen" }, el("button", { class: "knop knop-hoofd", type: "button", onclick: () => drukReispasAf(pas) }, t("leerkracht.reispasKnop"))),
        ]
      : [el("p", { class: "klein" }, t("leerkracht.reispasNogNiet"))]),
  );

  // Wie zegt het dictee van een rustpunt: de app (standaard) of de juf of meester.
  // Met de lijst om voor te lezen, per rustpunt, in de volgorde van de app.
  const dicteeKeuze = (stand: DicteeDoor, tekst: TekstSleutel) =>
    el(
      "button",
      {
        class: `knop ${v.instellingen.dictee === stand ? "knop-hoofd" : ""}`,
        type: "button",
        "aria-pressed": String(v.instellingen.dictee === stand),
        onclick: () => {
          v.instellingen.dictee = stand;
          app.bewaar();
          herteken();
        },
      },
      t(tekst),
    );
  /** De dicteekeuze met de voorleeslijst van een rustpunt: ze staat bij dat rustpunt, op het tabblad Lessen. */
  const dicteeVoor = (rp: (typeof RUSTPUNTEN)[number]) =>
    el(
      "section",
      { class: "dictee-keuze" },
      el("h4", {}, t("leerkracht.dicteeTitel")),
      el("p", { class: "klein" }, t("leerkracht.dicteeUitleg")),
      el("div", { class: "knoppen" }, dicteeKeuze("app", "leerkracht.dicteeApp"), dicteeKeuze("juf", "leerkracht.dicteeJuf")),
      el(
        "details",
        { class: "dictee-lijst", "data-rustpunt": rp.nummer, ...(v.instellingen.dictee === "juf" ? { open: true } : {}) },
        el("summary", {}, `${t("leerkracht.dicteeLijst")}: ${t("leerkracht.dicteeLijstKop", { nummer: rp.nummer, les: rp.naLes })}`),
        el("p", { class: "klein" }, t("leerkracht.dicteeLijstUitleg")),
        el("ol", {}, ...rp.dictee.map((item) => el("li", {}, dicteeZin(item)))),
      ),
    );

  // Shift (projectdocument 67, S10; docs/beslissingen.md, 48): drie tellingen
  // voor de leerkracht, en een testregel: ziet dit toestel welke Shift het is?
  const overzicht = overzichtPerToets(v);
  let shiftVergeten = 0;
  for (const [teken, m] of Object.entries(overzicht)) {
    const toets = toetsVoorTeken(teken);
    if (toets?.shift) shiftVergeten += m.verkeerd[toets.toets.basis] ?? 0;
  }
  const puntkomma = overzicht["."]?.verkeerd[";"] ?? 0;
  const shiftLinks = el("li", {});
  const shiftRechts = el("li", {});
  const shiftBesluit = el("p", { class: "shift-besluit" });
  function werkShiftTestBij(): void {
    const gezien = shiftGezien();
    const stand = (ja: boolean) => t(ja ? "leerkracht.shiftTestGezien" : "leerkracht.shiftTestNogNiet");
    shiftLinks.textContent = t("leerkracht.shiftTestLinks", { stand: stand(gezien.links) });
    shiftRechts.textContent = t("leerkracht.shiftTestRechts", { stand: stand(gezien.rechts) });
    shiftBesluit.textContent = t(gezien.links && gezien.rechts ? "leerkracht.shiftTestJa" : gezien.zonderKant ? "leerkracht.shiftTestNee" : "leerkracht.shiftTestWacht");
  }
  werkShiftTestBij();
  stopShift = opShift(werkShiftTestBij);
  // De tellingen horen bij de cijfers van het kind ("Meer cijfers"); de testregel hoort bij het toestel (Instellingen).
  const shiftTellingen = el(
    "section",
    { class: "shift-lk" },
    el("h2", {}, t("leerkracht.shiftTitel")),
    el("p", {}, t("leerkracht.shiftUitleg")),
    el(
      "ul",
      { class: "shift-tellingen" },
      el("li", {}, t("leerkracht.shiftMet", { aantal: v.shift.metShift })),
      el("li", {}, t("leerkracht.shiftZelfde", { aantal: v.shift.zelfdeHand })),
      el("li", {}, t("leerkracht.shiftVergeten", { aantal: shiftVergeten })),
      el("li", {}, t("leerkracht.shiftPuntkomma", { aantal: puntkomma })),
    ),
  );
  const shiftTest = el(
    "div",
    { class: "shift-lk shift-test-vak" },
    el("h3", {}, t("leerkracht.shiftTestTitel")),
    el("p", { class: "klein" }, t("leerkracht.shiftTestUitleg")),
    el("ul", { class: "shift-test" }, shiftLinks, shiftRechts),
    shiftBesluit,
  );

  // Hoe de lessen opengaan (projectdocument 34): met het woord van de leerkracht of bij 90%.
  const openenKeuze = (stand: LessenOpenen, tekst: TekstSleutel) =>
    el(
      "button",
      {
        class: `knop ${v.instellingen.lessenOpenen === stand ? "knop-hoofd" : ""}`,
        type: "button",
        "aria-pressed": String(v.instellingen.lessenOpenen === stand),
        onclick: () => {
          v.instellingen.lessenOpenen = stand;
          app.bewaar();
          herteken();
        },
      },
      t(tekst),
    );
  const codes = app.lessen.filter((l) => l.lescode).map((l) => `${lesNaam(l.id, true)}: ${l.lescode}`).join(", ");

  const allesOpenKnop = el(
    "button",
    {
      class: "knop",
      type: "button",
      onclick: () => {
        v.allesOpen = !v.allesOpen;
        app.bewaar();
        herteken();
      },
    },
    t(v.allesOpen ? "leerkracht.allesDicht" : "leerkracht.allesOpen"),
  );

  // Hulp op het schermtoetsenbord: altijd zichtbaar (standaard, K17) of pas na een fout.
  const hulpKnop = el(
    "button",
    {
      class: "knop",
      type: "button",
      onclick: () => {
        v.instellingen.hulpPasNaFout = !v.instellingen.hulpPasNaFout;
        app.bewaar();
        herteken();
      },
    },
    t(v.instellingen.hulpPasNaFout ? "leerkracht.hulpAltijdKnop" : "leerkracht.hulpNaFoutKnop"),
  );

  // De proef van het verhaal (projectdocument 39): uit tot de leerkracht ze aanzet.
  const verhaalKnop = el(
    "button",
    {
      class: "knop",
      type: "button",
      "aria-pressed": String(v.instellingen.verhaalProef),
      onclick: () => {
        v.instellingen.verhaalProef = !v.instellingen.verhaalProef;
        app.bewaar();
        herteken();
      },
    },
    t(v.instellingen.verhaalProef ? "leerkracht.verhaalUit" : "leerkracht.verhaalAan"),
  );

  const bevestig = el("input", { type: "text", id: "wis-bevestig", autocomplete: "off", class: "invoer" });
  const wisMelding = el("p", { "aria-live": "polite" });
  const wisKnop = el(
    "button",
    {
      class: "knop knop-gevaar",
      type: "button",
      onclick: () => {
        if (bevestig.value.trim().toLowerCase() !== t("leerkracht.wisWoord")) {
          wisMelding.textContent = t("leerkracht.wisTypEerst");
          bevestig.focus();
          return;
        }
        wisVoortgang();
        app.voortgang = nieuweVoortgang();
        app.bewaar();
        herteken();
      },
    },
    t("leerkracht.wis"),
  );

  // ---------------------------------------------------------------- tabblad 1: Dit toestel

  // De naam van het kind: bewaard op het toestel, zodat een foto zegt van wie ze is.
  // Nog geen naam getypt, maar wel een reispas: de naam van de reispas staat er al.
  const naamVeld = el("input", { type: "text", id: "lk-naam", class: "invoer lk-naam", autocomplete: "off", spellcheck: "false", maxlength: "30" });
  naamVeld.value = v.kindNaam || v.reispas?.naam || "";
  naamVeld.addEventListener("input", () => {
    v.kindNaam = naamVeld.value.trim();
    app.bewaar();
  });
  const vandaag = new Date().toLocaleDateString("nl-BE", { day: "numeric", month: "long", year: "numeric" });

  /** Een rij van de fototabel: tijd (laatste keer), tempo (laatste eindoefening), juist (beste), pogingen. Niet gedaan: leeg. */
  const fotoRij = (les: (typeof app.lessen)[number]) => {
    const lv = v.lessen[String(les.id)];
    const metingen = tijdenVan(v, les.id, false);
    const laatste = metingen[metingen.length - 1];
    const gedaan = laatste !== undefined || (lv !== undefined && (lv.pogingen > 0 || lv.afgewerkt));
    const tempo = lv && lv.snelheden.length > 0 ? String(tekensPerMinuut(lv.snelheden[lv.snelheden.length - 1])) : gedaan ? "–" : "";
    const juist = lv && lv.besteNauwkeurigheid !== null ? procent(lv.besteNauwkeurigheid) : gedaan ? "–" : "";
    return el(
      "tr",
      { "data-les": les.id },
      el("th", { scope: "row" }, lesNaam(les.id)),
      el("td", {}, laatste ? minSec(laatste.actiefMs) : gedaan ? "–" : ""),
      el("td", {}, tempo),
      el("td", {}, juist),
      el("td", {}, gedaan ? String(lv?.pogingen ?? 0) : ""),
    );
  };
  const helft = Math.ceil(app.lessen.length / 2);
  const fotoTabel = (lessen: typeof app.lessen) =>
    el(
      "table",
      { class: "lk-foto-tabel" },
      el("thead", {}, el("tr", {}, ...["leerkracht.kolLes", "leerkracht.fotoTijd", "leerkracht.fotoTempo", "leerkracht.fotoJuist", "leerkracht.fotoPogingen"].map((k) => el("th", { scope: "col" }, t(k as TekstSleutel))))),
      el("tbody", {}, ...lessen.map(fotoRij)),
    );

  const meerKnop = el(
    "button",
    {
      class: "knop",
      type: "button",
      "aria-expanded": String(staat.meer),
      onclick: () => {
        staat.meer = !staat.meer;
        herteken();
      },
    },
    t(staat.meer ? "leerkracht.terugTabel" : "leerkracht.meerCijfers"),
  );

  const meerCijfers = el(
    "div",
    { class: "lk-meer", ...(staat.meer ? {} : { hidden: true }) },
    el("section", {}, el("h2", {}, t("leerkracht.voortgangTitel")), tabel(
      [t("leerkracht.kolLes"), t("leerkracht.kolAf"), t("leerkracht.kolPogingen"), t("leerkracht.kolBeste"), t("leerkracht.kolSterren"), t("leerkracht.kolSnelheid")],
      lesRijen,
    ), el("p", { class: "klein" }, t("leerkracht.snelheidUitleg")), el("p", { class: "klein" }, t("leerkracht.geen90Uitleg"))),
    el(
      "section",
      {},
      el("h2", {}, t("leerkracht.tijdTitel")),
      el(
        "div",
        { class: "tabel-scroll" },
        tabel(
          [
            t("leerkracht.kolLes"),
            t("leerkracht.kolGemeten"),
            t("leerkracht.kolActief"),
            t("leerkracht.kolStil"),
            t("leerkracht.kolGepland"),
            ...Array.from({ length: stappenMax }, (_, i) => t("leerkracht.kolStap", { nummer: i + 1 })),
            t("leerkracht.kolExtra"),
          ],
          tijdRijen,
        ),
      ),
      ...tijdLegende,
      el("p", { class: "klein" }, t("leerkracht.tijdUitleg")),
      el("p", { class: "klein" }, t("leerkracht.tijdStandUitleg")),
    ),
    el(
      "section",
      { class: "oefenen-week" },
      el("h2", {}, t("leerkracht.oefenTitel")),
      tabel([t("leerkracht.kolWaar"), t("leerkracht.kolBeurtenAf"), t("leerkracht.kolBeurtenGestopt"), t("leerkracht.kolOefenMinuten")], oefenRijen),
      el("p", {}, `${t("leerkracht.kolBolletjes")}: ${t("oefenen.weekTeller", { aantal: bolletjesDezeWeek(v), totaal: OEFENEN.bolletjes })}`),
      el("p", { class: "klein" }, t("leerkracht.oefenUitleg")),
    ),
    el("section", { class: "toetsen-lk" }, el("h2", {}, t("leerkracht.toetsenTitel")), toetsRijen.length === 0
      ? el("p", {}, t("leerkracht.geenToetsen"))
      : tabel(
          [t("leerkracht.kolToets"), t("leerkracht.kolAanslagen"), t("leerkracht.kolFouten"), t("leerkracht.kolFoutPct"), t("leerkracht.kolVerkeerd"), t("leerkracht.kolTijd"), t("leerkracht.kolPauzes")],
          toetsRijen,
        ),
      el("p", { class: "klein" }, t("leerkracht.toetsenUitleg"))),
    shiftTellingen,
  );

  const tabToestel = el(
    "div",
    { class: "lk-toestel" },
    el(
      "div",
      { class: "lk-toestel-kop" },
      el("h2", {}, t(staat.meer ? "leerkracht.meerCijfers" : "leerkracht.toestelTitel")),
      el("label", { class: "lk-naam-label", for: "lk-naam" }, t("leerkracht.naamLabel")),
      naamVeld,
      el("span", { class: "lk-datum" }, vandaag),
      meerKnop,
    ),
    el(
      "div",
      { class: "lk-foto", ...(staat.meer ? { hidden: true } : {}) },
      el("div", { class: "lk-foto-kolommen" }, fotoTabel(app.lessen.slice(0, helft)), fotoTabel(app.lessen.slice(helft))),
      el("p", { class: "klein lk-foto-uitleg" }, t("leerkracht.fotoUitleg")),
    ),
    meerCijfers,
  );

  // ---------------------------------------------------------------- tabblad 2: Lessen

  const lesMet = (id: number) => app.lessen.find((l) => l.id === id)!;
  const groepNaam = (g: number[]) => (g[0] === 0 ? t("leerkracht.groepStart", { tot: g[g.length - 1] }) : t("leerkracht.groep", { van: g[0], tot: g[g.length - 1] }));
  const groepKnoppen = GROEPEN.map((g, i) =>
    el(
      "button",
      {
        class: `knop ${staat.groep === i ? "knop-hoofd" : ""}`,
        type: "button",
        "aria-pressed": String(staat.groep === i),
        onclick: () => {
          staat.groep = i;
          staat.open = null;
          herteken();
        },
      },
      groepNaam(g),
    ),
  );
  /** Klapt een rij open of dicht: er staat hoogstens een ding open. */
  // De knop Fiche toont de fiche meteen open: geen tweede klik op het driehoekje.
  const ficheOpen = (fiche: HTMLElement | undefined, open: boolean) => {
    if (fiche instanceof HTMLDetailsElement) fiche.open = open;
    return fiche ?? null;
  };
  const klapKnop = (sleutel: string, open: TekstSleutel, dicht: TekstSleutel) =>
    el(
      "button",
      {
        class: "knop knop-klein",
        type: "button",
        "aria-expanded": String(staat.open === sleutel),
        onclick: () => {
          staat.open = staat.open === sleutel ? null : sleutel;
          herteken();
        },
      },
      t(staat.open === sleutel ? dicht : open),
    );
  const standVan = (les: (typeof app.lessen)[number]): "klaar" | "nu" | "open" | "dicht" => {
    if (v.lessen[String(les.id)]?.afgewerkt) return "klaar";
    if (!isLesOpen(v, les.id, volgorde)) return "dicht";
    return les.id === (app.lessen.find((l) => !v.lessen[String(l.id)]?.afgewerkt)?.id ?? -1) ? "nu" : "open";
  };
  const lesGroepRijen = GROEPEN.map((g, i) => {
    const rijen: HTMLElement[] = [];
    for (const id of g) {
      const les = lesMet(id);
      const stand = standVan(les);
      const sleutel = `fiche-${id}`;
      rijen.push(
        el(
          "div",
          { class: "lk-les-rij", "data-les": id },
          el("span", { class: "lk-les-naam" }, lesNaam(id)),
          el("span", { class: "lk-les-titel" }, les.titel),
          el("span", { class: "lk-les-woord" }, les.lescode ? el("strong", {}, les.lescode) : t("leerkracht.geenWoord")),
          el(
            "span",
            { class: "lk-les-stand" },
            el("span", { class: `lk-stand is-${stand}` }, t(`leerkracht.stand.${stand}` as TekstSleutel)),
            verderZonder90(v, id, volgorde) ? el("span", { class: "merk-geen90" }, t("leerkracht.geen90")) : null,
          ),
          klapKnop(sleutel, "leerkracht.fiche", "leerkracht.ficheSluit"),
        ),
        el("div", { class: "lk-open", ...(staat.open === sleutel ? {} : { hidden: true }) }, ficheOpen(fiches[app.lessen.indexOf(les)], staat.open === sleutel)),
      );
    }
    // Het rustpunt staat op zijn plek in de reeks: na de laatste les van de groep.
    const rp = RUSTPUNTEN.find((r) => r.naLes === g[g.length - 1]);
    if (rp) {
      const sleutel = `rustpunt-${rp.nummer}`;
      const gedaan = v.rustpunten[String(rp.nummer)] !== undefined;
      rijen.push(
        el(
          "div",
          { class: "lk-les-rij lk-rustpunt-rij", "data-rustpunt-rij": rp.nummer },
          el("span", { class: "lk-les-naam" }, t("leerkracht.rustpuntRij", { nummer: rp.nummer })),
          el("span", { class: "lk-les-titel" }, t("leerkracht.rustpuntRijTitel")),
          el("span", { class: "lk-les-woord" }, ""),
          el("span", { class: "lk-les-stand" }, el("span", { class: `lk-stand is-${gedaan ? "klaar" : "dicht"}` }, t(gedaan ? "leerkracht.rustpuntGedaan" : "leerkracht.rustpuntKomt"))),
          klapKnop(sleutel, "leerkracht.bekijk", "leerkracht.verberg"),
        ),
        el(
          "div",
          { class: "lk-open lk-rustpunt-open", ...(staat.open === sleutel ? {} : { hidden: true }) },
          rustpuntBlokken[RUSTPUNTEN.indexOf(rp)],
          dicteeVoor(rp),
          rp.reispas ? reispasSectie : null,
        ),
      );
    }
    return el("div", { class: "lk-les-groep", "data-groep": i, ...(staat.groep === i ? {} : { hidden: true }) }, ...rijen);
  });
  const tabLessen = el(
    "div",
    { class: "lk-lessen rustpunten-lk" },
    el("div", { class: "lk-groepen" }, ...groepKnoppen),
    el("div", { class: "lk-les-rij lk-les-kop", "aria-hidden": "true" }, el("span", {}, t("leerkracht.kolLes")), el("span", {}, t("leerkracht.kolTitel")), el("span", {}, t("leerkracht.kolWoord")), el("span", {}, t("leerkracht.kolStand")), el("span", {}, "")),
    ...lesGroepRijen,
    el("p", { class: "klein" }, t("leerkracht.lessenUitleg")),
    el("p", { class: "klein" }, t("leerkracht.geen90Uitleg")),
  );

  // ---------------------------------------------------------------- tabblad 3: Instellingen

  const instRij = (klasse: string, titel: string, uitleg: (string | Node)[], ...knoppen: Node[]) =>
    el("div", { class: `lk-inst-rij ${klasse}` }, el("div", { class: "lk-inst-tekst" }, el("h3", {}, titel), ...uitleg.map((u) => (typeof u === "string" ? el("p", { class: "klein" }, u) : u))), el("div", { class: "knoppen" }, ...knoppen));
  const tabInstellingen = el(
    "div",
    { class: "lk-instellingen" },
    el(
      "section",
      { class: "lk-inst-links" },
      instRij(
        "lessen-openen",
        t("leerkracht.openenTitel"),
        [t("leerkracht.openenUitleg"), t("leerkracht.openenCodes", { codes })],
        openenKeuze("woord", "leerkracht.openenWoord"),
        openenKeuze("90", "leerkracht.openen90"),
      ),
      instRij("alles-open", t("leerkracht.testTitel"), [t("leerkracht.testUitleg")], allesOpenKnop),
      instRij(
        "proef-verhaal",
        t("leerkracht.verhaalTitel"),
        [t("leerkracht.verhaalUitleg"), el("p", { class: "klein" }, el("strong", {}, t(v.instellingen.verhaalProef ? "leerkracht.verhaalStaatAan" : "leerkracht.verhaalStaatUit")))],
        verhaalKnop,
      ),
      instRij("hulp-toetsenbord", t("leerkracht.hulpTitel"), [t(v.instellingen.hulpPasNaFout ? "leerkracht.hulpNaFout" : "leerkracht.hulpAltijd")], hulpKnop),
    ),
    el(
      "div",
      { class: "lk-inst-rechts" },
      el("section", { class: "lk-inst-toestel" }, toetsenbordStatus, shiftTest),
      el(
        "section",
        { class: "gevaar" },
        el("h2", {}, t("leerkracht.opgelet")),
        el("h3", {}, t("leerkracht.wisTitel")),
        el("p", { class: "klein" }, t("leerkracht.wisUitleg")),
        el("label", { for: "wis-bevestig" }, t("leerkracht.wisLabel")),
        " ",
        bevestig,
        " ",
        wisKnop,
        wisMelding,
      ),
    ),
  );

  // ---------------------------------------------------------------- het geheel

  const panelen: Record<LeerkrachtTab, HTMLElement> = { toestel: tabToestel, lessen: tabLessen, instellingen: tabInstellingen };
  // De tabbladen zijn echte knoppen: met de muis, en met Tab en Enter. Ze staan altijd op dezelfde plek.
  const tabKnoppen = TABS.map((tab) =>
    el(
      "button",
      {
        class: "tab lk-tab",
        type: "button",
        role: "tab",
        id: `lk-tab-${tab}`,
        "aria-selected": String(staat.tab === tab),
        "aria-controls": `lk-paneel-${tab}`,
        onclick: () => {
          if (staat.tab === tab) return;
          staat.tab = tab;
          herteken();
          wortel.querySelector<HTMLElement>(`#lk-tab-${tab}`)?.focus();
        },
      },
      t(`leerkracht.tab.${tab}` as TekstSleutel),
    ),
  );

  return el(
    "div",
    { class: "scherm scherm-leerkracht" },
    kop(app, t("leerkracht.titel")),
    el(
      "main",
      {},
      el("div", { class: "lk-balk" }, el("div", { class: "tabs lk-tabs", role: "tablist", "aria-label": t("leerkracht.titel") }, ...tabKnoppen), el("p", { class: "klein lk-uitleg" }, t("leerkracht.uitleg"))),
      ...TABS.map((tab) =>
        el("div", { class: "lk-paneel", role: "tabpanel", id: `lk-paneel-${tab}`, "aria-labelledby": `lk-tab-${tab}`, "data-tab": tab, ...(staat.tab === tab ? {} : { hidden: true }) }, panelen[tab]),
      ),
    ),
  );
  }

  wortel.append(bouw());
  return { opruimen: () => stopShift() };
}
