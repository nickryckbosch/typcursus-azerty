// De paar stukjes van Node die spelen.ts gebruikt. Zo is er geen extra pakket
// (@types/node) nodig om de types na te kijken.
declare module "node:fs" {
  export function mkdirSync(pad: string, opties?: { recursive?: boolean }): void;
  export function writeFileSync(pad: string, inhoud: string): void;
}
declare module "node:path" {
  export function join(...delen: string[]): string;
}
declare const process: { env: Record<string, string | undefined>; cwd(): string };
