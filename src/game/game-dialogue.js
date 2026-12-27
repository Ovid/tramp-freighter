/**
 * @fileoverview Runs NPC conversations: works out what an NPC says and which
 * replies the player may choose, and applies the reply chosen. DialogueManager
 * holds the current conversation.
 */

import { reasonOf } from '@game/utils/refusal.js';
import { inEnglish, t, withParams } from '@i18n/index.js';

import { FACTION_CONFIG } from './constants/danger.js';
import { ALL_DIALOGUE_TREES } from './data/dialogue-trees.js';
import { formsOfAddress, getNPCData } from './data/npc-data.js';
import { questStageName } from './data/quest-definitions.js';
import { devWarn } from './utils/dev-logger.js';
import { npcName, npcRole, npcStation, npcTips } from './utils/npc-text.js';

const TIP_NODE_ID = 'ask_tip';

/** @typedef {import('@game/state/managers/dialogue.js').DialogueApi} DialogueApi */
/** @typedef {ReturnType<typeof buildDialogueContext>} DialogueContext */
/** @typedef {ReturnType<typeof showDialogue>} DialogueDisplay */
/**
 * @typedef {object} DialogueChoice
 * @property {import('@i18n/index.js').MessageKey} textKey - Its message
 * @property {string|null} next - A node id; null ends the conversation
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
 * @property {string[]} [flags] - Added to the NPC's own flags when shown
 */

// Looked up by NPC and node ids from callers: a miss is undefined.
/** @type {Record<string, Record<string, DialogueNode|undefined>|undefined>} */
const DIALOGUE_TREES_BY_NPC = ALL_DIALOGUE_TREES;

// Picker choices take player input (selections) before they take effect
/** @type {Record<string, 'storeCargo'|'retrieveCargo'|undefined>} */
const PICKER_OPERATIONS = {
  store: 'storeCargo',
  retrieve: 'retrieveCargo',
};

/**
 * Returns the flat context that dialogue text, condition, and action functions
 * read the game through, never directly.
 *
 * @param {DialogueApi} game - The dialogue API or the game itself
 * @param {string} npcId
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
    karma: game.getKarma(),
    heat: game.getHeatTier(),
    npcState,
    // A chat that changed nothing doesn't count, and the answer holds for the
    // whole conversation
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

    // Functions, since they take parameters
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
 * Returns what the dialogue panel shows for a node, with only the choices whose
 * conditions hold. Records the node as the current one, and adds its story
 * flags to the NPC. The tip node also takes a tip, which uses up the NPC's tip
 * for the time being. `questProgress` is null for an NPC without a quest. A
 * choice whose condition throws is left out, and the player is told of the error.
 *
 * @param {string} npcId
 * @param {string} nodeId
 * @param {DialogueApi} game - The dialogue API or the game itself
 * @param {{tipIndex?: number|null}} [retold] - The node's display, when it is
 *   shown again in another language: its tip is repeated, not taken again
 * @throws {Error} If the NPC, its dialogue tree, or the node is unknown
 */
export function showDialogue(npcId, nodeId = 'greeting', game, retold) {
  const npcData = getNPCData(npcId);
  const address = formsOfAddress(npcData, game.getNPCState(npcId).rep);
  return withParams(address, () =>
    displayNode(npcId, nodeId, game, npcData, retold)
  );
}

/**
 * showDialogue's work, with the conversation's form of address in place.
 * @param {string} npcId
 * @param {string} nodeId
 * @param {DialogueApi} game
 * @param {import('@game/state/game-state').NPCDefinition} npcData
 * @param {{tipIndex?: number|null}} [retold]
 */
function displayNode(npcId, nodeId, game, npcData, retold) {
  const dialogueTree = DIALOGUE_TREES_BY_NPC[npcId];
  if (!dialogueTree) {
    throw new Error(`No dialogue tree found for NPC: ${npcId}`);
  }

  const dialogueNode = dialogueTree[nodeId];
  if (!dialogueNode) {
    throw new Error(`Unknown dialogue node: ${nodeId} for NPC: ${npcId}`);
  }

  game.setDialogueState(npcId, nodeId);

  const npcState = game.getNPCState(npcId);
  const currentRep = npcState.rep;

  const context = buildDialogueContext(game, npcId);

  let dialogueText = dialogueNode.textKey
    ? t(dialogueNode.textKey)
    : (dialogueNode.text?.(currentRep, context) ?? '');

  /** @type {number|null|undefined} */
  let tipIndex;
  if (nodeId === TIP_NODE_ID) {
    if (retold) {
      tipIndex = retold.tipIndex ?? null;
    } else {
      tipIndex = game.takeTip(npcId);
    }
    const tip = tipIndex === null ? undefined : npcTips(npcId)[tipIndex];
    // ask_tip's condition should rule out a missing tip
    const line = tip ? t('dialogue.tip', { tip }) : t('dialogue.noTip');
    dialogueText += `\n\n${line}`;
  }

  /** @type {Array<{index: number, text: string, next: string|null, repGain: number, picker?: DialogueChoice['picker']}>} */
  const availableChoices = [];
  for (const [i, choice] of dialogueNode.choices.entries()) {
    let isVisible;

    if (choice.condition) {
      try {
        isVisible = choice.condition(currentRep, context);
      } catch (error) {
        // Untold, the player would just see an option missing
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

  if (dialogueNode.flags?.length) {
    game.addNPCFlags(npcId, dialogueNode.flags);
  }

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
 * Returns the display of the node the choice leads to, or a null `display` when
 * the choice ends the conversation. Runs the choice's action and pays its
 * reputation first. If the action fails, the conversation still moves on, but
 * pays no reputation, and `warning` says why. A choice with no action or picker
 * pays a reputation gain only the first time it is picked. If no conversation
 * with the NPC is open, the choice is one of the greeting's.
 *
 * A picker choice runs the matching NPC storage operation. If that fails, or
 * there are no selections, the result is { success: false, reason, display:
 * null }, and the conversation stays where it is. Otherwise `message` is the
 * manager's.
 *
 * @param {string} npcId
 * @param {number} choiceIndex - Position in the node's own `choices`, hidden ones included:
 *   the choice's condition is not checked
 * @param {DialogueApi} game - The dialogue API or the game itself
 * @param {{selections?: Array<{stackIndex: number, qty: number}>}} [options] - selections: cargo picked for a picker choice
 * @returns {{ success: boolean, message?: string, reason?: string|null, warning?: string, display: ReturnType<typeof showDialogue>|null }}
 * @throws {Error} If the NPC, the current node, the choice, or its picker is
 *   unknown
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
 * selectChoice's work, with the conversation's form of address in place.
 * @param {string} npcId
 * @param {number} choiceIndex
 * @param {DialogueApi} game
 * @param {{selections?: Array<{stackIndex: number, qty: number}>}} options
 * @returns {ReturnType<typeof selectChoice>}
 */
function applyChoice(npcId, choiceIndex, game, options) {
  const dialogueTree = DIALOGUE_TREES_BY_NPC[npcId];
  if (!dialogueTree) {
    throw new Error(`No dialogue tree found for NPC: ${npcId}`);
  }

  const dialogueState = game.getDialogueState();
  let currentNodeId;
  if (dialogueState.isActive && dialogueState.currentNpcId === npcId) {
    currentNodeId = dialogueState.currentNodeId;
  } else {
    currentNodeId = 'greeting';
  }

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

  // Paid every time, free conversation would let a repeated chain farm every
  // rep gate. Picker choices cost cargo, and actions are loans or quest steps.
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
    // Keyed on the English text, so a claim survives reordered choices, a
    // language switch, a renamed captain, and 6.x saves; rewording a choice
    // pays it once more
    const english = inEnglish(() => t(choice.textKey));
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

  const context = buildDialogueContext(game, npcId);

  let actionFailed = false;
  /** @type {string|undefined} */
  let warning;
  if (selectedChoice.action && typeof selectedChoice.action === 'function') {
    try {
      const actionResult = selectedChoice.action(context);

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
      console.error(
        `Error executing dialogue action for choice ${choiceIndex} in node ${currentNodeId} for NPC ${npcId}:`,
        error
      );
      // Not reportUnexpectedError, as a throwing condition uses: the panel
      // shows this warning, so that would tell the player twice
      warning = t('dialogue.actionFailed');
    }
  }

  // Raw, because dialogue repGain is set by design and the NPC's trust must not
  // scale it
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

  if (!selectedChoice.next) {
    game.clearDialogueState();
    return withMessage(null);
  }

  return withMessage(showDialogue(npcId, selectedChoice.next, game));
}
