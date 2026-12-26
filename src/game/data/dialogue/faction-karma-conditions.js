/**
 * @fileoverview Checks on the player's karma and faction standing that
 * dialogue choices use as conditions, and the greeting text that depends on
 * them.
 */

import { FACTION_CONFIG, KARMA_CONFIG } from '@game/constants/danger.js';
import { t } from '@i18n/index.js';

/**
 * @typedef {{karma: number, factionReps: Record<string, number|undefined>}} KarmaContext
 */

/** @typedef {import('@game/state/game-state').Faction} Faction */

/**
 * @param {Faction} faction
 * @param {number} minRep
 * @param {KarmaContext} context
 * @returns {boolean}
 * @throws {Error} If `faction` is not one of FACTION_CONFIG.FACTIONS
 */
export function hasFactionRep(faction, minRep, context) {
  if (!FACTION_CONFIG.FACTIONS.some((f) => f === faction)) {
    throw new Error(`Invalid faction in dialogue condition: ${faction}`);
  }

  const factionRep = context.factionReps[faction] || 0;
  return factionRep >= minRep;
}

/**
 * @param {number} minKarma
 * @param {KarmaContext} context
 * @returns {boolean}
 * @internal
 */
export function hasKarma(minKarma, context) {
  return context.karma >= minKarma;
}

/**
 * @param {number} maxKarma
 * @param {KarmaContext} context
 * @returns {boolean}
 * @internal
 */
export function hasMaxKarma(maxKarma, context) {
  return context.karma <= maxKarma;
}

/**
 * @param {KarmaContext} context
 * @returns {boolean}
 */
export function isTrustedByAuthorities(context) {
  return hasFactionRep(
    'authorities',
    FACTION_CONFIG.REPUTATION_THRESHOLDS.HIGH,
    context
  );
}

/**
 * Returns whether the outlaws think well of the player: a bad name with them
 * doesn't count.
 *
 * @param {KarmaContext} context
 * @returns {boolean}
 */
export function isKnownToOutlaws(context) {
  return hasFactionRep(
    'outlaws',
    FACTION_CONFIG.REPUTATION_THRESHOLDS.HIGH,
    context
  );
}

/**
 * @param {KarmaContext} context
 * @returns {boolean}
 */
export function isFriendToCivilians(context) {
  return hasFactionRep(
    'civilians',
    FACTION_CONFIG.REPUTATION_THRESHOLDS.HIGH,
    context
  );
}

/**
 * @param {KarmaContext} context
 * @returns {boolean}
 */
export function hasGoodKarma(context) {
  return hasKarma(KARMA_CONFIG.THRESHOLDS.GOOD, context);
}

/**
 * @param {KarmaContext} context
 * @returns {boolean}
 */
export function hasBadKarma(context) {
  return hasMaxKarma(KARMA_CONFIG.THRESHOLDS.BAD, context);
}

/**
 * @param {KarmaContext} context
 * @returns {boolean}
 */
export function isWantedByAuthorities(context) {
  const authorityRep = context.factionReps.authorities || 0;
  return authorityRep <= FACTION_CONFIG.REPUTATION_THRESHOLDS.LOW;
}

/**
 * Returns whether the player stands well with `highFaction` and badly with
 * `lowFaction`. Standing well takes only MODERATE reputation here.
 *
 * @param {Faction} highFaction
 * @param {Faction} lowFaction
 * @param {KarmaContext} context
 * @returns {boolean}
 */
export function hasMixedReputation(highFaction, lowFaction, context) {
  const highRep = context.factionReps[highFaction] || 0;
  const lowRep = context.factionReps[lowFaction] || 0;
  return (
    highRep >= FACTION_CONFIG.REPUTATION_THRESHOLDS.MODERATE &&
    lowRep <= FACTION_CONFIG.REPUTATION_THRESHOLDS.LOW
  );
}

/**
 * Returns text to append to a greeting for an NPC's first impression of the
 * player's karma, or '' when the karma is unremarkable.
 *
 * @param {number} karma
 * @param {string} npcPersonality - 'lawful' or 'chaotic'; anything else is
 *   neutral
 * @returns {string}
 */
export function getKarmaFirstImpression(karma, npcPersonality = 'neutral') {
  if (karma >= KARMA_CONFIG.THRESHOLDS.VERY_GOOD) {
    switch (npcPersonality) {
      case 'lawful':
        return t('dialogue.faction.karma.veryGood.lawful');
      case 'chaotic':
        return t('dialogue.faction.karma.veryGood.chaotic');
      default:
        return t('dialogue.faction.karma.veryGood.neutral');
    }
  } else if (karma >= KARMA_CONFIG.THRESHOLDS.GOOD) {
    switch (npcPersonality) {
      case 'lawful':
        return t('dialogue.faction.karma.good.lawful');
      case 'chaotic':
        return t('dialogue.faction.karma.good.chaotic');
      default:
        return t('dialogue.faction.karma.good.neutral');
    }
  } else if (karma <= KARMA_CONFIG.THRESHOLDS.VERY_BAD) {
    switch (npcPersonality) {
      case 'lawful':
        return t('dialogue.faction.karma.veryBad.lawful');
      case 'chaotic':
        return t('dialogue.faction.karma.veryBad.chaotic');
      default:
        return t('dialogue.faction.karma.veryBad.neutral');
    }
  } else if (karma <= KARMA_CONFIG.THRESHOLDS.BAD) {
    switch (npcPersonality) {
      case 'lawful':
        return t('dialogue.faction.karma.bad.lawful');
      case 'chaotic':
        return t('dialogue.faction.karma.bad.chaotic');
      default:
        return t('dialogue.faction.karma.bad.neutral');
    }
  }

  return '';
}

/**
 * Returns text to append to an NPC's line for the player's standing with
 * `npcFaction`, or '' when the standing is unremarkable.
 *
 * @param {Faction} npcFaction
 * @param {KarmaContext} context
 * @returns {string}
 */
export function getFactionAttitudeModifier(npcFaction, context) {
  const factionRep = context.factionReps[npcFaction] || 0;

  if (factionRep >= FACTION_CONFIG.REPUTATION_THRESHOLDS.VERY_HIGH) {
    return t('dialogue.faction.attitude.veryHigh');
  } else if (factionRep >= FACTION_CONFIG.REPUTATION_THRESHOLDS.HIGH) {
    return t('dialogue.faction.attitude.high');
  } else if (factionRep <= FACTION_CONFIG.REPUTATION_THRESHOLDS.EXTREME_LOW) {
    return t('dialogue.faction.attitude.extremeLow');
  } else if (factionRep <= FACTION_CONFIG.REPUTATION_THRESHOLDS.VERY_LOW) {
    return t('dialogue.faction.attitude.veryLow');
  }

  return '';
}
