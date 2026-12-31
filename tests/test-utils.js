'use strict';

import * as fc from 'fast-check';
import { GameCoordinator } from '@game/state/game-coordinator.js';
import { liveFields } from '@game/state/live-fields.js';
import { STAR_DATA } from '@game/data/star-data.js';
import { WORMHOLE_DATA } from '@game/data/wormhole-data.js';
import { getNPCData } from '@game/data/npc-data.js';
import { translateKeyed } from '@i18n/keyed-text.js';
import { initDevMode } from '@game/utils/dev-mode.js';
import { TEST_STAR_DATA, TEST_WORMHOLE_DATA } from './test-data.js';

export { TEST_STAR_DATA, TEST_WORMHOLE_DATA };

/** Game factories and shared fixtures for tests. */

/**
 * Returns a new game on the small test starmap, docked, unlike a real new
 * game: see createRealGame.
 *
 * @returns {GameCoordinator}
 */
export function createTestGame() {
  const manager = new GameCoordinator(TEST_STAR_DATA, TEST_WORMHOLE_DATA);
  manager.initNewGame();
  // An empty seed for the reason createRealGame gives
  manager.state.meta.seed = '';
  manager.state.player.docked = true;
  return manager;
}

/**
 * Returns the step on screen after queuing a narrative event the way the game
 * does when one fires. A fixture the game doesn't know is registered first,
 * because the queue drops ids it can't look up.
 *
 * @param {GameCoordinator} game
 * @param {object} event - A narrative event definition
 * @returns {object} To pass to resolveNarrativeChoice
 */
export function showNarrative(game, event) {
  const engine = game.eventEngineManager;
  if (!engine.getEventById(event.id)) engine.registerEvent(event);
  engine.queueNarrative(event);
  return game.getCurrentNarrative();
}

/**
 * Puts the player in `npcId`'s system and reveals the NPC if hidden, so the
 * game will let them serve a docked player. A ship in orbit stays in orbit.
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
 *   Without one the encounter rolls are unsalted, as in a save that has no
 *   seed, so they are the same every run.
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
 * opens no encounter. Throws if the jump is refused. The held animation stays
 * installed, so a later jump waits as well.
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
 * debt tests can construct a fresh manager over an existing game. Its
 * `markDirty` does nothing, and its `updateCredits` fires no event.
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

/**
 * Saves the game the way it saves itself, and returns the save loaded into a
 * second game that shares nothing with the first. Throws if either is refused.
 *
 * @param {GameCoordinator} game - On the real starmap
 * @returns {GameCoordinator}
 */
export function reloaded(game) {
  if (!game.saveGame()) throw new Error('The game was not saved');
  const twin = new GameCoordinator(STAR_DATA, WORMHOLE_DATA);
  if (!twin.loadGame()) throw new Error(twin.getLoadError() ?? 'No save');
  return twin;
}

/**
 * Returns a plain copy of the state without the only parts a save may change:
 * the open conversation, the time of saving, and the purchase record a load
 * gives job cargo, which nothing reads.
 *
 * @param {GameCoordinator} game
 */
export function keptBySave(game) {
  const state = JSON.parse(JSON.stringify(game.state));
  delete state.dialogue;
  delete state.meta.timestamp;
  for (const hold of [state.ship.cargo, state.ship.hiddenCargo]) {
    for (const stack of hold) {
      if (!stack.missionId) continue;
      delete stack.buySystem;
      delete stack.buyDate;
    }
  }
  return state;
}

const MAX_FAVOR_DAYS = 200;

/**
 * Returns a real Cole favor job from the given template. Throws if none comes
 * up within MAX_FAVOR_DAYS. The template is a seeded pick by day, so this
 * resets the game to day 0 and steps the day until it lands.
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

/** How far a saved game may have got, for a property to pass to saveProgress */
export const arbProgress = fc.record({
  credits: fc.integer({ min: 0, max: 1000000 }),
  day: fc.integer({ min: 0, max: 3000 }),
  fuel: fc.integer({ min: 0, max: 100 }),
  shipName: fc.stringMatching(/^[A-Z][a-z]{0,17}$/),
});

/**
 * Saves the game as it would be after some play.
 *
 * @param {GameCoordinator} game
 * @param {{credits: number, day: number, fuel: number, shipName: string}} progress
 */
export function saveProgress(game, { credits, day, fuel, shipName }) {
  game.state.player.credits = credits;
  game.state.player.daysElapsed = day;
  game.state.ship.fuel = fuel;
  game.state.ship.name = shipName;
  if (!game.saveGame()) throw new Error('The game was not saved');
}
