/**
 * @fileoverview The save format: what is written to localStorage, under which
 * key, and when. Changing anything but the autosave delay can affect saves
 * players already have.
 */

/**
 * Drives save migration and compatibility checks, so bump it only when old saves
 * must be transformed. A new field needs only a check and a load default, which
 * for a plain one is a row in OPTIONAL_SAVE_FIELDS (save-structure.js). The
 * version players see comes from package.json plus the commit count
 * (shared-config.js).
 *
 * Version history:
 * - 1.0.0: Initial release with basic trading
 * - 2.0.0: Added ship condition, price knowledge, events
 * - 2.1.0: Deterministic economy with market conditions
 * - 4.0.0: NPC foundation with reputation system and dialogue
 * - 4.1.0: NPC benefits system with tips, favors, loans, and storage
 * - 5.0.0: Mission system
 * - 6.0.0: Every credit amount x10
 * - 7.0.0: Ids, not display text, so a save reads in any language
 * - 7.1.0: Passenger names as ids too
 */
export const SAVE_FORMAT_VERSION = '7.1.0';

// What the v5 -> v6 migration multiplies saved credits by. It records what that
// release did to old saves, so tuning prices must not change it.
export const SAVE_V6_CREDIT_MULTIPLIER = 10;

export const SAVE_KEY = 'trampFreighterSave';

// A save the game refused is copied here, so New Game's first write over
// SAVE_KEY doesn't destroy it. Only the latest refused save is kept.
export const REJECTED_SAVE_KEY = 'trampFreighterSave.rejected';

// The last day a save may hold: far past any play, and within the years the
// calendar writes with four digits
export const MAX_SAVED_DAY = 1000000;

export const MARK_DIRTY_DEBOUNCE_MS = 500;
