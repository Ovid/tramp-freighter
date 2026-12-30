/**
 * @fileoverview Ids, start, and defaults that belong to no one domain.
 *
 * Each domain's rules live in its own file in this folder; settings other
 * layers own live beside them: rendering in render-config.js, the save
 * format in save-format.js, event names in event-names.js, economic event
 * definitions in data/economic-events.js, and UI-only settings in
 * @components/ui-config.js. Add a rule to the domain that reads it; add
 * here only what no one domain owns.
 */

import { SHIP_CONFIG } from '@game/constants/ship.js';

export const MS_PER_SECOND = 1000;
export const SECONDS_PER_MINUTE = 60;

export const SOL_SYSTEM_ID = 0;

export const ALPHA_CENTAURI_SYSTEM_ID = 1;

export const NEW_GAME_DEFAULTS = {
  STARTING_CREDITS: 5000,
  STARTING_DEBT: 100000,
  STARTING_CARGO_CAPACITY: 50,
  STARTING_GRAIN_QUANTITY: 20,
  STARTING_SHIP_NAME: SHIP_CONFIG.DEFAULT_NAME,
};

/** What losing the ship does. Saves hold these ids, so they are permanent. */
export const GAME_MODES = Object.freeze(
  /** @type {const} */ (['normal', 'hard'])
);

// In characters as the player sees them (grapheme clusters). The second is the
// length of the longest standard emoji; more is a stack of marks, not a letter.
export const CAPTAIN_NAME = {
  MAX_CHARACTERS: 12,
  MAX_CODE_POINTS_PER_CHARACTER: 10,
};

/**
 * Preferences are saved with the game, so each game has its own.
 */
export const DEFAULT_PREFERENCES = Object.freeze({
  jumpWarningsEnabled: true,
  autoRotationSpeed: null, // degrees per second; null = not chosen yet
  restrictedExplained: false, // the trade panel's restricted goods hint was dismissed
  regionsVisible: true, // the star map's Regions view
  tutorialStep: null, // a TUTORIAL_STEPS id; null = the tutorial isn't running
});

/**
 * Where the tutorial suggests selling medicine bought at Sol on the first
 * run: Alpha Centauri and Barnard's Star. tutorial-suggested-trade.test.js
 * checks that it pays.
 */
export const TUTORIAL_MEDICINE_SYSTEM_IDS = Object.freeze(
  /** @type {const} */ ([ALPHA_CENTAURI_SYSTEM_ID, 4])
);

/**
 * The first-run tutorial's steps, in order. Saves hold these ids, so they
 * are permanent.
 */
export const TUTORIAL_STEPS = Object.freeze(
  /** @type {const} */ ([
    'dock',
    'finance',
    'buy',
    'pick',
    'jump',
    'sell',
    'wrap_up',
  ])
);

export const GAME_START_DATE = '2167-06-20';

/**
 * SeededRandom parameters: djb2 string hashing, then an LCG with the
 * Numerical Recipes constants. Changing any of these changes every seeded
 * outcome, including those in existing saves.
 */
export const SEEDED_RANDOM_CONFIG = {
  HASH_SHIFT: 5,
  LCG_MULTIPLIER: 9301,
  LCG_INCREMENT: 49297,
  LCG_MODULUS: 233280,
};

// One uncaught-error notice per window, so a repeating throw can't flood the screen
export const UNEXPECTED_ERROR_NOTICE_COOLDOWN_MS = 10000;

// A full storage fails every debounced write; one notice per window is enough
export const SAVE_FAILED_NOTICE_COOLDOWN_MS = 10000;
