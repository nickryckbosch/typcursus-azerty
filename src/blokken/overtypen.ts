// Rustpunt, deel 3: overtypen zonder hulp (projectdocument 65, scherm 4). Drie
// zinnen. De typregel is die van de oefenregels (grijs wat gedaan is, de cursor
// met een streep, een stippelrand bij een fout), maar zonder schermtoetsenbord,
// zonder handen en zonder vingerkleur op de cursor.
//
// - Eerst lezen, dan starten (K28): de zinnen verschijnen pas na de knop Start.
// - Na drie missers op hetzelfde teken komt de hulpzin toch, op haar vaste
//   plek: een kind loopt nooit vast (thuisregel).
// - De app meet de nauwkeurigheid, het tempo en welke toetsen fout gingen, voor
//   de leerkracht. Het kind ziet geen cijfer.

import { t } from "../content";
import type { OvertypenBlok } from "../content/types";
import { vatSamen } from "../logica/metingen";
import { RUSTPUNT } from "../logica/rustpunt";
import { nieuweOefening, teltAlsTeken, typ, volgendTeken, woordenPerMinuut } from "../logica/typen";
import { el } from "../weergave/dom";
import { vinkje } from "../weergave/figuren";
import type { BlokFunctie } from "./context";
import { toon } from "./oefenscherm";
import { rustpuntKaart } from "./rustpuntkaart";

export const overtypen: BlokFunctie<OvertypenBlok> = (blok, ctx) => {
  const zinnen = blok.zinnen;
  const oefeningen = zinnen.map((z) => nieuweOefening(z));
  let r = 0;
  let gestart = false;
  let klaar = false;
  /** missers op het teken dat nu moet komen */
  let missers = 0;

  const kaart = rustpuntKaart(ctx, "blok-overtypen");
  const vorigeTekst = el("span", {});
  const vorige = el("p", { class: "regel-klaar onzichtbaar", "aria-hidden": "true" }, vinkje(), vorigeTekst);
  const huidige = el("div", { class: "typregel", "aria-hidden": "true" });
  const volgendeRegels = el("div", { class: "volgende-regels", "aria-hidden": "true" });
  const voorlezer = el("p", { class: "verborgen" });
  // Voor de start staan de regels er al (hun plaats ligt vast), maar onzichtbaar.
  const regels = el("div", { class: "overtyp-regels onzichtbaar" }, vorige, huidige, volgendeRegels, voorlezer);
  // De langste zin bepaalt de lettergrootte van de hele stap (stijl.css): zo staat elke zin op een regel
  // en verspringt er niets (rustpunt 2: 31 tekens; rustpunt 4: 39 tekens, met een komma en een punt).
  regels.style.setProperty("--tekens", String(Math.max(...zinnen.map((z) => z.length))));
  kaart.veld.append(regels);
  kaart.zetOpdracht(blok.tekst ?? "");
  kaart.voortgang.zetBalk(0, zinnen.length);
  kaart.toonKnop("start", start);

  function tekenRegel(): void {
    const oef = oefeningen[r];
    huidige.replaceChildren(
      ...[...oef.doel].map((teken, i) =>
        el("span", { class: ["teken", teken === " " ? "is-spatie" : "", i < oef.positie ? "gedaan" : "", i === oef.positie ? "cursor" : ""].join(" ") }, teken === " " ? " " : teken),
      ),
    );
    toon(vorige, r > 0);
    vorigeTekst.textContent = r > 0 ? zinnen[r - 1] : " ";
    // Altijd twee regels hoog, ook als er geen volgende regels meer zijn: zo verspringt er niets.
    volgendeRegels.replaceChildren(...[1, 2].map((n) => el("div", {}, zinnen[r + n] ?? " ")));
    kaart.voortgang.zetBalk(r, zinnen.length);
    voorlezer.textContent = oef.doel;
  }

  function start(): void {
    if (gestart) return;
    gestart = true;
    kaart.verbergKnop();
    kaart.zetOpdracht(t("overtypen.opdracht"), false);
    toon(regels);
    tekenRegel();
  }

  function rondAf(): void {
    klaar = true;
    kaart.zetHulp(null);
    const nauwkeurigheid = ctx.bewaarPoging(oefeningen);
    const poging = vatSamen(oefeningen, { les: ctx.les.id, blok: "rustpunt" });
    const tekens = oefeningen.reduce((som, o) => som + o.doel.length, 0);
    const duur = oefeningen.reduce((som, o) => som + ((o.eindTijd ?? 0) - (o.startTijd ?? 0)), 0);
    const fouten: Record<string, number> = {};
    for (const [teken, m] of Object.entries(poging.toetsen)) if (m.fouten > 0) fouten[teken] = m.fouten;
    (ctx.sessie.rustpunt ??= {}).overtypen = { nauwkeurigheid, wpm: Math.round(woordenPerMinuut(tekens, duur) * 10) / 10, fouten };
    ctx.volgende();
  }

  return {
    opToets(e) {
      if (klaar) return;
      if (!gestart) {
        if (e.key === "Enter" && !e.repeat) start();
        return;
      }
      if (!teltAlsTeken(e)) return;
      const oef = oefeningen[r];
      // Een spatie voor de eerste letter van een regel telt niet (zoals bij de oefenregels).
      if (e.key === " " && oef.aanslagen.length === 0 && volgendTeken(oef) !== " ") return;
      const { juist, klaar: regelKlaar } = typ(oef, e.key, performance.now());
      if (!juist) {
        missers++;
        // Een stippelrand rond het teken dat moet komen; er wordt niets rood (K16).
        huidige.children[oef.positie]?.classList.add("fout");
        if (missers >= RUSTPUNT.hulpNaOvertypen) kaart.zetHulp(volgendTeken(oef));
        return;
      }
      missers = 0;
      kaart.zetHulp(null);
      if (!regelKlaar) {
        const vorig = huidige.children[oef.positie - 1];
        if (vorig) vorig.className = `teken gedaan ${vorig.classList.contains("is-spatie") ? "is-spatie" : ""}`;
        const nu = huidige.children[oef.positie];
        const teken = volgendTeken(oef);
        if (nu && teken !== null) nu.className = `teken ${teken === " " ? "is-spatie" : ""} cursor`;
        return;
      }
      if (r + 1 < zinnen.length) {
        r++;
        tekenRegel();
      } else rondAf();
    },
  };
};
