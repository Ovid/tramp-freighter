/**
 * @fileoverview Settings for the interface, such as display timings, layout,
 * and the thresholds that pick a status color. Game rules live in
 * src/game/constants/.
 */

import { REPUTATION_TIERS } from '@game/constants/npcs.js';

export const TRADE_CONFIG = {
  QUICK_BUY_QUANTITY: 10,
};

/** All in milliseconds. */
export const NOTIFICATION_CONFIG = {
  // Must match the fade-out animations in NotificationContainer.module.css and
  // AchievementToast.module.css
  FADE_DURATION: 300,
  DEFAULT_ERROR_DURATION: 3000,
  DEFAULT_SUCCESS_DURATION: 2000,
  RUMOR_ALERT_DURATION: 3000,
  TUTORIAL_SKIPPED_DURATION: 8000, // the only time this text shows
  LANGUAGE_FAILED_DURATION: 8000, // it holds instructions to follow
  STATIONS_3D_OFF_DURATION: 10000, // two sentences, and shown only once
  ARRIVAL_GIFT_DURATION: 8000, // long enough to read one of Father Okonkwo's lines
};

// A language download that takes longer than this counts as failed: long enough
// for a slow connection, short enough not to look broken
export const LANGUAGE_TIMEOUT_MS = 5000;

// The key code browsers give every key an input method is handling
export const IME_KEY_CODE = 229;

// Two pointer clicks closer together than this count as one double-click
export const DOUBLE_CLICK_MS = 500;

// Two taps closer together than this can be one double-tap: a finger never lands
// on quite the same spot twice
export const DOUBLE_TAP_SLOP_PX = 40;

/** Each tier's midpoint, for the dev admin panel's quick-set buttons. */
export const REPUTATION_TIER_PRESETS = Object.fromEntries(
  Object.entries(REPUTATION_TIERS).map(([key, tier]) => [
    key,
    Math.round((tier.min + tier.max) / 2),
  ])
);

export const CREDITS_CONFIG = Object.freeze({
  SCROLL_SPEED_PX_PER_SEC: 25,
  // FADE_OUT_MS and FADE_IN_MS must match the blackout animations in
  // Epilogue.module.css; FADE_HOLD_MS is the black between them
  FADE_OUT_MS: 2000,
  FADE_HOLD_MS: 800,
  FADE_IN_MS: 2000,
});

// The lowest condition percentage for each status color
export const CONDITION_DISPLAY_THRESHOLDS = {
  EXCELLENT: 75,
  FAIR: 50,
  POOR: 25,
};

// Must match --breakpoint-mobile in CSS and @media queries
export const MOBILE_BREAKPOINT_PX = 600;
// Up to this width the docked screen has no room for the HUD's column. Must
// match the queries in the StationMenu, CameraControls, and Tutorial modules
export const STATION_COMPACT_BREAKPOINT_PX = 1050;
// Up to this width the docked screen is one column. Must match the queries in
// the StationMenu, Station3d, and Tutorial modules
export const STATION_STACKED_BREAKPOINT_PX = 700;

// Narrower than this, the widest station panel leaves no room beside it for
// the tutorial's box
export const TUTORIAL_PANEL_ROOM_BREAKPOINT_PX = 1440;

// At this height or less, such as a phone on its side, the tutorial's open box
// leaves no room to scroll the buttons it names into view
export const TUTORIAL_SHORT_WINDOW_PX = 500;

// Below these, the combat panel's status lines turn to warnings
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

// Files in each of the code viewer's "weak spots" lists
export const WEAK_SPOT_COUNT = 5;

// Percent of the code viewer's width that a file's source takes: at first, how
// far it can be dragged, and how far one press of an arrow key moves it
export const SOURCE_WIDTH = { INITIAL: 67, MIN: 20, MAX: 80, STEP: 5 };
