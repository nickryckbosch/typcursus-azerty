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
//    het lied: de nieuwe noten staan naast de drie noten uit de wind en de
//    stukjes die het al had. Papier op: de machine slaapt verder, het kind mag
//    opnieuw proberen of verder lezen. Er gaat nooit iets verloren dat het kind al had.
//
// Tijdens het typen blijven het woord en het toetsenbord stil (K16). Na een juist
// woord verandert de stand (een noot erbij, wat meer kleur), en vliegt er een
// kort toverspoor van de nieuwe noot naar de opwindsleutel van de machine, als
// de plaats van die sleutel in de data staat (weergave/spoor.ts; projectdocument
// 47, R18). Het enige wat op een typscherm beweegt, en alleen hier. In de proef
// is er geen geluid.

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
  NOTEN_PER_STUKJE,
  NOTEN_VOORAF,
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
import { maakSleutel, maakSpoor, type Sleutel, type Spoor } from "../weergave/spoor";
import { notenbalk, papier as maakPapier, tandwielen } from "../weergave/verhaal";
import type { BlokFunctie } from "./context";
import { slotscherm } from "./oefenscherm";

const NIVEAU_LIJST: Niveau[] = [1, 2, 3];
const naamVan = (n: Niveau) => t(`machine.niveau${n}` as TekstSleutel);

/**
 * Het lied tot nu, op het slot (Nick, 1 december 2026): de drie noten uit de
 * wind, de stukjes die het kind al had, en ernaast de nieuwe noten van deze
 * machine in messing, de kleur van het toverspoor.
 */
function liedTotNu(stukjes: number): SVGSVGElement {
  const aantal = NOTEN_VOORAF + stukjes * NOTEN_PER_STUKJE;
  const balk = notenbalk(aantal, aantal, 0, 44).element;
  [...balk.querySelectorAll(".noot")].slice(-NOTEN_PER_STUKJE).forEach((noot) => noot.classList.add("is-nieuw"));
  return balk;
}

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
  /** stop een spoor dat nog vliegt (bij het slot of als het blok wisselt) */
  let stopSpoor: () => void = () => {};

  /**
   * De prent van de machine. grijs: 1 = helemaal grijs (ze slaapt), 0 = in kleur (wakker).
   * Staat de plaats van de opwindsleutel in de data, dan tekent de app hem erop (R18).
   */
  function prent(grijs: number): { figuur: HTMLElement; sleutel: Sleutel | null } {
    const beeld = machineprent(m!.prent, m!.naam);
    const sleutel = beeld && m!.sleutel ? maakSleutel() : null;
    if (sleutel && m!.sleutel) {
      sleutel.element.style.cssText = `left:${m!.sleutel.x}%;top:${m!.sleutel.y}%;width:${m!.sleutel.maat}%`;
    }
    const figuur = el(
      "figure",
      { class: beeld ? "machine-prent" : "machine-prent is-leeg", style: `--grijs:${grijs}` },
      beeld ?? null,
      sleutel?.element ?? null,
    );
    return { figuur, sleutel };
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
        el("div", { class: "machine-links" }, prent(al > 0 ? 0 : 1).figuur, el("p", { class: "machine-onderschrift" }, al > 0 ? m!.wakker : m!.slaapt)),
        el(
          "div",
          { class: "machine-rechts" },
          el("h2", { class: "machine-vraag" }, t("machine.hoeMoeilijk")),
          el("p", { class: "machine-uitleg" }, `${m!.uitleg} ${t("machine.regels")}`),
          el("div", { class: "niveaus" }, ...kaarten),
          // Wie de machine nu niet wil of kan wekken, leest toch verder: het verhaal
          // is voor iedereen (projectdocument 50). Klein en rustig, onder de keuze.
          el("button", { class: "knop knop-tweede machine-nietnu", type: "button", onclick: () => ctx.volgende() }, t("machine.nietNu")),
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

    const { figuur, sleutel } = prent(1);
    let spoor: Spoor | null = null;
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

    const kaart = el(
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
      );
    ctx.podium.append(kaart);
    // Het toverspoor (R18): de laag ligt over de kaart en vangt niets.
    if (sleutel) spoor = maakSpoor(kaart);
    stopSpoor = () => spoor?.stop();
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
      // Het toverspoor (R18): van de noot die er net bij kwam naar de opwindsleutel.
      // Het volgende woord staat er meteen: typen kan terwijl het spoor vliegt.
      const noot = noten.element.querySelectorAll(".noot")[beurt.woord - 1];
      if (!wakker) volgendWoord();
      if (spoor && sleutel && noot) {
        if (wakker) {
          // Het laatste woord: eerst het spoor, dan het slot. Er valt niets meer te typen.
          opToetsWekken = null;
          oefening = null;
          spoor.vlieg(noot, sleutel.element, () => {
            sleutel.draai();
            ctx.later(() => eindig(true), 500);
          });
        } else {
          spoor.vlieg(noot, sleutel.element, () => sleutel.draai());
        }
      } else if (wakker) eindig(true);
    };
  }

  // ---------- 3. het slot ----------

  function eindig(wakker: boolean): void {
    const niveau = beurt!.niveau;
    fase = "slot";
    opToetsWekken = null;
    stopSpoor();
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
      prent(wakker || wakkerOp(v, m!.id) > 0 ? 0 : 1).figuur,
      wakker
        ? el(
            "div",
            { class: "slot-stukje" },
            el("p", { class: "meter-kop" }, el("strong", {}, t("machine.stukje", { nummer: stukjes, totaal: STUKJES })), " ", tandwielen(niveau, 16)),
            el("div", { class: "meter-vak" }, liedTotNu(stukjes)),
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
    opruimen() {
      stopSpoor();
    },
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
