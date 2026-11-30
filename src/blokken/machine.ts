// Een machine wakker typen (projectdocument 31, R10 en R11; projectdocument 39, V9).
// Alleen in het verhaal, nooit in een les. Drie schermen na elkaar:
//
// 1. Hoe moeilijk? Het kind kiest zelf: een, twee of drie tandwielen. Er start
//    niets vanzelf (K28): eerst lezen, dan kiezen.
// 2. Wekken. Het woord staat groot in het midden, op dezelfde plek en in dezelfde
//    vorm als bij de oefenregels (K22). Links de machine: grijs, en met elk juist
//    woord komt er wat kleur terug. Onder het woord de noten van haar stukje van
//    het lied (een noot per juist woord) en de vellen papier (een vel per fout).
//    Elk juist woord windt de veer van de machine op (projectdocument 47, R17).
//    Er is geen klok: wat telt, is juist typen (K14).
// 3. Het slot. Wakker: de machine staat in kleur en het kind krijgt het stukje van
//    het lied. Papier op: de machine slaapt verder, het kind mag opnieuw
//    proberen. Er gaat nooit iets verloren dat het kind al had.
//
// Tijdens het typen beweegt er niets (K16): na een woord verandert alleen de
// stand (een noot erbij, wat meer kleur). In de proef is er geen geluid.

import { VERHAAL, t, type TekstSleutel } from "../content";
import type { MachineBlok } from "../content/types";
import { kleurVanVinger, toetsVoorTeken } from "../logica/indeling";
import { nieuweOefening, teltAlsTeken, typ, volgendTeken, type TypOefening } from "../logica/typen";
import {
  aantalStukjes,
  kostVel,
  machineVan,
  markeerWakker,
  nieuweBeurt,
  NIVEAUS,
  STUKJES,
  wakkerOp,
  woordenVoor,
  woordKlaar,
  type Niveau,
  type Wekbeurt,
} from "../logica/verhaal";
import { el } from "../weergave/dom";
import { vinkje } from "../weergave/figuren";
import { machineprent } from "../weergave/prenten";
import { notenbalk, papier as maakPapier, tandwielen } from "../weergave/verhaal";
import type { BlokFunctie } from "./context";
import { slotscherm } from "./oefenscherm";

const NIVEAU_LIJST: Niveau[] = [1, 2, 3];
const naamVan = (n: Niveau) => t(`machine.niveau${n}` as TekstSleutel);

function cursorKlasse(teken: string): string {
  const gevonden = toetsVoorTeken(teken);
  return gevonden ? `cursor kleur-${kleurVanVinger(gevonden.toets.vinger)}` : "cursor";
}

export const machine: BlokFunctie<MachineBlok> = (blok, ctx) => {
  const m = machineVan(VERHAAL, blok.machine);
  if (!m) {
    // Een machine die (nog) niet in verhaal.json staat: sla het spel over.
    ctx.later(() => ctx.volgende(), 0);
    return {};
  }
  const v = ctx.app.voortgang;
  let fase: "niveau" | "wekken" | "slot" = "niveau";
  let beurt: Wekbeurt | null = null;
  let oefening: TypOefening | null = null;
  let gedaan: TypOefening[] = [];
  /** op deze letter is al een fout gemaakt: ze kost maar een vel */
  let foutHier = false;
  let opToetsWekken: ((e: KeyboardEvent) => void) | null = null;

  /** De prent van de machine. grijs: 1 = helemaal grijs (ze slaapt), 0 = in kleur (wakker). */
  function prent(grijs: number): HTMLElement {
    const beeld = machineprent(m!.prent, m!.naam);
    return el("figure", { class: beeld ? "machine-prent" : "machine-prent is-leeg", style: `--grijs:${grijs}` }, beeld ?? null);
  }

  function leegPodium(): void {
    ctx.toonHulp(null);
    ctx.toetsenbord.toonEnter(false);
    ctx.podium.replaceChildren();
  }

  // ---------- 1. hoe moeilijk? ----------

  function toonNiveaus(): void {
    fase = "niveau";
    leegPodium();
    ctx.toonToetsenbord(false);
    const al = wakkerOp(v, m!.id);
    const kaarten = NIVEAU_LIJST.map((n) =>
      el(
        "button",
        { class: "niveau-kaart", type: "button", "data-niveau": n, onclick: () => start(n) },
        el(
          "span",
          { class: "niveau-kop" },
          el("strong", {}, naamVan(n)),
          el("span", { class: "toets-in-tekst", "aria-hidden": "true" }, t("toets.enter")),
        ),
        tandwielen(n, 30),
        el("span", { class: "niveau-uitleg" }, t(`machine.niveau${n}Uitleg` as TekstSleutel)),
        el("span", { class: `niveau-gewekt ${al >= n ? "" : "onzichtbaar"}` }, vinkje(14), t("machine.gewekt")),
      ),
    );
    ctx.podium.append(
      el(
        "section",
        { class: "blok kaart machine-blok machine-niveau" },
        el("div", { class: "machine-links" }, prent(al > 0 ? 0 : 1), el("p", { class: "machine-onderschrift" }, al > 0 ? m!.wakker : m!.slaapt)),
        el(
          "div",
          { class: "machine-rechts" },
          el("h2", { class: "machine-vraag" }, t("machine.hoeMoeilijk")),
          el("p", { class: "machine-uitleg" }, `${m!.uitleg} ${t("machine.regels")}`),
          el("div", { class: "niveaus" }, ...kaarten),
        ),
      ),
    );
    ctx.zeg(`${t("machine.hoeMoeilijk")} ${m!.uitleg} ${t("machine.regels")}`);
    // De focus komt pas na een korte tijd (zoals op een slotscherm): een Enter
    // die nog bij de strook hoorde, kiest zo geen niveau voor het kind het las.
    // Voorstel: het eerste niveau dat het kind nog niet haalde.
    const voorstel = Math.min(al + 1, 3);
    ctx.later(() => kaarten[voorstel - 1]?.focus(), 700);
  }

  // ---------- 2. wekken ----------

  function start(niveau: Niveau): void {
    const woorden = woordenVoor(niveau, ctx.app.lessen, ctx.les.id);
    if (woorden.length === 0) return ctx.volgende();
    fase = "wekken";
    beurt = nieuweBeurt(niveau, woorden);
    gedaan = [];
    foutHier = false;
    leegPodium();
    const regels = NIVEAUS[niveau];
    ctx.toonToetsenbord(regels.toetsenbord);
    (document.activeElement as HTMLElement | null)?.blur?.();

    const figuur = prent(1);
    const regel = el("div", { class: "typregel spel-regel", "aria-hidden": "true" });
    const voorlezer = el("p", { class: "verborgen" });
    const noten = notenbalk(regels.woorden, 0, 0, 62);
    const vellen = maakPapier(regels.vellen);
    const woordTeller = el("span", {});
    const velTeller = el("span", {});

    function tekenRegel(): void {
      const oef = oefening!;
      regel.replaceChildren(
        ...[...oef.doel].map((teken, i) =>
          el("span", { class: ["teken", i < oef.positie ? "gedaan" : "", i === oef.positie ? cursorKlasse(teken) : ""].filter(Boolean).join(" ") }, teken),
        ),
      );
      voorlezer.textContent = oef.doel;
      // Moeilijk heeft geen schermtoetsenbord, dus ook geen hulpzin.
      ctx.toonHulp(regels.toetsenbord && ctx.hulpAltijd ? volgendTeken(oef) : null);
    }

    function tekenStand(): void {
      const b = beurt!;
      noten.zet(b.woord);
      vellen.zet(b.vellen);
      figuur.style.setProperty("--grijs", String(1 - b.woord / b.woorden.length));
      woordTeller.textContent = t("machine.woorden", { nummer: b.woord, totaal: b.woorden.length });
      velTeller.textContent = t("machine.vellen", { nummer: b.vellen, totaal: regels.vellen });
    }

    function volgendWoord(): void {
      oefening = nieuweOefening(beurt!.woorden[beurt!.woord]);
      foutHier = false;
      tekenRegel();
    }

    ctx.podium.append(
      el(
        "section",
        { class: `blok kaart machine-blok machine-wek ${regels.toetsenbord ? "" : "zonder-bord"}` },
        el("div", { class: "machine-links" }, figuur),
        el(
          "div",
          { class: "machine-rechts" },
          el("p", { class: "wek-niveau" }, tandwielen(niveau, 18), naamVan(niveau)),
          el("p", { class: "opdracht-tekst" }, t("machine.typ")),
          regel,
          voorlezer,
          el(
            "div",
            { class: "wek-meters" },
            el("div", { class: "meter meter-stukje" }, el("p", { class: "meter-kop" }, el("strong", {}, m!.stukje), " · ", woordTeller), el("div", { class: "meter-vak" }, noten.element)),
            el("div", { class: "meter meter-papier" }, el("p", { class: "meter-kop" }, el("strong", {}, t("machine.papier")), " · ", velTeller), el("div", { class: "meter-vak" }, vellen.element)),
          ),
        ),
      ),
    );
    tekenStand();
    volgendWoord();
    ctx.zeg(t("machine.typ"));

    opToetsWekken = (e) => {
      if (!teltAlsTeken(e) || !oefening || !beurt) return;
      const oef = oefening;
      // Een spatie voor de eerste letter telt niet: wie uit gewoonte een spatie
      // typt na een woord, maakt geen fout (zelfde regel als bij de oefenregels).
      if (e.key === " " && oef.positie === 0) return;
      const { juist, klaar } = typ(oef, e.key, performance.now());
      if (!juist) {
        regel.querySelector(".cursor")?.classList.add("fout");
        if (regels.toetsenbord) ctx.toonFout(volgendTeken(oef), e.key);
        // Een letter kost hoogstens een vel, hoe vaak het kind er ook naast typt.
        if (!foutHier) {
          foutHier = true;
          const afgelopen = kostVel(beurt);
          tekenStand();
          if (afgelopen) {
            gedaan.push(oef);
            eindig(false);
          }
        }
        return;
      }
      foutHier = false;
      if (!klaar) {
        tekenRegel();
        return;
      }
      gedaan.push(oef);
      const wakker = woordKlaar(beurt);
      tekenStand();
      if (wakker) eindig(true);
      else volgendWoord();
    };
  }

  // ---------- 3. het slot ----------

  function eindig(wakker: boolean): void {
    const niveau = beurt!.niveau;
    fase = "slot";
    opToetsWekken = null;
    // De metingen per toets tellen mee, ook als het papier op was. De les verandert niet.
    if (gedaan.some((o) => o.aanslagen.length > 0)) ctx.bewaarPoging(gedaan);
    if (wakker) {
      markeerWakker(v, m!.id, niveau);
      ctx.app.bewaar();
    }
    leegPodium();
    const stukjes = aantalStukjes(v);
    const volgend = niveau < 3 ? ((niveau + 1) as Niveau) : null;
    const naast = el(
      "div",
      { class: "machine-slot" },
      prent(wakker || wakkerOp(v, m!.id) > 0 ? 0 : 1),
      wakker
        ? el(
            "div",
            { class: "slot-stukje" },
            el("p", { class: "meter-kop" }, el("strong", {}, t("machine.stukje", { nummer: stukjes, totaal: STUKJES })), " ", tandwielen(niveau, 16)),
            el("div", { class: "meter-vak" }, notenbalk(4, 4, (stukjes - 1) * 4, 62).element),
          )
        : null,
    );
    slotscherm(ctx, {
      figuren: wakker ? "trots" : "aanmoedigend",
      // Was ze al wakker (het kind probeerde een moeilijker niveau), dan slaapt ze niet opnieuw in.
      zin: wakker ? m!.slot : wakkerOp(v, m!.id) > 0 ? t("machine.papierOp") : m!.verloren,
      klasse: `machine-einde ${wakker ? "is-wakker" : "is-slaapt"}`,
      naast,
      knoppen: wakker
        ? [
            { tekst: t("knop.verder"), actie: () => ctx.volgende(), enter: true },
            ...(volgend ? [{ tekst: t("machine.nogEens", { niveau: naamVan(volgend).toLowerCase() }), actie: () => start(volgend) }] : []),
          ]
        : [
            { tekst: t("machine.opnieuw"), actie: () => start(niveau), enter: true },
            { tekst: t("machine.anderNiveau"), actie: () => toonNiveaus() },
            { tekst: t("machine.naarVerhaal"), actie: () => ctx.volgende() },
          ],
    });
  }

  toonNiveaus();

  return {
    opToets(e) {
      if (fase === "wekken") {
        opToetsWekken?.(e);
        return;
      }
      if (fase === "niveau" && (e.key === "ArrowRight" || e.key === "ArrowLeft")) {
        // Met de pijltjes naar een ander niveau; Enter kiest het.
        const kaarten = [...ctx.podium.querySelectorAll<HTMLButtonElement>(".niveau-kaart")];
        const nu = kaarten.indexOf(document.activeElement as HTMLButtonElement);
        const naar = Math.max(0, Math.min(kaarten.length - 1, (nu < 0 ? 0 : nu) + (e.key === "ArrowRight" ? 1 : -1)));
        kaarten[naar]?.focus();
        e.preventDefault();
      }
    },
  };
};
