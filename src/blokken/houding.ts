// Goed zitten (les 0, stap 2): de houding, voor het kind iets typt. Fien en Jef
// zeggen "Voeten plat, rug recht, schouders los!" in hun tekstballon. Drie
// rustige kaartjes zeggen wat dat betekent. Het kind gaat goed zitten en drukt
// op Verder. Er is geen lamp en er wordt niets nagekeken: de houding kan de
// app niet zien.
//
// Bij elk kaartje hoort later een prent boven de titel (projectdocument 44, K5;
// docs/prentenlijst.md). Zolang het bestand er niet is, toont het kaartje geen
// prent en geen leeg vak.
//
// Alle teksten staan in de lesdata (opdracht, tekstballon, kaartjes).

import type { HoudingBlok } from "../content/types";
import { el } from "../weergave/dom";
import { blijfMeten, lijnUit, pasBreedteAan } from "../weergave/passend";
import { houdingsprent } from "../weergave/prenten";
import type { BlokFunctie } from "./context";
import { oefenscherm } from "./oefenscherm";

export const houding: BlokFunctie<HoudingBlok> = (blok, ctx) => {
  const scherm = oefenscherm(ctx, { figuren: "blij", klasse: "blok-groep blok-zitten", doel: blok.zegt, figuurHoogte: 150 });
  scherm.veld.append(
    el(
      "div",
      { class: "zit-kaartjes" },
      ...blok.kaartjes.map((k) => {
        // De prent komt erbij zodra haar bestand bestaat (K5); tot dan geen leeg vak.
        const prent = houdingsprent(k.prent, "");
        return el("div", { class: "zit-kaartje" }, ...(prent ? [prent] : []), el("b", {}, k.titel), el("span", {}, k.tekst));
      }),
    ),
    // De knop Verder staat bij de kaartjes: wat bij elkaar hoort, staat bij elkaar (K27).
    scherm.enter,
  );
  // De kaartjes staan op dezelfde hoogte als de tekstballon van Fien en Jef, en zijn
  // even hoog (Nick, 1 december 2026).
  const ballon = scherm.element.querySelector<HTMLElement>(".doel-ballon");
  const kaartjes = scherm.veld.querySelector<HTMLElement>(".zit-kaartjes");
  if (ballon && kaartjes) {
    blijfMeten(ctx.podium, () => {
      pasBreedteAan(ballon);
      lijnUit(kaartjes, ballon, scherm.veld);
    });
  }
  ctx.zeg(blok.zegt);
  scherm.zetOpdracht(blok.tekst ?? "");
  scherm.toonEnter();

  return {
    opToets(e) {
      // Een ingehouden Enter van het vorige scherm telt niet.
      if (e.key === "Enter" && !e.repeat) ctx.volgende();
    },
  };
};
