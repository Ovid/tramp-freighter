import { describe, expect, it } from 'vitest';

import { PASSENGER_CONFIG } from '@game/constants/missions.js';
import { translatorFor } from '@i18n/index.js';
import FR from '@i18n/locales/fr/index.js';

/**
 * One game term, one French word: the player must recognise the upgrade Cole
 * mentions, or the goods customs seize, under the name the panels give them.
 * Each row is a rejected translation and the one the game uses.
 */
const REJECTED = [
  [/extensions? de portée/iu, 'extenseur de portée (Range Extender)'],
  [/restreinte?s?(?!\p{L})/iu, 'réglementé (restricted goods)'],
  [/systèmes? de survie/iu, 'support vital (life support)'],
  [/moteurs? (?:tanaka|expérimenta)/iu, 'propulseur (the Tanaka drive)'],
  // Not followed by {: there it names an arm of a select
  [/(?<!\p{L})inspections?(?!\p{L}| \{)/iu, 'contrôle (customs inspection)'],
  [/(?<!\p{L})évasion(?!\p{L})/iu, 'évitement in combat, esquive at customs'],
  [/(?<!\p{L})recel(?:er|é)(?!\p{L})/iu, 'fourguer (the player sells)'],
  [/courti(?:er|ère) en renseignements/iu, 'courtier en informations'],
  [/(?<!\p{L})disputée?s?(?!\p{L})/iu, 'contesté (contested space)'],
  [/menu des paramètres/iu, 'réglages (settings)'],
  [/frange extérieure/iu, 'Confins (the Outer Reach region)'],
  [/(?<!\p{L})noyau(?!\p{L})/iu, 'systèmes centraux (core systems)'],
  [/(?:respecte[rz]?|franchi[rs]) la ligne/iu, 'piquet (picket line)'],
  [/taxes? d’amarrage/iu, 'frais d’amarrage (docking fee)'],
  [/(?<!\p{L})défiance(?!\p{L})/iu, 'insolence (défiance is distrust)'],
  // A hidden compartment keeps its goods, so a lost fight never takes it all
  [/perte de toute la cargaison/iu, 'cargaison de la soute (the hold)'],
  // A course is a race, or a delivery
  [/courses? (?:de|vers) Pavonis/iu, 'saut vers Pavonis (the Pavonis Run)'],
  // The manifest labels job cargo "Cargaison de mission"
  [
    /cargaisons? (?:\p{L}+ )?de contrats?/iu,
    'cargaison de mission (job cargo)',
  ],
  [
    /(?:l’inspecteur|(?<!\p{L})un agent)(?!\p{L})/iu,
    'l’inspectrice, une agente: the portrait is a woman',
  ],
  [
    /(?<!\p{L})(?:(?:votre|son|ce|du) (?:riche )?passager|on se plaint)(?!\p{L})/iu,
    'votre riche passagère, la personne qui voyage à votre bord: the passenger can be a woman',
  ],
];

// "Étoile de Barnard" takes an article, so a bare star name cannot follow a
// preposition or que: "à Étoile de Barnard". "Le système {system}" always can.
const BARE_STAR_NAME =
  /(?<!\p{L})(?:à|de|que|pour|vers|depuis|dans) \{(?:system|systemName|destination)\}/iu;
// Always Delta du Paon, which takes no article
const FIXED_STAR = ['endgame.postCredits.colony'];

// "Chef de station Kowalski" takes an article too: "à Chef de station Kowalski"
const BARE_NPC_NAME =
  /(?<!\p{L})(?:à|de|par|pour|avec|chez|sans) \{(?:npc|name)\}/iu;
// Only Cole's jobs stake an NPC's opinion, and his name takes no article
const FIXED_NPC = ['hud.activeMissions.abandon.npc'];

// "Étoile de Barnard ne vous proposera plus": a star offers no work
const BARE_STATION = /(?<!station )\{(?:station|giver)\}/iu;

// The player's ship has one engine; these two describe another ship
const OTHER_SHIPS = ['danger.distress.description', 'game.distress.respond'];

const keysMatching = (pattern) =>
  Object.keys(FR).filter((key) => pattern.test(FR[key]));

describe('French wording', () => {
  it.each(REJECTED)('never uses %s: the game says %s', (pattern) => {
    expect(keysMatching(pattern)).toEqual([]);
  });

  it('puts no bare star name after a preposition', () => {
    expect(keysMatching(BARE_STAR_NAME)).toEqual(FIXED_STAR);
  });

  it('puts no bare NPC name after a preposition', () => {
    expect(keysMatching(BARE_NPC_NAME)).toEqual(FIXED_NPC);
  });

  it('calls a station that acts "la station"', () => {
    expect(keysMatching(BARE_STATION)).toEqual([]);
  });

  it.each(Object.keys(PASSENGER_CONFIG.TYPES))(
    'calls a %s passenger the same on the job board and in the manifest',
    (type) => {
      const t = translatorFor('fr');
      expect(t('cargo.manifest.passengerType', { type })).toBe(
        t('jobs.board.passengerType', { type })
      );
    }
  );

  it("gives the player's ship one engine", () => {
    expect(keysMatching(/moteurs/iu)).toEqual(OTHER_SHIPS);
  });
});
