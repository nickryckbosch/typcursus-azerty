// De woordenbank per les (projectdocument 46), met de verboden woorden en de
// twijfelgevallen. Sinds de gespiegelde lettervolgorde (2 december 2026) komen
// de woorden van les 7 tot 13 uit projectdocument 56: 7 n b, 8 a p, 9 r u,
// 10 t y, 11 o z, 12 v c, 13 w x. De tests op de lesinhoud (les6-9.test.ts) gebruiken ze: een
// woord in les 6 tot 9 komt uit de woordenbank van die les of van een vorige les.
//
// Versie 5 (9 december 2026): woorden met de q en de x (projectdocument 112, stap 3).
// Versie 4 (2 december 2026): de woorden en de namen van les 14 tot 16 (projectdocumenten 67 tot 69).
// Versie 3 (2 december 2026): extra woorden voor les 7 tot 9 (projectdocument 59), en "speel" (Nick, 13.46 uur).
//
// Een woord toevoegen? Zet het hier bij zijn les, na overleg met Nick.

/** De woordenbank: per les de woorden die vanaf die les getypt kunnen worden. */
export const WOORDENBANK: Record<number, string> = {
  3: "de dek dekje die dijk dik dikke ei eik fee idee ik je jef jij keek kei kijk",
  4: "deel deksel elf elk elke fel fles ijs ijsje is keel kies kleed klei klik leek lees lelie les lid lied liedje liedjes lief liefde lijf slee sleef slik",
  5: "egel geef geel geld gelijk gids heel hees heg heide hek held hiel hield hij hik kegel leeg leg",
  6: "film helm hemd hemel kiem lijm mee meel mei meid meisje melk mes mijl mild slim smid",
  7: "bed beek beekje been beide bekend bel bellen benen bes beslissen bessen big biggen bij bijen bijl binnen blij blijf blik blikje blikken bliksem blind degen deken dekken den denken dennen ding dingen een eend eendje eens eigen einde en engel enkel fien fijn geen heb hebben heldin hen hinkelen in kegelen ken kennen kijken kind kindje klein klikken klimmen klinken kneden knie knikken lekken liggen lijn lijnen linde mens mensen midden mijn nee neef neem negen nek nemen niks snel",
  8: "aai aaien aan aap aapje al alle allemaal als apen appel appels bad bakken bal balk ballen banaan bang bank blad dag dagen dak daken dal dalen dames dan dans dansen das eiland familie gaan gang gans gapen glijbaan haag haai haak haan haas hagel haken hal half ham hand handen hangen hap happen helpen ja jam jas jassen kaak kaas kade kalf kam kameel kamp kan kanaal kans kapel kapje kip klappen klas knap laag laan laden laken lam lama lamp lampen land lang lap lepel maak maan maand mag maken makkelijk mama mand manden map middag na naam nagel nam namen paal pad pak pakje pakken pan panda pannen pap papa papegaai pas pen pijl plak plakken plan plank plannen plein samen sap sla slaap slak slang slank slapen spaak spannend speel spek spel speld spelen spiegel spin spinnen",
  9: "aquarel aquarium bakker beer beiaard berg brief bril brug bruin buik buren bus buur daar deur dier dieren draai draaien draak dragen drie drinken druif druk drukken drum druppel duidelijk duif duiken duim duin dun duur eerlijk eieren fris fuif garage geluid geur giraf graag graan grap grappig gras grijs gum haar hard haring harp hier huid huis hun jaar jarig juf jullie jurk kaars kamer kar karren kelder kerk kers keuken kikker kinderen klaar kleur klimrek knikker knikkers krab kruid kruk kunnen kus kussen leren leuk luid maar meer merel mier mug muis mus muur naar neus nu nul paard paars parel park peer peper peren pinguin pluim prei prijs prinses pruim raam rand ree regen reiger rek rekenen rem remmen ren rennen reus ridder ridders rij rijden rijen rijm ring rug ruik ruiken ruil ruilen ruim rups sparen springen squash suiker surfen ui uien uil uren uur",
  10: "baby bakt dat dit draait eten feest fiets fietsen fietspad fluit fluiten friet fruit geit hamster heeft heet herfst hert het iets juist kaart kast kasteel kat kerst kijkt krijt lat lente letter letters markt meester met mist nat niet niets pakt pasta piraat pyjama rijst rustig sleutel speelt speeltijd staan stad stam steen step ster stil straat strand taal taart tafel tak tante tas tekenen tekst tellen tent thee tien tijger tikken traag tram trap trein trekker tuin tulp turnen tussen type typen typt uit",
  11: "auto bloem blokken boek boerderij boom boon boot bord bos boter boterham broer brood deze doen dokter dolfijn donker dorp droog eekhoorn equator ezel gezin goed golf gom groen groente groot hobby hoe hond honderd honing hoog hooi horen jong jongen klok koe koek koffer koken kom komen konijn koper kort koud lezen loopt lopen modder moeder moeilijk moeten mogen mol molen mooi morgen muziek nog nonkel noot noten of olifant om oma onder ons onze oog ook oor op opa open oranje otter oud poetsen pony poort pop potlood puzzel quiz regenboog roepen rood roos rots roze snoep soep speelgoed speurhond sport stoel stofbril stoom storm stro toe toets toetsen tokkelen tomaat toren torens yoyo zaad zand ze zebra zee zeep zeggen zegt zeil zes zetel zien zij zijn zin zingen zitten zo zoeken zoet zolder zomer zon zout zus zuur",
  12: "acht aquaduct avond boven brievenbus cadeau cavia citroen computer dicht douche geven gevonden heuvel kampvuur kever lachen licht lucht luchtschip machine nacht ochtend over picknick quiche rivier schaap schaar schat schelp scherm schip schommel school schrift schrijven schuur tractor vader vakantie van varen varken veel veld verf verjaardag vers veulen vier vijf vijver vinden vinger vingers vis vliegen vlieger vliegtuig vlinder vloer voet vogel vol voor vos vragen vriend vriendin vrolijk zacht zeven zover",
  13: "antwoorden blauw bouwen box erwt examen excursie excuus experiment extra jouw leeuw luxe lynx meeuw mixen nieuw onweer pixel saxofoon sneeuw tandwiel taxi touw twaalf twee uurwerk waar wachten walvis warm was wassen wat water we week weg wegwijzer wei weinig wel werken wesp weten wie wij wijzen willen wind winkel winter wit wolk woord woorden worm wortel xylofoon zandweg zwaaien zwaan zwart zwembad zwemmen",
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
export const NOOIT_ALS_WOORD = [
  "gek", "dom", "stom", "dwaas", "zot", "sukkel", "idioot", "debiel",
  // afgekeurd door Nick op 2 december 2026 (projectdocument 59); "klappen" en "luid" mogen wel
  "god", "bidden", "bende", "gemeen", "lieg", "klap", "lui", "huilen", "blaas", "kaal",
];

/**
 * "pasen" wachtte op de lessen met hoofdletters (projectdocument 59). Sinds les 14
 * staat "Pasen" bij de namen (NAMEN); met een kleine letter komt het nergens.
 */
export const WACHT_OP_HOOFDLETTER = ["pasen"];

/**
 * Namen, met een hoofdletter (vanaf les 14; projectdocumenten 67 en 68, beslist
 * door Nick op 2 december 2026): de namen uit het verhaal, de straatnamen op de
 * borden van de wegwijzer, steden en rivieren, en Pasen.
 */
export const NAMEN = "Fien Jef Tokkeldorp Tokkelstad Kerkstraat Molenweg Lindelaan Beekstraat Vijverpad Gent Brugge Leuven Hasselt Mechelen Oostende Schelde Maas Pasen".split(" ");

/**
 * Voornamen (projectdocument 69, Nick op 2 december 2026): Fien en Jef, de namen
 * die Nick vroeg (Loes, Witse, Flor, Amir), en een gemengde lijst gewone namen.
 * Sinds 9 december 2026 ook Quinten, Max, Felix en Alex: namen met de q en de x
 * (projectdocument 112, stap 3).
 * De regels: geen voornaam is het woord om een les te openen, behalve Fien; een
 * voornaam staat nooit bij een woord van NIET_OVER_PERSOON; en de andere
 * voornamen dan Fien en Jef staan alleen in een rij namen, niet in een zin.
 */
export const VOORNAMEN = "Fien Jef Loes Witse Flor Amir Amira Yusuf Omar Sami Aya Nora Emma Noor Lotte Mila Sara Lina Nina Finn Lars Adam Lucas Noah Milan Tom Sem Quinten Max Felix Alex".split(" ");

/**
 * De twijfelgevallen: ze blijven eruit tot Nick anders beslist. "lijk" mag als deel van een woord (gelijk, eerlijk).
 * Kerk en kerst mogen sinds 2 december 2026; "god" staat sindsdien bij NOOIT_ALS_WOORD (projectdocument 59).
 */
export const TWIJFEL = [
  "eikel", "poes", "plas", "zak", "teef", "boer", "boeren", "scheet", "vet", "bil", "billen", "naakt", "lelijk", "dood", "ziek", "pijn",
  "bloed", "lijk", "oorlog", "wapen", "geweer", "zwaard", "bier", "wijn", "rook", "roken", "heks", "hel", "dief",
  "slaaf", "rat", "gil", "mis", "sik",
];

/** Woorden over het lichaam: ze mogen getypt worden, maar niet in een zin en niet als woord om een les te openen. */
export const LICHAAM = [
  "hand", "handen", "haar", "neus", "oog", "oor", "duim", "voet", "vinger", "vingers", "keel", "hiel", "kies", "lijf",
  // sinds 2 december 2026 (projectdocument 59)
  "been", "benen", "knie", "nek", "enkel", "kaak", "nagel", "buik", "huid", "rug",
];

/**
 * Woorden die nooit over een persoon mogen gaan ("dik" mag over een dier of een ding, Nick op 1 december 2026;
 * dun, slank en blind sinds 2 december, projectdocument 59). Een test kan niet raden of een zin over een persoon
 * gaat; daarom staan ze in geen enkele zin, en zijn ze nooit het woord om een les te openen.
 */
export const NIET_OVER_PERSOON = ["dik", "dikke", "lijf", "dun", "slank", "blind"];
