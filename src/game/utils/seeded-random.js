/**
 * @fileoverview Random numbers that repeat for the same seed, so reloading a
 * save can't change what happens. Game code uses this instead of Math.random.
 */

import { SEEDED_RANDOM_CONFIG } from '@game/constants/game.js';

/**
 * Seeded Random Number Generator
 *
 * Uses a Linear Congruential Generator (LCG) with parameters chosen for
 * fast computation and adequate distribution for game price fluctuations.
 * NOT cryptographically secure - designed for deterministic game mechanics.
 */

const { HASH_SHIFT, LCG_MULTIPLIER, LCG_INCREMENT, LCG_MODULUS } =
  SEEDED_RANDOM_CONFIG;

export class SeededRandom {
  /**
   * @param {string} seed - Seed string for deterministic generation
   */
  constructor(seed) {
    this.hash = this._stringToHash(seed);
  }

  /**
   * djb2 hash variant - fast string hashing with good distribution.
   * Formula: hash = ((hash << 5) - hash) + charCode
   * @param {string} str - Seed string
   * @returns {number} Hash value
   * @private
   */
  _stringToHash(str) {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      hash = (hash << HASH_SHIFT) - hash + str.charCodeAt(i);
      hash = hash & hash; // Convert to 32-bit integer
    }
    return hash;
  }

  /**
   * LCG parameters from Numerical Recipes - adequate period for game use.
   * Formula: hash = (hash × 9301 + 49297) % 233280
   * Math.abs needed because hash can be negative from djb2 overflow.
   * @returns {number} Random value between 0 and 1
   */
  next() {
    this.hash = (this.hash * LCG_MULTIPLIER + LCG_INCREMENT) % LCG_MODULUS;
    return Math.abs(this.hash) / LCG_MODULUS;
  }

  /**
   * @param {number} min - Minimum value (inclusive)
   * @param {number} max - Maximum value (inclusive)
   * @returns {number} Random integer
   */
  nextInt(min, max) {
    const range = max - min + 1;
    return Math.floor(this.next() * range) + min;
  }

  /**
   * @param {number} min - Minimum value
   * @param {number} max - Maximum value
   * @returns {number} Random float
   */
  nextFloat(min, max) {
    const range = max - min;
    return this.next() * range + min;
  }

  /**
   * Pick a random element from an array.
   *
   * @template T
   * @param {readonly T[]} array - Non-empty array to pick from
   * @returns {T} A random element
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
 * Build a deterministic seed string from game context.
 * Same game + day + system + type always produces same RNG sequence, so a
 * reload can't re-roll.
 *
 * @param {number} gameDay - Current game day (daysElapsed)
 * @param {number} systemId - Current star system ID
 * @param {string} encounterType - Type identifier (e.g., 'combat', 'negotiation')
 * @param {string} gameSeed - state.meta.seed
 * @returns {string} Seed string for SeededRandom constructor
 */
export function buildEncounterSeed(gameDay, systemId, encounterType, gameSeed) {
  return withGameSeed(gameSeed, `${gameDay}_${systemId}_${encounterType}`);
}

/**
 * Pick a random element from an array using a plain rng function.
 *
 * Standalone version for call sites that use dependency-injected rng
 * functions rather than SeededRandom instances.
 *
 * @template T
 * @param {readonly T[]} array - Non-empty array to pick from
 * @param {() => number} rngFn - Function returning a number in [0, 1)
 * @returns {T} A random element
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
 * An rng function for callers that pass none. Production callers always pass
 * their own seeded rng; this keeps the default deterministic instead of
 * falling back to Math.random.
 *
 * @param {string} label - Seed, named for the call site
 * @returns {function(): number}
 */
export function seededFallback(label) {
  const rng = new SeededRandom(label);
  return () => rng.next();
}
