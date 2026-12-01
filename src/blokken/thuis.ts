// Vingers thuis (les 0, stap 8; projectdocument 44 en 42). Het scherm van pull
// request 40, nu als eigen stap met een handeling: Fien en Jef staan in het
// midden, de getekende handen tonen alle vingers in kleur en op het
// schermtoetsenbord branden alle thuistoetsen (q s d f, j k l m) en de
// spatiebalk in de kleur van hun vinger. Het kind legt zijn vingers en drukt
// de spatiebalk. Daarna zeggen Fien en Jef de hele startzin (K5).
//
// - Alleen de spatiebalk telt. Een andere toets doet niets: de vingers liggen
//   op de toetsen, en wie er per ongeluk een indrukt, krijgt geen fout.
// - De knop Verder staat er van bij het begin (onzichtbaar): er verspringt
//   niets als hij verschijnt (K20).

import type { ThuisBlok } from "../content/types";
import { t } from "../content";
import { tekstMetToetsen } from "../weergave/tekst";
import { ALLE_VINGERS, THUISTOETSEN } from "./bultjes";
import type { BlokFunctie } from "./context";
import { slotscherm, startVerborgen, toon } from "./oefenscherm";

export const thuis: BlokFunctie<ThuisBlok> = (blok, ctx) => {
  let klaar = false;
  const scherm = slotscherm(ctx, {
    figuren: "duim",
    zin: blok.tekst ?? "",
    knoppen: [{ tekst: t("knop.verder"), actie: () => ctx.volgende(), enter: true }],
    toetsenbord: true,
    focus: false,
    klasse: "blok-thuis",
  });
  const knoppen = scherm.voet.firstElementChild!;
  startVerborgen(knoppen);
  ctx.toetsenbord.toonEnter(false);
  ctx.handen.toon(ALLE_VINGERS);
  for (const code of THUISTOETSEN) ctx.toetsenbord.lichtOp(code, true);

  return {
    opToets(e) {
      if (klaar) {
        if (e.key === "Enter" && !e.repeat) ctx.volgende();
        return;
      }
      if (e.code !== "Space" || e.repeat) return;
      klaar = true;
      const ballon = scherm.veld.querySelector<HTMLElement>(".ballon");
      const zin = ballon?.querySelector("p");
      if (ballon && zin) {
        ballon.style.minHeight = `${ballon.offsetHeight}px`;
        zin.replaceChildren(...tekstMetToetsen(blok.slot));
      }
      ctx.zeg(blok.slot);
      toon(knoppen);
      ctx.toetsenbord.toonEnter(true);
    },
    opruimen() {
      ctx.toetsenbord.doof();
    },
  };
};
