import { describe, expect, it } from 'vitest';

import { PASSENGER_CONFIG } from '@game/constants/missions.js';
import { translatorFor } from '@i18n/index.js';
import DE from '@i18n/locales/de/index.js';

/**
 * One game term, one German word, so the player recognises in dialogue what
 * the panels name. Each row is a rejected translation and the one the game
 * uses.
 */
const REJECTED = [
  [/Kapitän/iu, 'Captain, which has no feminine'],
  [/(?<!\p{L})(?:Schiffs)?rumpf/iu, 'Hülle (hull)'],
  [/(?<!\p{L})(?:Motor|Maschinenraum)/iu, 'Triebwerk (engine)'],
  [/Kraftstoff|Brennstoff/iu, 'Treibstoff (fuel)'],
  [/Laderaum|Ladebucht/iu, 'Frachtraum (hold)'],
  [/Ladeliste|Ladungsliste|manifest(?!\})/iu, 'Frachtliste (cargo manifest)'],
  [/Darlehen/iu, 'Kredit (loan)'],
  [/Zollinspektion|Zollprüfung|Durchsuchung/iu, 'Zollkontrolle (inspection)'],
  [
    /(?<!\p{L})(?:Zoll)?(?:Inspektor|Beamter|Beamte|Beamten)(?!\p{L})/iu,
    'Inspektorin, Beamtin: the portrait is a woman',
  ],
  [/Hilferuf/iu, 'Notruf (distress call)'],
  [/Lebenserhaltungssystem|Lebensunterstützung/iu, 'Lebenserhaltung'],
  [/Sternkarte/iu, 'Sternenkarte (starmap)'],
  [/(?<!\p{L})Jobs?(?!\p{L}|\}|, select)/iu, 'Auftrag (job)'],
  [
    /Liegegebühr|Hafengebühr|(?<!\p{L})Dockgebühr/iu,
    'Andockgebühr (docking fee)',
  ],
  [/(?<!\p{L})NSCs?(?!\p{L})/u, 'NPC'],
  [/beschränkt/iu, 'reguliert (restricted); beschränkt also means dim'],
  [/Range Extender|Reichweitenverlänger/iu, 'Reichweitenverstärker'],
  [/(?<!\p{L})Medizin(?!\p{L})/iu, 'Medikamente (medicine)'],
  [/Informationshändler|Infohändler/iu, 'Infobroker'],
  [/(?<!\p{L})Procyon/iu, 'Prokyon'],
  [/(?<!\p{L})(?:LJ|LY)(?!\p{L})/u, 'Lj (light-years)'],
  [/Außenregion|Äußere Weite/iu, 'Äußerer Rand (the Outer Reach)'],
  [
    /abgebrochene[nrs]? Vertrag/iu,
    'nicht erfüllt: a late or lost job closes the board too',
  ],
  [/mehr Strafe/iu, 'höhere Strafe, als du bezahlen kannst'],
  [
    /Fracht wurde ins All/iu,
    'Was im Frachtraum war: a hull breach spares the hidden compartment',
  ],
  [
    /Zivilisten geplündert/iu,
    'ausgeplündert: plündern takes places, not people',
  ],
  [/Ärger in .*Augen/iu, 'nach Ärger aussehen: Ärger in the eyes is annoyance'],
  [/Bis \{distance[^}]*\} Lichtjahren? um/iu, 'im Umkreis von … um'],
  [/Karten für dich liegen/iu, 'die Karten stehen gut für dich'],
  [
    /Chance auf Notrufe/iu,
    'Erfolgschance beim Notruf: the call is the player’s own',
  ],
  [
    /Niederlage im Kampf/iu,
    'Fehlschlag im Kampf: luck also saves a failed escape',
  ],
  [/gutes Geld verdienen/iu, 'günstig zu haben: the rumor names a low price'],
  [
    /Frachtraum ist leer/iu,
    'nichts abzuwerfen: half of a single unit is nothing to jettison',
  ],
  [/Regulierte Posten/iu, 'Regulierte Einheiten: a Posten is a whole stack'],
];

const NAMES =
  'npc|npcName|name|system|systemName|destination|giver|station|good';

// "Barnards Sterns", "Dr. Sarah Kims", "Lisles": a genitive -s is wrong on
// some name of every family, so "von {npc}" instead
const GENITIVE_NAME = new RegExp(String.raw`\{(?:${NAMES})\}(?:s|’)`, 'u');

// The article or adjective would need the gender of an unknown good
const ARTICLE_GOOD =
  /(?<!\p{L})(?:der|die|das|den|dem|des|vom|zum|zur|beim|im|am|ins|diese[mnrs]?|[dkms]?eine?[mnrs]?|\p{L}+(?:e|en|em|er|es)) \{good[,}]/iu;

// A star takes "bei", "nach", or "im System {system}"
const STAR_NAMES = Object.keys(DE)
  .filter((key) => key.startsWith('star.'))
  .map((key) => DE[key].replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
const ON_OR_IN_STAR = new RegExp(
  String.raw`(?<!\p{L})(?:auf|in|im) (?:\{(?:system|systemName|destination|station|giver)\}|(?:${STAR_NAMES.join('|')})(?!-?\p{L}))`,
  'iu'
);

const keysMatching = (pattern) =>
  Object.keys(DE).filter((key) => pattern.test(DE[key]));

describe('German wording', () => {
  it.each(REJECTED)('never uses %s: the game says %s', (pattern) => {
    expect(keysMatching(pattern)).toEqual([]);
  });

  it('puts no genitive ending on an inserted name', () => {
    expect(GENITIVE_NAME.test('{npc}s Rabatt')).toBe(true);
    expect(keysMatching(GENITIVE_NAME)).toEqual([]);
  });

  it('gives an inserted good no article or adjective', () => {
    expect(ARTICLE_GOOD.test('Nicht genug vom {good}')).toBe(true);
    expect(ARTICLE_GOOD.test('mit frischen {good}')).toBe(true);
    expect(ARTICLE_GOOD.test('dein {good}')).toBe(true);
    expect(ARTICLE_GOOD.test('das {good, select, ore {Erz} other {X}}')).toBe(
      true
    );
    expect(ARTICLE_GOOD.test('Nicht genug {good}')).toBe(false);
    expect(ARTICLE_GOOD.test('eine {good} abwerfen')).toBe(true);
    expect(keysMatching(ARTICLE_GOOD)).toEqual([]);
  });

  // Medikamente and Ersatzteile are plural
  it('gives an inserted good no singular verb', () => {
    expect(
      keysMatching(/\{good\}:? (?:kann|wird|ist|hat|war)(?!\p{L})/u)
    ).toEqual([]);
  });

  it('never puts anyone on or in a star', () => {
    expect(ON_OR_IN_STAR.test('auf Delta Pavonis')).toBe(true);
    expect(ON_OR_IN_STAR.test('in {system}')).toBe(true);
    expect(ON_OR_IN_STAR.test('im System {system}')).toBe(false);
    expect(ON_OR_IN_STAR.test('im Sirius-Pakt')).toBe(false);
    expect(keysMatching(ON_OR_IN_STAR)).toEqual([]);
  });

  // "Die Piraten haben Herr Lisle entführt" needs "Herrn", so the name has to
  // be the subject
  it('keeps the kidnapped passenger in the nominative', () => {
    const t = translatorFor('de');
    expect(
      t('game.negotiation.passengerSeized', {
        name: t('mission.cole.cole_passenger.passengerName'),
      })
    ).toContain('Herr Lisle wurde');
  });

  // They take cargo, and credits only when there is none
  it('says pirates who saw the medicine want tribute, not money', () => {
    for (const key of ['medicineDemand', 'medicineThenDemand']) {
      expect(DE[`game.negotiation.${key}`]).toContain('ihren Tribut');
    }
  });

  it('speaks to the pirates as a group', () => {
    const toOne =
      /(?<!\p{L})(?:Hör|Warte|Lass|du|dich|dir|deine?[mnrs]?)(?!\p{L})/iu;
    expect(toOne.test('„Warte! Ich habe Medikamente an Bord.“')).toBe(true);
    expect(toOne.test('„Aber dann lass mich weiterfliegen.“')).toBe(true);
    expect(
      keysMatching(toOne).filter((key) =>
        /^danger\.negotiation\..*Quote$/u.test(key)
      )
    ).toEqual([]);
  });

  it('counts one salvaged unit with a singular verb', () => {
    const t = translatorFor('de');
    expect(t('game.outcome.partialFit', { fitted: 1, total: 3 })).toBe(
      'Nur 1 von 3 Einheiten hatte Platz.'
    );
    expect(t('game.outcome.partialFit', { fitted: 2, total: 3 })).toBe(
      'Nur 2 von 3 Einheiten hatten Platz.'
    );
  });

  it.each(Object.keys(PASSENGER_CONFIG.TYPES))(
    'calls a %s passenger the same on the job board and in the manifest',
    (type) => {
      const t = translatorFor('de');
      expect(t('cargo.manifest.passengerType', { type })).toBe(
        t('jobs.board.passengerType', { type })
      );
    }
  );
});
