// Het formaat van een les. Zie docs/11-lessen-data.md voor de betekenis van elk veld.

export interface KlassikaleStap {
  titel: string;
  duurMinuten: number;
  optioneel?: boolean;
  leerkracht: string;
  kinderen: string;
}

interface BlokBasis {
  titel: string;
  duurMinuten: number;
  tekst?: string;
}

export interface IntroBlok extends BlokBasis {
  type: "intro";
  /** een prent bij de tekst, in de zone van de prent; "huis": het huis met negen ramen (weergave/huis.ts). Geen les gebruikt het nog. */
  prent?: "huis";
  /**
   * Een intro in stukken, in plaats van een tekst in een tekstballon. Elke les
   * mag deze vorm gebruiken (les 1 doet het):
   * bovenaan een of twee losse zinnen, Fien en Jef groot in het midden met elk
   * een eigen tekstballon, en onderaan een zin boven de knop Verder.
   * Heeft het blok "fien" en "jef", dan gebruikt de intro deze indeling.
   */
  tekstBoven?: string[];
  /** wat Fien zegt, in haar eigen tekstballon */
  fien?: string;
  /** wat Jef zegt, in zijn eigen tekstballon */
  jef?: string;
  /** de zin boven de knop Verder, bv. wat het kind vandaag leert */
  tekstOnder?: string;
  /**
   * Toon de namen van de rijen (zolder, woonkamer, kelder) in de randtoetsen
   * links op het schermtoetsenbord, zolang deze intro in beeld is.
   */
  rijnamen?: boolean;
}

/** Een tekstballon in een stripprent. De app zet hem boven de prent (projectdocument 37, T7). */
export interface StripBallon {
  tekst: string;
  /** wie spreekt: het figuurtje links of rechts in de prent; daar staat de ballon, met het staartje naar beneden */
  wie: "links" | "rechts";
}

/** Een prent van een strook. De prent zelf heeft geen tekst; vertelkader en ballonnen zet de app erbij. */
export interface StripPrent {
  /** de naam van het bestand in src/beelden/strip/ (zonder extensie); leeg: een leeg stripvak */
  prent?: string;
  /**
   * Het wek-vak (projectdocument 39, V9): deze prent toont een machine uit het
   * verhaal (de id uit verhaal.json), in grijs zolang ze slaapt en in kleur als
   * het kind ze wakker typte. De knop "Wek de machine" staat erin.
   */
  machine?: string;
  /** wat er op de prent te zien is, voor wie de prent niet ziet (alt-tekst) */
  beschrijving: string;
  /** een korte vertelzin in een lichtgeel kader linksboven */
  vertel?: string;
  /** hoogstens twee ballonnen per prent, hoogstens twee korte zinnen per ballon */
  ballonnen?: StripBallon[];
  /**
   * Tekst die in het verhaal op een voorwerp staat: een kaartje, een strookje,
   * een blad in de typemachine (projectdocument 50). De prent zelf blijft zonder
   * tekst (projectdocument 37, T7): de app zet het opschrift erop, op een stukje
   * papier in de letter van een typemachine.
   */
  opschrift?: string;
  /**
   * De drie noten in de wind (projectdocument 49, R19): de app tekent ze in de
   * lucht van de prent, zoals de eerste drie noten van het lied van de stad.
   * In procent van de prent: de linkerbovenhoek (x, y) en de breedte van het groepje.
   */
  noten?: { x: number; y: number; breedte: number };
}

/**
 * Een strook van de strip (projectdocument 39, V8 en V11): twee of drie prenten
 * naast elkaar op een scherm zonder toetsenbord, met de knop Verder eronder.
 */
export interface StripBlok extends BlokBasis {
  type: "strip";
  prenten: StripPrent[];
  /**
   * Toon in een vak zonder prent de beschrijving van wat er moet komen
   * (projectdocument 47, afspraak: bij placeholderprenten al de tekst bouwen).
   * Alleen voor het verhaal, achter de schakelaar van de proef: de klas ziet
   * nooit een beschrijving, alleen een leeg vak (afspraak in projectdocument 07).
   */
  schets?: boolean;
}

/**
 * Een machine wakker typen (projectdocument 31, R10 en R11; projectdocument 39, V9):
 * het kind kiest hoe moeilijk, typt woorden en windt zo de veer van de machine op;
 * elke fout kost een vel papier in de typemachine (projectdocument 47, R17).
 * Alleen in het verhaal, nooit in een les.
 */
export interface MachineBlok extends BlokBasis {
  type: "machine";
  /** de id van de machine in verhaal.json */
  machine: string;
}

export interface ToetsenbordcheckBlok extends BlokBasis {
  type: "toetsenbordcheck";
  blokkeert: boolean;
  beschrijving?: string;
}

export interface ZoekToetsBlok extends BlokBasis {
  type: "zoek-toets";
  toetsen: string[];
  nadruk?: string[];
  /** het totale aantal kaarten, de vaste kaarten van `begin` meegeteld */
  aantal: number;
  /**
   * Vaste eerste kaarten, om een beweging in te oefenen: weg van je plek en
   * terug (les 3: d e d e d e d, dan k i k i k i k). Elke reeks eindigt op de
   * toets in de woonkamer, zodat de laatste beweging de terugkeer is. Daarna
   * komen de willekeurige kaarten (docs/beslissingen.md, 12w).
   */
  begin?: string[];
  /**
   * Streng met Shift (S6, projectdocument 67): een hoofdletter telt alleen met
   * de Shift van de andere hand. Voor de stap waar de beweging geleerd wordt
   * ("Zoek de hoofdletter", les 14). Ziet de app niet welke Shift, dan telt elke Shift.
   */
  strengeShift?: boolean;
  /**
   * Wacht op Start (K28): voor de eerste kaarten van een beurt met een tijd
   * (de oefenpagina). De app zet dit zelf; de lesdata gebruikt het niet.
   */
  metStart?: boolean;
}

export interface ReeksBlok extends BlokBasis {
  type: "reeks";
  regels: string[];
  /** korte tip van Fien of Jef, in de tekstballon naast de oefenregels */
  tip?: string;
}

export interface SpelBlok extends BlokBasis {
  type: "spel";
  spel: string;
  /**
   * De doelzin (K26): waar werkt het kind naartoe, en wat doet een goede toets.
   * Staat het hele spel in de tekstballon van Fien en Jef.
   */
  doel: string;
  /**
   * De slotzin: wat Fien en Jef zeggen als het spel klaar is, in hun tekstballon
   * (K26: wat de tekst belooft, zie je gebeuren). Vanaf les 5 staat hij in de
   * lesdata; "Over de beek" heeft zijn slotzin in teksten.json.
   */
  slot?: string;
  tekens: string[];
  woorden?: string[];
  /**
   * Vaste regels in volgorde, in plaats van woorden door elkaar (les 14: een
   * naam per bord; les 15: een zin per regel op het kaartje). De app zet elke
   * regel die af is als tekst op de strook (spellen/tekststrook.ts).
   */
  regels?: string[];
  beschrijving?: string;
}

export interface EindoefeningBlok extends BlokBasis {
  type: "eindoefening";
  regels: string[];
  regelsKort?: string[];
  doelNauwkeurigheid: number | null;
  /** korte tip van Fien of Jef, in de tekstballon naast de oefenregels */
  tip?: string;
  beschrijving?: string;
}

export interface AfsluiterBlok extends BlokBasis {
  type: "afsluiter";
}

// ---------- De stappen van de oriëntatieles (les 0) ----------
// Elke stap is een beweging die de app kan nakijken, geen overhoring. Er wordt
// niets gemeten. Alle teksten staan in de lesdata. De opdracht staat in "tekst".

/** Goed zitten: de houding, met drie rustige kaartjes. Geen toetsen. */
export interface HoudingBlok extends BlokBasis {
  type: "houding";
  /** wat Fien en Jef zeggen, in hun tekstballon */
  zegt: string;
  /**
   * "prent": de naam van een bestand in src/beelden/houding/ (zonder extensie).
   * Bestaat het, dan staat de prent boven de titel van het kaartje; anders
   * blijft het kaartje zonder prent, zonder leeg vak (projectdocument 44, K5).
   */
  kaartjes: { titel: string; tekst: string; prent?: string }[];
}

/** Een toets die het kind bij naam leert. De app herkent ze aan de toetscode. */
export type NaamToets = "spatie" | "enter" | "backspace" | "shift";

/** Toetsenjacht: zoek de toets die je ziet (spatiebalk, Enter, Backspace, Shift). */
export interface ToetsenjachtBlok extends BlokBasis {
  type: "toetsenjacht";
  /** de toetsen, in de volgorde van de eerste ronde; het schermtoetsenbord wijst ze dan aan */
  naamtoetsen: { toets: NaamToets; naam: string; zin: string }[];
  /**
   * Toetsen die het kind al kent uit een vorige stap (de spatiebalk, uit "Jouw
   * toetsenbord"): ze komen niet in de eerste ronde, wel in de herhaling, met
   * hun naam onder de tekening en hun zin in de tekstballon.
   */
  bekend?: { toets: NaamToets; naam: string; zin: string }[];
  /** de tweede ronde: zonder hulp, tot na een fout. De laatste is nooit Enter. */
  herhaling: NaamToets[];
  /** na een verkeerde toets, op een vaste plek */
  fout: string;
  /** wat Fien en Jef op het einde zeggen */
  slot: string;
}

/** Voel de bultjes: druk met gesloten ogen de twee toetsen met een bultje in. */
export interface BultjesBlok extends BlokBasis {
  type: "bultjes";
  /** hoe vaak het kind de twee bultjes zoekt */
  aantal: number;
  /** als beide bultjes gevonden zijn; blijft een seconde staan */
  gevonden: string;
  /** tussen twee beurten, boven het cijfer dat aftelt: de handen gaan van het toetsenbord */
  handenWeg: string;
  /** de cijfers van het aftellen, elk een seconde in beeld ("3", "2", "1") */
  aftellen: string[];
  /** na het aftellen: de volgende beurt. Blijft staan tot beide bultjes gevonden zijn. */
  opnieuw: string;
  /** na een andere toets */
  fout: string;
  /**
   * De slotzin; de getekende handen tonen dan alle vingers in kleur. Zonder
   * slotzin gaat het blok na de laatste "Gevonden!" vanzelf naar de volgende
   * stap ("Vingers thuis"): de wijsvingers blijven op de bultjes liggen.
   */
  slot?: string;
  /**
   * Eerst een beurt met open ogen (projectdocument 44, stap 7): de twee toetsen
   * met een bultje lichten op, het kind legt er de wijsvingers op en drukt ze in.
   */
  eerst?: { tekst: string; fout: string };
}

/** Jouw toetsenbord: het kind drukt de spatiebalk en ziet ze op het scherm oplichten. */
export interface EigenToetsenbordBlok extends BlokBasis {
  type: "eigen-toetsenbord";
  /** wat Fien en Jef zeggen, in hun tekstballon */
  zegt: string;
  /** de naam onder de getekende toets */
  naam: string;
  /** na een andere toets */
  fout: string;
  /** wat Fien en Jef zeggen als de spatiebalk gedrukt is */
  slot: string;
}

/** Een rij van het toetsenbordhuis: haar naam komt uit de teksten (rij.zolder ...). */
export type HuisRij = "zolder" | "woonkamer" | "kelder";

/**
 * Het toetsenbordhuis (projectdocument 44, stap 6): de drie rijen letters lichten
 * een voor een op met hun naam, en het kind drukt telkens een letter uit die rij.
 * Daarna dezelfde rijen door elkaar, zonder dat de rij vooraf oplicht.
 */
export interface HuisBlok extends BlokBasis {
  type: "toetsenbordhuis";
  /** het eerste scherm: wat Fien en Jef zeggen voor het kind op Verder drukt */
  begin: string;
  /** de rijen in de volgorde waarin ze voorgesteld worden, met wat Fien en Jef zeggen */
  rijen: { rij: HuisRij; zegt: string }[];
  /** de opdracht bij een rij; {rij} wordt de naam van de rij */
  opdracht: string;
  /** de rijen van de tweede ronde, zonder hulp vooraf */
  doorElkaar: HuisRij[];
  /** wat Fien en Jef zeggen in de tweede ronde */
  weetJeNog: string;
  /** na een toets van een andere rij */
  fout: string;
  /** wat Fien en Jef op het einde zeggen */
  slot: string;
}

/** Vingers thuis: alle vingers op hun thuistoets, de duimen op de spatiebalk; het kind drukt de spatiebalk. */
export interface ThuisBlok extends BlokBasis {
  type: "thuis";
  /** wat Fien en Jef zeggen als de spatiebalk gedrukt is */
  slot: string;
}

/** Een item van het dictee in een rustpunt: wat het kind hoort en typt. */
export interface DicteeItem {
  soort: "letter" | "woord" | "zin";
  /** wat het kind typt */
  tekst: string;
  /** bij een letter het steunwoord ("de m van melk"), bij een woord het zinnetje ("Ik drink uit een fles.") */
  steun?: string;
}

/**
 * Een rustpunt (rustpunten.json): geen les en geen toets, maar een meting na
 * een reeks lessen. Het blokkeert niet, en het kind krijgt geen punten en geen sterren.
 */
export interface Rustpunt {
  nummer: number;
  /**
   * De prent op de kaart van het startscherm: de naam van een bestand in
   * src/beelden/titelprenten/ (zonder extensie). Leeg: Fien en Jef in lucht en gras.
   */
  titelprent?: string;
  /** na deze les komt het rustpunt */
  naLes: number;
  /** hoe lang het ongeveer duurt, als woord ("vijf") */
  minuten: string;
  /** wat Fien en Jef zeggen op het eerste scherm */
  fien: string;
  jef: string;
  /** de lettercheck: elke geleerde letter een keer, in een vaste volgorde (elke klas krijgt hetzelfde) */
  letters: string[];
  dictee: DicteeItem[];
  /** de zinnen om over te typen, zonder schermtoetsenbord */
  overtypen: string[];
  /**
   * Het laatste rustpunt (rustpunt 4): na het slot typt het kind zijn naam en
   * krijgt het de reispas, en de leerkracht ziet het doel van de cursus naast
   * het overtypen (docs/beslissingen.md, 49).
   */
  reispas?: boolean;
}

/** Het eerste scherm van een rustpunt: wat er komt, en de knop Start. */
export interface RustpuntStartBlok extends BlokBasis {
  type: "rustpunt-start";
  fien: string;
  jef: string;
  minuten: string;
  /** true: het dictee heeft geen losse letters (rustpunt 4): "een woord of een zin" */
  zonderLetters?: boolean;
}

/** Rustpunt, deel 1: een letter op een kaart, zonder schermtoetsenbord. */
export interface LettercheckBlok extends BlokBasis {
  type: "lettercheck";
  letters: string[];
}

/** Rustpunt, deel 2: luisteren en typen. De stem van de app of de juf of meester zegt het item. */
export interface DicteeBlok extends BlokBasis {
  type: "dictee";
  items: DicteeItem[];
}

/** Rustpunt, deel 3: zinnen overtypen, zonder schermtoetsenbord. */
export interface OvertypenBlok extends BlokBasis {
  type: "overtypen";
  zinnen: string[];
}

/** Het slot van een rustpunt: wat de vingers kennen en wat nog oefening vraagt. Geen sterren. */
export interface RustpuntSlotBlok extends BlokBasis {
  type: "rustpunt-slot";
  nummer: number;
  /** alle letters van de lettercheck */
  letters: string[];
  /** true: na dit slot komt de reispas (rustpunt 4); de hoofdknop gaat ernaartoe */
  reispas?: boolean;
}

/** Na rustpunt 4: het kind typt zijn naam en krijgt de reispas (src/blokken/reispas.ts). */
export interface ReispasBlok extends BlokBasis {
  type: "reispas";
}

export type Blok =
  | IntroBlok
  | StripBlok
  | MachineBlok
  | ToetsenbordcheckBlok
  | ZoekToetsBlok
  | ReeksBlok
  | SpelBlok
  | EindoefeningBlok
  | AfsluiterBlok
  | HoudingBlok
  | ToetsenjachtBlok
  | BultjesBlok
  | EigenToetsenbordBlok
  | HuisBlok
  | ThuisBlok
  | RustpuntStartBlok
  | LettercheckBlok
  | DicteeBlok
  | OvertypenBlok
  | RustpuntSlotBlok
  | ReispasBlok;

export interface Les {
  id: number;
  titel: string;
  /**
   * Het woord van de leerkracht dat deze les opent (stand "woord",
   * projectdocument 34). Alleen letters van de lessen ervoor. Vanaf les 2.
   */
  lescode?: string;
  /** wat Fien en Jef op het startscherm zeggen als deze les aan de beurt is */
  begroeting?: string;
  /**
   * De titelprent op de intro (projectdocument 39, V2): de naam van een bestand
   * in src/beelden/titelprenten/ (zonder extensie). Leeg: het vak toont lucht en
   * gras, met Fien en Jef erin. Het vak heeft altijd dezelfde plek en maat.
   */
  titelprent?: string;
  /** De openingszin van het verhaal (projectdocument 31, R7), onder de titelprent. Mag leeg zijn; de regel houdt zijn hoogte. */
  openingszin?: string;
  nieuweToetsen: string[];
  geleerdeToetsen: string[];
  /**
   * Na deze les komt een rustpunt (projectdocumenten 62, 65 en 67: na les 6, 9
   * en 13, later ook na les 16). Wat het rustpunt vraagt, staat in
   * rustpunten.json; de regels in logica/rustpunt.ts.
   */
  rustpunt?: boolean;
  doelen: string[];
  klassikaal: { duurMinuten: number; materiaal: string; stappen: KlassikaleStap[] };
  online: Blok[];
  groepjes: string[];
  woorden: string[];
  zinnen: string[];
  tipLeerkracht: string;
}

/** Een deel van het toetsenbordhuis: een tabblad op het startscherm. */
export interface Deel {
  nummer: number;
  titel: string;
  /** de nummers (id) van de lessen in dit deel, in volgorde */
  lessen: number[];
}

/** Een machine uit de stad die het kind wakker typt. De zinnen staan hier, zodat elke machine haar eigen woorden heeft. */
export interface VerhaalMachine {
  id: string;
  /** met het lidwoord: "De speurhond" */
  naam: string;
  /** de naam van het bestand in src/beelden/machines/ (zonder extensie), in kleur; grijs maakt de app */
  prent: string;
  stil: string;
  vraag: string;
  slaapt: string;
  wakker: string;
  uitleg: string;
  stukje: string;
  slot: string;
  verloren: string;
  /**
   * Waar de opwindsleutel op de prent staat (projectdocument 47, R18), in procent
   * van de prent: het midden (x, y) en de breedte. De app tekent de sleutel zelf,
   * zodat hij kan draaien. Zonder dit veld is er geen sleutel en geen spoor.
   */
  sleutel?: { x: number; y: number; maat: number };
}

/** Een hoofdstuk van de strip (projectdocument 39, V7 en V8). */
export interface Hoofdstuk {
  id: number;
  titel: string;
  /** een zin op het verhaaloverzicht */
  zin?: string;
  /** de naam van het bestand in src/beelden/verhaal/ (zonder extensie) */
  omslag?: string;
  /**
   * Hoe hoog de omslag op de grote kaart van het tabblad Verhaal staat: de
   * verticale object-position in procent (0 = de bovenkant blijft, 100 = de
   * onderkant blijft). Zonder veld: 70, zoals de titelprenten (projectdocument
   * 108). Lager voor een omslag waar boven iets belangrijks staat (de ridder,
   * de vliegende verkenner, de borden van de wegwijzer; projectdocument 115).
   * De kleine omslagen rechts blijven gecentreerd.
   */
  omslagHoogte?: number;
  /** het hoofdstuk gaat open als deze les tot het einde gedaan is */
  naLes: number;
  /**
   * De les waarna het hoofdstuk later opengaat, als die les nog niet bestaat.
   * In de proef staat `naLes` dan op de laatste les die al bestaat
   * (projectdocument 40, P4). De app gebruikt dit veld niet: het is een
   * geheugensteun, en een test faalt zodra de les er is. Sinds les 6 tot 9
   * bestaan, heeft geen hoofdstuk het nog nodig (hoofdstuk 2 na les 6,
   * hoofdstuk 3 na les 7; docs/beslissingen.md, 36).
   */
  naLesLater?: number;
  /** de stroken zijn de strip-blokken van deze les (hoofdstuk 1 is de strook van les 0) */
  uitLes?: number;
  /** de id van de machine van dit hoofdstuk; een machine die nog niet in verhaal.json staat, is alleen een merkteken */
  machine?: string;
  stroken?: { prenten: StripPrent[] }[];
  /**
   * De slotstrook (projectdocument 50): wat er gebeurt nadat de machine wakker
   * is. Ze komt na het wekken. Is de machine al wakker, dan gaat "Verder" in
   * het wek-vak er meteen naartoe; wie de machine niet wakker krijgt, kan toch
   * verder lezen (blokken/machine.ts).
   */
  naWekken?: { prenten: StripPrent[] }[];
}

export interface Verhaal {
  hoofdstukken: Hoofdstuk[];
  machines: VerhaalMachine[];
}
