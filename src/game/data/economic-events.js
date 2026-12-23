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
 * Every economic event, whole: how long it lasts, which prices it moves,
 * how often it fires and where. Name and description are read in the
 * active language each time they are read; a save holds only the type id.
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
    chance: 0.05, // 5% per day per eligible system
    targetSystems: 'mining', // Systems with ore production advantage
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
    chance: 0.03,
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
    chance: 0.04,
    targetSystems: 'core', // Sol Sphere systems
  },
};

/** Systems a 'core' event can strike (Sol and Alpha Centauri) */
export const CORE_SYSTEM_IDS = [SOL_SYSTEM_ID, ALPHA_CENTAURI_SYSTEM_ID];

/** Spectral classes of the mining systems a 'mining' event can strike */
export const MINING_SPECTRAL_CLASSES = ['M', 'L', 'T'];
