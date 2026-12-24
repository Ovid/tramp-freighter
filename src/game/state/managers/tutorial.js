/**
 * @fileoverview Tracks the first-run tutorial. Its words are chosen in the UI,
 * by tutorialText.js.
 */

import { TUTORIAL_STEPS } from '@game/constants/game.js';
import { EVENT_NAMES } from '@game/event-names.js';

import { BaseManager } from './base-manager.js';

/**
 * @typedef {import('@game/state/game-state').TutorialStepId} TutorialStepId
 */

/**
 * @typedef {Object} TutorialCapabilities
 *
 * @property {() => TutorialStepId | null} getStep
 *   Null while the tutorial isn't running
 * @property {(step: TutorialStepId | null) => void} setStep
 *   Saves the step and announces it (GameCoordinator)
 * @property {() => boolean} isDocked
 * @property {() => boolean} isPostCredits
 * @property {() => number} getCurrentSystem
 * @property {(systemId: number) => number[]} getConnectedSystems
 * @property {import('@game/state/managers/event-system.js').SubscribeFn} subscribe
 */

/**
 * Decides which first-run tutorial step is current and what completes it.
 * Only the current step can complete, so nothing done earlier counts.
 *
 * @extends {BaseManager<TutorialCapabilities>}
 */
export class TutorialManager extends BaseManager {
  /**
   * Subscribes to the actions that complete steps. Call once every manager
   * exists, so that no capability runs during construction.
   */
  start() {
    // Not DOCKED_CHANGED, which a load also announces
    this.capabilities.subscribe(EVENT_NAMES.DOCKED, () =>
      this._complete('dock')
    );
    // Jumping shows the player had picked a system, panel or not
    this.capabilities.subscribe(EVENT_NAMES.JUMP_COMPLETED, () => {
      this._complete('pick');
      this._complete('jump');
    });
    this.capabilities.subscribe(EVENT_NAMES.GOOD_BOUGHT, ({ restricted }) => {
      if (!restricted) this._complete('buy');
    });
    this.capabilities.subscribe(EVENT_NAMES.GOOD_SOLD, ({ imported }) => {
      if (imported) this._complete('sell');
    });
  }

  /**
   * Starts the tutorial, or starts it over, skipping the dock step when the
   * player is docked. Refused after the credits, where there is nothing to
   * trade.
   *
   * @returns {{success: boolean}}
   */
  begin() {
    if (this.capabilities.isPostCredits()) return { success: false };
    this.capabilities.setStep(
      this.capabilities.isDocked() ? 'finance' : 'dock'
    );
    return { success: true };
  }

  reportFinanceOpened() {
    this._complete('finance');
  }

  /**
   * The interface opened a system's panel, which completes the pick step only
   * when the system is one jump away. Checked here, because the panel opens
   * for any star.
   *
   * @param {number} systemId
   */
  reportSystemViewed(systemId) {
    const here = this.capabilities.getCurrentSystem();
    if (this.capabilities.getConnectedSystems(here).includes(systemId)) {
      this._complete('pick');
    }
  }

  /** Ends the tutorial at any step. */
  skip() {
    this.capabilities.setStep(null);
  }

  /**
   * Moves to the next step, or ends the tutorial after the last. Does nothing
   * when no tutorial is running.
   */
  advance() {
    const step = this.capabilities.getStep();
    if (step === null) return;
    this.capabilities.setStep(
      TUTORIAL_STEPS[TUTORIAL_STEPS.indexOf(step) + 1] ?? null
    );
  }

  /** @param {TutorialStepId} step */
  _complete(step) {
    if (this.capabilities.getStep() === step) this.advance();
  }
}
