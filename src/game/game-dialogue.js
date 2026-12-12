/**
 * @fileoverview Dialogue Engine
 *
 * Manages NPC dialogue interactions including dialogue display, choice filtering,
 * and conversation flow. Integrates with the reputation system to provide
 * dynamic dialogue content and conditional choices based on relationship levels.
 *
 * ## Core Functions
 *
 * - `showDialogue(npcId, nodeId)`: Display dialogue node with filtered choices
 * - `selectChoice(npcId, choice)`: Process player choice and advance dialogue
 *
 * ## Integration Points
 *
 * - **NPC Data**: Uses getNPCData for NPC definitions and validation
 * - **Dialogue Trees**: Uses ALL_DIALOGUE_TREES for conversation content
 * - **Reputation System**: Integrates with GameCoordinator for reputation queries and modifications
 * - **Story Flags**: Manages persistent story flags in NPC state
 *
 * ## Error Handling
 *
 * - Validates NPC IDs against NPC data definitions
 * - Validates dialogue node IDs against dialogue trees
 * - Gracefully handles condition function errors by hiding affected choices
 * - Logs errors for debugging while maintaining dialogue flow
 *
 * @module DialogueEngine
 */

import { FACTION_CONFIG } from './constants.js';
import { ALL_DIALOGUE_TREES } from './data/dialogue-trees.js';
import { getNPCData } from './data/npc-data.js';
import { devWarn } from './utils/dev-logger.js';

// Dialogue state is now managed by GameCoordinator

// Special dialogue node identifiers
const TIP_NODE_ID = 'ask_tip';
const DIALOGUE_ACTION_ERROR_MESSAGE =
  'Something went wrong with that request. It may not have gone through.';

/** @typedef {import('@game/state/managers/dialogue.js').DialogueApi} DialogueApi */
/** @typedef {ReturnType<typeof buildDialogueContext>} DialogueContext */
/** @typedef {ReturnType<typeof showDialogue>} DialogueDisplay */
/**
 * @typedef {object} DialogueChoice
 * @property {string} text
 * @property {string|null} next
 * @property {number} [repGain]
 * @property {'store'|'retrieve'} [picker] - A PICKER_OPERATIONS key
 * @property {(rep: number, context: DialogueContext) => boolean} [condition]
 * @property {(context: DialogueContext) => unknown} [action]
 */
/**
 * @typedef {object} DialogueNode
 * @property {string | ((rep: number, context: DialogueContext) => string)} text
 * @property {DialogueChoice[]} choices
 * @property {string[]} [flags]
 */

// Looked up by NPC and node ids from callers and saves: a miss is undefined.
/** @type {Record<string, Record<string, DialogueNode|undefined>|undefined>} */
const DIALOGUE_TREES_BY_NPC = ALL_DIALOGUE_TREES;

// Picker choices take player input (selections) before they take effect
/** @type {Record<string, 'storeCargo'|'retrieveCargo'|undefined>} */
const PICKER_OPERATIONS = {
  store: 'storeCargo',
  retrieve: 'retrieveCargo',
};

/**
 * Build a flat context object for dialogue text/condition/action functions.
 * Replaces direct gameStateManager access in dialogue data files.
 *
 * @param {DialogueApi} gameStateManager - The dialogue API (see DIALOGUE_API in managers/dialogue.js) or the game itself
 * @param {string} npcId - NPC identifier for NPC-specific data
 * @returns Context object with data properties and action callbacks
 */
export function buildDialogueContext(gameStateManager, npcId) {
  const player = gameStateManager.getPlayer();
  const ship = gameStateManager.getShip();
  return {
    // Read-only data
    karma: gameStateManager.getKarma(),
    heat: gameStateManager.getHeatTier(),
    npcState: gameStateManager.getNPCState(npcId),
    daysElapsed: player.daysElapsed,
    credits: player.credits,
    cargo: ship.cargo,
    shipHull: ship.hull,
    shipEngine: ship.engine,
    debt: player.debt,
    systemsVisited: gameStateManager.getVisitedSystems().length,
    narrativeFlags: gameStateManager.getNarrativeFlags(),
    canGetTip: gameStateManager.canGetTip(npcId),
    canRequestLoan: gameStateManager.canRequestFavor(npcId, 'loan'),
    canRequestStorage: gameStateManager.canRequestFavor(npcId, 'storage'),
    factionReps: Object.fromEntries(
      FACTION_CONFIG.FACTIONS.map((f) => [f, gameStateManager.getFactionRep(f)])
    ),

    // Quest accessors (kept as functions since they take parameters)
    getQuestStage: (/** @type {string} */ questId) =>
      gameStateManager.getQuestStage(questId),
    getQuestState: (/** @type {string} */ questId) =>
      gameStateManager.getQuestState(questId),
    canStartQuestStage: (
      /** @type {string} */ questId,
      /** @type {number} */ stage
    ) => gameStateManager.canStartQuestStage(questId, stage),
    checkQuestObjectives: (/** @type {string} */ questId) =>
      gameStateManager.checkQuestObjectives(questId),
    hasClaimedStageRewards: (/** @type {string} */ questId) =>
      gameStateManager.hasClaimedStageRewards(questId),
    getUnmetRequirements: (
      /** @type {string} */ questId,
      /** @type {number} */ stage
    ) => gameStateManager.getUnmetRequirements(questId, stage),

    // Action callbacks (bound to npcId where appropriate)
    requestLoan: () => gameStateManager.requestLoan(npcId),
    repayLoan: () => gameStateManager.repayLoan(npcId),
    recordInteraction: () => gameStateManager.recordNPCInteraction(npcId),
    advanceQuest: (/** @type {string} */ questId) =>
      gameStateManager.advanceQuest(questId),
    claimStageRewards: (/** @type {string} */ questId) =>
      gameStateManager.claimStageRewards(questId),
    startPavonisRun: () => gameStateManager.startPavonisRun(),
    updateQuestData: (
      /** @type {Parameters<DialogueApi['updateQuestData']>} */ ...args
    ) => gameStateManager.updateQuestData(...args),
    modifyColeRep: (
      /** @type {Parameters<DialogueApi['modifyColeRep']>} */ ...args
    ) => gameStateManager.modifyColeRep(...args),
    contributeSupply: () => gameStateManager.contributeSupply(),
    canContributeSupply: () => gameStateManager.canContributeSupply(),
  };
}

/**
 * Display dialogue node with filtered choices
 *
 * Shows NPC dialogue text and available player response choices. Text functions
 * are evaluated with current reputation. Choices are filtered based on condition
 * functions. Uses initialRep for uninitialized NPCs.
 *
 * Special handling for tip nodes: When nodeId is 'ask_tip', retrieves actual tip
 * content using takeTip() and displays it in the dialogue text.
 *
 * @param {string} npcId - NPC identifier (e.g., 'chen_barnards', 'whisper_sirius')
 * @param {string} nodeId - Dialogue node identifier within the NPC's dialogue tree (callers pass 'greeting' to start)
 * @param {DialogueApi} gameStateManager - The dialogue API (see DIALOGUE_API in managers/dialogue.js) or the game itself
 * @returns Dialogue display object with the following properties:
 *   - npcId: string - The NPC identifier
 *   - npcName: string - Display name of the NPC
 *   - npcRole: string - Role/title of the NPC
 *   - npcStation: string - Station where NPC is located
 *   - reputationTier: Object - Current reputation tier { name: string, min: number, max: number }
 *   - text: string - Dialogue text to display (may include dynamic content)
 *   - choices: Array<Object> - Available dialogue choices with index, text, next, and repGain
 *   - questProgress: Object|null - Quest progress info for quest NPCs { currentRep, questStage, nextRepThreshold, stageName, allRequirementsMet }
 * @throws {Error} If NPC ID or dialogue node is invalid
 */
export function showDialogue(npcId, nodeId = 'greeting', gameStateManager) {
  // Validate NPC ID exists in NPC data
  const npcData = getNPCData(npcId);

  // Get dialogue tree for this NPC
  const dialogueTree = DIALOGUE_TREES_BY_NPC[npcId];
  if (!dialogueTree) {
    throw new Error(`No dialogue tree found for NPC: ${npcId}`);
  }

  // Validate dialogue node exists
  const dialogueNode = dialogueTree[nodeId];
  if (!dialogueNode) {
    throw new Error(`Unknown dialogue node: ${nodeId} for NPC: ${npcId}`);
  }

  // Store current dialogue state in GameCoordinator
  gameStateManager.setDialogueState(npcId, nodeId);

  // Get current reputation (getNPCState handles initialization with initialRep)
  const npcState = gameStateManager.getNPCState(npcId);
  const currentRep = npcState.rep;

  // Build context for dialogue data file functions
  const context = buildDialogueContext(gameStateManager, npcId);

  // Generate dialogue text (evaluate function if needed)
  let dialogueText =
    typeof dialogueNode.text === 'function'
      ? dialogueNode.text(currentRep, context)
      : dialogueNode.text;

  // Special handling for tip nodes - append actual tip content
  if (nodeId === TIP_NODE_ID) {
    const tip = gameStateManager.takeTip(npcId);
    if (tip) {
      dialogueText += `\n\n"${tip}"`;
    } else {
      // This shouldn't happen if dialogue conditions are correct, but handle gracefully
      dialogueText += `\n\nActually, I don't have any tips for you right now.`;
    }
  }

  // Filter choices based on condition functions
  /** @type {Array<{index: number, text: string, next: string|null, repGain: number, picker?: DialogueChoice['picker']}>} */
  const availableChoices = [];
  for (let i = 0; i < dialogueNode.choices.length; i++) {
    const choice = dialogueNode.choices[i];
    let isVisible;

    // Check condition function if present
    if (choice.condition) {
      try {
        // Pass both reputation and context for more complex conditions
        isVisible = choice.condition(currentRep, context);
      } catch (error) {
        // Log error and hide choice if condition function throws
        console.error(
          `Error in condition function for choice ${i} in node ${nodeId} for NPC ${npcId}:`,
          error
        );
        isVisible = false;
      }
    } else {
      isVisible = true;
    }

    if (isVisible) {
      availableChoices.push({
        index: i,
        text: choice.text,
        next: choice.next,
        repGain: choice.repGain || 0,
        ...(choice.picker && { picker: choice.picker }),
      });
    }
  }

  // Add story flags to NPC state before displaying (if node has flags)
  if (dialogueNode.flags?.length) {
    gameStateManager.addNPCFlags(npcId, dialogueNode.flags);
  }

  // Build quest progress info for NPCs with quests
  let questProgress = null;
  if (npcData.questId) {
    const questStage = gameStateManager.getQuestStage(npcData.questId);
    const questDef = gameStateManager.getQuestDefinition(npcData.questId);
    if (questDef && questDef.stages) {
      const nextStage = questDef.stages.find((s) => s.stage === questStage + 1);
      const nextRepThreshold = nextStage?.requirements?.npcRep?.[1] ?? null;
      const allRequirementsMet = nextStage
        ? gameStateManager.canStartQuestStage(npcData.questId, nextStage.stage)
        : false;
      questProgress = {
        currentRep,
        questStage,
        nextRepThreshold,
        stageName: nextStage?.name ?? null,
        allRequirementsMet,
      };
    }
  }

  return {
    npcId,
    npcName: npcData.name,
    npcRole: npcData.role,
    npcStation: npcData.station,
    reputationTier: gameStateManager.getRepTier(currentRep),
    text: dialogueText,
    choices: availableChoices,
    questProgress,
  };
}

/**
 * Process player choice and advance dialogue
 *
 * Applies reputation gains before advancing to next node. Adds story flags
 * to NPC state before navigation. Closes dialogue when choice has no next node.
 * Executes any action functions associated with the choice (e.g., loan requests).
 *
 * A picker choice ('store' or 'retrieve') runs the matching NPC storage
 * operation with options.selections. If there are no selections or the
 * operation fails, it returns { success: false, reason, display: null }
 * without granting repGain or advancing; on success the manager's message is
 * included in the result.
 *
 * @param {string} npcId - NPC identifier (e.g., 'chen_barnards', 'whisper_sirius')
 * @param {number} choiceIndex - Index of selected choice from the current dialogue node's choices array
 * @param {DialogueApi} gameStateManager - The dialogue API (see DIALOGUE_API in managers/dialogue.js) or the game itself
 * @param {{selections?: Array<{stackIndex: number, qty: number}>}} [options] - selections: cargo picked for a picker choice
 * @returns {{ success: boolean, message?: string, reason?: string, warning?: string, display: ReturnType<typeof showDialogue>|null }}
 * @throws {Error} If NPC ID is invalid or choice index is out of bounds
 */
export function selectChoice(
  npcId,
  choiceIndex,
  gameStateManager,
  options = {}
) {
  // Validate NPC ID exists in NPC data
  getNPCData(npcId);

  // Get dialogue tree for this NPC
  const dialogueTree = DIALOGUE_TREES_BY_NPC[npcId];
  if (!dialogueTree) {
    throw new Error(`No dialogue tree found for NPC: ${npcId}`);
  }

  // Use current dialogue state if available, otherwise default to greeting
  const dialogueState = gameStateManager.getDialogueState();
  let currentNodeId;
  if (dialogueState.isActive && dialogueState.currentNpcId === npcId) {
    currentNodeId = dialogueState.currentNodeId;
  } else {
    currentNodeId = 'greeting'; // Default to greeting if no current state
  }

  // Get current dialogue node
  // An active dialogue with no node falls through to the unknown-node throw
  const currentNode =
    currentNodeId === null ? undefined : dialogueTree[currentNodeId];
  if (!currentNode) {
    throw new Error(
      `Unknown dialogue node: ${currentNodeId} for NPC: ${npcId}`
    );
  }

  // Validate choice index
  if (choiceIndex < 0 || choiceIndex >= currentNode.choices.length) {
    throw new Error(
      `Invalid choice index: ${choiceIndex} for node ${currentNodeId} in NPC ${npcId}`
    );
  }

  const selectedChoice = currentNode.choices[choiceIndex];

  // Free conversation rep is paid once per choice, or repeating a chain
  // farms every rep gate. Penalties, picker choices (which cost cargo) and
  // action choices (loans, quest steps) still apply each time; an action
  // that fails pays nothing.
  const shouldAwardRepGain = (
    /** @type {DialogueChoice} */ choice,
    /** @type {string} */ id
  ) => {
    if (actionFailed) return false;
    if (
      (choice.repGain !== undefined && choice.repGain < 0) ||
      choice.picker ||
      choice.action
    )
      return true;
    // Keyed on text, not position, so reordering choices can't misattribute
    // claims in existing saves; rewording a choice just pays it once more.
    return gameStateManager.claimNPCRepGain(
      id,
      `${currentNodeId}:${choice.text}`
    );
  };

  // The engine, not the UI, runs picker operations, so no caller can collect
  // the repGain without the cargo actually moving (ADR 0001)
  /** @type {string|undefined} */
  let message;
  if (selectedChoice.picker) {
    const operation = PICKER_OPERATIONS[selectedChoice.picker];
    if (!operation) {
      throw new Error(
        `Unknown picker '${selectedChoice.picker}' in node ${currentNodeId} for NPC ${npcId}`
      );
    }
    const outcome = gameStateManager[operation](
      npcId,
      // The manager answers no selections the same way as none passed
      options.selections ?? []
    );
    if (!outcome.success) {
      return { success: false, reason: outcome.reason, display: null };
    }
    message = outcome.message;
  }

  // Build context for dialogue data file functions
  const context = buildDialogueContext(gameStateManager, npcId);

  // Execute action if present
  let actionFailed = false;
  /** @type {string|undefined} */
  let warning;
  if (selectedChoice.action && typeof selectedChoice.action === 'function') {
    try {
      const actionResult = selectedChoice.action(context);

      // Handle action results that indicate failure
      if (
        actionResult &&
        typeof actionResult === 'object' &&
        'success' in actionResult &&
        actionResult.success === false
      ) {
        actionFailed = true;
        // The conversation carries on, so the panel shows why it didn't work
        warning =
          'reason' in actionResult && typeof actionResult.reason === 'string'
            ? actionResult.reason
            : undefined;
        devWarn(
          `Dialogue action failed for choice ${choiceIndex} in node ${currentNodeId} for NPC ${npcId}:`,
          warning || 'Unknown error'
        );
      }
    } catch (error) {
      actionFailed = true;
      // Unexpected error in action execution
      console.error(
        `Error executing dialogue action for choice ${choiceIndex} in node ${currentNodeId} for NPC ${npcId}:`,
        error
      );
      // The conversation carries on, so the panel shows this to the player
      warning = DIALOGUE_ACTION_ERROR_MESSAGE;
    }
  }

  // Apply reputation gain before advancing to next node
  // Use modifyRepRaw to bypass trust personality modifier — dialogue repGain
  // values are intentional design choices that should apply at face value
  if (selectedChoice.repGain && shouldAwardRepGain(selectedChoice, npcId)) {
    gameStateManager.modifyRepRaw(
      npcId,
      selectedChoice.repGain,
      'dialogue_choice'
    );
  }

  const withMessage = (
    /** @type {ReturnType<typeof showDialogue>|null} */ display
  ) => ({
    success: true,
    display,
    ...(message !== undefined && { message }),
    ...(warning !== undefined && { warning }),
  });

  // Close dialogue if choice has no next node
  if (!selectedChoice.next) {
    gameStateManager.clearDialogueState();
    return withMessage(null);
  }

  return withMessage(
    showDialogue(npcId, selectedChoice.next, gameStateManager)
  );
}
