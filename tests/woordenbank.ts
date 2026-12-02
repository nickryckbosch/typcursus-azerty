// De woordenbank per les (projectdocument 46), met de verboden woorden en de
// twijfelgevallen. Sinds de gespiegelde lettervolgorde (2 december 2026) komen
// de woorden van les 7 tot 13 uit projectdocument 56: 7 n b, 8 a p, 9 r u,
// 10 t y, 11 o z, 12 v c, 13 w x. De tests op de lesinhoud (les6-9.test.ts) gebruiken ze: een
// woord in les 6 tot 9 komt uit de woordenbank van die les of van een vorige les.
//
// Een woord toevoegen? Zet het hier bij zijn les, na overleg met Nick.

/** De woordenbank: per les de woorden die vanaf die les getypt kunnen worden. */
export const WOORDENBANK: Record<number, string> = {
  3: "de dek dekje die dijk dik dikke ei eik fee idee ik je jef jij kei kijk",
  4: "deel deksel elf elk elke fel fles ijs ijsje is keel kies kleed klei leek lees les lid lied liedje lief lijf slee sleef slik",
  5: "egel geel geld gelijk gids heel hees heg heide hek held hiel hield hij hik kegel leeg",
  6: "film helm hemd hemel kiem lijm mee meel mei meid meisje melk mes mijl mild slim smid",
  7: "bed beek bel bij blij bliksem deken denken een eend en fien fijn hebben in kennen kijken kind klein klimmen liggen mens mensen mijn nee negen nemen snel",
  8: "aan aap al alle als appel bad bakken bal banaan bank blad dag dak dal dan dans dansen das familie gaan gang gans glijbaan haag haan haas hal ham hand handen helpen ja jam kaas kalf kamp kip klas knap laag lam lamp lang maan maken makkelijk mama map middag na pad pap papa pen sap sla slak slang slapen spel spelen spin",
  9: "bakker beer beiaard berg brug bruin buren bus buur daar deur draak drie drinken druif duidelijk duif duiken duim duin eerlijk eieren garage giraf gras grijs haar hard hier huis hun jaar juf jullie kamer kelder kers keuken kikker kinderen kleur krab kunnen kussen leren leuk luid maar meer merel mier muis mus muur naar neus nu paard paars peer peper pinguin prei prinses raam ree regen reiger rekenen ridder rijden springen suiker ui uil",
  10: "baby dat dit eten feest fiets fietsen fietspad fluit fluiten friet fruit geit hamster heet herfst hert het iets kaart kast kasteel kat krijt lat lente letter letters markt meester met mist nat niet niets pasta piraat pyjama rijst rustig sleutel speeltijd staan stad stam steen step ster stil straat strand taal taart tafel tak tante tas tekenen tekst tellen tent thee tien tijger tikken traag tram trap trein trekker tuin tulp turnen tussen type typen uit",
  11: "auto bloem blokken boek boerderij boom boon boot bord bos boter boterham broer brood deze doen dokter dolfijn donker dorp droog eekhoorn ezel gezin goed golf gom groen groente groot hobby hoe hond honderd honing hoog hooi horen jong jongen klok koe koek koken komen konijn koper kort koud lezen lopen modder moeder moeilijk moeten mogen mol molen mooi muziek nog nonkel noot noten of olifant om oma onder ons onze oog ook oor op opa open oranje otter oud poetsen pony poort pop potlood puzzel regenboog roepen rood roos rots roze snoep soep speelgoed speurhond sport stoel stofbril stoom storm stro toe toets toetsen tokkelen tomaat toren torens yoyo zaad zand ze zebra zee zeep zeggen zeil zes zetel zien zij zijn zin zingen zitten zo zoeken zoet zolder zomer zon zout zus zuur",
  12: "acht avond boven brievenbus cadeau cavia citroen computer dicht douche geven heuvel kampvuur kever lachen licht lucht luchtschip machine nacht ochtend over picknick rivier schaap schaar schat schelp scherm schip schommel school schrift schrijven schuur tractor vader vakantie van varen varken veel veld verf verjaardag vers veulen vier vijf vijver vinden vinger vingers vis vliegen vlieger vliegtuig vlinder vloer voet vogel vol voor vos vragen vriend vriendin vrolijk zacht zeven",
  13: "antwoorden blauw bouwen erwt excuus extra jouw leeuw luxe meeuw mixen nieuw onweer sneeuw tandwiel taxi touw twaalf twee uurwerk waar wachten walvis warm wassen wat water we week weg wegwijzer wei weinig wel werken wesp weten wie wij wijzen willen wind winkel winter wit wolk woord woorden worm wortel xylofoon zandweg zwaaien zwaan zwart zwembad zwemmen",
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
