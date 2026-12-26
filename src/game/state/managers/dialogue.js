/**
 * @fileoverview Holds the current conversation, and passes the player's
 * choices to the dialogue engine.
 */

import { EVENT_NAMES } from '@game/event-names.js';
import { selectChoice, showDialogue } from '@game/game-dialogue.js';
import { reasonOf } from '@game/utils/refusal.js';

import { BaseManager } from './base-manager.js';

/**
 * @typedef {Object} DialogueCapabilities
 *
 * @property {() => import('@game/state/game-state').DialogueState} getOwnState
 *   Returns: state.dialogue
 *
 * @property {import('@game/state/managers/event-system.js').EmitFn} emit
 *
 * @property {DialogueApi} dialogueApi
 *   Passed to the dialogue engine (showDialogue, selectChoice) in place of the
 *   coordinator; each method is looked up on the coordinator when called
 */

/** @typedef {import('./npc.js').NPCManager} NPCManager */
/** @typedef {import('./quest-manager.js').QuestManager} QuestManager */

/**
 * Every game call the dialogue engine (game-dialogue.js) makes, including
 * storeCargo and retrieveCargo, which it looks up by name for picker choices.
 * The coordinator hands over only these, so the engine never holds the whole
 * game. Typed from the managers, because the coordinator imports this module
 * and naming its type here would be a cycle.
 *
 * @typedef {Pick<
 *   NPCManager,
 *   | 'canGetTip'
 *   | 'getNPCState'
 *   | 'getRepTier'
 *   | 'modifyRepRaw'
 *   | 'takeTip'
 * > & Pick<
 *   import('./npc-favors.js').NPCFavorsManager,
 *   | 'canRequestFavor'
 *   | 'repayLoan'
 *   | 'requestLoan'
 *   | 'retrieveCargo'
 *   | 'storeCargo'
 * > & Pick<
 *   import('./tanaka.js').TanakaManager,
 *   'canContributeSupply' | 'contributeSupply'
 * > & Pick<
 *   QuestManager,
 *   | 'advanceQuest'
 *   | 'canAdvanceQuest'
 *   | 'claimStageRewards'
 *   | 'getQuestDefinition'
 *   | 'getQuestStage'
 *   | 'getQuestState'
 *   | 'getUnmetRequirements'
 *   | 'hasClaimedStageRewards'
 *   | 'updateQuestData'
 * > & Pick<
 *   import('./danger.js').DangerManager,
 *   'getFactionRep' | 'getKarma'
 * > & Pick<
 *   import('./debt.js').DebtManager,
 *   'getHeatTier' | 'modifyColeRep'
 * > & Pick<
 *   import('./state.js').StateManager,
 *   'getPlayer' | 'getShip'
 * > & Pick<
 *   DialogueManager,
 *   'clearDialogueState' | 'getDialogueState' | 'setDialogueState'
 * > & {
 *   addNPCFlags: NPCManager['addFlags'],
 *   canStartQuestStage: QuestManager['canStartStage'],
 *   checkQuestObjectives: QuestManager['checkObjectivesComplete'],
 *   claimNPCRepGain: NPCManager['claimRepGain'],
 *   getGameSeed: () => string,
 *   getNarrativeFlags: import('./event-engine.js').EventEngineManager['getFlags'],
 *   getVisitedSystems: () => readonly number[],
 *   recordNPCInteraction: NPCManager['recordInteraction'],
 *   reportUnexpectedError: () => void,
 *   startPavonisRun: () => void,
 * }} DialogueApi
 */

/** @extends {BaseManager<DialogueCapabilities>} */
export class DialogueManager extends BaseManager {
  /**
   * Moves the conversation to `nodeId` and announces it, leaving the display as
   * it was.
   *
   * @param {string} npcId
   * @param {string} nodeId
   */
  setDialogueState(npcId, nodeId) {
    const dialogue = this.capabilities.getOwnState();
    dialogue.currentNpcId = npcId;
    dialogue.currentNodeId = nodeId;
    dialogue.isActive = true;

    this.capabilities.emit(EVENT_NAMES.DIALOGUE_CHANGED, { ...dialogue });
  }

  /** @returns {import('@game/state/game-state').DialogueState} A copy */
  getDialogueState() {
    const dialogue = this.capabilities.getOwnState();
    return { ...dialogue };
  }

  /** Ends the conversation and announces it. */
  clearDialogueState() {
    const dialogue = this.capabilities.getOwnState();
    dialogue.currentNpcId = null;
    dialogue.currentNodeId = null;
    dialogue.isActive = false;
    dialogue.display = null;
    dialogue.interactionsAtOpen = null;

    this.capabilities.emit(EVENT_NAMES.DIALOGUE_CHANGED, { ...dialogue });
  }

  /**
   * Returns the display for `nodeId`, making it the open conversation. Throws,
   * records story flags, and takes a tip as showDialogue does.
   *
   * @param {string} npcId
   * @param {string} nodeId
   * @returns {import('@game/game-dialogue.js').DialogueDisplay}
   */
  startDialogue(npcId, nodeId = 'greeting') {
    const dialogue = this.capabilities.getOwnState();
    // The greeting reads it, and the panel can switch NPCs without a clear
    dialogue.interactionsAtOpen =
      this.capabilities.dialogueApi.getNPCState(npcId).interactions;

    const dialogueDisplay = showDialogue(
      npcId,
      nodeId,
      this.capabilities.dialogueApi
    );

    dialogue.currentNpcId = npcId;
    dialogue.currentNodeId = nodeId;
    dialogue.isActive = true;
    dialogue.display = dialogueDisplay;

    this.capabilities.emit(EVENT_NAMES.DIALOGUE_CHANGED, { ...dialogue });

    return dialogueDisplay;
  }

  /**
   * Shows the open conversation's node again, in the active language. Its
   * tip, if any, is repeated rather than taken again. Does nothing when no
   * conversation is open.
   */
  retellDialogue() {
    const dialogue = this.capabilities.getOwnState();
    const { currentNpcId, currentNodeId, display } = dialogue;
    if (!dialogue.isActive || !currentNpcId || !currentNodeId || !display) {
      return;
    }
    dialogue.display = showDialogue(
      currentNpcId,
      currentNodeId,
      this.capabilities.dialogueApi,
      display
    );
    this.capabilities.emit(EVENT_NAMES.DIALOGUE_CHANGED, { ...dialogue });
  }

  /**
   * Returns whether the choice was carried out, moving the conversation on if
   * so. On failure nothing changes and nothing is emitted: a picker choice
   * whose operation failed must leave the player on the same node. Throws as
   * selectChoice does.
   *
   * @param {string} npcId
   * @param {number} choiceIndex - As for selectChoice
   * @param {{selections?: Array<{stackIndex: number, qty: number}>}} [options] - selections: cargo picked for a picker choice
   * @returns {{success: boolean, reason?: string|null, message?: string, warning?: string}}
   */
  selectDialogueChoice(npcId, choiceIndex, options = {}) {
    const result = selectChoice(
      npcId,
      choiceIndex,
      this.capabilities.dialogueApi,
      options
    );

    if (!result.success) {
      return { success: false, ...reasonOf(result) };
    }

    const dialogue = this.capabilities.getOwnState();

    // showDialogue has already recorded the new node through setDialogueState
    if (result.display) {
      dialogue.currentNpcId = npcId;
      dialogue.isActive = true;
      dialogue.display = result.display;
    } else {
      dialogue.currentNpcId = null;
      dialogue.currentNodeId = null;
      dialogue.isActive = false;
      dialogue.display = null;
      dialogue.interactionsAtOpen = null;
    }

    this.capabilities.emit(EVENT_NAMES.DIALOGUE_CHANGED, { ...dialogue });

    return {
      success: true,
      message: result.message,
      ...(result.warning && { warning: result.warning }),
    };
  }
}
