/**
 * @fileoverview Runs multi-stage quests, including what blocks the next stage
 * and what each stage pays.
 */

import { TANAKA_SUPPLY_CONFIG } from '@game/constants/missions.js';
import { ENDGAME_CONFIG } from '@game/constants/narrative.js';
import { SHIP_CONFIG } from '@game/constants/ship.js';
import { getNPCData } from '@game/data/npc-data.js';
import { questStageName } from '@game/data/quest-definitions.js';
import { EVENT_NAMES } from '@game/event-names.js';
import { readOnlyView } from '@game/state/read-only-view.js';
import { createDefaultQuestState } from '@game/state/state-defaults.js';
import { starName } from '@game/utils/display-names.js';
import { calculateDistanceFromSol } from '@game/utils/navigation-formulas.js';
import { refusal } from '@game/utils/refusal.js';
import { buildEncounterSeed, SeededRandom } from '@game/utils/seeded-random.js';
import { formatCredits } from '@game/utils/string-utils.js';
import { t } from '@i18n/index.js';

import { BaseManager } from './base-manager.js';

/**
 * @typedef {Object} QuestCapabilities
 *
 * @property {() => Record<string, import('@game/state/game-state').QuestState>} getOwnState
 *   Returns: state.quests
 *
 * @property {function(): number} getDaysElapsed
 * @property {function(): string} getGameSeed
 * @property {function(): number} getCurrentSystem
 * @property {function(): number} getCredits
 * @property {() => import('@game/state/game-state').CargoStack[]} getShipCargo
 * @property {function(): number} getShipHull
 * @property {function(): number} getShipEngine
 * @property {() => Record<string, import('@game/state/game-state').NPCState>} getNpcs
 *   Returns: state.npcs (read-only, for quest stage requirement checks)
 * @property {function(): number|undefined} getDebt
 *   Returns: state.player.debt
 * @property {() => Record<string, boolean>|undefined} getNarrativeFlags
 *   Returns: state.world.narrativeEvents.flags
 * @property {function(): boolean} isVictory
 *   Returns: whether the Pavonis Run has been won (state.meta.victory)
 *
 * @property {function(number): void} updateCredits
 *   Sets player credits to exact value
 * @property {function(string, number, string): void} modifyRepRaw
 *   Modifies NPC reputation (bypasses trust modifier)
 * @property {function(number, string): number} modifyKarma
 * @property {function(string, number): void} removeCargoForMission
 * @property {function(number): void} setShipEngine
 *   Sets ship engine condition to exact value (for engine restore rewards)
 * @property {function(string): void} addShipUpgrade
 *   Adds upgrade to ship if not already present
 * @property {(key: keyof import('@game/state/game-state').Stats, delta: number) => void} updateStats
 *   Increments a stats key by delta
 * @property {function(): void} markDirty
 * @property {import('@game/state/managers/event-system.js').EmitFn} emit
 * @property {import('@game/state/managers/event-system.js').SubscribeFn} subscribe
 *   Subscribe to game events (for JUMP_COMPLETED, DOCKED)
 * @property {import('@game/state/game-state').StarSystem[]} starData
 */

/** @typedef {import('@game/state/game-state').QuestDefinition} QuestDefinition */
/** @typedef {NonNullable<import('@game/state/game-state').QuestStage['requirements']>} StageRequirements */
/** @typedef {import('@game/state/game-state').TanakaRequirementKey} TanakaRequirementKey */

/**
 * Events that change what getTanakaMissionDisplay reads: the quest stage and
 * the ship, debt, credit and trust requirements of the next stage. A new
 * read there needs its event here, or the HUD line goes stale.
 */
export const TANAKA_MISSION_DISPLAY_EVENTS = Object.freeze([
  EVENT_NAMES.QUEST_CHANGED,
  EVENT_NAMES.SHIP_CONDITION_CHANGED,
  EVENT_NAMES.DEBT_CHANGED,
  EVENT_NAMES.CREDITS_CHANGED,
  EVENT_NAMES.NPCS_CHANGED,
]);

// A blocker names a requirement its stage sets, so a missing one is a bad
// quest definition
/**
 * @template T
 * @param {T|undefined} value
 * @param {string} key
 * @returns {T}
 */
function stageRequirement(value, key) {
  if (value === undefined) {
    throw new Error(`Tanaka stage requirement ${key} is missing`);
  }
  return value;
}

/**
 * HUD text for each requirement key, given the blocked stage's requirements.
 * @type {Record<TanakaRequirementKey, (reqs: StageRequirements) => string>}
 */
const TANAKA_REQUIREMENT_PROGRESS = {
  engine: (reqs) =>
    t('game.quest.tanaka.repairEngine', { value: reqs.engineCondition }),
  hull: (reqs) =>
    t('game.quest.tanaka.repairHull', { value: reqs.hullCondition }),
  debt: () => t('game.quest.tanaka.payDebt'),
  credits: (reqs) =>
    t('game.quest.tanaka.earn', {
      amount: formatCredits(stageRequirement(reqs.credits, 'credits')),
    }),
  rep: (reqs) =>
    t('game.quest.tanaka.raiseTrust', {
      value: stageRequirement(reqs.npcRep, 'npcRep')[1],
    }),
};

/** @extends {BaseManager<QuestCapabilities>} */
export class QuestManager extends BaseManager {
  /** @param {QuestCapabilities} capabilities */
  constructor(capabilities) {
    super(capabilities);
    /** @type {Record<string, QuestDefinition>} */
    this.questDefinitions = {};
  }

  /**
   * Subscribe to the events this manager reacts to. Called by the coordinator
   * once every manager exists, so no capability runs during construction.
   */
  start() {
    this.capabilities.subscribe(EVENT_NAMES.JUMP_COMPLETED, () =>
      this.onJump()
    );
    this.capabilities.subscribe(
      EVENT_NAMES.DOCKED,
      /** @param {import('@game/state/game-state').DockedEvent|undefined} data */
      (data) => this.onDock(data?.systemId)
    );
  }

  /** @param {QuestDefinition} questDef */
  registerQuest(questDef) {
    this.questDefinitions[questDef.id] = questDef;
    this.ensureQuestState(questDef.id);
  }

  /**
   * @param {string} questId
   * @returns {QuestDefinition|null}
   */
  getQuestDefinition(questId) {
    return this.questDefinitions[questId] || null;
  }

  /**
   * Returns the quest's record, or an unstored stage-0 record when it has
   * none; null for an unregistered quest. Writes nothing.
   *
   * The stage-0 record is read-only: a write to it would be lost without a
   * sound, so it throws instead. Write through ensureQuestState.
   *
   * @param {string} questId
   * @returns {import('@game/state/game-state').QuestState|null}
   */
  getQuestState(questId) {
    if (!this.questDefinitions[questId]) return null;
    return (
      this.capabilities.getOwnState()[questId] ??
      readOnlyView(createDefaultQuestState())
    );
  }

  /**
   * Returns the quest's stored record, creating a stage-0 one if it has none;
   * null for an unregistered quest. For callers about to write to it.
   *
   * @param {string} questId
   * @returns {import('@game/state/game-state').QuestState|null}
   */
  ensureQuestState(questId) {
    if (!this.questDefinitions[questId]) return null;
    const quests = this.capabilities.getOwnState();
    if (!quests[questId]) {
      // No markDirty: registerQuest creates every missing record as a game
      // starts or loads, and a stage-0 record holds no progress to save
      quests[questId] = createDefaultQuestState();
    }
    return quests[questId];
  }

  /** @param {string} questId */
  advanceQuest(questId) {
    const questDef = this.questDefinitions[questId];
    const questState = this.ensureQuestState(questId);
    if (!questDef || !questState) {
      return { success: false, ...refusal('game.quest.notFound') };
    }

    if (questState.completedDay != null) {
      return { success: false, ...refusal('game.quest.alreadyComplete') };
    }

    // The victory stage has no definition, so this also refuses past the
    // last stage: winning is meta.victory (ADR 0016)
    if (!this.canAdvanceQuest(questId)) {
      return {
        success: false,
        ...refusal('game.quest.cannotAdvance', {
          quest: questId,
          stage: questState.stage,
        }),
      };
    }

    const nextStage = questState.stage + 1;

    if (questState.stage === 0) {
      questState.startedDay = this.capabilities.getDaysElapsed();
    }

    questState.stage = nextStage;

    const quests = this.capabilities.getOwnState();
    this.capabilities.emit(EVENT_NAMES.QUEST_CHANGED, { ...quests });
    this.capabilities.markDirty();

    return { success: true, stage: nextStage };
  }

  /** @param {string} questId */
  claimStageRewards(questId) {
    const questDef = this.questDefinitions[questId];
    const questState = this.ensureQuestState(questId);
    if (!questDef || !questState) {
      return { success: false, ...refusal('game.quest.notFound') };
    }

    const currentStage = questState.stage;
    const stageDef = questDef.stages.find((s) => s.stage === currentStage);
    if (!stageDef) {
      return { success: false, ...refusal('game.quest.invalidStage') };
    }

    if ((questState.data._rewardsClaimedStage || 0) >= currentStage) {
      return { success: false, ...refusal('game.quest.rewardsClaimed') };
    }

    if (!this.checkObjectivesComplete(questId)) {
      return { success: false, ...refusal('game.quest.objectivesIncomplete') };
    }

    if (stageDef.rewards) {
      // Throws on an unknown NPC before any reward is paid
      Object.keys(stageDef.rewards.rep ?? {}).forEach(getNPCData);
      this._applyRewards(stageDef.rewards);
    }

    questState.data._rewardsClaimedStage = currentStage;
    const quests = this.capabilities.getOwnState();
    this.capabilities.emit(EVENT_NAMES.QUEST_CHANGED, { ...quests });
    this.capabilities.markDirty();

    return { success: true, stage: currentStage };
  }

  /** @param {string} questId */
  hasClaimedStageRewards(questId) {
    const questState = this.getQuestState(questId);
    if (!questState) return false;
    return (questState.data._rewardsClaimedStage || 0) >= questState.stage;
  }

  /** @param {import('@game/state/game-state').QuestRewards} rewards */
  _applyRewards(rewards) {
    if (rewards.credits) {
      const currentCredits = this.capabilities.getCredits();
      this.capabilities.updateCredits(currentCredits + rewards.credits);
      this.capabilities.updateStats('creditsEarned', rewards.credits);
    }

    if (rewards.rep) {
      for (const [npcId, amount] of Object.entries(rewards.rep)) {
        this.capabilities.modifyRepRaw(npcId, amount, 'quest_reward');
      }
    }

    if (rewards.karma) {
      this.capabilities.modifyKarma(rewards.karma, 'quest_reward');
    }

    if (rewards.engineRestore) {
      this.capabilities.setShipEngine(SHIP_CONFIG.CONDITION_BOUNDS.MAX);
    }

    if (rewards.upgrade) {
      this.capabilities.addShipUpgrade(rewards.upgrade);
    }
  }

  /**
   * @param {string} questId
   * @param {string} key - An objective counter or other QuestData key
   * @param {number} value
   */
  updateQuestData(questId, key, value) {
    const questState = this.ensureQuestState(questId);
    if (!questState) return;
    questState.data[key] = value;
    const quests = this.capabilities.getOwnState();
    this.capabilities.emit(EVENT_NAMES.QUEST_CHANGED, { ...quests });
    this.capabilities.markDirty();
  }

  /** @param {string} questId */
  getQuestStage(questId) {
    const questState = this.getQuestState(questId);
    return questState ? questState.stage : 0;
  }

  /**
   * @param {string} questId
   * @param {number} stage
   */
  canStartStage(questId, stage) {
    const questDef = this.questDefinitions[questId];
    if (!questDef) return false;
    const stageDef = questDef.stages.find((s) => s.stage === stage);
    if (!stageDef) return false;
    return this.getUnmetRequirements(questId, stage).length === 0;
  }

  /**
   * The advanceQuest gate: the current stage's rewards are claimed, which
   * needs its objectives met, and the next stage's requirements are met.
   * At stage 0 there is nothing to claim, and hasClaimedStageRewards is true.
   * A completedDay, which only old saves carry, closes the quest.
   *
   * @param {string} questId
   */
  canAdvanceQuest(questId) {
    return (
      this.capabilities.getOwnState()[questId]?.completedDay == null &&
      this.hasClaimedStageRewards(questId) &&
      this.canStartStage(questId, this.getQuestStage(questId) + 1)
    );
  }

  /**
   * Returns the requirement keys that block `stage`, in the order the quest giver raises them: the first
   * is the one to fix next. Empty when nothing blocks it or the stage is
   * unknown.
   *
   * @param {string} questId
   * @param {number} stage
   * @returns {TanakaRequirementKey[]}
   */
  getUnmetRequirements(questId, stage) {
    const questDef = this.questDefinitions[questId];
    if (!questDef) return [];

    const stageDef = questDef.stages.find((s) => s.stage === stage);
    if (!stageDef?.requirements) return [];

    const reqs = stageDef.requirements;
    /** @type {TanakaRequirementKey[]} */
    const unmet = [];

    if (
      reqs.engineCondition != null &&
      this.capabilities.getShipEngine() < reqs.engineCondition
    )
      unmet.push('engine');
    if (
      reqs.hullCondition != null &&
      this.capabilities.getShipHull() < reqs.hullCondition
    )
      unmet.push('hull');
    if (reqs.debt != null && this.capabilities.getDebt() !== reqs.debt)
      unmet.push('debt');
    if (reqs.credits != null && this.capabilities.getCredits() < reqs.credits)
      unmet.push('credits');
    if (reqs.npcRep) {
      const [npcId, threshold] = reqs.npcRep;
      const npcs = this.capabilities.getNpcs();
      const npcState = npcs[npcId];
      if (!npcState || npcState.rep < threshold) unmet.push('rep');
    }

    return unmet;
  }

  /** @param {string} questId */
  checkObjectivesComplete(questId) {
    const questDef = this.questDefinitions[questId];
    const questState = this.getQuestState(questId);
    if (!questDef || !questState) return false;

    const stageDef = questDef.stages.find((s) => s.stage === questState.stage);
    if (!stageDef?.objectives) return true;

    for (const [key, target] of Object.entries(stageDef.objectives)) {
      // Number() is the conversion < applied before typing
      if (Number(questState.data[key] || 0) < target) return false;
    }
    return true;
  }

  canContributeSupply() {
    if (this.capabilities.getCurrentSystem() !== ENDGAME_CONFIG.TANAKA_SYSTEM)
      return false;

    const narrativeFlags = this.capabilities.getNarrativeFlags();
    if (!narrativeFlags?.tanaka_met) return false;

    const questState = this.getQuestState('tanaka');
    if (questState?.data?.lastSupplyDay != null) {
      const daysSince =
        this.capabilities.getDaysElapsed() - questState.data.lastSupplyDay;
      if (daysSince < TANAKA_SUPPLY_CONFIG.COOLDOWN_DAYS) return false;
    }

    return this.findSupplyGood() !== null;
  }

  // The first Tanaka supply good the hold has enough of, or null. Both the
  // eligibility check and the donation use it, so they always agree. Mission
  // cargo isn't the player's to give, so it doesn't count.
  findSupplyGood() {
    const cargo = this.capabilities.getShipCargo();
    return (
      TANAKA_SUPPLY_CONFIG.GOODS.find(
        (goodType) =>
          cargo
            .filter((c) => c.good === goodType && !c.missionId)
            .reduce((sum, c) => sum + c.qty, 0) >= TANAKA_SUPPLY_CONFIG.QUANTITY
      ) ?? null
    );
  }

  contributeSupply() {
    const goodToDonate = this.findSupplyGood();
    if (!goodToDonate || !this.canContributeSupply()) {
      return { success: false, ...refusal('game.quest.notEligible') };
    }

    this.capabilities.removeCargoForMission(
      goodToDonate,
      TANAKA_SUPPLY_CONFIG.QUANTITY
    );

    this.capabilities.modifyRepRaw(
      'tanaka_barnards',
      TANAKA_SUPPLY_CONFIG.REP_GAIN,
      'tanaka_supply'
    );

    // Only null for an undefined quest, and tanaka is always defined
    const questState =
      /** @type {import('@game/state/game-state').QuestState} */ (
        this.ensureQuestState('tanaka')
      );
    questState.data.lastSupplyDay = this.capabilities.getDaysElapsed();

    const quests = this.capabilities.getOwnState();
    this.capabilities.emit(EVENT_NAMES.QUEST_CHANGED, { ...quests });
    this.capabilities.markDirty();

    return { success: true, goodDonated: goodToDonate };
  }

  isTanakaQuestActive() {
    const questState = this.getQuestState('tanaka');
    if (!questState || questState.stage === 0) return false;
    if (
      (questState.data._rewardsClaimedStage || 0) >=
      ENDGAME_CONFIG.VICTORY_STAGE - 1
    )
      return false;
    return true;
  }

  /**
   * The Tanaka quest's HUD line: the stage title and the player's next step,
   * or null when the quest is not on the HUD. Callers re-read it on
   * TANAKA_MISSION_DISPLAY_EVENTS.
   * @returns {{ title: string, progress: string|null, stage: number }|null}
   */
  getTanakaMissionDisplay() {
    const questState = this.getQuestState('tanaka');
    const questDef = this.getQuestDefinition('tanaka');
    if (!questState || !questDef) return null;
    const tanakaSystem = this.capabilities.starData.find(
      (s) => s.id === ENDGAME_CONFIG.TANAKA_SYSTEM
    );

    // The quest stops taking a job slot once Stage 5 is claimed, but the
    // player still has to go back to Tanaka to start the run.
    if (
      (questState.data._rewardsClaimedStage || 0) >=
        ENDGAME_CONFIG.VICTORY_STAGE - 1 &&
      !this.capabilities.isVictory()
    ) {
      return {
        title: t('game.quest.tanaka.title', {
          stage: t('game.quest.tanaka.pavonisRun'),
        }),
        progress: tanakaSystem
          ? t('game.quest.tanaka.talkTo', { system: starName(tanakaSystem.id) })
          : null,
        stage: questState.stage,
      };
    }

    if (!this.isTanakaQuestActive()) return null;

    const stageDef = questDef.stages.find((s) => s.stage === questState.stage);
    const stageName = stageDef
      ? questStageName('tanaka', stageDef.stage)
      : t('game.quest.tanaka.stageUnknown');

    // Once a stage's objectives are met, the next step is Tanaka: to claim
    // the reward, or to hear what she needs next. After the claim, a blocked
    // next stage names what she would ask for, since visiting her won't help.
    let progress = null;
    if (this.checkObjectivesComplete('tanaka')) {
      const nextStage = questState.stage + 1;
      const [blocker] = this.hasClaimedStageRewards('tanaka')
        ? this.getUnmetRequirements('tanaka', nextStage)
        : [];
      if (blocker) {
        // getUnmetRequirements names blockers only for a stage that exists
        const nextStageDef = questDef.stages.find((s) => s.stage === nextStage);
        if (!nextStageDef) throw new Error(`No Tanaka stage ${nextStage}`);
        const reqs = stageRequirement(
          nextStageDef.requirements,
          'requirements'
        );
        progress = TANAKA_REQUIREMENT_PROGRESS[blocker](reqs);
      } else if (tanakaSystem) {
        progress = t('game.quest.tanaka.returnTo', {
          system: starName(tanakaSystem.id),
        });
      }
    } else if (questState.stage === 1) {
      progress = t('game.quest.tanaka.jumps', {
        done: questState.data.jumpsCompleted || 0,
        needed: ENDGAME_CONFIG.STAGE_1_JUMPS,
      });
    } else if (questState.stage === 2) {
      progress = t('game.quest.tanaka.samples', {
        done: questState.data.exoticMaterials || 0,
        needed: ENDGAME_CONFIG.STAGE_2_EXOTIC_NEEDED,
      });
    } else if (questState.stage === ENDGAME_CONFIG.PERSONAL_REQUEST_STAGE) {
      const deliverySystem = this.capabilities.starData.find(
        (s) => s.id === ENDGAME_CONFIG.STAGE_4_DELIVERY_SYSTEM
      );
      progress = deliverySystem
        ? t('game.quest.tanaka.deliverTo', {
            system: starName(deliverySystem.id),
          })
        : null;
    }

    return {
      title: t('game.quest.tanaka.title', { stage: stageName }),
      progress,
      stage: questState.stage,
    };
  }

  onJump() {
    for (const [questId, questDef] of Object.entries(this.questDefinitions)) {
      const questState = this.ensureQuestState(questId);
      if (!questState || questState.stage === 0) continue;

      const stageDef = questDef.stages.find(
        (s) => s.stage === questState.stage
      );
      if (stageDef?.objectives?.jumpsCompleted != null) {
        questState.data.jumpsCompleted =
          (questState.data.jumpsCompleted || 0) + 1;
        const quests = this.capabilities.getOwnState();
        this.capabilities.emit(EVENT_NAMES.QUEST_CHANGED, { ...quests });
      }
    }
  }

  /**
   * @param {number|undefined} systemId
   * @param {() => number} [rngFn] - Replaces the seeded roll in tests
   */
  onDock(systemId, rngFn) {
    const tanakaState = this.ensureQuestState('tanaka');
    if (!tanakaState || tanakaState.stage !== 2) return;

    // A DOCKED payload without a system can't match a station anyway
    if (systemId === undefined) return;
    const starData = this.capabilities.starData;
    const system = starData.find((s) => s.id === systemId);
    if (!system) return;

    const distanceLY = calculateDistanceFromSol(system);
    if (distanceLY < ENDGAME_CONFIG.STAGE_2_EXOTIC_DISTANCE) return;

    if (!tanakaState.data.exoticStations) tanakaState.data.exoticStations = [];
    if (!tanakaState.data.exoticFailedStations)
      tanakaState.data.exoticFailedStations = [];
    if (
      (tanakaState.data.exoticMaterials || 0) >=
      ENDGAME_CONFIG.STAGE_2_EXOTIC_NEEDED
    )
      return;
    if (
      tanakaState.data.exoticStations.includes(systemId) ||
      tanakaState.data.exoticFailedStations.includes(systemId)
    ) {
      this.capabilities.emit(EVENT_NAMES.EXOTIC_MATTER_ALREADY_SAMPLED);
      return;
    }

    // A failed scan is final for that station, or redocking re-rolls for
    // free. Each miss raises the next chance so bad luck can't block the quest.
    const misses = tanakaState.data.exoticMisses || 0;
    const roll =
      rngFn ??
      (() => {
        const day = Math.floor(this.capabilities.getDaysElapsed());
        const rng = new SeededRandom(
          buildEncounterSeed(
            day,
            systemId,
            'exotic',
            this.capabilities.getGameSeed()
          )
        );
        return rng.next();
      });
    const chance =
      ENDGAME_CONFIG.STAGE_2_EXOTIC_CHANCE +
      misses * ENDGAME_CONFIG.STAGE_2_EXOTIC_MISS_BONUS;
    if (roll() >= chance) {
      tanakaState.data.exoticFailedStations.push(systemId);
      tanakaState.data.exoticMisses = misses + 1;
      this.capabilities.emit(EVENT_NAMES.EXOTIC_MATTER_NOT_FOUND);
      this.capabilities.markDirty();
      return;
    }
    tanakaState.data.exoticMisses = 0;

    tanakaState.data.exoticStations.push(systemId);
    tanakaState.data.exoticMaterials =
      (tanakaState.data.exoticMaterials || 0) + 1;
    const quests = this.capabilities.getOwnState();
    this.capabilities.emit(EVENT_NAMES.QUEST_CHANGED, { ...quests });
    this.capabilities.emit(EVENT_NAMES.EXOTIC_MATTER_COLLECTED, {
      count: tanakaState.data.exoticMaterials,
      total: ENDGAME_CONFIG.STAGE_2_EXOTIC_NEEDED,
    });
    this.capabilities.markDirty();
  }
}
