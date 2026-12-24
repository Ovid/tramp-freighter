/**
 * @fileoverview Settings for the interface, such as display timings, layout,
 * and the thresholds that pick a status color. Game rules live in
 * src/game/constants/.
 */

import { REPUTATION_TIERS } from '@game/constants/npcs.js';

/**
 * Trade Configuration
 *
 * Configuration for trading UI and mechanics.
 */
export const TRADE_CONFIG = {
  // Quick buy button quantity for convenience
  QUICK_BUY_QUANTITY: 10,
};

/**
 * UI notification configuration
 *
 * Controls timing for notification display and animations.
 * Fade duration must match CSS animation timing for smooth transitions.
 */
export const NOTIFICATION_CONFIG = {
  FADE_DURATION: 300, // milliseconds - must match CSS animation
  DEFAULT_ERROR_DURATION: 3000, // milliseconds
  DEFAULT_SUCCESS_DURATION: 2000, // milliseconds
  RUMOR_ALERT_DURATION: 3000, // milliseconds
  TUTORIAL_SKIPPED_DURATION: 8000, // milliseconds: two sentences, and the only time they show
  LANGUAGE_FAILED_DURATION: 8000, // milliseconds: three sentences, two of them instructions
  ARRIVAL_GIFT_DURATION: 8000, // milliseconds: long enough to read one of Father Okonkwo's lines
};

// A language download that takes longer than this counts as failed: the first
// screen shows in English, and the picker says so. Long enough for a slow
// connection, short enough not to look broken
export const LANGUAGE_TIMEOUT_MS = 5000;

// Two pointer clicks closer together than this count as one double-click
export const DOUBLE_CLICK_MS = 500;

/**
 * Tier midpoints for dev admin quick-set buttons.
 * Each value falls at the midpoint of the corresponding tier range.
 */
export const REPUTATION_TIER_PRESETS = Object.fromEntries(
  Object.entries(REPUTATION_TIERS).map(([key, tier]) => [
    key,
    Math.round((tier.min + tier.max) / 2),
  ])
);

export const CREDITS_CONFIG = Object.freeze({
  SCROLL_SPEED_PX_PER_SEC: 25,
  FADE_OUT_MS: 2000,
  FADE_HOLD_MS: 800,
  FADE_IN_MS: 2000,
});

// Condition percentages at which the UI switches status color: at or above
// EXCELLENT shows as 'good', FAIR as 'fair', POOR as 'poor', below as 'critical'
export const CONDITION_DISPLAY_THRESHOLDS = {
  EXCELLENT: 75,
  FAIR: 50,
  POOR: 25,
};

// Must match --breakpoint-mobile in CSS and @media queries
export const MOBILE_BREAKPOINT_PX = 600;
// Below this the docked screen has no room for the HUD's column; matches
// the 1050px query in StationMenu.module.css
export const STATION_COMPACT_BREAKPOINT_PX = 1050;

// Narrower than this, the widest station panel leaves no room beside it for
// the tutorial's box
export const TUTORIAL_PANEL_ROOM_BREAKPOINT_PX = 1440;

// At this height or less, such as a phone on its side, the tutorial's open box
// leaves no room to scroll the buttons it names into view
export const TUTORIAL_SHORT_WINDOW_PX = 500;

// Combat status panel: below LOW_FUEL fuel reads "limited maneuvering",
// below LOW_LIFE_SUPPORT life support reads "emergency protocols"
export const COMBAT_DISPLAY_THRESHOLDS = {
  LOW_FUEL: 25,
  LOW_LIFE_SUPPORT: 30,
};

// Karma at which the UI changes label; KARMA_CONFIG.THRESHOLDS, which gate
// dialogue, are separate on purpose
export const KARMA_DISPLAY_THRESHOLDS = {
  SAINT: 50,
  GOOD: 20,
  BAD: -20,
  VILLAIN: -50,
};

// Milliseconds an achievement toast stays on screen
export const ACHIEVEMENT_TOAST_DURATION = 4000;

// How many files each of the code viewer's "weak spots" lists shows
export const WEAK_SPOT_COUNT = 5;

// Percent of the code viewer's width that a file's source takes: at first, how
// far it can be dragged, and how far one press of an arrow key moves it
export const SOURCE_WIDTH = { INITIAL: 67, MIN: 20, MAX: 80, STEP: 5 };
