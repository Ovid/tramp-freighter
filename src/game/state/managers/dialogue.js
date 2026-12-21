/**
 * DialogueManager - Manages dialogue state and interactions
 *
 * Handles dialogue state management including setting current dialogue context,
 * starting conversations with NPCs, and processing player choices. Integrates
 * with the dialogue engine for conversation flow and NPC interactions.
 *
 * Responsibilities:
 * - Maintain current dialogue state (NPC, node, active status)
 * - Start and manage dialogue sessions
 * - Process dialogue choice selections
 * - Emit dialogue state change events
 * - Coordinate with dialogue engine for conversation flow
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
 *   The coordinator methods DialogueApi names (below), each
 *   looked up on the coordinator when called, passed to the dialogue engine
 *   (showDialogue, selectChoice) in place of the coordinator itself.
 */

/**
 * Every game call the dialogue engine (game-dialogue.js) makes, including
 * storeCargo and retrieveCargo, which it looks up by name for picker choices.
 * The coordinator hands over only these, so the engine never holds the whole
 * game.
 *
 * @typedef {Pick<
 *   import('@game/state/game-coordinator.js').GameCoordinator,
 *   | 'addNPCFlags'
 *   | 'advanceQuest'
 *   | 'canAdvanceQuest'
 *   | 'canContributeSupply'
 *   | 'canGetTip'
 *   | 'canRequestFavor'
 *   | 'canStartQuestStage'
 *   | 'checkQuestObjectives'
 *   | 'claimNPCRepGain'
 *   | 'claimStageRewards'
 *   | 'clearDialogueState'
 *   | 'contributeSupply'
 *   | 'getDialogueState'
 *   | 'getFactionRep'
 *   | 'getGameSeed'
 *   | 'getHeatTier'
 *   | 'getKarma'
 *   | 'getNarrativeFlags'
 *   | 'getNPCState'
 *   | 'getPlayer'
 *   | 'getQuestDefinition'
 *   | 'getQuestStage'
 *   | 'getQuestState'
 *   | 'getRepTier'
 *   | 'getShip'
 *   | 'takeTip'
 *   | 'getUnmetRequirements'
 *   | 'getVisitedSystems'
 *   | 'hasClaimedStageRewards'
 *   | 'modifyColeRep'
 *   | 'modifyRepRaw'
 *   | 'recordNPCInteraction'
 *   | 'repayLoan'
 *   | 'reportUnexpectedError'
 *   | 'requestLoan'
 *   | 'retrieveCargo'
 *   | 'setDialogueState'
 *   | 'startPavonisRun'
 *   | 'storeCargo'
 *   | 'updateQuestData'
 * >} DialogueApi
 */

/** @extends {BaseManager<DialogueCapabilities>} */
export class DialogueManager extends BaseManager {
  /**
   * Set current dialogue state
   *
   * Updates the dialogue state with the current NPC and dialogue node.
   * Used internally by the dialogue system to track conversation progress.
   *
   * @param {string} npcId - NPC identifier
   * @param {string} nodeId - Dialogue node identifier
   */
  setDialogueState(npcId, nodeId) {
    const dialogue = this.capabilities.getOwnState();
    dialogue.currentNpcId = npcId;
    dialogue.currentNodeId = nodeId;
    dialogue.isActive = true;

    this.capabilities.emit(EVENT_NAMES.DIALOGUE_CHANGED, { ...dialogue });
  }

  /**
   * Get current dialogue state
   *
   * Returns a copy of the current dialogue state including active status,
   * current NPC, node, and display information.
   *
   * @returns {import('@game/state/game-state').DialogueState} Current dialogue state
   */
  getDialogueState() {
    const dialogue = this.capabilities.getOwnState();
    return { ...dialogue };
  }

  /**
   * Clear dialogue state
   *
   * Resets all dialogue state fields to their default values and marks
   * dialogue as inactive. Called when conversations end or are interrupted.
   */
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
   * Start dialogue with an NPC
   *
   * Initiates a conversation with the specified NPC at the given dialogue node.
   * Updates dialogue state and returns the dialogue display object.
   *
   * @param {string} npcId - NPC identifier
   * @param {string} nodeId - Dialogue node identifier (defaults to 'greeting')
   * @returns {import('@game/game-dialogue.js').DialogueDisplay} Dialogue display object with text, choices, and NPC info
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
   * tip, if any, is repeated rather than taken again.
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
   * Select a dialogue choice and advance conversation
   *
   * On failure nothing changes and nothing is emitted: a picker choice whose
   * operation failed must leave the player on the same node.
   *
   * @param {string} npcId - NPC identifier
   * @param {number} choiceIndex - Index of selected choice
   * @param {{selections?: Array<{stackIndex: number, qty: number}>}} [options] - selections: cargo picked for a picker choice
   * @returns {{success: boolean, reason?: string, message?: string, warning?: string}}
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
