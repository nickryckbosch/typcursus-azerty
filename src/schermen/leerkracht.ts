// Leerkrachtscherm (verborgen, Ctrl+Shift+L): toetsenbordinstelling,
// voortgang per les, probleemtoetsen, lesfiches en voortgang wissen.

import type { App, Scherm } from "../app";
import { RUSTPUNTEN, lesNaam, t, type TekstSleutel } from "../content";
import { soortFout } from "../logica/foutsoort";
import { OEFENEN } from "../logica/instellingen";
import { foutAandeel, meestVerkeerd, overzichtPerToets } from "../logica/metingen";
import { wisVoortgang } from "../logica/opslag";
import { bolletjesDezeWeek, weekTelling } from "../logica/beurten";
import { nieuweVoortgang, verderZonder90, type LessenOpenen } from "../logica/voortgang";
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

export function leerkrachtScherm(app: App, wortel: HTMLElement): Scherm {
  const volgorde = app.lessen.map((l) => l.id);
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
          app.naarLeerkracht();
        },
      },
      t(tekst),
    );
  const dicteeLijsten = RUSTPUNTEN.map((rp) =>
    el(
      "details",
      { class: "dictee-lijst", "data-rustpunt": rp.nummer },
      el("summary", {}, t("leerkracht.dicteeLijstKop", { nummer: rp.nummer, les: rp.naLes })),
      el("ol", {}, ...rp.dictee.map((item) => el("li", {}, dicteeZin(item)))),
    ),
  );
  const dicteeSectie = el(
    "section",
    { class: "dictee-keuze" },
    el("h2", {}, t("leerkracht.dicteeTitel")),
    el("p", {}, t("leerkracht.dicteeUitleg")),
    el("div", { class: "knoppen" }, dicteeKeuze("app", "leerkracht.dicteeApp"), dicteeKeuze("juf", "leerkracht.dicteeJuf")),
    el("h3", {}, t("leerkracht.dicteeLijst")),
    el("p", { class: "klein" }, t("leerkracht.dicteeLijstUitleg")),
    ...dicteeLijsten,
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
  const stopShift = opShift(werkShiftTestBij);
  const shiftSectie = el(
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
          app.naarLeerkracht();
        },
      },
      t(tekst),
    );
  const codes = app.lessen.filter((l) => l.lescode).map((l) => `${lesNaam(l.id, true)}: ${l.lescode}`).join(", ");
  const openenSectie = el(
    "section",
    { class: "lessen-openen" },
    el("h2", {}, t("leerkracht.openenTitel")),
    el("p", {}, t("leerkracht.openenUitleg")),
    el("div", { class: "knoppen" }, openenKeuze("woord", "leerkracht.openenWoord"), openenKeuze("90", "leerkracht.openen90")),
    el("p", { class: "klein" }, t("leerkracht.openenCodes", { codes })),
  );

  const allesOpenKnop = el(
    "button",
    {
      class: "knop",
      type: "button",
      onclick: () => {
        v.allesOpen = !v.allesOpen;
        app.bewaar();
        app.naarLeerkracht();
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
        app.naarLeerkracht();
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
        app.naarLeerkracht();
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
        app.naarLeerkracht();
      },
    },
    t("leerkracht.wis"),
  );

  wortel.append(
    el(
      "div",
      { class: "scherm scherm-leerkracht" },
      kop(app, t("leerkracht.titel")),
      el(
        "main",
        {},
        el("p", {}, t("leerkracht.uitleg")),
        toetsenbordStatus,
        el("section", {}, el("h2", {}, t("leerkracht.voortgangTitel")), tabel(
          [t("leerkracht.kolLes"), t("leerkracht.kolAf"), t("leerkracht.kolPogingen"), t("leerkracht.kolBeste"), t("leerkracht.kolSterren"), t("leerkracht.kolSnelheid")],
          lesRijen,
        ), el("p", { class: "klein" }, t("leerkracht.snelheidUitleg")), el("p", { class: "klein" }, t("leerkracht.geen90Uitleg"))),
        openenSectie,
        el("section", { class: "rustpunten-lk" }, el("h2", {}, t("leerkracht.rustpuntTitel")), el("p", {}, t("leerkracht.rustpuntUitleg")), ...rustpuntBlokken),
        reispasSectie,
        dicteeSectie,
        shiftSectie,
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
        el("section", {}, el("h2", {}, t("leerkracht.toetsenTitel")), toetsRijen.length === 0
          ? el("p", {}, t("leerkracht.geenToetsen"))
          : tabel(
              [t("leerkracht.kolToets"), t("leerkracht.kolAanslagen"), t("leerkracht.kolFouten"), t("leerkracht.kolFoutPct"), t("leerkracht.kolVerkeerd"), t("leerkracht.kolTijd"), t("leerkracht.kolPauzes")],
              toetsRijen,
            ),
          el("p", { class: "klein" }, t("leerkracht.toetsenUitleg"))),
        el("section", {}, el("h2", {}, t("leerkracht.fichesTitel")), ...fiches),
        el(
          "section",
          {},
          el("h2", {}, t("leerkracht.hulpTitel")),
          el("p", {}, t(v.instellingen.hulpPasNaFout ? "leerkracht.hulpNaFout" : "leerkracht.hulpAltijd")),
          hulpKnop,
        ),
        el("section", {}, el("h2", {}, t("leerkracht.testTitel")), el("p", {}, t("leerkracht.testUitleg")), allesOpenKnop),
        el(
          "section",
          { class: "proef-verhaal" },
          el("h2", {}, t("leerkracht.verhaalTitel")),
          el("p", {}, t("leerkracht.verhaalUitleg")),
          el("p", {}, el("strong", {}, t(v.instellingen.verhaalProef ? "leerkracht.verhaalStaatAan" : "leerkracht.verhaalStaatUit"))),
          verhaalKnop,
        ),
        el(
          "section",
          { class: "gevaar" },
          el("h2", {}, t("leerkracht.wisTitel")),
          el("p", {}, t("leerkracht.wisUitleg")),
          el("label", { for: "wis-bevestig" }, t("leerkracht.wisLabel")),
          " ",
          bevestig,
          " ",
          wisKnop,
          wisMelding,
        ),
      ),
    ),
  );
  return { opruimen: stopShift };
}
