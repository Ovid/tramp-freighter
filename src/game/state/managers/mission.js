/**
 * @fileoverview Runs jobs from the board to payment, failure, or abandonment,
 * along with the passengers and cargo they carry.
 */

import { KARMA_CONFIG } from '@game/constants/danger.js';
import { MISSION_CONFIG, PASSENGER_CONFIG } from '@game/constants/missions.js';
import { ALL_NPCS, getNPCData } from '@game/data/npc-data.js';
import { EVENT_NAMES } from '@game/event-names.js';
import { generateMissionBoard } from '@game/mission-generator.js';
import { missionTextFields } from '@game/mission-text.js';
import { totalUnits } from '@game/utils/cargo-space.js';
import { calculateAbandonFee } from '@game/utils/credits.js';
import { partitionExpiredMissions } from '@game/utils/mission-deadlines.js';
import { reasonOf, refusal } from '@game/utils/refusal.js';
import { SeededRandom, withGameSeed } from '@game/utils/seeded-random.js';
import {
  assertFaction,
  failureFactionChanges,
  isFaction,
  standingChange,
} from '@game/utils/standing.js';

import { BaseManager } from './base-manager.js';

/**
 * @typedef {Object} MissionCapabilities
 *
 * @property {() => import('@game/state/game-state').MissionState} getOwnState
 *   Returns: state.missions
 *
 * @property {function(): number} getDaysElapsed
 * @property {function(): string} getGameSeed
 * @property {function(): number} getCurrentSystem
 * @property {function(): number} getCredits
 * @property {() => import('@game/state/game-state').CargoStack[]} getShipCargo
 * @property {() => import('@game/state/game-state').CargoStack[]} getShipHiddenCargo
 * @property {function(): number} getCargoRemaining
 * @property {(systemId: number) => import('@game/state/game-state').DangerZone} getDangerZone
 * @property {function(string): number} getFactionRep
 * @property {() => Record<string, number>} getFactions
 * @property {function(): number} getKarma
 * @property {(npcId: string, amount: number) => number} previewRepChange
 *   The change modifyRep would make, trust and bounds included
 *
 * @property {function(number): void} updateCredits
 * @property {(liened: number) => {withheld: number}} applyTradeWithholding
 * @property {function(string, number, string): number} modifyFactionRep
 * @property {function(string, number, string): void} modifyRep
 *   NPC reputation (trust-modified)
 * @property {function(number, string): number} modifyKarma
 * @property {function(number): void} modifyColeRep
 *   Direct Cole reputation delta (bypasses trust modifier)
 * @property {function(boolean): void} applyColeFavorFailure
 *   Cole's penalties for a failed favor; heat only when it was mandatory
 * @property {(mandatory: boolean) => import('@game/state/game-state').ColeFavorFailureCost} previewColeFavorFailure
 * @property {function(string, number): void} removeCargoForMission
 * @property {(cargo: import('@game/state/game-state').CargoStack[]) => void} updateCargo
 *   Replaces the regular hold; pass a new array
 * @property {(cargo: import('@game/state/game-state').CargoStack[]) => void} updateHiddenCargo
 *   Replaces the hidden hold; pass a new array
 * @property {(key: keyof import('@game/state/game-state').Stats, delta: number) => void} updateStats
 * @property {function(): void} markDirty
 * @property {import('@game/state/managers/event-system.js').EmitFn} emit
 * @property {import('@game/state/game-state').StarSystem[]} starData
 * @property {import('@game/state/game-state').Wormhole[]} wormholeData
 * @property {function(): boolean} isTanakaQuestActive
 */

/**
 * Returns the station whose board failing this job bans, or null. Cole's jobs
 * carry a giverSystem too, but missing his deadline is his business, not the
 * station's.
 *
 * @param {Mission} mission
 * @returns {number|null}
 */
function boardBannedBy(mission) {
  return mission.source !== 'cole' && mission.giverSystem !== undefined
    ? mission.giverSystem
    : null;
}

/**
 * Events that change what validateAcceptMission and getBoardBanDaysRemaining
 * read. A new read there needs its event here, or the board goes stale. The
 * Tanaka quest is one because it takes a job slot.
 */
export const MISSION_BOARD_EVENTS = Object.freeze([
  EVENT_NAMES.MISSIONS_CHANGED,
  EVENT_NAMES.QUEST_CHANGED,
  EVENT_NAMES.CARGO_CHANGED,
  EVENT_NAMES.CARGO_CAPACITY_CHANGED,
  EVENT_NAMES.LOCATION_CHANGED,
  EVENT_NAMES.DOCKED_CHANGED,
  EVENT_NAMES.TIME_CHANGED,
]);

/**
 * Events that change what previewAbandonMission reads. A new read there needs
 * its event here, or the open abandon dialog goes stale. Quirks scale a rep
 * rise.
 */
export const ABANDON_PREVIEW_EVENTS = Object.freeze([
  EVENT_NAMES.MISSIONS_CHANGED,
  EVENT_NAMES.CREDITS_CHANGED,
  EVENT_NAMES.FACTION_REP_CHANGED,
  EVENT_NAMES.KARMA_CHANGED,
  EVENT_NAMES.NPCS_CHANGED,
  EVENT_NAMES.QUIRKS_CHANGED,
]);

/** @typedef {import('@game/state/game-state').Mission} Mission */
/** @typedef {import('@game/state/game-state').CargoStack} CargoStack */
/** @typedef {NonNullable<Mission['passenger']>} Passenger */

// The runtime check in updatePassengerSatisfaction catches a miss
/** @type {Record<string, [keyof typeof PASSENGER_CONFIG.SATISFACTION_IMPACTS, string]|undefined>} */
const SATISFACTION_DROPS = {
  delay: ['DELAY', 'speed'],
  combat: ['COMBAT', 'safety'],
  low_life_support: ['LOW_LIFE_SUPPORT', 'comfort'],
};

/** @extends {BaseManager<MissionCapabilities>} */
export class MissionManager extends BaseManager {
  /**
   * Returns why no job with this id can be taken, or null: the job limit, or
   * the job is already active. An active Tanaka quest counts toward the limit.
   * Needs only the id, so it runs before the board lookup.
   *
   * @param {string} missionId
   * @returns {import('@game/utils/refusal.js').RefusalReason|null}
   */
  #slotRefusal(missionId) {
    const missions = this.capabilities.getOwnState();
    const tanakaSlot = this.capabilities.isTanakaQuestActive?.() ? 1 : 0;
    const effectiveCount = missions.active.length + tanakaSlot;
    if (effectiveCount >= MISSION_CONFIG.MAX_ACTIVE) {
      return refusal(
        missions.active.length < MISSION_CONFIG.MAX_ACTIVE
          ? 'game.mission.maxActiveWithTanaka'
          : 'game.mission.maxActive'
      );
    }
    if (missions.active.some((m) => m.id === missionId)) {
      return refusal('game.mission.alreadyActive');
    }
    return null;
  }

  /**
   * Returns why `mission` does not fit the hold, or null if it does.
   *
   * @param {Mission} mission
   * @returns {import('@game/utils/refusal.js').RefusalReason|null}
   */
  #spaceRefusal(mission) {
    const cargoRemaining = this.capabilities.getCargoRemaining();
    if (
      mission.type === 'passenger' &&
      mission.requirements.cargoSpace !== undefined &&
      mission.requirements.cargoSpace > cargoRemaining
    ) {
      return refusal('game.mission.noRoomForPassenger', {
        need: mission.requirements.cargoSpace,
        available: cargoRemaining,
      });
    }
    if (
      mission.missionCargo &&
      mission.missionCargo.quantity > cargoRemaining
    ) {
      return refusal('game.mission.noRoomForCargo', {
        need: mission.missionCargo.quantity,
        available: cargoRemaining,
      });
    }
    return null;
  }

  /**
   * Returns why a job the game itself offers (not a board job) cannot be taken,
   * or null if it can.
   *
   * @param {Mission} mission
   * @returns {import('@game/utils/refusal.js').RefusalReason|null}
   */
  fitRefusal(mission) {
    return this.#slotRefusal(mission.id) ?? this.#spaceRefusal(mission);
  }

  /**
   * @param {string} missionId
   * @returns {Mission|undefined}
   */
  #boardEntry(missionId) {
    return this.capabilities
      .getOwnState()
      .board.find((m) => m.id === missionId);
  }

  /**
   * Returns whether acceptMission would take the board job `missionId`, and
   * why not.
   *
   * @param {string} missionId - The id of a job on the board
   * @returns {{valid: boolean, reason: string|null}}
   */
  validateAcceptMission(missionId) {
    const slot = this.#slotRefusal(missionId);
    if (slot) return { valid: false, ...slot };
    const listed = this.#boardEntry(missionId);
    if (!listed) {
      return { valid: false, ...refusal('game.mission.notOnBoard') };
    }
    const space = this.#spaceRefusal(listed);
    if (space) return { valid: false, ...space };
    return { valid: true, reason: null };
  }

  /**
   * Takes the board job `missionId` on the terms the board lists.
   *
   * @param {string} missionId - The id of a job on the board
   * @returns {{success: false, reason: string|null} | {success: true}}
   */
  acceptMission(missionId) {
    const validation = this.validateAcceptMission(missionId);
    if (!validation.valid) {
      return { success: false, ...reasonOf(validation) };
    }
    const missions = this.capabilities.getOwnState();
    const listed = /** @type {Mission} */ (this.#boardEntry(missionId));
    this.#startJob(listed);
    missions.board = missions.board.filter((m) => m.id !== missionId);
    this.#announceMissions();
    return { success: true };
  }

  /**
   * Takes a job the game offered outside the board, such as Cole's favor.
   * Reached only through a capability, never from the UI.
   *
   * @param {Mission} mission
   * @returns {{success: false, reason: string|null} | {success: true}}
   */
  startOfferedJob(mission) {
    const refused = this.fitRefusal(mission);
    if (refused) return { success: false, ...refused };
    this.#startJob(mission);
    this.#announceMissions();
    return { success: true };
  }

  /**
   * Throws, recording nothing, if the job has no deadline or its cargo cannot
   * be written to the hold.
   *
   * @param {Mission} mission - A job that has passed its checks
   */
  #startJob(mission) {
    const { deadline } = mission.requirements;
    if (deadline === undefined) {
      throw new Error(`Job ${mission.id} has no deadline`);
    }

    // A plain copy, since a read-only view stored in the live state would make
    // later passenger writes throw. Missions are JSON-safe, and structuredClone
    // rejects Proxies.
    const activeMission = {
      ...JSON.parse(JSON.stringify(mission)),
      acceptedDay: this.capabilities.getDaysElapsed(),
      deadlineDay: this.capabilities.getDaysElapsed() + deadline,
    };

    // The cargo write can refuse the hold, so it goes before the job is
    // recorded and taken off the board
    if (mission.missionCargo) {
      this.capabilities.updateCargo([
        ...this.capabilities.getShipCargo(),
        {
          good: mission.missionCargo.good,
          qty: mission.missionCargo.quantity,
          buyPrice: 0,
          missionId: mission.id,
        },
      ]);
    }

    this.capabilities.getOwnState().active.push(activeMission);
  }

  #announceMissions() {
    this.capabilities.emit(EVENT_NAMES.MISSIONS_CHANGED, {
      ...this.capabilities.getOwnState(),
    });
    this.capabilities.markDirty();
  }

  /**
   * Returns why an active mission cannot be completed here today, or null if it
   * can. Both completeMission and the completion notifier ask this, so a
   * mission is offered exactly when completing it would succeed.
   *
   * @param {Mission} mission - Active mission
   * @returns {import('@game/utils/refusal.js').RefusalReason|null}
   */
  completionBlocker(mission) {
    const currentSystem = this.capabilities.getCurrentSystem();

    if (mission.type === 'passenger') {
      return mission.requirements.destination === currentSystem
        ? null
        : refusal('game.mission.notAtPassengerDestination');
    }
    if (mission.type !== 'delivery') {
      return refusal('game.mission.unknownType');
    }
    if (mission.requirements.destination !== currentSystem) {
      return refusal('game.mission.notAtDestination');
    }
    if (mission.missionCargo) {
      return this.hasMissionCargo(mission)
        ? null
        : refusal('game.mission.cargoMissing');
    }
    // Older saves hold cargo runs with no tagged cargo; another job's tagged
    // cargo can't fill one.
    if (mission.requirements.cargo) {
      const totalCargo = totalUnits(
        this.capabilities
          .getShipCargo()
          .filter((c) => c.good === mission.requirements.cargo && !c.missionId)
      );
      if (totalCargo < (mission.requirements.quantity ?? 0)) {
        return refusal('game.mission.notEnoughCargo', {
          // An id: the message names the good in the sentence's own case
          good: mission.requirements.cargo,
        });
      }
    }
    return null;
  }

  /**
   * Pays out an active job and removes its cargo, or changes nothing and says
   * why not. Throws, leaving the job active, if its rewards name an unknown NPC
   * or faction, or if a passenger job lacks credits or a passenger.
   *
   * @param {string} missionId
   * @returns {{success: false, reason: string} | {success: true, rewards: Mission['rewards'], withheld: number}}
   *   rewards are as the job lists them, so a passenger job's credits are the
   *   base fare, not calculatePassengerPayment's. withheld is Cole's cut of the
   *   credits earned
   */
  completeMission(missionId) {
    const missions = this.capabilities.getOwnState();

    const missionIndex = missions.active.findIndex((m) => m.id === missionId);
    const mission = missions.active[missionIndex];
    if (mission === undefined) {
      return {
        success: false,
        ...refusal('game.mission.notFound'),
      };
    }

    const blocker = this.completionBlocker(mission);
    if (blocker) return { success: false, ...blocker };

    // Before the splice: the pay calculation and the reward names throw on a
    // corrupt job, and the job must still be active when they do
    Object.keys(mission.rewards.faction ?? {}).forEach(assertFaction);
    Object.keys(mission.rewards.rep ?? {}).forEach(getNPCData);
    let grossCredits = 0;
    if (mission.type === 'passenger') {
      grossCredits = this.calculatePassengerPayment(mission);
    } else if (mission.rewards.credits) {
      grossCredits = mission.rewards.credits;
    }

    missions.active.splice(missionIndex, 1);
    missions.completed.push(missionId);

    if (
      mission.requirements &&
      mission.requirements.destination !== undefined
    ) {
      missions.completionHistory.push({
        from: mission.giverSystem,
        to: mission.requirements.destination,
        day: this.capabilities.getDaysElapsed(),
      });
    }

    let withheld = 0;
    if (grossCredits > 0) {
      const result = this.capabilities.applyTradeWithholding(grossCredits);
      withheld = result.withheld;
      const playerReceives = grossCredits - withheld;
      this.capabilities.updateCredits(
        this.capabilities.getCredits() + playerReceives
      );
      this.capabilities.updateStats('creditsEarned', grossCredits);
    }

    if (mission.rewards.faction) {
      for (const [faction, amount] of Object.entries(mission.rewards.faction)) {
        this.capabilities.modifyFactionRep(faction, amount, 'mission');
      }
    }

    if (mission.rewards.rep) {
      for (const [npcId, amount] of Object.entries(mission.rewards.rep)) {
        this.capabilities.modifyRep(npcId, amount, 'mission');
      }
    }

    if (mission.source === 'cole' && mission.coleRepReward) {
      this.capabilities.modifyColeRep(mission.coleRepReward);
    }

    if (mission.rewards.karma) {
      this.capabilities.modifyKarma(mission.rewards.karma, 'mission');
    }

    if (mission.type === 'delivery' && mission.missionCargo) {
      this.removeMissionCargo(mission.id);
    } else if (
      mission.type === 'delivery' &&
      mission.requirements.cargo &&
      mission.requirements.quantity
    ) {
      // An older save's cargo run, whose cargo is not tagged
      this.capabilities.removeCargoForMission(
        mission.requirements.cargo,
        mission.requirements.quantity
      );
    }

    this.capabilities.emit(EVENT_NAMES.MISSIONS_CHANGED, { ...missions });
    this.capabilities.markDirty();

    return { success: true, rewards: mission.rewards, withheld };
  }

  /**
   * Lowers every passenger's satisfaction for something that happened on
   * the trip: 'delay', 'combat' or 'low_life_support'. Each passenger cares
   * by their type's weight, so some don't care at all. Throws for any other
   * event.
   *
   * @param {import('@game/state/game-state').PassengerSatisfactionEvent} event
   */
  updatePassengerSatisfaction(event) {
    const drop = SATISFACTION_DROPS[event];
    if (!drop) {
      throw new Error(`Unknown passenger satisfaction event: ${event}`);
    }
    const [impactKey, weightKey] = drop;
    const impact = PASSENGER_CONFIG.SATISFACTION_IMPACTS[impactKey];
    this.changeAllPassengerSatisfaction(
      /** @param {Passenger} passenger */
      (passenger) =>
        -Math.round(impact * (passenger.satisfactionWeights[weightKey] ?? 0)),
      event
    );
  }

  /** @param {number} delta */
  modifyAllPassengerSatisfaction(delta) {
    this.changeAllPassengerSatisfaction(
      () => delta,
      delta > 0 ? 'happier' : 'less_happy'
    );
  }

  /**
   * Stops each passenger's satisfaction at SATISFACTION_BOUNDS. Emits and saves only if
   * one changed.
   *
   * @param {(passenger: Passenger) => number} deltaFor
   * @param {import('@game/state/game-state').PassengerMoodReason} reason
   */
  changeAllPassengerSatisfaction(deltaFor, reason) {
    const missions = this.capabilities.getOwnState();
    let changed = false;
    for (const mission of missions.active) {
      if (mission.type !== 'passenger' || !mission.passenger) continue;
      const { passenger } = mission;
      const next = Math.max(
        PASSENGER_CONFIG.SATISFACTION_BOUNDS.MIN,
        Math.min(
          PASSENGER_CONFIG.SATISFACTION_BOUNDS.MAX,
          passenger.satisfaction + deltaFor(passenger)
        )
      );
      if (next !== passenger.satisfaction) {
        passenger.satisfaction = next;
        changed = true;
      }
    }
    if (!changed) return;
    this.capabilities.emit(EVENT_NAMES.MISSIONS_CHANGED, { ...missions });
    this.capabilities.emit(EVENT_NAMES.PASSENGER_SATISFACTION_CHANGED, {
      reason,
    });
    this.capabilities.markDirty();
  }

  /**
   * Returns the fare as the passenger's satisfaction and the on-time bonus
   * scale it, before Cole's cut. Throws if the job lacks credits or a
   * passenger.
   *
   * @param {Mission} mission - A passenger job
   * @returns {number}
   */
  calculatePassengerPayment(mission) {
    const base = mission.rewards.credits;
    if (base === undefined || !mission.passenger) {
      throw new Error(
        `Passenger job ${mission.id} lacks credits or a passenger`
      );
    }
    const multipliers = PASSENGER_CONFIG.PAYMENT_MULTIPLIERS;
    let multiplier =
      multipliers[this.getSatisfactionTier(mission.passenger.satisfaction)];

    if (this.isOnTime(mission)) multiplier += multipliers.ON_TIME_BONUS;

    return Math.round(base * multiplier);
  }

  /**
   * @param {number} satisfaction - A passenger's satisfaction, 0 to 100
   * @returns {import('@game/state/game-state').SatisfactionTier}
   */
  getSatisfactionTier(satisfaction) {
    const thresholds = PASSENGER_CONFIG.SATISFACTION_THRESHOLDS;
    if (satisfaction >= thresholds.VERY_SATISFIED) return 'VERY_SATISFIED';
    if (satisfaction >= thresholds.SATISFIED) return 'SATISFIED';
    if (satisfaction >= thresholds.NEUTRAL) return 'NEUTRAL';
    if (satisfaction >= thresholds.DISSATISFIED) return 'DISSATISFIED';
    return 'VERY_DISSATISFIED';
  }

  /**
   * @param {Mission} mission
   * @returns {boolean} Whether delivering today earns the on-time bonus
   */
  isOnTime(mission) {
    return (
      mission.deadlineDay !== undefined &&
      this.capabilities.getDaysElapsed() <= mission.deadlineDay
    );
  }

  /**
   * Fails the job with failMission's penalties and charges the contract fee, or
   * changes nothing and says why not. Refuses a job whose abandonable is false.
   *
   * @param {string} missionId
   * @returns {{success: boolean, reason?: string}}
   */
  abandonMission(missionId) {
    const missions = this.capabilities.getOwnState();

    const mission = missions.active.find((m) => m.id === missionId);
    if (!mission) {
      return {
        success: false,
        ...refusal('game.mission.notFound'),
      };
    }

    if (mission.abandonable === false) {
      return { success: false, ...refusal('game.mission.notAbandonable') };
    }

    this.failMission(mission, 'mission_abandon');
    this.chargeContractFee(mission);

    this.capabilities.emit(EVENT_NAMES.MISSIONS_CHANGED, { ...missions });
    this.capabilities.markDirty();

    return { success: true };
  }

  /**
   * Returns what abandonMission would change, for the confirm dialog, or null
   * when the job isn't active. Each standing change stops at its bound, and a
   * change of 0 is still listed. Names failMission skips are left out.
   *
   * @param {string} missionId
   * @returns {import('@game/state/game-state').AbandonPreview|null}
   */
  previewAbandonMission(missionId) {
    const mission = this.capabilities
      .getOwnState()
      .active.find((m) => m.id === missionId);
    if (!mission) return null;
    const failure = mission.penalties?.failure ?? {};
    /** @type {Record<string, number>} */
    const rep = {};
    for (const [npcId, amount] of Object.entries(failure.rep ?? {})) {
      if (!ALL_NPCS.some((npc) => npc.id === npcId)) continue;
      rep[npcId] = this.capabilities.previewRepChange(npcId, amount);
    }
    const [faction = {}] = failureFactionChanges(
      [mission],
      this.capabilities.getFactions()
    );
    return {
      fee: calculateAbandonFee(
        mission.rewards?.credits ?? 0,
        this.capabilities.getCredits()
      ),
      bannedFrom: boardBannedBy(mission),
      rep,
      faction,
      karma: standingChange(
        this.capabilities.getKarma(),
        failure.karma ?? 0,
        KARMA_CONFIG
      ),
    };
  }

  /**
   * Charges the contract-breaking fee for a job the player walked out on or let
   * run out, and returns it. Waiting out a doomed job must cost what abandoning
   * it does; seized cargo and kidnapped passengers aren't the player's breach,
   * so failMission leaves the fee to its callers.
   *
   * @param {Mission} mission
   * @returns {number}
   */
  chargeContractFee(mission) {
    const credits = this.capabilities.getCredits();
    const fee = calculateAbandonFee(mission.rewards?.credits ?? 0, credits);
    if (fee > 0) this.capabilities.updateCredits(credits - fee);
    return fee;
  }

  /**
   * Fails an active job: removes it and its cargo, applies every failure
   * penalty, and bans the giving station's board. A penalty naming an
   * unknown NPC or faction, as from a stale save, is skipped with a warning
   * rather than thrown, or a job past its deadline could never leave.
   *
   * Every way a job fails comes here, abandoning included, so a penalty added
   * once applies to all of them (ADR 0007). The caller emits
   * MISSIONS_CHANGED and calls markDirty, so a batch does each once.
   *
   * @param {Mission} mission - Active mission
   * @param {string} reason - Logged with each reputation change
   * @returns {number|null} The system whose board this bans, if any
   */
  failMission(mission, reason) {
    const missions = this.capabilities.getOwnState();
    missions.active = missions.active.filter((m) => m.id !== mission.id);
    missions.failed.push(mission.id);
    if (mission.missionCargo) this.removeMissionCargo(mission.id);

    const failure = mission.penalties?.failure ?? {};
    for (const [npcId, amount] of Object.entries(failure.rep ?? {})) {
      if (!ALL_NPCS.some((npc) => npc.id === npcId)) {
        this.warn(`Skipped failure penalty for unknown NPC: ${npcId}`);
        continue;
      }
      this.capabilities.modifyRep(npcId, amount, reason);
    }
    if (failure.karma) this.capabilities.modifyKarma(failure.karma, reason);
    for (const [faction, amount] of Object.entries(failure.faction ?? {})) {
      if (!isFaction(faction)) {
        this.warn(`Skipped failure penalty for unknown faction: ${faction}`);
        continue;
      }
      this.capabilities.modifyFactionRep(faction, amount, reason);
    }
    if (mission.source === 'cole') {
      this.capabilities.applyColeFavorFailure(Boolean(mission.mandatory));
    }
    const bannedFrom = boardBannedBy(mission);
    if (bannedFrom !== null) {
      const today = Math.floor(this.capabilities.getDaysElapsed());
      missions.boardBans[bannedFrom] = today + MISSION_CONFIG.BOARD_BAN_DAYS;
      // The board panel may be open: every caller emits MISSIONS_CHANGED, so
      // clearing it here takes the Accept buttons away at once
      if (bannedFrom === this.capabilities.getCurrentSystem()) {
        missions.board = [];
      }
    }
    return bannedFrom;
  }

  /**
   * Fails the job of a passenger pirates took, without the contract fee, or
   * does nothing if no active job has this id. Queues a failure notice only
   * when a job board closed, because the encounter's outcome tells the rest.
   *
   * @param {string} missionId
   * @returns {import('@game/state/game-state').FailedJob|null} A favor of
   *   Cole's, with what failing it cost; null for any other job
   */
  failKidnappedPassengerJob(missionId) {
    const missions = this.capabilities.getOwnState();
    const mission = missions.active.find((m) => m.id === missionId);
    if (!mission) return null;
    const coleJob =
      mission.source === 'cole'
        ? {
            ...missionTextFields(mission),
            kidnapped: true,
            factionRep: {},
            cole: this.capabilities.previewColeFavorFailure(
              Boolean(mission.mandatory)
            ),
          }
        : null;
    const bannedFrom = this.failMission(mission, 'passenger_kidnapped');
    if (bannedFrom !== null) {
      missions.pendingFailureNotices.push({
        id: mission.id,
        ...missionTextFields(mission),
        bannedFrom,
        kidnapped: true,
      });
    }
    this.capabilities.emit(EVENT_NAMES.MISSIONS_CHANGED, { ...missions });
    this.capabilities.markDirty();
    return coleJob;
  }

  checkMissionDeadlines() {
    const missions = this.capabilities.getOwnState();
    const currentDay = this.capabilities.getDaysElapsed();

    const { expired, remaining } = partitionExpiredMissions(
      missions.active,
      currentDay
    );
    if (expired.length === 0) return;

    missions.active = remaining;

    for (const mission of expired) {
      const bannedFrom = this.failMission(mission, 'mission_fail');
      const fee = this.chargeContractFee(mission);
      missions.pendingFailureNotices.push({
        id: mission.id,
        ...missionTextFields(mission),
        bannedFrom,
        fee,
      });
    }

    this.capabilities.emit(EVENT_NAMES.MISSIONS_CHANGED, { ...missions });
    this.capabilities.markDirty();
  }

  /**
   * @param {number} [systemId] - Defaults to the current system
   * @returns {number} Days until that station's board opens; 0 if open
   */
  getBoardBanDaysRemaining(systemId = this.capabilities.getCurrentSystem()) {
    const liftsOn = this.capabilities.getOwnState().boardBans[systemId];
    const today = Math.floor(this.capabilities.getDaysElapsed());
    return liftsOn === undefined ? 0 : Math.max(0, liftsOn - today);
  }

  refreshMissionBoard() {
    const missions = this.capabilities.getOwnState();
    const currentDay = Math.floor(this.capabilities.getDaysElapsed());
    const currentSystem = this.capabilities.getCurrentSystem();

    // Before the same-day early return, so jobs generated before the failure
    // vanish. The panel draws missions.board from state, so clearing only the
    // return value would leave Accept buttons on a banned board.
    const banLiftsOn = missions.boardBans[currentSystem];
    if (banLiftsOn !== undefined && banLiftsOn > currentDay) {
      missions.board = [];
      this.capabilities.emit(EVENT_NAMES.MISSIONS_CHANGED, { ...missions });
      return missions.board;
    }
    for (const [systemId, liftsOn] of Object.entries(missions.boardBans)) {
      if (liftsOn <= currentDay) delete missions.boardBans[Number(systemId)];
    }

    if (missions.board.length > 0 && missions.boardLastRefresh === currentDay) {
      return missions.board;
    }

    const windowStart = currentDay - MISSION_CONFIG.SATURATION_WINDOW_DAYS;
    missions.completionHistory = missions.completionHistory
      .filter((entry) => entry.day > windowStart)
      .slice(-MISSION_CONFIG.SATURATION_MAX_HISTORY);

    const dangerZone = this.capabilities.getDangerZone(currentSystem);

    /** @param {number} systemId */
    const destinationDangerZoneFn = (systemId) =>
      this.capabilities.getDangerZone(systemId);

    const rng = new SeededRandom(
      withGameSeed(
        this.capabilities.getGameSeed(),
        `mission-board-${currentDay}-${currentSystem}`
      )
    );
    const factionReps = {
      traders: this.capabilities.getFactionRep('traders'),
      civilians: this.capabilities.getFactionRep('civilians'),
    };

    const board = generateMissionBoard(
      currentSystem,
      this.capabilities.starData,
      this.capabilities.wormholeData,
      dangerZone,
      () => rng.next(),
      destinationDangerZoneFn,
      missions.completionHistory,
      currentDay,
      factionReps
    );

    // The seed is per day and system, so a board emptied by accepting every
    // job regenerates the same jobs; don't offer one the player already holds
    const activeIds = new Set(missions.active.map((m) => m.id));
    missions.board = board.filter((m) => !activeIds.has(m.id));
    missions.boardLastRefresh = currentDay;
    this.capabilities.emit(EVENT_NAMES.MISSIONS_CHANGED, { ...missions });

    this.capabilities.markDirty();
    return missions.board;
  }

  /**
   * Returns whether all of the job's cargo is aboard, in the hold, the hidden
   * compartment, or split between the two. False for a job that has no cargo.
   *
   * @param {Mission} mission
   */
  hasMissionCargo(mission) {
    const aboard = totalUnits(
      [
        ...this.capabilities.getShipCargo(),
        ...this.capabilities.getShipHiddenCargo(),
      ].filter((c) => c.missionId === mission.id)
    );
    return aboard >= (mission.missionCargo?.quantity ?? 0) && aboard > 0;
  }

  /** @param {string} missionId */
  removeMissionCargo(missionId) {
    /** @type {Array<[CargoStack[], (cargo: CargoStack[]) => void]>} */
    const holds = [
      [this.capabilities.getShipCargo(), this.capabilities.updateCargo],
      [
        this.capabilities.getShipHiddenCargo(),
        this.capabilities.updateHiddenCargo,
      ],
    ];
    for (const [hold, update] of holds) {
      const kept = hold.filter((c) => c.missionId !== missionId);
      if (kept.length !== hold.length) update(kept);
    }
  }

  getCompletableMissions() {
    const missions = this.capabilities.getOwnState();

    return missions.active
      .filter((mission) => this.completionBlocker(mission) === null)
      .map((mission) => ({
        ...mission,
        grossCredits:
          mission.type === 'passenger'
            ? this.calculatePassengerPayment(mission)
            : mission.rewards?.credits || 0,
        onTime: mission.type === 'passenger' && this.isOnTime(mission),
      }));
  }

  /**
   * Fails each job whose cargo is not all aboard, without the contract fee, and
   * queues a failure notice for it. Call after a write that can take cargo.
   *
   * @returns {import('@game/state/game-state').FailedJob[]} The jobs failed
   *   because their cargo is gone, with the faction reputation each cost
   */
  failMissionsDueToCargoLoss() {
    const missions = this.capabilities.getOwnState();

    const toFail = missions.active.filter(
      (mission) => mission.missionCargo && !this.hasMissionCargo(mission)
    );
    if (toFail.length === 0) return [];

    /** @type {import('@game/state/game-state').FailedJob[]} */
    const failed = [];
    for (const mission of toFail) {
      // Standing stops at its bounds, so the cost is what actually changed
      const factions = Object.keys(
        mission.penalties?.failure?.faction ?? {}
      ).filter(isFaction);
      const before = factions.map((f) => ({
        faction: f,
        rep: this.capabilities.getFactionRep(f),
      }));
      const cole =
        mission.source === 'cole'
          ? this.capabilities.previewColeFavorFailure(
              Boolean(mission.mandatory)
            )
          : undefined;
      const bannedFrom = this.failMission(mission, 'mission_cargo_confiscated');
      failed.push({
        ...missionTextFields(mission),
        factionRep: Object.fromEntries(
          before.map(({ faction, rep }) => [
            faction,
            this.capabilities.getFactionRep(faction) - rep,
          ])
        ),
        ...(cole && { cole }),
      });
      missions.pendingFailureNotices.push({
        id: mission.id,
        ...missionTextFields(mission),
        bannedFrom,
        cargoLost: true,
      });
    }

    this.capabilities.emit(EVENT_NAMES.MISSIONS_CHANGED, { ...missions });
    this.capabilities.markDirty();
    return failed;
  }

  /**
   * Fails every active job because the ship was lost, without the contract fee.
   * Takes the failure notices queued since `knownNoticeIds` were read out of
   * the queue, because the loss screen lists those jobs with these.
   *
   * @param {readonly string[]} knownNoticeIds
   * @returns {import('@game/state/game-state').MissionState['pendingFailureNotices']}
   */
  failAllForLoss(knownNoticeIds) {
    const missions = this.capabilities.getOwnState();
    const { pendingFailureNotices: queued } = missions;
    const failed = queued.filter(({ id }) => !knownNoticeIds.includes(id));
    missions.pendingFailureNotices = queued.filter(({ id }) =>
      knownNoticeIds.includes(id)
    );
    for (const mission of [...missions.active]) {
      failed.push({
        id: mission.id,
        ...missionTextFields(mission),
        bannedFrom: this.failMission(mission, 'ship_lost'),
      });
    }
    this.capabilities.emit(EVENT_NAMES.MISSIONS_CHANGED, { ...missions });
    this.capabilities.markDirty();
    return failed;
  }

  getActiveMissions() {
    return this.capabilities.getOwnState().active;
  }

  /** @param {string} missionId */
  dismissMissionFailureNotice(missionId) {
    const missions = this.capabilities.getOwnState();
    const notices = missions.pendingFailureNotices;
    if (!notices.some((n) => n.id === missionId)) return;
    missions.pendingFailureNotices = notices.filter((n) => n.id !== missionId);
    this.capabilities.emit(EVENT_NAMES.MISSIONS_CHANGED, { ...missions });
    this.capabilities.markDirty();
  }
}
