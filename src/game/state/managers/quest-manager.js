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
import { totalUnits } from '@game/utils/cargo-space.js';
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
 * @property {function(): number|undefined} getDebt
 * @property {() => Record<string, boolean>|undefined} getNarrativeFlags
 *   Returns: state.world.narrativeEvents.flags
 * @property {function(): boolean} isVictory
 *   Whether the Pavonis Run has been won
 *
 * @property {function(number): void} updateCredits
 * @property {function(string, number, string): void} modifyRepRaw
 *   Bypasses the trust modifier
 * @property {function(number, string): number} modifyKarma
 * @property {function(string, number): void} removeCargoForMission
 * @property {function(number): void} setShipEngine
 * @property {function(string): void} addShipUpgrade
 *   Does nothing if the ship already has it
 * @property {(key: keyof import('@game/state/game-state').Stats, delta: number) => void} updateStats
 * @property {function(): void} markDirty
 * @property {import('@game/state/managers/event-system.js').EmitFn} emit
 * @property {import('@game/state/managers/event-system.js').SubscribeFn} subscribe
 * @property {import('@game/state/game-state').StarSystem[]} starData
 */

/** @typedef {import('@game/state/game-state').QuestDefinition} QuestDefinition */
/** @typedef {NonNullable<import('@game/state/game-state').QuestStage['requirements']>} StageRequirements */
/** @typedef {import('@game/state/game-state').TanakaRequirementKey} TanakaRequirementKey */

/**
 * Events that change what getTanakaMissionDisplay reads: the quest stage and
 * the next stage's requirements. A new read there needs its event here, or
 * the HUD line goes stale.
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
 * Returns the HUD text for a requirement key, given the blocked stage's
 * requirements.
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
   * Subscribes to game events. Call once every manager exists, so that no
   * capability runs during construction.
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

  /**
   * Makes the quest known, and creates its record if the game has none.
   *
   * @param {QuestDefinition} questDef
   */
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
   * Returns the quest's record, or an unstored stage-0 record when it has none;
   * null for an unregistered quest. The unstored record throws on a write,
   * which would otherwise be lost: write through ensureQuestState.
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
   * null for an unregistered quest.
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

  /**
   * Moves the quest to its next stage, or changes nothing and says why not when
   * canAdvanceQuest is false or the quest is unregistered.
   *
   * @param {string} questId
   */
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

  /**
   * Pays the current stage's rewards, once, when its objectives are complete;
   * otherwise changes nothing and says why not. A stage with no rewards must be
   * claimed too before the quest can advance. Throws, paying nothing, if the
   * rewards name an unknown NPC.
   *
   * @param {string} questId
   */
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
   * Does nothing for an unregistered quest.
   *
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

  /**
   * Returns 0 for an unregistered quest, as for one not started.
   *
   * @param {string} questId
   */
  getQuestStage(questId) {
    const questState = this.getQuestState(questId);
    return questState ? questState.stage : 0;
  }

  /**
   * Returns whether `stage` exists and its requirements are met, whatever stage
   * the quest is at; canAdvanceQuest checks that too.
   *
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
   * Returns whether advanceQuest would succeed: the current stage's rewards are
   * claimed and the next stage's requirements are met. Stage 0 has nothing to
   * claim, so it counts as claimed. A completedDay, which only old saves carry,
   * closes the quest.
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
   * Returns the requirement keys that block `stage`, in the order the quest
   * giver raises them: the first is the one to fix next. Empty when nothing
   * blocks it or the stage is unknown.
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

  /**
   * Returns whether the current stage's objectives are met, true when it has
   * none, and false for an unregistered quest.
   *
   * @param {string} questId
   */
  checkObjectivesComplete(questId) {
    const questDef = this.questDefinitions[questId];
    const questState = this.getQuestState(questId);
    if (!questDef || !questState) return false;

    const stageDef = questDef.stages.find((s) => s.stage === questState.stage);
    if (!stageDef?.objectives) return true;

    for (const [key, target] of Object.entries(stageDef.objectives)) {
      // Number() because QuestData types a counter as possibly a list of stations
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

  // The first Tanaka supply good the hold has enough of, or null. Mission cargo
  // isn't the player's to give, so it doesn't count.
  findSupplyGood() {
    const cargo = this.capabilities.getShipCargo();
    return (
      TANAKA_SUPPLY_CONFIG.GOODS.find(
        (goodType) =>
          totalUnits(
            cargo.filter((c) => c.good === goodType && !c.missionId)
          ) >= TANAKA_SUPPLY_CONFIG.QUANTITY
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
   * Returns the Tanaka quest's HUD line, the stage title and the player's next
   * step, or null when the quest is not on the HUD. Re-read it on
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

    // Claiming the last stage frees the quest's job slot, but the player still
    // has to go back to Tanaka to start the run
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

    // With the objectives met the next step is a visit to Tanaka, except after
    // the claim, when a visit won't help until the next stage's blocker is fixed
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
   * Scans for exotic matter while the Tanaka quest is collecting it, once per
   * station. Does nothing at a station nearer Sol than STAGE_2_EXOTIC_DISTANCE.
   *
   * @param {number|undefined} systemId
   * @param {() => number} [rngFn] - Replaces the seeded roll in tests
   */
  onDock(systemId, rngFn) {
    const tanakaState = this.ensureQuestState('tanaka');
    if (!tanakaState || tanakaState.stage !== 2) return;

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
