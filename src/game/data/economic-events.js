/**
 * @fileoverview The economic events that move prices, and the systems each can
 * strike. game-events.js rolls them.
 */

import {
  ALPHA_CENTAURI_SYSTEM_ID,
  SOL_SYSTEM_ID,
} from '@game/constants/game.js';
import { t } from '@i18n/index.js';

/** @typedef {import('@game/game-events.js').EconomicEventType} EconomicEventType */

/**
 * Name and description are getters, so they follow the active language; a save
 * holds only the type id.
 *
 * An event price beats every normal price, so how often events strike sets how
 * fast a captain who chases them gets rich. `make balance` checks that pace
 * with the chaser bot.
 *
 * @type {Record<string, EconomicEventType>}
 */
export const ECONOMIC_EVENTS = {
  mining_strike: {
    get name() {
      return t('event.mining_strike.name');
    },
    get description() {
      return t('event.mining_strike.description');
    },
    duration: [10, 18],
    modifiers: {
      ore: 1.5,
      tritium: 1.3,
    },
    chance: 0.025,
    targetSystems: 'mining',
  },
  medical_emergency: {
    get name() {
      return t('event.medical_emergency.name');
    },
    get description() {
      return t('event.medical_emergency.description');
    },
    duration: [8, 14],
    modifiers: {
      medicine: 2.0,
    },
    chance: 0.01,
    targetSystems: 'any',
  },
  festival: {
    get name() {
      return t('event.festival.name');
    },
    get description() {
      return t('event.festival.description');
    },
    duration: [7, 12],
    modifiers: {
      electronics: 1.75,
      grain: 1.2,
    },
    chance: 0.02,
    targetSystems: 'core',
  },
};

/** Systems a 'core' event can strike */
export const CORE_SYSTEM_IDS = [SOL_SYSTEM_ID, ALPHA_CENTAURI_SYSTEM_ID];

/** Spectral classes of the systems a 'mining' event can strike */
export const MINING_SPECTRAL_CLASSES = ['M', 'L', 'T'];
