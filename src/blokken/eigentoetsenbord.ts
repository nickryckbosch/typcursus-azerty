// Jouw toetsenbord (les 0, stap 4; projectdocument 44). Het kind ziet dat het
// toetsenbord op het scherm zijn eigen toetsenbord is: het drukt de spatiebalk,
// en die licht op het scherm op. Eerst tonen, dan doen: het schermtoetsenbord
// wijst de spatiebalk aan.
//
// - De spatiebalk staat groot getekend, met haar naam eronder, zoals de toetsen
//   van de toetsenjacht in de volgende stap.
// - Een andere toets: "Nog niet." en de spatiebalk licht sterker op. De app wacht.
// - Daarna licht elke toets die het kind drukt even op: "Wat je drukt, licht
//   hier op." Enter gaat verder.

import type { EigenToetsenbordBlok } from "../content/types";
import { el } from "../weergave/dom";
import { vinkje } from "../weergave/figuren";
import type { BlokFunctie } from "./context";
import { isAanslag, maakMelding } from "./melding";
import { oefenscherm } from "./oefenscherm";
import { tekenToets } from "./toetsenjacht";

export const eigenToetsenbord: BlokFunctie<EigenToetsenbordBlok> = (blok, ctx) => {
  let klaar = false;
  const scherm = oefenscherm(ctx, { figuren: "blij", klasse: "blok-groep blok-jacht", doel: blok.zegt, figuurHoogte: 150, enterPlaats: "opdracht" });
  const vak = el("div", { class: "jacht-vak" }, tekenToets("spatie"));
  const naam = el("p", { class: "jacht-naam" }, blok.naam);
  const melding = maakMelding();
  scherm.veld.append(vak, naam, melding.element);
  scherm.zetOpdracht(blok.tekst ?? "", false);
  ctx.zeg(`${blok.zegt} ${blok.tekst ?? ""}`);
  ctx.toetsenbord.markeer(["Space"]);

  return {
    opToets(e) {
      if (klaar) {
        if (e.key === "Enter") {
          if (!e.repeat) ctx.volgende();
          return;
        }
        if (isAanslag(e)) ctx.toetsenbord.lichtOp(e.code);
        return;
      }
      if (!isAanslag(e)) return;
      if (e.code !== "Space") {
        ctx.toetsenbord.benadruk();
        melding.toon(blok.fout);
        return;
      }
      klaar = true;
      ctx.toetsenbord.markeer([]);
      // De spatiebalk blijft branden: het kind leest eerst de zin en kijkt dan naar het scherm.
      ctx.toetsenbord.lichtOp("Space", true);
      melding.verberg();
      vak.replaceChildren(vinkje(96));
      naam.textContent = " ";
      scherm.zetFiguren("duim");
      scherm.zetDoel(blok.slot, false);
      scherm.verbergOpdracht();
      ctx.zeg(blok.slot);
      scherm.toonEnter();
    },
    opruimen() {
      ctx.toetsenbord.doof();
    },
  };
};
