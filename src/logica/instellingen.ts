// Alle drempels voor de metingen per toets op een plaats, zodat ze na de
// klastest makkelijk bij te sturen zijn. De uitleg en de bronnen staan in
// docs/beslissingen.md (punt 7) en in projectdocument 12 "Metingen per toets".

export const METING = {
  /**
   * Een tijd onder deze grens telt niet mee: dat is een dubbele aanslag of
   * toevallig drukken. (Keybr gebruikt ook 40 ms.)
   */
  minTijdMs: 40,
  /**
   * Een tijd boven deze grens telt niet mee voor de tijd: het kind is dan eerder
   * afgeleid dan aan het typen. Zo'n aanslag wordt wel apart geteld als lange pauze.
   */
  maxTijdMs: 4000,
  /**
   * Zoveel pogingen (samenvattingen van een oefening) bewaren we volledig.
   * Oudere pogingen worden opgeteld per toets (aantal, fouten, verkeerde toetsen,
   * lange pauzes) en daarna weggegooid. Een poging is ongeveer 1 kB; 300 pogingen
   * blijven ruim onder de grens van localStorage (ongeveer 5 MB) en zijn goed
   * voor ongeveer 60 keer een hele les.
   */
  maxPogingen: 300,
} as const;

/**
 * De oefenpagina (docs/beslissingen.md, punt 26). Ook hier: alles op een plaats,
 * bij te sturen na de klastest.
 */
export const OEFENEN = {
  /** een beurt is een lus: zoveel kaarten "druk op de toets die je ziet" ... */
  kaarten: 5,
  /** ... en dan zoveel oefenregels */
  regels: 2,
  /** hoe lang een beurt kan duren, in minuten */
  minuten: [5, 10, 15],
  standaardMinuten: 10,
  /** "Nog 5 minuten" op het slotscherm */
  nogMinuten: 5,
  /** een toets kan pas een moeilijke letter zijn als ze minstens zo vaak getypt is */
  minAantal: 20,
  /** ... en als het kind bij minstens dit aandeel van de keren een fout maakte (het spiegelbeeld van de 90%-regel) */
  minFoutAandeel: 0.1,
  /** hoogstens zoveel moeilijke letters tegelijk */
  maxMoeilijk: 2,
  /** "ging al beter dan vorige keer": alleen als de letter in beide beurten minstens zo vaak kwam */
  minVoorBeter: 5,
  /** zoveel bolletjes "deze week extra geoefend" */
  bolletjes: 3,
} as const;
