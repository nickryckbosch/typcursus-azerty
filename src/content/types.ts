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
  /** een prent bij de tekst, in de zone van de prent; "huis": het huis van "Licht aan in het huis" */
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
  tekens: string[];
  woorden?: string[];
  rijen?: ("zolder" | "woonkamer" | "kelder")[];
  rondes?: number;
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
  kaartjes: { titel: string; tekst: string }[];
}

/** Een toets die het kind bij naam leert. De app herkent ze aan de toetscode. */
export type NaamToets = "spatie" | "enter" | "backspace" | "shift";

/** Toetsenjacht: zoek de toets die je ziet (spatiebalk, Enter, Backspace, Shift). */
export interface ToetsenjachtBlok extends BlokBasis {
  type: "toetsenjacht";
  /** de toetsen, in de volgorde van de eerste ronde; het schermtoetsenbord wijst ze dan aan */
  naamtoetsen: { toets: NaamToets; naam: string; zin: string }[];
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
  /** een toets tijdens het aftellen: ze telt niet, het aftellen loopt verder */
  teVroeg: string;
  /** na een andere toets */
  fout: string;
  /** de slotzin; de getekende handen tonen dan alle vingers in kleur */
  slot: string;
}

/** Links, rechts, duim: tik met de vinger die je ziet (de twee bultjes en de spatiebalk). */
export interface TikBlok extends BlokBasis {
  type: "tik";
  volgorde: ("links" | "rechts" | "duim")[];
  /** het woord op de kaart, per vinger */
  opKaart: { links: string; rechts: string; duim: string };
  /**
   * De hulpregel onder de kaart, per vinger: welke vinger, en waar ze ligt
   * ("linkerwijsvinger, op het bultje"). Zonder letters: les 0 noemt de f en de j niet.
   */
  hulp: { links: string; rechts: string; duim: string };
  /** de wijsvinger van de verkeerde hand */
  foutHand: string;
  /** een andere verkeerde toets */
  foutVinger: string;
  slot: string;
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
  | TikBlok;

export interface Les {
  id: number;
  titel: string;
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
}

/** Een hoofdstuk van de strip (projectdocument 39, V7 en V8). */
export interface Hoofdstuk {
  id: number;
  titel: string;
  /** een zin op het verhaaloverzicht */
  zin?: string;
  /** de naam van het bestand in src/beelden/verhaal/ (zonder extensie) */
  omslag?: string;
  /** het hoofdstuk gaat open als deze les tot het einde gedaan is */
  naLes: number;
  /** de stroken zijn de strip-blokken van deze les (hoofdstuk 1 is de strook van les 0) */
  uitLes?: number;
  /** de id van de machine van dit hoofdstuk; een machine die nog niet in verhaal.json staat, is alleen een merkteken */
  machine?: string;
  stroken?: { prenten: StripPrent[] }[];
}

export interface Verhaal {
  hoofdstukken: Hoofdstuk[];
  machines: VerhaalMachine[];
}
