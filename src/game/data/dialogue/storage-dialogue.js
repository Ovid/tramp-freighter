/**
 * @fileoverview Shared cargo storage dialogue
 *
 * Every NPC that offers storage uses the same mechanics. NPC files supply
 * only their own message keys and flag names; the choices, conditions,
 * picker markers and repGain are written once here.
 *
 * The tier check lives in canRequestFavor, not here, so it can't drift.
 *
 * @module dialogue/storage-dialogue
 */

import { NPC_BENEFITS_CONFIG } from '@game/constants/npcs.js';
import { t } from '@i18n/index.js';

/** @typedef {import('@i18n/index.js').MessageKey} MessageKey */

/**
 * @param {object} lines
 * @param {MessageKey} lines.requestTextKey - request_storage node text; states the limit as its {limit} parameter
 * @param {string} lines.requestFlag - Flag set when request_storage is shown
 * @param {MessageKey} lines.storeConfirmKey
 * @param {MessageKey} lines.storeDeclineKey
 * @param {MessageKey} lines.retrieveTextKey - retrieve_cargo node text
 * @param {string} lines.retrieveFlag - Flag set when retrieve_cargo is shown
 * @param {MessageKey} lines.retrieveDeclineKey
 * @returns {{ storeGreetingChoice: import('@game/game-dialogue.js').DialogueChoice, retrieveGreetingChoice: import('@game/game-dialogue.js').DialogueChoice, nodes: Record<string, import('@game/game-dialogue.js').DialogueNode> }}
 */
export function buildStorageDialogue({
  requestTextKey,
  requestFlag,
  storeConfirmKey,
  storeDeclineKey,
  retrieveTextKey,
  retrieveFlag,
  retrieveDeclineKey,
}) {
  return {
    storeGreetingChoice: {
      textKey: 'dialogue.storage.storeAsk',
      next: 'request_storage',
      condition: (_rep, context) => context.canRequestStorage.available,
    },
    retrieveGreetingChoice: {
      textKey: 'dialogue.storage.retrieveAsk',
      next: 'retrieve_cargo',
      condition: (_rep, context) =>
        (context.npcState.storedCargo?.length ?? 0) > 0,
    },
    nodes: {
      request_storage: {
        text: () =>
          t(requestTextKey, {
            limit: NPC_BENEFITS_CONFIG.CARGO_STORAGE_LIMIT,
          }),
        flags: [requestFlag],
        choices: [
          {
            textKey: storeConfirmKey,
            next: 'greeting',
            repGain: 2,
            picker: 'store',
          },
          { textKey: storeDeclineKey, next: 'greeting', repGain: 1 },
        ],
      },
      retrieve_cargo: {
        textKey: retrieveTextKey,
        flags: [retrieveFlag],
        choices: [
          // Retrieval opens a picker with nothing selected, so the line
          // can't promise an automatic transfer
          {
            textKey: 'dialogue.storage.retrieveConfirm',
            next: 'greeting',
            picker: 'retrieve',
          },
          { textKey: retrieveDeclineKey, next: 'greeting' },
        ],
      },
    },
  };
}
