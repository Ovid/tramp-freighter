/**
 * @fileoverview The save format: what is written to localStorage, under which
 * key, and when. Changing anything but the autosave delay can affect saves
 * players already have.
 */

/**
 * Save format version. Drives save migration and compatibility checks, so
 * bump it only when the save shape changes. The version players see comes
 * from package.json plus the commit count (shared-config.js).
 *
 * Version history:
 * - 1.0.0: Initial release with basic trading
 * - 2.0.0: Added ship condition, price knowledge, events
 * - 2.1.0: Deterministic economy with market conditions
 * - 4.0.0: NPC foundation with reputation system and dialogue
 * - 4.1.0: NPC benefits system with tips, favors, loans, and storage
 * - 5.0.0: Mission system
 * - 6.0.0: Every credit amount ×10
 * - 7.0.0: Ids, not display text, so a save reads in any language
 */
export const SAVE_FORMAT_VERSION = '7.0.0';

// The v5 → v6 save migration multiplies saved credit amounts by this. It
// records what that release did to old saves, so it must not change when
// prices are tuned later.
export const SAVE_V6_CREDIT_MULTIPLIER = 10;

/**
 * localStorage key for save data
 */
export const SAVE_KEY = 'trampFreighterSave';

// A save the game refused is copied here, so New Game's first write over
// SAVE_KEY doesn't destroy it. Only the latest refused save is kept.
export const REJECTED_SAVE_KEY = 'trampFreighterSave.rejected';

// Trailing debounce for markDirty auto-save
export const MARK_DIRTY_DEBOUNCE_MS = 500;
