/**
 * @fileoverview The Tanaka quest's own rules: the supplies the player can give
 * and the quest's line on the HUD. Its stages run in quest-manager.js, like any
 * quest's.
 */

import { TANAKA_SUPPLY_CONFIG } from '@game/constants/missions.js';
import { ENDGAME_CONFIG } from '@game/constants/narrative.js';
import { questStageName } from '@game/data/quest-definitions.js';
import { EVENT_NAMES } from '@game/event-names.js';
import { totalUnits } from '@game/utils/cargo-space.js';
import { starName } from '@game/utils/display-names.js';
import { refusal } from '@game/utils/refusal.js';
import { formatCredits } from '@game/utils/string-utils.js';
import { t } from '@i18n/index.js';

import { BaseManager } from './base-manager.js';

/** @typedef {import('./quest-manager.js').QuestManager} QuestManager */
/** @typedef {NonNullable<import('@game/state/game-state').QuestStage['requirements']>} StageRequirements */
/** @typedef {import('@game/state/game-state').TanakaRequirementKey} TanakaRequirementKey */

/**
 * @typedef {Object} TanakaCapabilities
 *
 * @property {QuestManager['getQuestState']} getQuestState
 * @property {QuestManager['getQuestDefinition']} getQuestDefinition
 * @property {QuestManager['checkObjectivesComplete']} checkObjectivesComplete
 * @property {QuestManager['hasClaimedStageRewards']} hasClaimedStageRewards
 * @property {QuestManager['getUnmetRequirements']} getUnmetRequirements
 * @property {function(): number} getDaysElapsed
 * @property {function(): number} getCurrentSystem
 * @property {() => import('@game/state/game-state').CargoStack[]} getShipCargo
 * @property {() => Record<string, boolean>|undefined} getNarrativeFlags
 * @property {function(): boolean} isVictory
 *   Whether the Pavonis Run has been won
 *
 * @property {QuestManager['updateQuestData']} updateQuestData
 * @property {function(string, number, string): void} modifyRepRaw
 *   Bypasses the trust modifier
 * @property {function(string, number): void} removeCargoForMission
 * @property {import('@game/state/game-state').StarSystem[]} starData
 */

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

/** @extends {BaseManager<TanakaCapabilities>} */
export class TanakaManager extends BaseManager {
  canContributeSupply() {
    if (this.capabilities.getCurrentSystem() !== ENDGAME_CONFIG.TANAKA_SYSTEM)
      return false;

    const narrativeFlags = this.capabilities.getNarrativeFlags();
    if (!narrativeFlags?.tanaka_met) return false;

    const questState = this.capabilities.getQuestState('tanaka');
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

    this.capabilities.updateQuestData(
      'tanaka',
      'lastSupplyDay',
      this.capabilities.getDaysElapsed()
    );

    return { success: true, goodDonated: goodToDonate };
  }

  isTanakaQuestActive() {
    const questState = this.capabilities.getQuestState('tanaka');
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
    const questState = this.capabilities.getQuestState('tanaka');
    const questDef = this.capabilities.getQuestDefinition('tanaka');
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
    if (this.capabilities.checkObjectivesComplete('tanaka')) {
      const nextStage = questState.stage + 1;
      const [blocker] = this.capabilities.hasClaimedStageRewards('tanaka')
        ? this.capabilities.getUnmetRequirements('tanaka', nextStage)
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
}
