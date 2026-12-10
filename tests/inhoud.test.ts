import { describe, expect, it } from "vitest";
import { DELEN, LESSEN } from "../src/content";
import type { Blok } from "../src/content/types";
import tekstenNl from "../src/content/nl-BE/teksten.json";
import { SHIFT, isGeleerd } from "../src/logica/indeling";
import { controleerRegel } from "../src/logica/regelcheck";

// Dezelfde controle als in docs/11-lessen-data.md: elk item bevat alleen
// geleerde toetsen plus de spatie.
describe("lesinhoud", () => {
  it("bevat les 0 tot 16 in volgorde", () => {
    expect(LESSEN.map((l) => l.id)).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16]);
  });

  it("gebruikt alleen geleerde toetsen", () => {
    let aantal = 0;
    for (const les of LESSEN) {
      const geleerd = new Set(les.geleerdeToetsen);
      const items = [...les.groepjes, ...les.woorden, ...les.zinnen];
      for (const blok of les.online) {
        if ("regels" in blok) items.push(...(blok.regels ?? []));
        if ("regelsKort" in blok && blok.regelsKort) items.push(...blok.regelsKort);
        if ("toetsen" in blok) items.push(...blok.toetsen);
        if ("tekens" in blok) items.push(...blok.tekens);
        if ("woorden" in blok && blok.woorden) items.push(...blok.woorden);
      }
      for (const item of items) {
        aantal++;
        // een hoofdletter of de punt mag zodra "Shift" geleerd is (les 14)
        for (const teken of item === SHIFT ? [] : item) expect(isGeleerd(teken, geleerd), `les ${les.id}: "${item}"`).toBe(true);
      }
    }
    // 1627 sinds projectdocument 104, deel 8: een tweede regel reeksjes in Oefenregels 2 van les 3 tot 13 (11 regels meer)
    // 1653 sinds projectdocument 112, stap 3: woorden en zinnen met de q en de x, bakt en speelt, en vier voornamen (26 meer)
    expect(aantal).toBe(1653);
  });

  it("voldoet aan de regelcontrole: hoogstens 4 keer dezelfde vinger en 7 letters dezelfde hand na elkaar", () => {
    for (const les of LESSEN) {
      const regels = [...les.groepjes, ...les.woorden, ...les.zinnen];
      for (const blok of les.online) {
        if ("regels" in blok) regels.push(...(blok.regels ?? []));
        if ("regelsKort" in blok && blok.regelsKort) regels.push(...blok.regelsKort);
        if ("woorden" in blok && blok.woorden) regels.push(...blok.woorden);
      }
      for (const regel of regels) expect(controleerRegel(regel, les.geleerdeToetsen), `les ${les.id}: "${regel}"`).toEqual({ ok: true });
    }
  });

  it("zet elke les in precies een deel van het toetsenbordhuis", () => {
    const inDelen = DELEN.flatMap((d) => d.lessen).sort((a, b) => a - b);
    expect(inDelen).toEqual(LESSEN.map((l) => l.id));
    expect(DELEN.map((d) => d.nummer)).toEqual(DELEN.map((_, i) => i + 1));
  });

  it("heeft een tip bij elk oefenblok en elke eindoefening van les 1 tot 5, en een begroeting per les", () => {
    for (const les of LESSEN) {
      expect(les.begroeting, `les ${les.id}`).toBeTruthy();
      if (les.id === 0) continue;
      for (const blok of les.online) {
        if (blok.type === "reeks" || blok.type === "eindoefening") expect(blok.tip, `les ${les.id}: ${blok.titel}`).toBeTruthy();
      }
    }
  });

  it("beschrijft geen beweging in de spelletjes (K16)", () => {
    for (const les of LESSEN) {
      for (const blok of les.online) {
        if (blok.type !== "spel" || !blok.beschrijving) continue;
        expect(blok.beschrijving, `les ${les.id}: ${blok.titel}`).not.toMatch(/wiebel|schud|spring|rolt|glijdt|vliegt|knippert en/);
      }
    }
  });

  // Een intro heeft een tekst (in een tekstballon), of de velden van de intro
  // in stukken: tekstBoven, fien, jef en tekstOnder (docs/stijlgids.md, deel 10).
  // Start (les 0) heeft geen intro: de strook van de strip is het eerste scherm
  // (projectdocument 44; docs/beslissingen.md, punt 31).
  it("heeft in les 1 tot 5 een intro met een tekst of met volledige stukken", () => {
    expect(LESSEN[0].online.some((b) => b.type === "intro")).toBe(false);
    for (const les of LESSEN.filter((l) => l.id > 0)) {
      const intros = les.online.filter((b) => b.type === "intro");
      expect(intros.length, `les ${les.id}`).toBeGreaterThan(0);
      for (const blok of intros) {
        const waar = `les ${les.id}: ${blok.titel}`;
        const stukken = [blok.tekstBoven, blok.fien, blok.jef, blok.tekstOnder];
        if (stukken.every((x) => x === undefined)) {
          expect(blok.tekst?.trim(), `${waar}: geen tekst`).toBeTruthy();
          continue;
        }
        // in stukken: Fien en Jef zeggen elk iets, en er is geen tweede tekst ernaast
        expect(blok.fien?.trim(), `${waar}: fien ontbreekt`).toBeTruthy();
        expect(blok.jef?.trim(), `${waar}: jef ontbreekt`).toBeTruthy();
        expect(blok.tekst, `${waar}: tekst en stukken samen`).toBeUndefined();
        expect(Array.isArray(blok.tekstBoven) && blok.tekstBoven.length, `${waar}: tekstBoven`).toBeTruthy();
        expect(blok.tekstBoven!.length, `${waar}: hoogstens twee regels bovenaan`).toBeLessThanOrEqual(2);
        for (const zin of blok.tekstBoven!) expect(zin.trim(), `${waar}: lege regel in tekstBoven`).toBeTruthy();
        expect(blok.tekstOnder?.trim(), `${waar}: tekstOnder`).toBeTruthy();
        // een tekstballon naast een figuur is smal: een korte zin
        for (const zin of [blok.fien!, blok.jef!]) expect(zin.length, `${waar}: "${zin}" is te lang voor een tekstballon`).toBeLessThanOrEqual(60);
      }
    }
  });

  // Een strook van de strip (projectdocument 39, V8): twee of drie prenten,
  // hoogstens twee ballonnen per prent en korte zinnen, zonder tekst in de prent.
  it("heeft in elke strook twee of drie prenten met korte teksten", () => {
    for (const les of LESSEN) {
      for (const blok of les.online) {
        if (blok.type !== "strip") continue;
        const waar = `les ${les.id}: ${blok.titel}`;
        expect(blok.prenten.length, `${waar}: aantal prenten`).toBeGreaterThanOrEqual(2);
        expect(blok.prenten.length, `${waar}: aantal prenten`).toBeLessThanOrEqual(3);
        for (const prent of blok.prenten) {
          expect(prent.beschrijving.trim(), `${waar}: een prent zonder beschrijving`).toBeTruthy();
          expect((prent.ballonnen ?? []).length, `${waar}: hoogstens twee ballonnen per prent`).toBeLessThanOrEqual(2);
          for (const tekst of [prent.vertel, ...(prent.ballonnen ?? []).map((b) => b.tekst)]) {
            if (tekst === undefined) continue;
            expect(tekst.trim(), `${waar}: lege tekst`).toBeTruthy();
            expect(tekst.length, `${waar}: "${tekst}" is te lang voor een stripprent`).toBeLessThanOrEqual(60);
          }
        }
      }
    }
  });

  it("heeft een eindoefening met doel 90% in les 1 tot 5", () => {
    for (const les of LESSEN.filter((l) => l.id > 0)) {
      const eind = les.online.find((b) => b.type === "eindoefening");
      expect(eind && "doelNauwkeurigheid" in eind ? eind.doelNauwkeurigheid : null).toBe(0.9);
    }
  });

  // Start (les 0) na de klastest van 30 november (projectdocument 44;
  // docs/beslissingen.md, punt 31): eerst tonen, dan doen, en elke stap bouwt
  // voort op de vorige.
  describe("les 0: Start", () => {
    const les0 = LESSEN[0];
    const blok = <T extends Blok["type"]>(type: T) => les0.online.find((b) => b.type === type) as Extract<Blok, { type: T }>;

    it("heeft negen stappen in de volgorde van projectdocument 44, samen ongeveer 6 minuten", () => {
      expect(les0.online.map((b) => b.type)).toEqual([
        "strip",
        "houding",
        "toetsenbordcheck",
        "eigen-toetsenbord",
        "toetsenjacht",
        "toetsenbordhuis",
        "bultjes",
        "thuis",
        "afsluiter",
      ]);
      const duur = les0.online.reduce((som, b) => som + b.duurMinuten, 0);
      expect(duur).toBeGreaterThanOrEqual(5.5);
      expect(duur).toBeLessThanOrEqual(7);
    });

    it("meet niets: geen eindoefening, geen lamp", () => {
      expect(les0.online.some((b) => b.type === "eindoefening" || b.type === "zoek-toets")).toBe(false);
    });

    it("\"Links, rechts, duim\" en \"Licht aan in het huis\" zijn weg", () => {
      expect(les0.online.some((b) => (b.type as string) === "tik" || b.type === "spel")).toBe(false);
    });

    it("Goed zitten: drie kaartjes, elk met de naam van zijn latere prent (K5)", () => {
      const kaartjes = blok("houding").kaartjes;
      expect(kaartjes.map((k) => k.titel)).toEqual(["Voeten plat", "Rug recht", "Schouders los"]);
      expect(kaartjes.map((k) => k.prent)).toEqual(["voeten-plat", "rug-recht", "schouders-los"]);
    });

    it("Jouw toetsenbord: alleen de spatiebalk, met wat, waarmee en waar", () => {
      const b = blok("eigen-toetsenbord");
      expect(b.zegt).toBe("Kijk naar je eigen toetsenbord. Op het scherm zie je het ook.");
      expect(b.tekst).toBe("Druk op de **spatiebalk**: de lange toets onderaan.");
      expect(b.naam).toBe("De spatiebalk");
      expect(b.slot).toBe("Zie je? Wat je drukt, licht hier op.");
    });

    it("Toetsenjacht: drie nieuwe toetsen met naam en zin, daarna de vier door elkaar (de spatiebalk kent het kind al)", () => {
      const jacht = blok("toetsenjacht");
      expect(jacht.naamtoetsen.map((x) => x.toets)).toEqual(["enter", "backspace", "shift"]);
      for (const x of jacht.naamtoetsen) {
        expect(x.naam.trim()).toBeTruthy();
        expect(x.zin.trim()).toBeTruthy();
      }
      expect([...jacht.herhaling].sort()).toEqual(["backspace", "enter", "shift", "spatie"]);
    });

    it("Toetsenjacht: de laatste gevraagde toets is nooit Enter (anders slaat die Enter het slot over)", () => {
      expect(blok("toetsenjacht").herhaling.at(-1)).not.toBe("enter");
    });

    // De bijsturingen van 29 november (docs/beslissingen.md, 12y): de zinnen
    // die Nick goedkeurde, staan woord voor woord in de lesdata.
    it("Toetsenjacht: Enter gaat verder, en begint in een tekst een nieuwe regel", () => {
      const enter = blok("toetsenjacht").naamtoetsen.find((x) => x.toets === "enter");
      expect(enter?.zin).toBe("Met Enter ga je verder. In een tekst begint Enter een nieuwe regel.");
    });

    it("Het toetsenbordhuis: eerst de drie rijen van boven naar beneden, dan dezelfde drie door elkaar", () => {
      const b = blok("toetsenbordhuis");
      expect(b.begin).toBe("Het toetsenbord is zoals een huis. Kijk maar.");
      expect(b.rijen.map((r) => r.rij)).toEqual(["zolder", "woonkamer", "kelder"]);
      expect(b.rijen.map((r) => r.zegt)).toEqual([
        "Dit is de zolder: de bovenste rij letters.",
        "Dit is de woonkamer: de middelste rij letters.",
        "Dit is de kelder: de onderste rij letters.",
      ]);
      expect([...b.doorElkaar].sort()).toEqual(["kelder", "woonkamer", "zolder"]);
      // door elkaar: niet nog eens van boven naar beneden
      expect(b.doorElkaar).not.toEqual(["zolder", "woonkamer", "kelder"]);
      expect(b.opdracht).toBe("Druk op een letter van de **{rij}**.");
      expect(b.slot).toBe("Je kent ons huis! In de woonkamer wonen je vingers.");
    });

    it("De bultjes: eerst een beurt met open ogen, dan drie keer met de ogen dicht; daarna gaat het vanzelf verder", () => {
      const b = blok("bultjes");
      expect(b.eerst?.tekst).toBe(
        "In de woonkamer zitten twee toetsen met een klein bultje. Leg je wijsvingers erop en druk ze allebei in.",
      );
      expect(b.tekst).toBe("Sluit je ogen. Voel met je wijsvingers de twee bultjes. Druk ze allebei in.");
      expect(b.aantal).toBe(3);
      expect(b.gevonden).toBe("Gevonden!");
      expect(b.handenWeg).toBe("Handen in je schoot.");
      expect(b.aftellen).toEqual(["3", "2", "1"]);
      expect(b.opnieuw).toBe("Ogen dicht. Zoek de bultjes.");
      // geen zin meer bij een toets tijdens het aftellen: het aftellen blijft staan (projectdocument 71, N1)
      expect("teVroeg" in b).toBe(false);
      // geen eigen slot: na de laatste "Gevonden!" komt "Vingers thuis" (Nick, 1 december: "Ja, vanzelf")
      expect(b.slot).toBeUndefined();
      expect(les0.online[les0.online.indexOf(b) + 1].type).toBe("thuis");
    });

    it("Vingers thuis: de duim drukt de spatiebalk, en het slot zegt de hele startzin", () => {
      const b = blok("thuis");
      expect(b.tekst).toBe(
        "Je wijsvingers liggen op de bultjes. Leg je andere vingers op de gekleurde toetsen, en je duimen op de spatiebalk. Druk dan met je duim op de **spatiebalk**.",
      );
      expect(b.slot).toBe("Zo liggen je vingers thuis. Nu ken je de hele startzin: voeten plat, rug recht, schouders los, vingers thuis!");
      // de startzin begint met de zin van "Goed zitten" (K5)
      expect(b.slot.toLowerCase()).toContain(blok("houding").zegt.replace("!", "").toLowerCase());
    });

    // De thuisregel (docs/stijlgids.md, deel 9): een opdracht verwijst alleen
    // naar wat op het scherm staat en benoemd is.
    it("verwijst nooit naar \"de hand\"", () => {
      for (const b of [blok("bultjes"), blok("thuis")]) expect(JSON.stringify(b)).not.toMatch(/naar de hand\b/i);
    });

    it("noemt de letters f en j nog niet: dat doet les 1", () => {
      for (const b of [blok("eigen-toetsenbord"), blok("toetsenbordhuis"), blok("bultjes"), blok("thuis"), blok("afsluiter")]) {
        expect(JSON.stringify(b)).not.toMatch(/\b(de|een|letter) [fj]\b/i);
        expect(JSON.stringify(b)).not.toMatch(/\[[fj]\]/i);
      }
    });
  });

  // K26 (projectdocument 14, docs/stijlgids.md deel "Opdrachten en teksten"):
  // elke oefening zegt wat je doet, elk spel zegt waar je naartoe werkt.
  describe("opdrachten en doelzinnen (K26)", () => {
    const zinnen = (tekst: string) => tekst.split(/(?<=[.!?])\s+/).filter((z) => z.trim() !== "");

    it("elke oefening en elk spel heeft een korte opdracht", () => {
      for (const les of LESSEN) {
        for (const blok of les.online) {
          const types = ["zoek-toets", "reeks", "spel", "eindoefening", "houding", "eigen-toetsenbord", "toetsenjacht", "toetsenbordhuis", "bultjes", "thuis"];
          if (!types.includes(blok.type)) continue;
          // Het toetsenbordhuis heeft een opdracht per ronde, met de naam van de rij erin.
          const opdracht = blok.type === "toetsenbordhuis" ? blok.opdracht : blok.tekst;
          expect(opdracht, `les ${les.id}: ${blok.titel} heeft geen opdracht`).toBeTruthy();
          expect(zinnen(opdracht!).length, `les ${les.id}: ${blok.titel}: hoogstens drie korte zinnen`).toBeLessThanOrEqual(3);
        }
      }
    });

    it("elk spel heeft een doelzin: waar werk je naartoe", () => {
      for (const les of LESSEN) {
        for (const blok of les.online) {
          if (blok.type !== "spel") continue;
          expect(blok.doel?.trim(), `les ${les.id}: ${blok.titel} heeft geen doelzin`).toBeTruthy();
          expect(zinnen(blok.doel).length, `les ${les.id}: ${blok.titel}: doelzin te lang`).toBeLessThanOrEqual(3);
        }
      }
    });

    it("elke stap van Start (les 0) waarin het kind iets doet, heeft een slotzin: wat kan je nu", () => {
      for (const les of LESSEN) {
        for (const blok of les.online) {
          // De bultjes hebben geen eigen slot: "Vingers thuis" volgt er vanzelf op.
          if (blok.type !== "eigen-toetsenbord" && blok.type !== "toetsenjacht" && blok.type !== "toetsenbordhuis" && blok.type !== "thuis") continue;
          expect(blok.slot.trim(), `les ${les.id}: ${blok.titel} heeft geen slotzin`).toBeTruthy();
          expect(zinnen(blok.slot).length, `les ${les.id}: ${blok.titel}: slotzin te lang`).toBeLessThanOrEqual(3);
        }
      }
    });

    it("gebruikt nooit \"terug naar huis\": het huis is het hele toetsenbord", () => {
      const alles = JSON.stringify(LESSEN) + JSON.stringify(tekstenNl);
      expect(alles).not.toMatch(/terug naar huis/i);
    });
  });
});
