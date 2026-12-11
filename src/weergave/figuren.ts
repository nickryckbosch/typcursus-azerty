// Fien en Jef: twaalf losse prenten (docs/beelden/figuren), klaargemaakt voor
// de app met scripts/maak-figuren.py. Een nieuwe uitdrukking toevoegen: zet de
// bronprent in die map, voeg de naam toe in dat script, voer het uit, en voeg
// de naam toe aan Uitdrukking.
//
// Sinds 11 december 2026 dragen alle losse figuren de nieuwe kleren (kleren A,
// projectdocument 106). Duim, blij, trots, aanmoedigend en nadenkend zijn nieuw
// getekend; "trots" is nu een vuist in de lucht met de andere hand op de heup,
// zodat het duidelijk anders is dan de duim. "zwaai" komt uit de welkomstprent
// (fien-L0 en jef-L0 B). Projectdocumenten 118 tot 120. De spelstroken houden
// voorlopig de oude zwaaifiguren (src/spellen/strook-basis.ts).
//
// Fien en Jef staan altijd stil (docs/stijlgids.md, deel 1). Ze veranderen
// alleen van houding bij de start (zwaai) en op het einde (duim of aanmoedigend).

import { el, svg } from "./dom";

export type Uitdrukking = "zwaai" | "duim" | "blij" | "trots" | "nadenkend" | "aanmoedigend";

const BEELDEN = import.meta.glob("../beelden/*.png", { eager: true, import: "default" }) as Record<string, string>;

function figuur(wie: "fien" | "jef", uitdrukking: Uitdrukking, hoogte: number): HTMLImageElement {
  const img = document.createElement("img");
  img.src = BEELDEN[`../beelden/${wie}-${uitdrukking}.png`];
  img.alt = wie === "fien" ? "Fien" : "Jef";
  img.className = `figuur figuur-${wie} ${uitdrukking === "zwaai" ? "figuur-heel" : "figuur-gezicht"}`;
  // De hoogte is een maximum: in een lesscherm wordt de figuur kleiner als er weinig plaats is.
  img.style.setProperty("--h", `${hoogte}px`);
  img.draggable = false;
  return img;
}

/** Standaardhoogte: de hele figuur (zwaai) is groter dan een gezichtje. */
function standaardHoogte(uitdrukking: Uitdrukking): number {
  return uitdrukking === "zwaai" ? 170 : 110;
}

export function fien(uitdrukking: Uitdrukking = "zwaai", hoogte = standaardHoogte(uitdrukking)): HTMLImageElement {
  return figuur("fien", uitdrukking, hoogte);
}

export function jef(uitdrukking: Uitdrukking = "zwaai", hoogte = standaardHoogte(uitdrukking)): HTMLImageElement {
  return figuur("jef", uitdrukking, hoogte);
}

/**
 * Fien en Jef samen op een prent (projectdocument 37, T13): twee kinderen samen
 * ogen rustiger dan twee losse figuren naast elkaar. Op de prenten staat Fien
 * links en Jef rechts, zoals de F en de J op het toetsenbord, en ze kijken
 * naar de kijker (docs/beslissingen.md, 24). "zwaaien": welkom
 * (startscherm); "wijzen": een van de twee wijst naar buiten (intro; sinds de prenten
 * van 2 december wijst Jef); "trots":
 * een duim omhoog (slotscherm); "oefenen": de oefenpagina, Fien houdt een
 * kaartje vast en Jef wijst met een open hand naar de kaarten (sinds 10 december
 * 2026, in de nieuwe kleren; projectdocument 116 en 117). Met lijf = true
 * het bovenlijf, zoals de gezichtjes op een slotscherm.
 *
 * Zwaaien, wijzen en trots zijn sinds 11 december 2026 nieuw getekend in de
 * nieuwe kleren (projectdocumenten 118 tot 120); zo dragen nu alle vier de
 * prenten samen de nieuwe kleren. Op de prent "trots" steken ze allebei een
 * duim omhoog; de vuist in de lucht is alleen voor de losse figuur trots.
 */
export type Samen = "zwaaien" | "wijzen" | "trots" | "oefenen";

export function samen(soort: Samen, hoogte: number, lijf = false): HTMLImageElement {
  const img = document.createElement("img");
  img.src = BEELDEN[`../beelden/samen-${soort}${lijf ? "-lijf" : ""}.png`];
  img.alt = "Fien en Jef";
  img.className = `figuur figuur-samen ${lijf ? "figuur-gezicht" : "figuur-heel"}`;
  img.style.setProperty("--h", `${hoogte}px`);
  img.draggable = false;
  return img;
}

/** Een van de twee, om af te wisselen (bv. per blok): even = Jef, oneven = Fien. */
export function fienOfJef(nummer: number, uitdrukking: Uitdrukking, hoogte?: number): HTMLImageElement {
  return nummer % 2 === 0 ? jef(uitdrukking, hoogte) : fien(uitdrukking, hoogte);
}

/** Een vinkje ("klaar"). */
export function vinkje(grootte = 20): SVGSVGElement {
  return svg(
    "svg",
    { class: "vinkje", viewBox: "0 0 24 24", width: grootte, height: grootte, "aria-hidden": "true" },
    svg("path", { d: "M5 12l5 5L20 7" }),
  );
}

/**
 * Het etiket "✓ GEKOZEN" op de bovenrand van een gekozen kaart of omslag
 * (projectdocument 104, deel 3 en 10; docs/beslissingen.md, 68): donker, met
 * witte typemachineletters. Het vinkje is getekend (geen teken uit een
 * lettertype). Het etiket is versiering: voor een schermlezer zegt de knop zelf
 * dat hij gekozen is (aria-pressed). Het staat er altijd en is alleen zichtbaar
 * bij wat gekozen is (stijl.css): er verspringt niets.
 */
export function gekozenEtiket(tekst: string): HTMLElement {
  return el(
    "span",
    { class: "gekozen-etiket", "aria-hidden": "true" },
    svg("svg", { class: "gekozen-vinkje", viewBox: "0 0 24 24", width: 12, height: 12, "aria-hidden": "true" }, svg("path", { d: "M5 12l5 5L20 7" })),
    tekst,
  );
}

/** Een slotje ("op slot"). */
export function slotje(grootte = 18): SVGSVGElement {
  return svg(
    "svg",
    { class: "slot-icoon", viewBox: "0 0 24 24", width: grootte, height: grootte, "aria-hidden": "true" },
    svg("rect", { x: 5, y: 11, width: 14, height: 10, rx: 2 }),
    svg("path", { d: "M8 11V7a4 4 0 0 1 8 0v4" }),
  );
}

/** Zo scheef staan de drie stempels: vast, zodat het scherm niet verschilt tussen twee keer kijken. */
const STEMPEL_HOEK = [-9, 6, -4];

/**
 * Een stempel voor een les (docs/beslissingen.md, punt 55): een ronde stempel
 * in blauwe inkt met het huisje van Tokkeldorp. Niet gezet: een lege
 * stippelcirkel. `plaats` (0, 1 of 2) bepaalt hoe scheef ze staat.
 *
 * Niet te verwarren met de stempel in de reispas (weergave/reispas.ts): die
 * heeft een tandwiel, het teken van Tokkelstad, en hoort bij een rustpunt.
 */
export function stempelIcoon(gezet: boolean, plaats = 0, grootte = 56): SVGSVGElement {
  const basis = { viewBox: "0 0 100 100", width: grootte, height: grootte, "aria-hidden": "true" };
  if (!gezet) {
    return svg("svg", { ...basis, class: "stempel stempel-leeg" }, svg("circle", { cx: 50, cy: 50, r: 44, "stroke-width": 3, "stroke-dasharray": "6 8" }));
  }
  const s = svg(
    "svg",
    { ...basis, class: "stempel stempel-gezet" },
    svg("circle", { cx: 50, cy: 50, r: 45, "stroke-width": 5 }),
    svg("circle", { cx: 50, cy: 50, r: 36, "stroke-width": 1.5 }),
    // het huisje, met een deurtje
    svg("path", { d: "M37 64 V49 L50 37 L63 49 V64 Z", "stroke-width": 4, "stroke-linejoin": "round" }),
    svg("path", { d: "M47 64 V55 H53 V64", "stroke-width": 3, "stroke-linejoin": "round" }),
    svg("circle", { class: "stempel-stip", cx: 29, cy: 50, r: 2.4 }),
    svg("circle", { class: "stempel-stip", cx: 71, cy: 50, r: 2.4 }),
  );
  s.style.transform = `rotate(${STEMPEL_HOEK[plaats % STEMPEL_HOEK.length]}deg)`;
  return s;
}

/** De drie stempels van een les naast elkaar: `aantal` gezet, de rest leeg. */
export function stempels(aantal: number, grootte = 56): SVGSVGElement[] {
  return [0, 1, 2].map((i) => stempelIcoon(i < aantal, i, grootte));
}

/**
 * De drie plekken van het slotscherm (docs/beslissingen.md, punt 63): elke plek
 * is een lege stippelcirkel, met de stempel erbovenop als hij gezet is. Zo kan
 * de stempel neerkomen op zijn cirkel (stijl.css, "Het stempelen") en blijft
 * een plek zonder stempel een stippelcirkel. Zonder beweging staat de stempel
 * er meteen en is zijn cirkel niet te zien.
 */
export function stempelPlekken(aantal: number, grootte = 56): HTMLElement[] {
  return [0, 1, 2].map((i) => {
    const plek = document.createElement("span");
    plek.className = i < aantal ? "stempel-plek is-gezet" : "stempel-plek";
    const onder = stempelIcoon(false, i, grootte);
    plek.append(onder);
    if (i < aantal) {
      onder.classList.add("stempel-onder");
      plek.append(stempelIcoon(true, i, grootte));
    }
    return plek;
  });
}
