'use strict';

import { GameCoordinator } from '@game/state/game-coordinator.js';
import { liveFields } from '@game/state/live-fields.js';
import { STAR_DATA } from '@game/data/star-data.js';
import { WORMHOLE_DATA } from '@game/data/wormhole-data.js';
import { getNPCData } from '@game/data/npc-data.js';
import { translateKeyed } from '@i18n/keyed-text.js';
import { initDevMode } from '@game/utils/dev-mode.js';
import { TEST_STAR_DATA, TEST_WORMHOLE_DATA } from './test-data.js';

export { TEST_STAR_DATA, TEST_WORMHOLE_DATA };

/**
 * Test utility functions for setting up DOM environments and common test fixtures
 *
 * Centralizes test setup code to avoid duplication across test files and ensure
 * consistent test environments.
 */

/**
 * Create a fully initialized GameCoordinator for testing
 *
 * Encapsulates the standard test setup pattern of creating a GameCoordinator
 * with TEST_STAR_DATA and TEST_WORMHOLE_DATA, then calling initNewGame().
 * Docked, unlike a real new game: see createRealGame.
 *
 * @returns {GameCoordinator} An initialized GameCoordinator instance
 */
export function createTestGame() {
  const manager = new GameCoordinator(TEST_STAR_DATA, TEST_WORMHOLE_DATA);
  manager.initNewGame();
  // See createRealGame
  manager.state.meta.seed = '';
  manager.state.player.docked = true;
  return manager;
}

/**
 * Queues a narrative event the way the game does when one fires, so it is on
 * screen. A fixture the game doesn't know is registered first, because the
 * queue drops ids it can't look up.
 *
 * @param {GameCoordinator} game
 * @param {object} event - A narrative event definition
 * @returns {object} The step on screen, to pass to resolveNarrativeChoice
 */
export function showNarrative(game, event) {
  const engine = game.eventEngineManager;
  if (!engine.getEventById(event.id)) engine.registerEvent(event);
  engine.queueNarrative(event);
  return game.getCurrentNarrative();
}

/**
 * Puts the player at `npcId`'s station and reveals the NPC if hidden, so the
 * game will let them serve the player.
 *
 * @param {GameCoordinator} game
 * @param {string} npcId
 */
export function placeAtNPC(game, npcId) {
  const npc = getNPCData(npcId);
  game.state.player.currentSystem = npc.system;
  if (npc.revealFlag) game.setNarrativeFlag(npc.revealFlag);
}

/**
 * Returns a new game on the real starmap (STAR_DATA, WORMHOLE_DATA).
 *
 * @param {Object} [options]
 * @param {string} [options.seed] - Game seed; defaults to the wall clock, so
 *   pass one when the test needs the same quirks, events or IDs every run.
 *   Without one the encounter rolls are unsalted, as in a save from before
 *   games had a seed, so they are the same every run.
 * @returns {GameCoordinator} Docked, unlike a real new game, because most
 *   tests do station business; a test about orbit calls undock(). Set
 *   directly, as dock() would also update prices and fire the dock events.
 */
export function createRealGame({ seed } = {}) {
  const game = new GameCoordinator(STAR_DATA, WORMHOLE_DATA);
  game.initNewGame(seed);
  if (seed === undefined) game.state.meta.seed = '';
  game.state.player.docked = true;
  return game;
}

/**
 * Leaves the game mid-jump: the jump is committed and its animation has not
 * finished. From a new game, the jump to system 1 lands at a station and
 * opens no encounter.
 *
 * @param {GameCoordinator} game
 * @param {number} [targetSystemId]
 * @returns {() => Promise<unknown>} Ends the animation; resolves with the
 *   jump's result
 */
export function holdJump(game, targetSystemId = 1) {
  /** @type {() => void} */
  let finish = () => {};
  game.setJumpAnimator(
    () =>
      new Promise((resolve) => {
        finish = resolve;
      })
  );
  const jump = game.executeJump(targetSystemId);
  if (!game.isJumping()) {
    throw new Error(`The jump to ${targetSystemId} was refused`);
  }
  return () => {
    finish();
    return jump;
  };
}

/**
 * Puts a quest at `stage` without passing its gates, for tests that start
 * mid-quest. advanceQuest refuses a stage whose requirements are unmet.
 *
 * @param {GameCoordinator} game
 * @param {string} questId
 * @param {number} stage
 */
export function setQuestStage(game, questId, stage) {
  game.questManager.ensureQuestState(questId).stage = stage;
}

/**
 * Capabilities for a standalone DebtManager wired to a real game's state, so
 * debt tests can construct a fresh manager over an existing game.
 *
 * @param {GameCoordinator} gsm
 */
export function buildDebtCapabilities(gsm) {
  return {
    getOwnState: () =>
      liveFields(() => gsm.state, {
        debt: 'player.debt',
        finance: 'player.finance',
      }),
    getDaysElapsed: () => gsm.state.player.daysElapsed,
    getGameSeed: () => gsm.state.meta?.seed ?? '',
    getCredits: () => gsm.state.player.credits,
    getShipCargo: () => gsm.state.ship.cargo,
    getCurrentSystem: () => gsm.state.player.currentSystem,
    getActiveMissions: () => gsm.state.missions?.active ?? [],
    startOfferedJob: (mission) => gsm.missionManager.startOfferedJob(mission),
    getServiceDiscount: (npcId, serviceType) =>
      gsm.getServiceDiscount(npcId, serviceType),
    updateCredits: (value) => {
      gsm.state.player.credits = value;
    },
    modifyRepRaw: (npcId, amount, reason) =>
      gsm.modifyRepRaw(npcId, amount, reason),
    getNPCRep: (npcId) => gsm.npcManager.getNPCRep(npcId),
    updateStats: (key, delta) => gsm.stateManager.updateStats(key, delta),
    markDirty: () => {},
    emit: (...args) => gsm.emit(...args),
    setNarrativeFlag: (flag) => gsm.setNarrativeFlag(flag),
    starData: gsm.starData,
    wormholeData: gsm.wormholeData,
  };
}

/**
 * Lists `mission` on the board, unless a job with its id is there already,
 * and accepts it by id the way the board's Accept does.
 *
 * @param {GameCoordinator} game
 * @param {import('@game/state/game-state').Mission} mission
 */
export function acceptJob(game, mission) {
  const { board } = game.state.missions;
  if (!board.some((m) => m.id === mission.id)) board.push(mission);
  return game.acceptMission(mission.id);
}

const MAX_FAVOR_DAYS = 200;

/**
 * A real Cole favor job from the given template. The template is a seeded
 * pick by day, so this steps the day until it lands.
 */
export function coleFavorMission(game, templateId) {
  for (let day = 0; day < MAX_FAVOR_DAYS; day++) {
    game.state.player.daysElapsed = day;
    const mission = game.debtManager.generateFavorMission();
    if (mission.id.startsWith(templateId)) return mission;
  }
  throw new Error(`No ${templateId} favor in ${MAX_FAVOR_DAYS} days`);
}

/**
 * A resolved outcome's explanation as the outcome screen draws it, in the
 * active language
 *
 * @param {{ descriptionKey: string, descriptionParams?: Record<string, unknown> }} outcome
 * @returns {string}
 */
export function outcomeText(outcome) {
  return translateKeyed(outcome.descriptionKey, outcome.descriptionParams);
}

/**
 * Turn dev mode on or off the way the game does: run the real initDevMode()
 * against a .dev probe that finds the file, or fails. Restores fetch after.
 *
 * @param {boolean} on - Whether the probe finds a .dev file
 */
export async function setDevMode(on) {
  const realFetch = globalThis.fetch;
  globalThis.fetch = () =>
    on
      ? Promise.resolve({ ok: true, headers: { get: () => 'text/plain' } })
      : Promise.reject(new Error('no .dev file'));
  try {
    await initDevMode();
  } finally {
    globalThis.fetch = realFetch;
  }
}
