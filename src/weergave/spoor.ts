// Het toverspoor op het wekscherm (projectdocument 47, R18; idee van Nick): na
// elk juist woord vliegt een kort lichtspoor van de nieuwe noot naar de
// opwindsleutel van de machine, en de sleutel draait een tandje.
//
// Zes regels houden het rustig (R18):
// 1. Nooit wachten: het volgende woord staat er meteen en typen kan terwijl het
//    spoor vliegt. Er gaat nooit een toets verloren (K20).
// 2. Kort: ongeveer een halve seconde, en het spoor dooft uit. Nooit twee sporen
//    tegelijk: komt er een noot bij terwijl een spoor nog vliegt, dan is dat
//    spoor meteen aangekomen (de sleutel draait) en vertrekt het nieuwe.
// 3. Een korte weg, weg van het woord: van de notenbalk naar de machine, onder
//    het woord door. Het woord en het toetsenbord blijven stil.
// 4. Geen geflikker en geen felle gloed: warm messing, een paar zachte lichtpuntjes.
// 5. Staat "minder beweging" aan op het toestel, dan vliegt er niets: de sleutel
//    springt alleen een tandje verder.
// 6. Alleen op het wekscherm. In een les of op de oefenpagina beweegt er niets (K16).

import { svg } from "./dom";

const LIJN = "#1F1F1F";
/** een tandje: zoveel graden draait de sleutel per juist woord */
const TANDJE = 45;

/**
 * De instellingen van het spoor. In de app liggen ze vast (Nick koos op
 * 1 december 2026 een halve seconde, na een mock-up met drie snelheden). Een
 * test kan hier "minder beweging" nabootsen.
 */
export const SPOOR = {
  /** hoe lang het spoor vliegt, in ms */
  duurMs: 500,
  /** null: volg het toestel (prefers-reduced-motion); true of false: voor een test */
  minderBeweging: null as boolean | null,
};

function minderBeweging(): boolean {
  if (SPOOR.minderBeweging !== null) return SPOOR.minderBeweging;
  return typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export interface Sleutel {
  element: SVGSVGElement;
  /** draai een tandje verder en licht even op */
  draai(): void;
}

/**
 * De opwindsleutel, getekend door de app zodat hij kan draaien: een as met twee
 * ringen, van bovenaf gezien (hij steekt uit de machine naar de kijker toe).
 * In de klare lijn: een donkere omtrek, vlak messing, geen glans.
 */
export function maakSleutel(): Sleutel {
  const rad = svg(
    "g",
    { class: "sleutel-rad" },
    svg("path", {
      // twee ringen met een gat, verbonden door een korte steel
      d: "M -34 0 a 14 14 0 1 0 28 0 a 14 14 0 1 0 -28 0 Z M -26 0 a 6 6 0 1 1 12 0 a 6 6 0 1 1 -12 0 Z M 6 0 a 14 14 0 1 0 28 0 a 14 14 0 1 0 -28 0 Z M 14 0 a 6 6 0 1 1 12 0 a 6 6 0 1 1 -12 0 Z",
      "fill-rule": "evenodd",
      class: "sleutel-ring",
      stroke: LIJN,
      "stroke-width": 3,
      "stroke-linejoin": "round",
    }),
    svg("circle", { class: "sleutel-as", cx: 0, cy: 0, r: 9, stroke: LIJN, "stroke-width": 3 }),
    svg("circle", { cx: 0, cy: 0, r: 2.6, fill: LIJN }),
  );
  const gloed = svg("circle", { class: "sleutel-gloed", cx: 0, cy: 0, r: 46 });
  const element = svg("svg", { class: "sleutel", viewBox: "-50 -50 100 100", "aria-hidden": "true" }, gloed, rad);
  let hoek = 0;
  let timer: number | undefined;
  return {
    element,
    draai() {
      hoek += TANDJE;
      element.classList.toggle("zonder-beweging", minderBeweging());
      rad.style.transform = `rotate(${hoek}deg)`;
      element.classList.add("licht");
      clearTimeout(timer);
      timer = window.setTimeout(() => element.classList.remove("licht"), 450);
    },
  };
}

export interface Spoor {
  element: SVGSVGElement;
  /**
   * Laat een spoor vliegen van `van` naar `naar` (twee elementen in de kaart).
   * `aangekomen` wordt altijd precies een keer geroepen: als het spoor aankomt,
   * of meteen als er een nieuw spoor vertrekt of als er niets mag bewegen.
   */
  vlieg(van: Element, naar: Element, aangekomen: () => void): void;
  /** stop: een spoor dat nog vliegt, komt meteen aan */
  stop(): void;
}

/** De laag waarop het spoor vliegt: over de kaart, zonder iets te verschuiven of te vangen. */
export function maakSpoor(kaart: HTMLElement): Spoor {
  const PUNTJES = 6;
  const puntjes = Array.from({ length: PUNTJES }, (_, i) => svg("circle", { class: "spoor-puntje", r: 6.5 - i * 0.8, cx: -99, cy: -99 }));
  const element = svg("svg", { class: "spoor-laag", "aria-hidden": "true" }, ...puntjes.reverse());
  puntjes.reverse();
  kaart.append(element);
  let frame = 0;
  let klaar: (() => void) | null = null;

  function verberg(): void {
    for (const p of puntjes) p.setAttribute("opacity", "0");
  }
  function rondAf(): void {
    cancelAnimationFrame(frame);
    verberg();
    const f = klaar;
    klaar = null;
    f?.();
  }
  verberg();

  return {
    element,
    stop: rondAf,
    vlieg(van, naar, aangekomen) {
      rondAf(); // nooit twee sporen tegelijk
      klaar = aangekomen;
      if (minderBeweging()) return rondAf();
      // De kaart kan als een dia geschaald zijn: reken om naar haar eigen maten.
      const k = kaart.getBoundingClientRect();
      const schaal = k.width / kaart.offsetWidth || 1;
      const midden = (e: Element) => {
        const r = e.getBoundingClientRect();
        return { x: (r.left + r.width / 2 - k.left) / schaal, y: (r.top + r.height / 2 - k.top) / schaal };
      };
      const a = midden(van);
      const b = midden(naar);
      element.setAttribute("viewBox", `0 0 ${kaart.offsetWidth} ${kaart.offsetHeight}`);
      // Een zachte boog die wat doorzakt: onder het woord door.
      const c = { x: (a.x + b.x) / 2, y: Math.max(a.y, b.y) + Math.abs(a.x - b.x) * 0.12 };
      const punt = (t: number) => ({
        x: (1 - t) * (1 - t) * a.x + 2 * (1 - t) * t * c.x + t * t * b.x,
        y: (1 - t) * (1 - t) * a.y + 2 * (1 - t) * t * c.y + t * t * b.y,
      });
      const begin = performance.now();
      const duur = SPOOR.duurMs;
      const stap = (nu: number) => {
        const t = Math.min(1, (nu - begin) / duur);
        // rustig vertrekken en aankomen
        const zacht = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
        puntjes.forEach((p, i) => {
          const ti = Math.max(0, zacht - i * 0.055);
          const { x, y } = punt(ti);
          p.setAttribute("cx", String(x));
          p.setAttribute("cy", String(y));
          // de staart is zwakker; op het einde dooft alles uit
          p.setAttribute("opacity", String((1 - i / PUNTJES) * 0.9 * (t > 0.8 ? (1 - t) / 0.2 : 1)));
        });
        if (t < 1) frame = requestAnimationFrame(stap);
        else rondAf();
      };
      frame = requestAnimationFrame(stap);
    },
  };
}
