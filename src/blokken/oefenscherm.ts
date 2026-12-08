// De oefenkaart: elk oefenscherm gebruikt dezelfde vaste zones in de witte kaart.
//
//   +-----------------------------------------------+
//   |  OPDRACHT (groot, met de toets getekend)      |   zone-opdracht
//   +-----------+-----------------------+-----------+
//   | Fien en   |  prent, spel of       | [Verder   |   zone-figuren / zone-veld / zone-voet
//   | Jef       |  signaal (lamp, huis) |  Enter]   |   (rechts, boven de Enter-toets)
//   +-----------+-----------------------+-----------+
//   |  ______________________________   10 van 12  |   voortgang (onderrand)
//   +-----------------------------------------------+
//   (onder de kaart: de hulpregel, en daaronder de handen en het toetsenbord)
//
// Regels (docs/stijlgids.md, deel 1 en 6; docs/beslissingen.md, 12c):
// - De zones hebben een vaste plaats en hoogte.
// - Wat later verschijnt, staat van bij het begin in de pagina en neemt zijn
//   ruimte al in. Tonen en verbergen gaat met toon() (zichtbaarheid), nooit
//   door elementen toe te voegen of weg te halen.
// - Fien en Jef, de lamp en de prent veranderen nooit van plaats.
// - De opdracht is het duidelijkste element van de kaart.
//
// Opbouw "midden" (K27, rust en overzicht; docs/stijlgids.md, deel 10): voor een
// scherm waar Fien en Jef iets zeggen en het kind alleen verder moet (de intro,
// het einde van extra oefenen). Alles staat als een groep in het midden, niets
// aan de randen van de kaart:
//
//   +-----------------------------------------------+
//   |        Fien en Jef  ( tekstballon )  prent    |   zone-groep
//   |                 [ Verder  Enter ]             |   zone-voet
//   +-----------------------------------------------+
//
// Een manier om verder te gaan: de knop Verder, met de Enter-toets erin
// getekend. De losse zin "Druk op Enter om verder te gaan" is weg (K27).
//
// Opbouw "toren" (K27 fase 2; docs/beslissingen.md, 12p): voor een slotscherm.
// Fien en Jef staan groot in het midden, hun zin in een tekstballon erboven,
// de knoppen even breed eronder. Gebruik slotscherm() hieronder.
//
//   +-----------------------------------------------+
//   |              ( tekstballon )                  |
//   |               Fien en Jef                     |   zone-groep
//   |          [ knop ]  [ knop ]  [ knop ]         |   zone-voet
//   +-----------------------------------------------+
// Ook de toetsenbordcheck gebruikt slotscherm(), met het toetsenbord erbij.

import { t } from "../content";
import { el } from "../weergave/dom";
import { fien, jef, samen, type Samen, type Uitdrukking } from "../weergave/figuren";
import { houdPassend } from "../weergave/passend";
import { tekstMetToetsen } from "../weergave/tekst";
import type { BlokContext } from "./context";

/** Maak een element zichtbaar of onzichtbaar; het houdt altijd zijn plaats. */
export function toon(element: Element, zichtbaar = true): void {
  element.classList.toggle("onzichtbaar", !zichtbaar);
}

/** Een element dat later verschijnt: het staat er al, maar is nog onzichtbaar. */
export function startVerborgen<E extends Element>(element: E): E {
  element.classList.add("zacht", "onzichtbaar");
  return element;
}

export interface Voortgangsbalk {
  element: HTMLElement;
  /** dunne balk met rechts klein de teller ("10 van 12") */
  zetBalk(gedaan: number, totaal: number): void;
  /** kleine bolletjes in plaats van een balk (bv. de drie beken); huidig telt vanaf 0 */
  zetBolletjes(huidig: number, totaal: number): void;
}

/**
 * De voortgang van een oefening (K20): dun en rustig, langs de onderrand van
 * de witte kaart. Altijd aanwezig, dus hij verspringt nooit; onzichtbaar tot
 * een blok hem gebruikt.
 */
export function maakVoortgang(): Voortgangsbalk {
  const vulling = el("div", { class: "voortgang-vulling" });
  const balk = el("div", { class: "voortgang-balk" }, vulling);
  const bolletjes = el("div", { class: "voortgang-bolletjes", hidden: true });
  const teller = el("span", { class: "voortgang-teller" });
  const element = el("div", { class: "voortgang onzichtbaar", role: "status" }, balk, bolletjes, teller);
  return {
    element,
    zetBalk(gedaan, totaal) {
      balk.hidden = false;
      bolletjes.hidden = true;
      // De balk toont wat af is; de teller toont waar het kind nu is ("3 van 20").
      vulling.style.width = `${Math.round((100 * gedaan) / Math.max(totaal, 1))}%`;
      teller.textContent = t("teller", { nummer: Math.min(gedaan + 1, totaal), totaal });
      toon(element);
    },
    zetBolletjes(huidig, totaal) {
      balk.hidden = true;
      bolletjes.hidden = false;
      bolletjes.replaceChildren(
        ...Array.from({ length: totaal }, (_, i) =>
          el("span", { class: i < huidig ? "bolletje gedaan" : i === huidig ? "bolletje huidig" : "bolletje" }),
        ),
      );
      teller.textContent = "";
      element.setAttribute("aria-label", t("teller", { nummer: Math.min(huidig + 1, totaal), totaal }));
      toon(element);
    },
  };
}

export interface OefenschermOpties {
  /** Fien en Jef links in hun vaste zone; weglaten: de zone blijft leeg */
  figuren?: Uitdrukking;
  /** extra klasse op de kaart, voor eigen opmaak van een blok */
  klasse?: string;
  /**
   * De doelzin van een spel (K26), in een tekstballon boven Fien en Jef. Hij
   * blijft het hele spel staan: het kind kan altijd teruglezen waar het naartoe werkt.
   * Een lege tekst (""): de tekstballon heeft zijn plaats al, maar is onzichtbaar
   * tot zetDoel() er iets in zet (bv. alleen een slotzin).
   */
  doel?: string;
  /**
   * "midden" (K27): Fien en Jef, hun tekstballon en de prent staan als een groep
   * in het midden, met de knoppen eronder. Voor schermen zonder typopdracht.
   * "toren": de tekstballon boven Fien en Jef, de knoppen eronder (zie slotscherm()).
   */
  opbouw?: "zones" | "midden" | "toren";
  /** wie er staat: Fien en Jef samen (standaard), of een van de twee */
  wie?: "beide" | "fien" | "jef";
  /**
   * Waar de knop Verder staat. "opdracht": op de plaats van de opdracht, die op
   * het einde verdwijnt (verbergOpdracht). Zo is er geen aparte zone rechts
   * nodig en staat de groep in het midden (de stappen van Start).
   */
  enterPlaats?: "voet" | "opdracht";
  /** hoe hoog Fien en Jef hoogstens zijn (in px van het ontwerp); weglaten: de standaardmaat */
  figuurHoogte?: number;
}

export interface Oefenscherm {
  element: HTMLElement;
  veld: HTMLElement;
  /** de zone met de knop Verder, of de knoppen van de afsluiter (rechts; bij opbouw "midden" onder de groep) */
  voet: HTMLElement;
  voortgang: Voortgangsbalk;
  /** zet de opdracht (opmaak: [toets], **vet**, ((knop))) en lees ze voor; beelden: zie tekstMetToetsen */
  zetOpdracht(tekst: string, voorlezen?: boolean, beelden?: Record<string, () => Node>): void;
  /** een andere houding van Fien en Jef, op dezelfde plaats */
  zetFiguren(uitdrukking: Uitdrukking): void;
  /**
   * Een andere zin in de tekstballon van de doelzin (bv. de slotzin van een
   * spel). De ballon houdt minstens zijn hoogte, zodat er niets verspringt.
   * Met slot = false blijft de gewone lettergrootte (een zin tijdens de oefening).
   */
  zetDoel(tekst: string, slot?: boolean): void;
  /** verberg de opdracht bovenaan (haar plaats blijft), bv. op het einde van een spel */
  verbergOpdracht(): void;
  /** toon de opdracht bovenaan weer, na verbergOpdracht() */
  toonOpdracht(): void;
  /**
   * Toon de knop Verder, met de Enter-toets erin getekend; Enter doet hetzelfde.
   * Met "start": de knop Start (K28: eerst lezen, dan starten).
   * Met "les": de knop "Tokkelen maar!", alleen op het eerste scherm van een
   * les (de slogan, projectdocument 25, N5).
   */
  toonEnter(actie?: () => void, soort?: EnterSoort): void;
  /** verberg de knop weer (zijn plaats blijft) */
  verbergEnter(): void;
  /**
   * De knop Verder of Start (met zijn vaste plek). Hij staat in de voet. Een
   * blok mag hem bij zijn signaal zetten, bv. onder de lamp (K27: wat bij elkaar
   * hoort, staat bij elkaar). Doe dat bij de opbouw, nooit tijdens de oefening.
   */
  enter: HTMLElement;
}

/** Wat op de knop staat: Verder, Start, of "Tokkelen maar!" bij het begin van een les. */
export type EnterSoort = "verder" | "start" | "les";

export function oefenscherm(ctx: BlokContext, opties: OefenschermOpties = {}): Oefenscherm {
  const opdracht = el("p", { class: "opdracht-tekst" });
  // Met een doelzin: de tekstballon bovenaan, Fien en Jef eronder (zelfde opbouw
  // als de tip naast de oefenregels). Zonder doelzin staan de figuren alleen.
  const metDoel = opties.doel !== undefined;
  const figurenRij = el("div", { class: metDoel ? "figuren-rij" : "zone-figuren" });
  const doelBallon = metDoel ? el("p", { class: "ballon staart-onder doel-ballon" }, opties.doel) : null;
  if (doelBallon && opties.doel === "") doelBallon.classList.add("zacht", "onzichtbaar");
  const figuren = doelBallon ? el("div", { class: "zone-figuren met-doel" }, doelBallon, figurenRij) : figurenRij;
  const veld = el("div", { class: "zone-veld" });
  let enterActie = () => ctx.volgende();
  // Een manier om verder te gaan (K27): een knop, met de Enter-toets erin
  // getekend. Geen losse zin "Druk op Enter" meer. De knop heet Verder of Start.
  const enterLabel = el("span", {}, t("knop.verder"));
  const enterKnop = el(
    "button",
    { class: "knop knop-hoofd knop-verder", type: "button", tabindex: "-1", onclick: () => enterActie() },
    enterLabel,
    el("span", { class: "toets-in-tekst", "aria-hidden": "true" }, t("toets.enter")),
  );
  function zetEnterTekst(soort: EnterSoort): void {
    enterLabel.textContent = t(soort === "start" ? "knop.start" : soort === "les" ? "knop.tokkelen" : "knop.verder");
  }
  const enterRij = startVerborgen(el("div", { class: "enter-rij" }, enterKnop));
  const enterBijOpdracht = opties.enterPlaats === "opdracht";
  const voet = el("div", { class: "zone-voet" }, enterBijOpdracht ? null : enterRij);
  const voortgang = maakVoortgang();

  const opbouw = opties.opbouw ?? "zones";
  const opbouwKlasse = {
    zones: "",
    midden: "oefenkaart-midden",
    toren: "oefenkaart-midden oefenkaart-toren",
  }[opbouw];
  const inhoud =
    opbouw === "midden"
      ? [el("div", { class: "zone-groep" }, figuren, veld)]
      : opbouw === "toren"
        ? [el("div", { class: "zone-groep" }, veld, figuren)]
        : [figuren, veld];
  const element = el(
    "section",
    { class: `blok oefenkaart ${opbouwKlasse} ${opties.klasse ?? ""}` },
    el("div", { class: enterBijOpdracht ? "zone-opdracht met-enter" : "zone-opdracht" }, opdracht, enterBijOpdracht ? enterRij : null),
    ...inhoud,
    voet,
    voortgang.element,
  );
  ctx.podium.append(element);
  // De tekstballon boven Fien en Jef: zo breed als zijn tekst, niet breder.
  const herMeet = doelBallon ? houdPassend(doelBallon) : null;

  const scherm: Oefenscherm = {
    element,
    veld,
    voet,
    enter: enterRij,
    voortgang,
    zetOpdracht(tekst, voorlezen = true, beelden = {}) {
      opdracht.replaceChildren(...tekstMetToetsen(tekst, beelden));
      if (voorlezen) ctx.zeg(tekst);
    },
    zetFiguren(uitdrukking) {
      const wie = opties.wie ?? "beide";
      const prent = wie === "beide" ? samenPrent(opbouw, uitdrukking) : undefined;
      if (prent) {
        figurenRij.replaceChildren(samen(prent.soort, opties.figuurHoogte ?? (prent.lijf ? 110 : 170), prent.lijf));
      } else {
        figurenRij.replaceChildren(
          ...(wie !== "jef" ? [fien(uitdrukking, opties.figuurHoogte)] : []),
          ...(wie !== "fien" ? [jef(uitdrukking, opties.figuurHoogte)] : []),
        );
      }
      // Een bovenlijf staat op een dunne lijn, zodat het niet afgeknipt lijkt (Nick, 1 december 2026).
      figurenRij.classList.toggle("op-lijn", figurenRij.querySelector(".figuur-gezicht") !== null);
    },
    zetDoel(tekst, slot = true) {
      if (!doelBallon) return;
      doelBallon.style.minHeight = `${doelBallon.offsetHeight}px`;
      doelBallon.textContent = tekst;
      herMeet?.();
      doelBallon.classList.toggle("is-slot", slot);
      toon(doelBallon);
    },
    verbergOpdracht() {
      toon(opdracht, false);
    },
    toonOpdracht() {
      toon(opdracht);
    },
    toonEnter(actie, soort = "verder") {
      if (actie) enterActie = actie;
      zetEnterTekst(soort);
      ctx.toetsenbord.toonEnter(true);
      toon(enterRij);
      enterKnop.removeAttribute("tabindex");
    },
    verbergEnter() {
      ctx.toetsenbord.toonEnter(false);
      toon(enterRij, false);
      enterKnop.setAttribute("tabindex", "-1");
    },
  };
  if (opties.figuren) scherm.zetFiguren(opties.figuren);
  return scherm;
}

/**
 * Fien en Jef samen op een prent (projectdocument 37, T13), alleen waar ze als
 * groep in het midden staan: de intro ("midden", zwaai: Fien wijst naar de
 * tekstballon rechts) en een slotscherm ("toren": zwaaien bij een vraag, een
 * duim bij een geslaagde les, als bovenlijf achter de rand). In de vaste zone
 * links naast een oefening blijven de losse gezichtjes: daar is geen plaats
 * voor een prent van twee kinderen. Aanmoedigen blijft voorlopig met losse figuren.
 */
function samenPrent(opbouw: string, uitdrukking: Uitdrukking): { soort: Samen; lijf: boolean } | undefined {
  if (opbouw === "midden" && uitdrukking === "zwaai") return { soort: "wijzen", lijf: false };
  if (opbouw === "toren" && uitdrukking === "zwaai") return { soort: "zwaaien", lijf: false };
  if (opbouw === "toren" && (uitdrukking === "duim" || uitdrukking === "trots")) return { soort: "trots", lijf: true };
  return undefined;
}

export interface SlotKnop {
  tekst: string;
  actie: () => void;
  /**
   * De knop Verder van Start, met de Enter-toets erin getekend: het blok zelf
   * handelt Enter af, zoals de knop Start van een oefening. Alle andere knoppen
   * van een slotscherm kies je met de muis of een tik (zieMuisklik).
   */
  enter?: boolean;
}

/**
 * Op een slotscherm kies je met de muis of een tik op het scherm, nooit met een
 * toets (docs/beslissingen.md, 50; projectdocument 70). Een klik die van het
 * toetsenbord komt (Enter of spatie op een knop met focus), heeft detail 0: die
 * telt niet. Een muisklik en een tik op het aanraakscherm hebben detail 1 of meer.
 * (Ook een klik vanuit code, element.click(), heeft detail 0: tests klikken met
 * een MouseEvent met detail 1.)
 */
export function alleenMuis(actie: () => void): (e: Event) => void {
  return (e) => {
    // Een klik van het toetsenbord heeft detail 0 (UIEvent); een muisklik of een tik 1 of meer.
    if (!(e instanceof UIEvent) || e.detail === 0) return;
    actie();
  };
}

export interface SlotschermOpties {
  /** de houding van Fien en Jef */
  figuren: Uitdrukking;
  /** wie er staat: Fien en Jef samen (standaard), of een van de twee */
  wie?: "beide" | "fien" | "jef";
  /** wat ze zeggen, in de tekstballon erboven (opmaak: [toets], **vet**) */
  zin: string;
  /** de eerste knop is de hoofdknop (vol blauw). Geen knoppen mag ook. */
  knoppen?: SlotKnop[];
  /** iets boven de tekstballon, bv. de sterren */
  boven?: Node[];
  /** iets naast de figuren, bv. een toets om te drukken of een uitleg */
  naast?: Node;
  /** blijft het schermtoetsenbord staan? Standaard niet: de kaart vult het scherm. */
  toetsenbord?: boolean;
  klasse?: string;
  /**
   * Wacht zoveel milliseconden met voorlezen van de zin (standaard: meteen).
   * Voor het slotscherm van een les: de stem begint pas als de stempels er
   * staan, zodat de stempelklank nooit over de stem heen gaat.
   */
  zegNaMs?: number;
}

/**
 * De gedeelde bouwsteen "Fien en Jef met hun tekstballon in het midden, de
 * knoppen eronder" (K27 fase 2; docs/stijlgids.md, deel 10). Voor elk scherm
 * waar ze iets zeggen en het kind kiest of verdergaat: het einde van een les,
 * het einde van extra oefenen, de vraag "wil je verdergaan?", en de
 * toetsenbordcheck. De zin staat in een tekstballon boven de figuren, de
 * knoppen staan even breed eronder. Zonder toetsenbord vult de kaart het scherm.
 */
export function slotscherm(ctx: BlokContext, opties: SlotschermOpties): Oefenscherm {
  ctx.toonToetsenbord(opties.toetsenbord === true);
  const scherm = oefenscherm(ctx, {
    figuren: opties.figuren,
    wie: opties.wie,
    opbouw: "toren",
    klasse: `blok-slot ${opties.naast ? "met-naast" : ""} ${opties.klasse ?? ""}`,
    figuurHoogte: 250,
  });
  scherm.veld.append(
    ...(opties.boven ?? []),
    el("div", { class: "ballon staart-onder" }, el("p", { class: "grote-tekst" }, ...tekstMetToetsen(opties.zin))),
  );
  if (opties.naast) {
    // Wat naast de figuren staat, hoort bij hen: samen op een rij, onder de tekstballon.
    const figuren = scherm.veld.nextElementSibling!;
    const rij = el("div", { class: "slot-rij" });
    figuren.before(rij);
    rij.append(figuren, el("div", { class: "slot-naast" }, opties.naast));
  }
  if (opties.zegNaMs) ctx.later(() => ctx.zeg(opties.zin), opties.zegNaMs);
  else ctx.zeg(opties.zin);
  // Kiezen is klikken: een knop zonder Enter-toets erin reageert alleen op de muis of een tik.
  const knoppen = (opties.knoppen ?? []).map((k, i) =>
    el(
      "button",
      { class: `knop ${i === 0 ? "knop-hoofd" : "knop-tweede"} ${k.enter ? "knop-verder" : ""}`, type: "button", onclick: k.enter ? k.actie : alleenMuis(k.actie) },
      el("span", {}, k.tekst),
      k.enter ? el("span", { class: "toets-in-tekst", "aria-hidden": "true" }, t("toets.enter")) : null,
    ),
  );
  if (opties.knoppen?.some((k) => k.enter)) ctx.toetsenbord.toonEnter(true);
  scherm.voet.replaceChildren(el("div", { class: "knoppen even-breed" }, ...knoppen));
  // Geen knop krijgt vanzelf de focus: een Enter na het laatste woord kiest zo
  // nooit "Extra oefenen" of "Opnieuw" voor het kind het scherm zag (projectdocument 70).
  return scherm;
}
