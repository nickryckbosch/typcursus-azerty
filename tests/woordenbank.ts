// De woordenbank per les (projectdocument 46), met de verboden woorden en de
// twijfelgevallen. De tests op de lesinhoud (les6-9.test.ts) gebruiken ze: een
// woord in les 6 tot 9 komt uit de woordenbank van die les of van een vorige les.
//
// Een woord toevoegen? Zet het hier bij zijn les, na overleg met Nick.

/** De woordenbank: per les de woorden die vanaf die les getypt kunnen worden. */
export const WOORDENBANK: Record<number, string> = {
  3: "de dek dekje die dijk dik dikke ei eik fee idee ik je jef jij kei kijk",
  4: "deel deksel elf elk elke fel fles ijs ijsje is keel kies kleed klei leek lees les lid lied liedje lief lijf slee sleef slik",
  5: "egel geel geld gelijk gids heel hees heg heide hek held hiel hield hij hik kegel leeg",
  6: "film helm hemd hemel kiem lijm mee meel mei meid meisje melk mes mijl mild slim smid",
  7: "aan al alle als dag dak dal dan dans dansen das deken denken een eend en familie fien fijn gaan gang gans haag haan haas hal ham hand handen in ja jam kaas kalf kennen kijken kind klas klein klimmen laag lam lang liggen maan maken makkelijk mama mens mensen middag mijn na nee negen nemen sla slak slang snel",
  8: "daar dat dit draak drie drinken eerlijk eieren eten feest fiets fietsen friet garage geit giraf gras grijs haar hamster hard heet herfst hert het hier iets jaar kaart kamer kast kasteel kat kelder kers kikker kinderen krijt lat lente leren letter letters maar markt meer meester merel met mier mist naar nat niet niets raam ree regen reiger rekenen ridder rijden rijst staan stad stam steen ster stil straat strand taal taart tafel tak tante tas tekenen tekst tellen tent thee tien tijger tikken traag tram trein trekker",
  9: "auto deur doen dokter dolfijn donker droog druif duidelijk duif duiken duim duin eekhoorn fluit fluiten fruit goed golf gom groen groente groot hoe hond honderd honing hoog hooi horen huis hun jong jongen juf jullie keuken kleur klok koe koek koken komen konijn kort koud kunnen kussen leuk luid modder moeder moeilijk moeten mogen mol molen mooi muis mus muur neus nog nonkel noot noten nu of olifant om oma onder ons oog ook oor oranje otter oud rood roos rots rustig sleutel stoel stoom storm stro suiker toe toets toetsen tokkelen tomaat toren torens tuin turnen tussen ui uil uit",
};

/** Alle woorden uit de woordenbank tot en met deze les. */
export function bankTot(les: number): Set<string> {
  return new Set(
    Object.entries(WOORDENBANK)
      .filter(([id]) => Number(id) <= les)
      .flatMap(([, woorden]) => woorden.split(" ")),
  );
}

/**
 * Woorden die niet in de woordenbank staan en toch in een zin van les 6 tot 9
 * voorkomen. Elk woord hier is aan Nick voorgelegd (docs/beslissingen.md, 36).
 * Leeg sinds 1 december 2026: "is" staat nu in de bank bij les 4.
 */
export const BUITEN_DE_BANK: string[] = [];

/** Nooit, ook niet als deel van een woord. */
export const NOOIT_ALS_DEEL = [
  "pipi", "pis", "kak", "kut", "fuk", "fuck", "poep", "lul", "kont", "tiet", "piemel", "neuk", "seks", "sex", "hoer", "slet", "shit",
  "klote", "tering", "kanker", "godver", "trut", "nazi", "neger", "mongool", "flikker",
];

/** Nooit als woord op zich. */
export const NOOIT_ALS_WOORD = ["gek", "dom", "stom", "dwaas", "zot", "sukkel", "idioot", "debiel"];

/** De twijfelgevallen: ze blijven eruit tot Nick anders beslist. "lijk" mag als deel van een woord (gelijk, eerlijk). */
export const TWIJFEL = [
  "eikel", "poes", "plas", "zak", "teef", "boer", "boeren", "scheet", "vet", "bil", "billen", "naakt", "lelijk", "dood", "ziek", "pijn",
  "bloed", "lijk", "oorlog", "wapen", "geweer", "zwaard", "bier", "wijn", "rook", "roken", "god", "kerk", "kerst", "heks", "hel", "dief",
  "slaaf", "rat", "gil", "mis", "sik",
];

/** Woorden over het lichaam: ze mogen getypt worden, maar niet in een zin en niet als woord om een les te openen. */
export const LICHAAM = ["hand", "handen", "haar", "neus", "oog", "oor", "duim", "voet", "vinger", "vingers", "keel", "hiel", "kies", "lijf"];
