import { ALPHA_CENTAURI_SYSTEM_ID, SOL_SYSTEM_ID } from '@game/constants.js';

/** @typedef {import('@game/game-events.js').EconomicEventType} EconomicEventType */

/**
 * Every economic event, whole: how long it lasts, which prices it moves,
 * how often it fires and where.
 *
 * @type {Record<string, EconomicEventType>}
 */
export const ECONOMIC_EVENTS = {
  mining_strike: {
    name: 'Mining Strike',
    description: 'Workers strike — ore and tritium in short supply',
    duration: [10, 18],
    modifiers: {
      ore: 1.5,
      tritium: 1.3,
    },
    chance: 0.05, // 5% per day per eligible system
    targetSystems: 'mining', // Systems with ore production advantage
  },
  medical_emergency: {
    name: 'Medical Emergency',
    description: 'Outbreak requires urgent medicine',
    duration: [8, 14],
    modifiers: {
      medicine: 2.0,
    },
    chance: 0.03,
    targetSystems: 'any',
  },
  festival: {
    name: 'Cultural Festival',
    description: 'Celebration drives demand for electronics and grain',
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
