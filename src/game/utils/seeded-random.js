/**
 * @fileoverview Random numbers that repeat for the same seed, so reloading a
 * save can't change what happens. Game code uses this instead of Math.random.
 */

import { SEEDED_RANDOM_CONFIG } from '@game/constants/game.js';

const { HASH_SHIFT, LCG_MULTIPLIER, LCG_INCREMENT, LCG_MODULUS } =
  SEEDED_RANDOM_CONFIG;

/** A linear congruential generator; not cryptographically secure. */
export class SeededRandom {
  /** @param {string} seed */
  constructor(seed) {
    this.hash = this._stringToHash(seed);
  }

  /**
   * A signed 32-bit hash: each step multiplies by 31 and adds a character code.
   * @param {string} str
   * @returns {number}
   * @private
   */
  _stringToHash(str) {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      hash = (hash << HASH_SHIFT) - hash + str.charCodeAt(i);
      hash = hash & hash; // The sum can pass 32 bits; & wraps it back
    }
    return hash;
  }

  /**
   * The next number in [0, 1). The LCG parameters are from Numerical Recipes.
   * @returns {number}
   */
  next() {
    this.hash = (this.hash * LCG_MULTIPLIER + LCG_INCREMENT) % LCG_MODULUS;
    // The string hash can overflow to a negative number
    return Math.abs(this.hash) / LCG_MODULUS;
  }

  /**
   * @param {number} min - Inclusive
   * @param {number} max - Inclusive
   * @returns {number}
   */
  nextInt(min, max) {
    const range = max - min + 1;
    return Math.floor(this.next() * range) + min;
  }

  /**
   * @param {number} min
   * @param {number} max - Exclusive
   * @returns {number}
   */
  nextFloat(min, max) {
    const range = max - min;
    return this.next() * range + min;
  }

  /**
   * Returns a random element of `array`. Throws if it is empty.
   *
   * @template T
   * @param {readonly T[]} array
   * @returns {T}
   */
  pickRandom(array) {
    const item = array[this.nextInt(0, array.length - 1)];
    if (item === undefined)
      throw new Error('pickRandom needs a non-empty array');
    return item;
  }
}

/**
 * Salts `seed` with the game's own seed, so two games roll differently on
 * the same day and system. An empty game seed (saves from before games had
 * one) leaves `seed` as it was, so those saves keep their rolls.
 *
 * @param {string} gameSeed - state.meta.seed
 * @param {string} seed
 * @returns {string}
 */
export function withGameSeed(gameSeed, seed) {
  return gameSeed ? `${gameSeed}|${seed}` : seed;
}

/**
 * A SeededRandom seed that is the same for the same game, day, system, and
 * type, so a reload can't re-roll.
 *
 * @param {number} gameDay
 * @param {number} systemId
 * @param {string} encounterType - Such as 'combat' or 'negotiation'
 * @param {string} gameSeed - state.meta.seed
 * @returns {string}
 */
export function buildEncounterSeed(gameDay, systemId, encounterType, gameSeed) {
  return withGameSeed(gameSeed, `${gameDay}_${systemId}_${encounterType}`);
}

/**
 * Returns a random element of `array`, for callers that are given an rng
 * function rather than a SeededRandom. Throws if `array` is empty.
 *
 * @template T
 * @param {readonly T[]} array
 * @param {() => number} rngFn - Returns a number in [0, 1)
 * @returns {T}
 */
export function pickRandomFrom(array, rngFn) {
  const index = Math.min(Math.floor(rngFn() * array.length), array.length - 1);
  const item = array[index];
  if (item === undefined) {
    throw new Error('pickRandomFrom needs a non-empty array');
  }
  return item;
}

/**
 * An rng function for callers that pass none, which production callers never
 * do; it keeps the default deterministic.
 *
 * @param {string} label - Seed, named for the call site
 * @returns {function(): number}
 */
export function seededFallback(label) {
  const rng = new SeededRandom(label);
  return () => rng.next();
}
