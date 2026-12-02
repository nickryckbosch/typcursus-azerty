// Rustpunt, deel 1: de lettercheck (projectdocument 65, scherm 2). Een grote
// letter op een kaart; het kind drukt die letter. Elke geleerde letter komt een
// keer, in een vaste volgorde (elke klas krijgt hetzelfde).
//
// - Geen schermtoetsenbord en geen handen: we kijken wat de vingers al kennen.
// - Fout: de kaart krijgt een stippelrand en de letter blijft staan. Er wordt
//   niets rood en er schudt niets (K16).
// - Na twee missers op dezelfde letter komt de hulpzin op haar vaste plek
//   ("Typ de m met je rechterpink."): een kind loopt nooit vast (thuisregel).
// - De app meet stil hoe lang het kind zoekt (RP3). Dat wordt bewaard voor de
//   leerkracht en nergens getoond.
// - Na de laatste letter staat er de knop Verder.

import { t } from "../content";
import type { LettercheckBlok } from "../content/types";
import { RUSTPUNT, type LetterMeting } from "../logica/rustpunt";
import { nieuweOefening, teltAlsTeken, typ, volgendTeken } from "../logica/typen";
import { el } from "../weergave/dom";
import { vinkje } from "../weergave/figuren";
import type { BlokFunctie } from "./context";
import { rustpuntKaart } from "./rustpuntkaart";

export const lettercheck: BlokFunctie<LettercheckBlok> = (blok, ctx) => {
  const kaart = rustpuntKaart(ctx, "blok-lettercheck");
  const oef = nieuweOefening(blok.letters.join(""));
  const letter = el("span", {});
  // De komma en de punt zijn klein: hun naam staat eronder in de kaart (rustpunt 4), zoals in les 15.
  const tekenNaam = el("small", { class: "grote-toets-naam" });
  const toets = el("div", { class: "grote-toets" }, letter, tekenNaam);
  /** Zitten er hoofdletters of leestekens bij (rustpunt 4)? Dan zegt de opdracht dat. */
  const metTekens = blok.letters.some((l) => !/^[a-z]$/.test(l));
  kaart.veld.append(toets);
  kaart.zetOpdracht(metTekens ? t("lettercheck.opdrachtTekens") : (blok.tekst ?? ""));

  const metingen: LetterMeting[] = [];
  let missers = 0;
  /** wanneer de kaart verscheen; null bij de eerste kaart (het kind leest eerst de opdracht) */
  let getoondOp: number | null = null;
  let klaar = false;

  function toonHuidig(): void {
    kaart.voortgang.zetBalk(oef.positie, blok.letters.length);
    toets.classList.remove("fout");
    kaart.zetHulp(null);
    const teken = volgendTeken(oef) ?? "";
    letter.textContent = teken;
    tekenNaam.textContent = teken === "," ? t("teken.komma") : teken === "." ? t("teken.punt") : "";
    // De letter verschijnt kort opnieuw (alleen doorzichtigheid): zo zie je dat de vorige toets telde.
    letter.classList.remove("verschijnt");
    void letter.offsetWidth;
    letter.classList.add("verschijnt");
  }
  toonHuidig();

  return {
    opToets(e) {
      if (klaar) {
        if (e.key === "Enter" && !e.repeat) ctx.volgende();
        return;
      }
      if (!teltAlsTeken(e)) return;
      const nu = performance.now();
      const verwacht = volgendTeken(oef);
      if (verwacht === null) return;
      const { juist, klaar: af } = typ(oef, e.key, nu);
      if (!juist) {
        missers++;
        toets.classList.add("fout");
        if (missers >= RUSTPUNT.hulpNaLetters) kaart.zetHulp(verwacht);
        return;
      }
      metingen.push({ teken: verwacht, missers, tijdMs: getoondOp === null ? null : Math.round(nu - getoondOp) });
      missers = 0;
      getoondOp = nu;
      if (!af) {
        toonHuidig();
        return;
      }
      klaar = true;
      (ctx.sessie.rustpunt ??= {}).letters = metingen;
      // De metingen per toets tellen mee voor "Mijn moeilijke letters"; voor de lessen telt er niets.
      ctx.bewaarPoging([oef]);
      kaart.voortgang.zetBalk(blok.letters.length, blok.letters.length);
      toets.classList.remove("fout");
      toets.classList.add("is-klaar");
      kaart.zetHulp(null);
      letter.replaceChildren(vinkje(64));
      tekenNaam.textContent = "";
      kaart.zetOpdracht(t(metTekens ? "lettercheck.klaarTekens" : "lettercheck.klaar"));
      kaart.toonKnop("verder", () => ctx.volgende());
    },
  };
};
