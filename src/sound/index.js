/**
 * @fileoverview The app's way to play sound. It respects the player's
 * settings, and turns sound off if the browser fails.
 */

import { devLog } from '@game/utils/dev-logger.js';

import { BACKGROUND_PREVIEW_MS, VOLUME_PREVIEW_DELAY } from './recipes.js';
import { createSoundEngine } from './sound-engine.js';
import {
  getSoundSettings,
  setSoundSetting,
  subscribeSound,
} from './sound-settings.js';

/** @typedef {import('./sound-engine.js').SoundName} SoundName */
/** @typedef {import('./sound-engine.js').BackgroundName} BackgroundName */
/** @typedef {import('./sound-settings.js').SoundSwitch} SoundSwitch */

/** @type {Record<SoundName, SoundSwitch>} */
const SWITCH_OF = {
  click: 'click',
  jump: 'jump',
  thump: 'jump',
  dock: 'docking',
  undock: 'docking',
  alert: 'alert',
};

let failed = false;
// A missing AudioContext throws here too, so it needs no check of its own
const engine = createSoundEngine(() => new AudioContext(), fail);

/** @type {BackgroundName | null} */
let screen = null;
/** @type {ReturnType<typeof setTimeout> | undefined} */
let previewTimer; // set only while a background preview runs

/**
 * Closes rather than only swallowing: a background already playing could
 * otherwise no longer be switched off.
 * @param {unknown} error
 */
function fail(error) {
  if (failed) return;
  failed = true;
  devLog('Sound is off after an error', error);
  clearTimeout(previewTimer);
  try {
    engine.close();
  } catch (closeError) {
    devLog('Sound did not close', closeError);
  }
}

/** @param {() => void} action - a call into the engine */
function attempt(action) {
  if (failed) return;
  try {
    action();
  } catch (error) {
    fail(error);
  }
}

/** @param {SoundSwitch} key */
function audible(key) {
  const settings = getSoundSettings();
  return settings.volume > 0 && settings[key];
}

/**
 * @param {SoundName} name
 * @param {number} [delay] - seconds
 * @returns {() => void} fades the sound out; always safe to call
 */
export function playSound(name, delay = 0) {
  let stop = () => {};
  if (audible(SWITCH_OF[name])) {
    attempt(() => {
      stop = engine.play(name, delay);
    });
  }
  return () => attempt(stop);
}

function applyBackground() {
  clearTimeout(previewTimer);
  previewTimer = undefined;
  attempt(() => engine.setBackground(audible('background') ? screen : null));
}

/** @param {BackgroundName | null} background - for the current screen */
export function setSoundScreen(background) {
  screen = background;
  applyBackground();
}

attempt(() => engine.setVolume(getSoundSettings().volume));
subscribeSound(() => {
  const settings = getSoundSettings();
  attempt(() => {
    engine.setVolume(settings.volume);
    for (const [name, key] of Object.entries(SWITCH_OF)) {
      if (!settings[key]) engine.stop(/** @type {SoundName} */ (name));
    }
  });
  // Applying it would end a preview, which has no screen to play for
  if (!previewTimer || !audible('background')) applyBackground();
});

/** @type {Record<Exclude<SoundSwitch, 'background'>, SoundName>} */
const PREVIEW_OF = {
  click: 'click',
  jump: 'jump',
  docking: 'dock',
  alert: 'alert',
};

/**
 * Plays a sample of what `key` controls. Call it after saving the setting: a
 * switch that is off, or a volume of 0, plays nothing. 'background' also plays
 * nothing while the current screen has a background of its own.
 *
 * @param {SoundSwitch | 'volume'} key
 */
export function previewSound(key) {
  if (key === 'volume') {
    // The player is asking to hear the level, whether or not clicks are on
    if (getSoundSettings().volume > 0) {
      attempt(() => {
        // One tick per drag step would queue up on a suspended context
        engine.stop('click');
        engine.play('click', VOLUME_PREVIEW_DELAY);
      });
    }
    return;
  }
  if (key !== 'background') {
    playSound(PREVIEW_OF[key]);
    return;
  }
  if (!audible(key) || screen) return;
  attempt(() => {
    engine.setBackground('orbit');
    previewTimer = setTimeout(applyBackground, BACKGROUND_PREVIEW_MS);
  });
}

/**
 * Call from a click, key press, or lifted finger; browsers let sound start
 * only there
 */
export function unlockSound() {
  const wanted =
    Object.values(SWITCH_OF).some(audible) || audible('background');
  // Even with every switch off, the volume's tick may be waiting
  attempt(() => engine.unlock(wanted));
}

/** @param {boolean} hidden */
export function setSoundHidden(hidden) {
  attempt(() => {
    // Audio time stops while hidden and the ship's doesn't: silence beats a
    // thump after the ship has arrived
    if (hidden) engine.stop('jump');
    engine.setHidden(hidden);
  });
}

export { getSoundSettings, setSoundSetting, subscribeSound };
