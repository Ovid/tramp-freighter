/**
 * @fileoverview Decides when interface sounds and background sound play. What
 * they sound like is in src/sound/.
 */

import { useEffect } from 'react';

import {
  playSound,
  setSoundHidden,
  setSoundScreen,
  unlockSound,
} from '@/sound/index.js';
import { VIEW_MODES } from '@/view-modes.js';
import { EVENT_NAMES } from '@game/event-names.js';

/** @typedef {import('@game/state/game-coordinator.js').GameCoordinator} GameCoordinator */
/** @typedef {import('@/sound/sound-engine.js').BackgroundName} BackgroundName */

const CLICKABLE_SELECTOR =
  'button, a[href], input[type="checkbox"], [role="option"]';
const DISABLED_SELECTOR = ':disabled, [aria-disabled="true"]';

/** @type {Record<string, BackgroundName | undefined>} */
const BACKGROUND_OF = {
  [VIEW_MODES.ORBIT]: 'orbit',
  [VIEW_MODES.STATION]: 'station',
  [VIEW_MODES.ENCOUNTER]: 'encounter',
};

/**
 * Plays the sounds of clicks and docking, and the current screen's background.
 * Jumps and encounter alerts are played where they happen.
 *
 * @param {GameCoordinator} game
 * @param {string} viewMode
 */
export function useGameSound(game, viewMode) {
  useEffect(() => {
    setSoundScreen(BACKGROUND_OF[viewMode] ?? null);
    return () => setSoundScreen(null);
  }, [viewMode]);

  useEffect(() => {
    /** @param {MouseEvent} event */
    const onClick = (event) => {
      // Before the tick, which would otherwise wait on a suspended context
      unlockSound();
      const control =
        event.target instanceof Element &&
        event.target.closest(CLICKABLE_SELECTOR);
      if (control && !control.matches(DISABLED_SELECTOR)) playSound('click');
    };
    // Capture, because some handlers stop propagation, and on window, because
    // first-click.js stops a stray click there
    window.addEventListener('click', onClick, true);
    document.addEventListener('keydown', unlockSound, true);
    // Dragging the volume slider by touch ends in no click
    document.addEventListener('pointerup', unlockSound, true);
    return () => {
      window.removeEventListener('click', onClick, true);
      document.removeEventListener('keydown', unlockSound, true);
      document.removeEventListener('pointerup', unlockSound, true);
    };
  }, []);

  useEffect(() => {
    const onVisibility = () => setSoundHidden(document.hidden);
    onVisibility();
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, []);

  useEffect(() => {
    const onDocked = () => playSound('dock');
    const onUndocked = () => {
      // A jump from the dock undocks first, and the two sounds would overlap
      if (!game.isJumping()) playSound('undock');
    };
    game.subscribe(EVENT_NAMES.DOCKED, onDocked);
    game.subscribe(EVENT_NAMES.UNDOCKED, onUndocked);
    return () => {
      game.unsubscribe(EVENT_NAMES.DOCKED, onDocked);
      game.unsubscribe(EVENT_NAMES.UNDOCKED, onUndocked);
    };
  }, [game]);
}
