// Prenten uit de beeldgenerator: de titelprent van een les en de prenten van de
// strip (projectdocument 39). Een prent toevoegen: zet het bestand in de map en
// de naam (zonder extensie) in de lesdata. Bestaat de prent niet, dan toont de
// app het lege vak: de schermindeling is met en zonder prent dezelfde.

const TITELPRENTEN = import.meta.glob("../beelden/titelprenten/*.{png,webp,jpg}", { eager: true, import: "default" }) as Record<string, string>;
const STRIPPRENTEN = import.meta.glob("../beelden/strip/*.{png,webp,jpg}", { eager: true, import: "default" }) as Record<string, string>;

function zoek(lijst: Record<string, string>, map: string, naam: string | undefined): string | undefined {
  if (!naam) return undefined;
  for (const ext of ["webp", "png", "jpg"]) {
    const bron = lijst[`../beelden/${map}/${naam}.${ext}`];
    if (bron) return bron;
  }
  return undefined;
}

function beeld(bron: string, alt: string, klasse: string): HTMLImageElement {
  const img = document.createElement("img");
  img.src = bron;
  img.alt = alt;
  img.className = klasse;
  img.draggable = false;
  return img;
}

/** De titelprent van een les, of undefined als er (nog) geen is. */
export function titelprent(naam: string | undefined, alt: string): HTMLImageElement | undefined {
  const bron = zoek(TITELPRENTEN, "titelprenten", naam);
  return bron ? beeld(bron, alt, "titelprent-beeld") : undefined;
}

/** Een prent van de strip, of undefined als er (nog) geen is. */
export function stripprent(naam: string | undefined, alt: string): HTMLImageElement | undefined {
  const bron = zoek(STRIPPRENTEN, "strip", naam);
  return bron ? beeld(bron, alt, "strip-beeld") : undefined;
}
