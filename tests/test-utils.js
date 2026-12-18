'use strict';

import { GameCoordinator } from '@game/state/game-coordinator.js';
import { NavigationSystem } from '@game/game-navigation.js';
import { STAR_DATA } from '@game/data/star-data.js';
import { WORMHOLE_DATA } from '@game/data/wormhole-data.js';
import { getNPCData } from '@game/data/npc-data.js';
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
 *
 * @returns {GameCoordinator} An initialized GameCoordinator instance
 */
export function createTestGame() {
  const manager = new GameCoordinator(TEST_STAR_DATA, TEST_WORMHOLE_DATA);
  manager.initNewGame();
  // See createRealGame
  manager.state.meta.seed = '';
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
 * Without `navigation` the game has no navigation system, so jumps, route
 * indicators and anything else that reads one will throw.
 *
 * @param {Object} [options]
 * @param {boolean} [options.navigation=false] - Attach a NavigationSystem,
 *   reachable afterwards as game.navigationSystem
 * @param {string} [options.seed] - Game seed; defaults to the wall clock, so
 *   pass one when the test needs the same quirks, events or IDs every run.
 *   Without one the encounter rolls are unsalted, as in a save from before
 *   games had a seed, so they are the same every run.
 * @returns {GameCoordinator}
 */
export function createRealGame({ navigation = false, seed } = {}) {
  const game = new GameCoordinator(
    STAR_DATA,
    WORMHOLE_DATA,
    navigation ? new NavigationSystem(STAR_DATA, WORMHOLE_DATA) : null
  );
  game.initNewGame(seed);
  if (seed === undefined) game.state.meta.seed = '';
  return game;
}

/**
 * Setup complete repair panel DOM structure for testing
 *
 * Creates all required DOM elements for repair panel tests including:
 * - Repair panel container and header elements
 * - Condition display elements (percent text and progress bars)
 * - Repair buttons for each system (hull, engine, life support)
 * - Repair all button and validation message
 *
 * Used by repair panel property tests to ensure consistent DOM structure.
 */
export function setupRepairPanelDOM() {
  document.body.innerHTML = `
    <div id="game-hud"></div>
    <div id="repair-panel">
      <span id="repair-system-name"></span>
      <span id="repair-hull-percent"></span>
      <div id="repair-hull-bar"></div>
      <span id="repair-engine-percent"></span>
      <div id="repair-engine-bar"></div>
      <span id="repair-life-support-percent"></span>
      <div id="repair-life-support-bar"></div>
      <button class="repair-btn" data-system="hull" data-amount="10"></button>
      <button class="repair-btn" data-system="hull" data-amount="25"></button>
      <button class="repair-btn" data-system="hull" data-amount="50"></button>
      <button class="repair-btn" data-system="hull" data-amount="full"></button>
      <button class="repair-btn" data-system="engine" data-amount="10"></button>
      <button class="repair-btn" data-system="engine" data-amount="25"></button>
      <button class="repair-btn" data-system="engine" data-amount="50"></button>
      <button class="repair-btn" data-system="engine" data-amount="full"></button>
      <button class="repair-btn" data-system="lifeSupport" data-amount="10"></button>
      <button class="repair-btn" data-system="lifeSupport" data-amount="25"></button>
      <button class="repair-btn" data-system="lifeSupport" data-amount="50"></button>
      <button class="repair-btn" data-system="lifeSupport" data-amount="full"></button>
      <button id="repair-all-btn"></button>
      <div id="repair-validation-message"></div>
    </div>
    <div id="notification-area"></div>
  `;
}

/**
 * Create minimal star data for testing
 *
 * Returns a minimal set of star systems sufficient for most tests.
 * Includes Sol and Alpha Centauri with basic properties.
 *
 * @returns {Array} Array of star system objects
 */
export function createMinimalStarData() {
  return [
    { id: 0, name: 'Sol', x: 0, y: 0, z: 0, type: 'G2', wh: 3, st: 1, r: 1 },
    {
      id: 1,
      name: 'Alpha Centauri',
      x: 43,
      y: 0,
      z: 0,
      type: 'G2',
      wh: 1,
      st: 1,
      r: 1,
    },
  ];
}

/**
 * Create minimal wormhole data for testing
 *
 * Returns a minimal set of wormhole connections sufficient for most tests.
 * Connects Sol to Alpha Centauri.
 *
 * @returns {Array} Array of wormhole connection pairs
 */
export function createMinimalWormholeData() {
  return [[0, 1]];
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
    getOwnState: () => ({
      debt: gsm.state.player.debt,
      finance: gsm.state.player.finance,
    }),
    initFinance: (financeObj) => {
      gsm.state.player.finance = financeObj;
    },
    getDaysElapsed: () => gsm.state.player.daysElapsed,
    getGameSeed: () => gsm.state.meta?.seed ?? '',
    getCredits: () => gsm.state.player.credits,
    getShipCargo: () => gsm.state.ship.cargo,
    getCurrentSystem: () => gsm.state.player.currentSystem,
    getActiveMissions: () => gsm.state.missions?.active ?? [],
    acceptMission: (mission) => gsm.missionManager.acceptMission(mission),
    getServiceDiscount: (npcId, serviceType) =>
      gsm.getServiceDiscount(npcId, serviceType),
    setDebt: (amount) => {
      gsm.state.player.debt = amount;
    },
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
  };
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
