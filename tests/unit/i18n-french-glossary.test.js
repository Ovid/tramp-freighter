import { describe, expect, it } from 'vitest';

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
  [/systèmes du noyau/iu, 'systèmes centraux (core systems)'],
];

// "Étoile de Barnard" takes an article, so a bare star name cannot follow a
// preposition or que: "à Étoile de Barnard". "Le système {system}" always can.
const BARE_STAR_NAME =
  /(?<!\p{L})(?:à|de|que|pour|vers|depuis|dans) \{(?:system|systemName|destination)\}/iu;
// Always Delta du Paon, which takes no article
const FIXED_STAR = ['endgame.postCredits.colony'];

const keysMatching = (pattern) =>
  Object.keys(FR).filter((key) => pattern.test(FR[key]));

describe('French wording', () => {
  it.each(REJECTED)('never uses %s: the game says %s', (pattern) => {
    expect(keysMatching(pattern)).toEqual([]);
  });

  it('puts no bare star name after a preposition', () => {
    expect(keysMatching(BARE_STAR_NAME)).toEqual(FIXED_STAR);
  });
});
