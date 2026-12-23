/**
 * @fileoverview Starting values for the sections that new games and loaded
 * saves both have to build, such as missions and faction standing. The rest of
 * a new game is in managers/initialization.js.
 */

import { FACTION_CONFIG } from '@game/constants/danger.js';
import { COLE_DEBT_CONFIG } from '@game/constants/npcs.js';

/**
 * The sections a new game starts with. A new game, a save that lacks a
 * section and a migrated save all build it here, so their shapes match.
 */

/**
 * The mission state a new game starts with. New games, defaulted saves and
 * migrated saves all build missions from here so their shapes cannot drift.
 *
 * @returns {import('@game/state/game-state').MissionState} Fresh mission state
 */
export function createDefaultMissionState() {
  return {
    active: [],
    completed: [],
    failed: [],
    board: [],
    boardLastRefresh: 0,
    completionHistory: [],
    pendingFailureNotices: [],
    boardBans: {},
  };
}

/**
 * Cole's finance record as a game starts it. A save from before finance
 * existed gets one at load, dated from the day it was loaded.
 *
 * @param {number} day - Day the record starts on; its first checkpoint
 *   falls STARTING_CHECKPOINT_DAY days later
 * @returns {import('@game/state/game-state').Finance}
 */
export function createDefaultFinance(day) {
  return {
    heat: COLE_DEBT_CONFIG.STARTING_HEAT,
    lienRate: COLE_DEBT_CONFIG.STARTING_LIEN_RATE,
    interestRate: COLE_DEBT_CONFIG.INTEREST_RATE,
    lastInterestDay: 0,
    nextCheckpoint: day + COLE_DEBT_CONFIG.STARTING_CHECKPOINT_DAY,
    totalBorrowed: 0,
    totalRepaid: 0,
    lastCheckpointRepaid: 0,
    borrowedThisPeriod: false,
    lastBorrowDay: null,
    debtClearedBonusGiven: false,
  };
}

/**
 * Default shapes for the save subtrees below. New games and loaded saves both
 * build from these, so a key added here reaches old saves too.
 */
export function createDefaultDialogueState() {
  return {
    currentNpcId: null,
    currentNodeId: null,
    isActive: false,
    display: null,
    interactionsAtOpen: null,
  };
}

/** @returns {import('@game/state/game-state').QuestState} */
export function createDefaultQuestState() {
  return { stage: 0, data: {}, startedDay: null, completedDay: null };
}

/** @returns {import('@game/state/game-state').Factions} */
export function createDefaultFactions() {
  // One entry per faction, which tsc can't see through fromEntries
  return /** @type {import('@game/state/game-state').Factions} */ (
    Object.fromEntries(
      FACTION_CONFIG.FACTIONS.map((faction) => [
        faction,
        FACTION_CONFIG.INITIAL,
      ])
    )
  );
}

export function createDefaultDangerFlags() {
  return {
    piratesFought: 0,
    piratesNegotiated: 0,
    civiliansSaved: 0,
    civiliansLooted: 0,
    inspectionsPassed: 0,
    inspectionsBribed: 0,
    inspectionsFled: 0,
  };
}

export function createDefaultStats() {
  return {
    creditsEarned: 0,
    jumpsCompleted: 0,
    cargoHauled: 0,
    charitableActs: 0,
  };
}

export function createDefaultNarrativeEvents() {
  return {
    fired: [],
    cooldowns: {},
    flags: {},
    dockedSystems: [],
    pending: [],
  };
}
