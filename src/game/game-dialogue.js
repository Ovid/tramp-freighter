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

import { reasonOf } from '@game/utils/refusal.js';
import { t, translatorFor, withParams } from '@i18n/index.js';

import { FACTION_CONFIG } from './constants/danger.js';
import { ALL_DIALOGUE_TREES } from './data/dialogue-trees.js';
import { formsOfAddress, getNPCData } from './data/npc-data.js';
import { questStageName } from './data/quest-definitions.js';
import { devWarn } from './utils/dev-logger.js';
import { npcName, npcRole, npcStation, npcTips } from './utils/npc-text.js';

// Dialogue state is now managed by GameCoordinator

// Special dialogue node identifiers
const TIP_NODE_ID = 'ask_tip';

/** @typedef {import('@game/state/managers/dialogue.js').DialogueApi} DialogueApi */
/** @typedef {ReturnType<typeof buildDialogueContext>} DialogueContext */
/** @typedef {ReturnType<typeof showDialogue>} DialogueDisplay */
/**
 * @typedef {object} DialogueChoice
 * @property {import('@i18n/index.js').MessageKey} textKey - Its message
 * @property {string|null} next
 * @property {number} [repGain]
 * @property {'store'|'retrieve'} [picker] - A PICKER_OPERATIONS key
 * @property {(rep: number, context: DialogueContext) => boolean} [condition]
 * @property {(context: DialogueContext) => unknown} [action]
 */
/**
 * @typedef {object} DialogueNode
 * @property {(rep: number, context: DialogueContext) => string} [text]
 *   - Builds text that inserts values, calling t() inside
 * @property {import('@i18n/index.js').MessageKey} [textKey] - Text with no values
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
 * Dialogue data files read the game through this, never directly.
 *
 * @param {DialogueApi} game - The dialogue API (see DialogueApi in managers/dialogue.js) or the game itself
 * @param {string} npcId - NPC identifier for NPC-specific data
 * @returns Context object with data properties and action callbacks
 * @internal
 */
export function buildDialogueContext(game, npcId) {
  const player = game.getPlayer();
  const ship = game.getShip();
  const npcState = game.getNPCState(npcId);
  const dialogue = game.getDialogueState();
  // Before startDialogue records it, the live count is still the opening one
  const interactionsAtOpen =
    dialogue.isActive &&
    dialogue.currentNpcId === npcId &&
    dialogue.interactionsAtOpen !== null
      ? dialogue.interactionsAtOpen
      : npcState.interactions;
  return {
    // Read-only data
    karma: game.getKarma(),
    heat: game.getHeatTier(),
    npcState,
    // Talked before this conversation; fixed for the whole conversation
    metBefore: interactionsAtOpen > 0,
    daysElapsed: player.daysElapsed,
    gameSeed: game.getGameSeed(),
    credits: player.credits,
    cargo: ship.cargo,
    shipHull: ship.hull,
    shipEngine: ship.engine,
    debt: player.debt,
    systemsVisited: game.getVisitedSystems().length,
    narrativeFlags: game.getNarrativeFlags(),
    canGetTip: game.canGetTip(npcId),
    canRequestLoan: game.canRequestFavor(npcId, 'loan'),
    canRequestStorage: game.canRequestFavor(npcId, 'storage'),
    factionReps: Object.fromEntries(
      FACTION_CONFIG.FACTIONS.map((f) => [f, game.getFactionRep(f)])
    ),

    // Quest accessors (kept as functions since they take parameters)
    getQuestStage: (/** @type {string} */ questId) =>
      game.getQuestStage(questId),
    getQuestState: (/** @type {string} */ questId) =>
      game.getQuestState(questId),
    canStartQuestStage: (
      /** @type {string} */ questId,
      /** @type {number} */ stage
    ) => game.canStartQuestStage(questId, stage),
    checkQuestObjectives: (/** @type {string} */ questId) =>
      game.checkQuestObjectives(questId),
    hasClaimedStageRewards: (/** @type {string} */ questId) =>
      game.hasClaimedStageRewards(questId),
    canAdvanceQuest: (/** @type {string} */ questId) =>
      game.canAdvanceQuest(questId),
    getUnmetRequirements: (
      /** @type {string} */ questId,
      /** @type {number} */ stage
    ) => game.getUnmetRequirements(questId, stage),

    // Action callbacks (bound to npcId where appropriate)
    requestLoan: () => game.requestLoan(npcId),
    repayLoan: () => game.repayLoan(npcId),
    recordInteraction: () => game.recordNPCInteraction(npcId),
    advanceQuest: (/** @type {string} */ questId) => game.advanceQuest(questId),
    claimStageRewards: (/** @type {string} */ questId) =>
      game.claimStageRewards(questId),
    startPavonisRun: () => game.startPavonisRun(),
    updateQuestData: (
      /** @type {Parameters<DialogueApi['updateQuestData']>} */ ...args
    ) => game.updateQuestData(...args),
    modifyColeRep: (
      /** @type {Parameters<DialogueApi['modifyColeRep']>} */ ...args
    ) => game.modifyColeRep(...args),
    contributeSupply: () => game.contributeSupply(),
    canContributeSupply: () => game.canContributeSupply(),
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
 * @param {DialogueApi} game - The dialogue API (see DialogueApi in managers/dialogue.js) or the game itself
 * @param {{tipIndex?: number|null}} [retold] - The node's display, when it is
 *   shown again in another language: its tip is repeated, not taken again
 * @returns Dialogue display object with the following properties:
 *   - npcId: string - The NPC identifier
 *   - npcName: string - Display name of the NPC
 *   - npcRole: string - Role/title of the NPC
 *   - npcStation: string - Station where NPC is located
 *   - reputationTier: Object - Current reputation tier { id: string, min: number, max: number }
 *   - text: string - Dialogue text to display (may include dynamic content)
 *   - choices: Array<Object> - Available dialogue choices with index, text, next, and repGain
 *   - questProgress: Object|null - Quest progress info for quest NPCs { currentRep, questStage, nextRepThreshold, stageName, allRequirementsMet }
 * @throws {Error} If NPC ID or dialogue node is invalid
 */
export function showDialogue(npcId, nodeId = 'greeting', game, retold) {
  const npcData = getNPCData(npcId);
  const address = formsOfAddress(npcData, game.getNPCState(npcId).rep);
  return withParams(address, () =>
    displayNode(npcId, nodeId, game, npcData, retold)
  );
}

/**
 * showDialogue's work, with the conversation's form of address in place
 * @param {string} npcId
 * @param {string} nodeId
 * @param {DialogueApi} game
 * @param {import('@game/state/game-state').NPCDefinition} npcData
 * @param {{tipIndex?: number|null}} [retold]
 */
function displayNode(npcId, nodeId, game, npcData, retold) {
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
  game.setDialogueState(npcId, nodeId);

  // Get current reputation (getNPCState handles initialization with initialRep)
  const npcState = game.getNPCState(npcId);
  const currentRep = npcState.rep;

  // Build context for dialogue data file functions
  const context = buildDialogueContext(game, npcId);

  // Generate dialogue text (evaluate function if needed)
  let dialogueText = dialogueNode.textKey
    ? t(dialogueNode.textKey)
    : (dialogueNode.text?.(currentRep, context) ?? '');

  // Special handling for tip nodes - append actual tip content
  /** @type {number|null|undefined} */
  let tipIndex;
  if (nodeId === TIP_NODE_ID) {
    if (retold) {
      tipIndex = retold.tipIndex ?? null;
    } else {
      tipIndex = game.takeTip(npcId);
    }
    const tip = tipIndex === null ? undefined : npcTips(npcId)[tipIndex];
    // This shouldn't happen if dialogue conditions are correct, but handle gracefully
    const line = tip ? t('dialogue.tip', { tip }) : t('dialogue.noTip');
    dialogueText += `\n\n${line}`;
  }

  // Filter choices based on condition functions
  /** @type {Array<{index: number, text: string, next: string|null, repGain: number, picker?: DialogueChoice['picker']}>} */
  const availableChoices = [];
  for (const [i, choice] of dialogueNode.choices.entries()) {
    let isVisible;

    // Check condition function if present
    if (choice.condition) {
      try {
        // Pass both reputation and context for more complex conditions
        isVisible = choice.condition(currentRep, context);
      } catch (error) {
        // Hide the choice, and tell the player, who would otherwise just
        // see an option missing
        console.error(
          `Error in condition function for choice ${i} in node ${nodeId} for NPC ${npcId}:`,
          error
        );
        game.reportUnexpectedError();
        isVisible = false;
      }
    } else {
      isVisible = true;
    }

    if (isVisible) {
      availableChoices.push({
        index: i,
        text: t(choice.textKey),
        next: choice.next,
        repGain: choice.repGain || 0,
        ...(choice.picker && { picker: choice.picker }),
      });
    }
  }

  // Add story flags to NPC state before displaying (if node has flags)
  if (dialogueNode.flags?.length) {
    game.addNPCFlags(npcId, dialogueNode.flags);
  }

  // Build quest progress info for NPCs with quests
  let questProgress = null;
  if (npcData.questId) {
    const questStage = game.getQuestStage(npcData.questId);
    const questDef = game.getQuestDefinition(npcData.questId);
    if (questDef && questDef.stages) {
      const nextStage = questDef.stages.find((s) => s.stage === questStage + 1);
      const nextRepThreshold = nextStage?.requirements?.npcRep?.[1] ?? null;
      const allRequirementsMet = nextStage
        ? game.canStartQuestStage(npcData.questId, nextStage.stage)
        : false;
      questProgress = {
        currentRep,
        questStage,
        nextRepThreshold,
        stageName: nextStage
          ? questStageName(npcData.questId, nextStage.stage)
          : null,
        allRequirementsMet,
      };
    }
  }

  return {
    npcId,
    npcName: npcName(npcId),
    npcRole: npcRole(npcId),
    npcStation: npcStation(npcId),
    // A copy: the tier comes back read-only, and this display is kept in state
    reputationTier: { ...game.getRepTier(currentRep) },
    text: dialogueText,
    choices: availableChoices,
    questProgress,
    tipIndex,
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
 * @param {DialogueApi} game - The dialogue API (see DialogueApi in managers/dialogue.js) or the game itself
 * @param {{selections?: Array<{stackIndex: number, qty: number}>}} [options] - selections: cargo picked for a picker choice
 * @returns {{ success: boolean, message?: string, reason?: string, warning?: string, display: ReturnType<typeof showDialogue>|null }}
 * @throws {Error} If NPC ID is invalid or choice index is out of bounds
 */
export function selectChoice(npcId, choiceIndex, game, options = {}) {
  const address = formsOfAddress(
    getNPCData(npcId),
    game.getNPCState(npcId).rep
  );
  return withParams(address, () =>
    applyChoice(npcId, choiceIndex, game, options)
  );
}

/**
 * selectChoice's work, with the conversation's form of address in place
 * @param {string} npcId
 * @param {number} choiceIndex
 * @param {DialogueApi} game
 * @param {{selections?: Array<{stackIndex: number, qty: number}>}} options
 * @returns {ReturnType<typeof selectChoice>}
 */
function applyChoice(npcId, choiceIndex, game, options) {
  // Get dialogue tree for this NPC
  const dialogueTree = DIALOGUE_TREES_BY_NPC[npcId];
  if (!dialogueTree) {
    throw new Error(`No dialogue tree found for NPC: ${npcId}`);
  }

  // Use current dialogue state if available, otherwise default to greeting
  const dialogueState = game.getDialogueState();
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

  const selectedChoice = currentNode.choices[choiceIndex];
  if (!selectedChoice) {
    throw new Error(
      `Invalid choice index: ${choiceIndex} for node ${currentNodeId} in NPC ${npcId}`
    );
  }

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
    // The English text, so a claim holds across languages and 6.x saves
    const english = translatorFor('en')(choice.textKey);
    return game.claimNPCRepGain(id, `${currentNodeId}:${english}`);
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
    const outcome = game[operation](
      npcId,
      // The manager answers no selections the same way as none passed
      options.selections ?? []
    );
    if (!outcome.success) {
      return { success: false, ...reasonOf(outcome), display: null };
    }
    message = outcome.message;
  }

  // Build context for dialogue data file functions
  const context = buildDialogueContext(game, npcId);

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
      } else if (
        actionResult &&
        typeof actionResult === 'object' &&
        'message' in actionResult &&
        typeof actionResult.message === 'string'
      ) {
        message = actionResult.message;
      }
    } catch (error) {
      actionFailed = true;
      // Unexpected error in action execution
      console.error(
        `Error executing dialogue action for choice ${choiceIndex} in node ${currentNodeId} for NPC ${npcId}:`,
        error
      );
      // The conversation carries on, so the panel shows this to the player.
      // Not reportUnexpectedError, as a throwing condition uses: that would
      // tell the player twice. A hidden choice has nowhere inline to say so.
      warning = t('dialogue.actionFailed');
    }
  }

  // Apply reputation gain before advancing to next node
  // Use modifyRepRaw to bypass trust personality modifier — dialogue repGain
  // values are intentional design choices that should apply at face value
  if (selectedChoice.repGain && shouldAwardRepGain(selectedChoice, npcId)) {
    game.modifyRepRaw(npcId, selectedChoice.repGain, 'dialogue_choice');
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
    game.clearDialogueState();
    return withMessage(null);
  }

  return withMessage(showDialogue(npcId, selectedChoice.next, game));
}
