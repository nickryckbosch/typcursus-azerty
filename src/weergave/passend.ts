// Kleine maatregels die CSS alleen niet kan (Nick, 1 december 2026):
//
// 1. Een tekstballon zo breed als zijn tekst. Een blok dat zijn tekst over
//    twee regels breekt, blijft in CSS even breed als de plaats die het
//    krijgt; de ruimte naast de langste regel blijft dan leeg ("er is te veel
//    witruimte rechts"). Hier meten we de langste regel en zetten we de
//    breedte van de ballon daarop. De regels breken daarna op dezelfde plek.
// 2. Iets op dezelfde hoogte zetten als iets in een andere kolom van het
//    scherm (de kaartjes van "Goed zitten" naast de tekstballon).
//
// Het podium schaalt mee als een dia: we rekenen de gemeten maten terug naar
// de maat van de opmaak. Er beweegt niets: alleen de maat wordt gezet, voor
// het kind iets doet, en opnieuw als het venster verandert.

function schaalVan(el: HTMLElement): number {
  return el.getBoundingClientRect().width / (el.offsetWidth || 1) || 1;
}

/** Maak de ballon even breed als zijn langste regel (met de rand en de binnenruimte erbij). */
export function pasBreedteAan(ballon: HTMLElement): void {
  ballon.style.width = "";
  if (!ballon.isConnected || !ballon.textContent?.trim()) return;
  const bereik = document.createRange();
  bereik.selectNodeContents(ballon);
  if (typeof bereik.getClientRects !== "function") return; // bv. in de tests (jsdom)
  const regels = [...bereik.getClientRects()].filter((r) => r.width > 0);
  if (regels.length < 2) return; // een regel: de ballon is al zo breed als de tekst (width: fit-content)
  const links = Math.min(...regels.map((r) => r.left));
  const rechts = Math.max(...regels.map((r) => r.right));
  const stijl = getComputedStyle(ballon);
  const extra =
    parseFloat(stijl.paddingLeft) + parseFloat(stijl.paddingRight) + parseFloat(stijl.borderLeftWidth) + parseFloat(stijl.borderRightWidth);
  ballon.style.width = `${Math.ceil((rechts - links) / schaalVan(ballon) + extra) + 2}px`;
}

/**
 * Zet `doel` op dezelfde hoogte als `bron`: dezelfde bovenrand, en elk kind
 * van `doel` minstens even hoog als `bron`. `schuif` is wat mee verschuift
 * (standaard `doel` zelf; bv. ook de knop eronder).
 */
export function lijnUit(doel: HTMLElement, bron: HTMLElement, schuif: HTMLElement = doel): void {
  schuif.style.transform = "";
  for (const kind of doel.children) (kind as HTMLElement).style.minHeight = "";
  if (!doel.isConnected || !bron.isConnected) return;
  const b = bron.getBoundingClientRect();
  if (b.height === 0) return;
  const schaal = schaalVan(bron);
  for (const kind of doel.children) (kind as HTMLElement).style.minHeight = `${Math.round(b.height / schaal)}px`;
  const d = doel.getBoundingClientRect();
  schuif.style.transform = `translateY(${(b.top - d.top) / schaal}px)`;
}

/**
 * Voer `meet` uit na het tekenen, en opnieuw als de breedte van `rond`
 * verandert (een ander venster: de letters schalen mee). Geeft een functie
 * terug om opnieuw te meten, bv. na een nieuwe tekst.
 */
export function blijfMeten(rond: HTMLElement | null, meet: () => void): () => void {
  let breedte = -1;
  const later = () => requestAnimationFrame(() => meet());
  if (rond && typeof ResizeObserver !== "undefined") {
    new ResizeObserver(([e]) => {
      const nieuw = Math.round(e.contentRect.width);
      if (nieuw !== breedte) {
        breedte = nieuw;
        later();
      }
    }).observe(rond);
  }
  later();
  return later;
}

/** Houd de ballon passend: meet na het tekenen en als het venster verandert. */
export function houdPassend(ballon: HTMLElement): () => void {
  return blijfMeten(ballon.parentElement, () => pasBreedteAan(ballon));
}
