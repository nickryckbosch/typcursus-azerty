// Klikken zoals een muis of een tik op het scherm: een klik met detail 1.
// Een knop van een slotscherm negeert een klik met detail 0, zoals een klik van
// het toetsenbord (Enter of spatie) en ook element.click() in een test
// (src/blokken/oefenscherm.ts, alleenMuis; docs/beslissingen.md, 50).

export function klik(knop: Element): void {
  knop.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true, detail: 1 }));
}
