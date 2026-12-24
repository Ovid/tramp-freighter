/**
 * @fileoverview Checks that dialogue trees and the constants they rely on are
 * well formed, so a mistake in the data fails when a new game is created. Loading
 * a save doesn't run them.
 */

import { REPUTATION_BOUNDS } from '@game/constants/npcs.js';

/** @throws {Error} If a REPUTATION_BOUNDS value is missing or out of order */
export function validateRequiredConstants() {
  const requiredBounds = [
    'MIN',
    'MAX',
    'HOSTILE_MAX',
    'COLD_MIN',
    'COLD_MAX',
    'NEUTRAL_MIN',
    'NEUTRAL_MAX',
    'WARM_MIN',
    'WARM_MAX',
    'FRIENDLY_MIN',
    'FRIENDLY_MAX',
    'TRUSTED_MIN',
    'TRUSTED_MAX',
    'FAMILY_MIN',
  ];

  if (!REPUTATION_BOUNDS || typeof REPUTATION_BOUNDS !== 'object') {
    throw new Error(
      'REPUTATION_BOUNDS must be defined as an object in constants/npcs.js'
    );
  }

  // Checked by name, so read as a plain record
  const bounds = /** @type {Record<string, unknown>} */ (REPUTATION_BOUNDS);
  for (const bound of requiredBounds) {
    if (!(bound in bounds)) {
      throw new Error(
        `Missing required reputation bound: REPUTATION_BOUNDS.${bound}`
      );
    }
    if (typeof bounds[bound] !== 'number') {
      throw new Error(
        `REPUTATION_BOUNDS.${bound} must be a number, got ${typeof bounds[bound]}`
      );
    }
  }

  const tierMins = [
    REPUTATION_BOUNDS.MIN,
    REPUTATION_BOUNDS.COLD_MIN,
    REPUTATION_BOUNDS.NEUTRAL_MIN,
    REPUTATION_BOUNDS.WARM_MIN,
    REPUTATION_BOUNDS.FRIENDLY_MIN,
    REPUTATION_BOUNDS.TRUSTED_MIN,
    REPUTATION_BOUNDS.FAMILY_MIN,
  ];

  tierMins.reduce((previous, min) => {
    if (min <= previous) {
      throw new Error(
        `Reputation tier minimums must be in ascending order. ${min} <= ${previous}`
      );
    }
    return min;
  });

  if (REPUTATION_BOUNDS.MAX <= REPUTATION_BOUNDS.FAMILY_MIN) {
    throw new Error(
      `REPUTATION_BOUNDS.MAX (${REPUTATION_BOUNDS.MAX}) must be greater than FAMILY_MIN (${REPUTATION_BOUNDS.FAMILY_MIN})`
    );
  }
}

/**
 * Doesn't check that each choice's `next` names a node in the tree.
 *
 * @param {unknown} tree
 * @throws {Error} If the tree is malformed, or has no `greeting` node
 */
export function validateDialogueTree(tree) {
  if (!tree || typeof tree !== 'object') {
    throw new Error('Dialogue tree must be an object');
  }
  const nodes = /** @type {Record<string, unknown>} */ (tree);

  if (!nodes.greeting) {
    throw new Error('Dialogue tree must have a greeting node');
  }

  for (const [nodeId, node] of Object.entries(nodes)) {
    validateDialogueNode(nodeId, node);
  }
}

/**
 * @param {string} nodeId - Named in the error
 * @param {unknown} node
 * @throws {Error} If the node is malformed
 * @internal
 */
export function validateDialogueNode(nodeId, node) {
  if (!node || typeof node !== 'object') {
    throw new Error(`Dialogue node '${nodeId}' must be an object`);
  }
  const fields = /** @type {Record<string, unknown>} */ (node);

  // Text written here rather than in the catalogs would stay in English
  const keyed = typeof fields.textKey === 'string' && fields.textKey !== '';
  if (!keyed && typeof fields.text !== 'function') {
    throw new Error(
      `Dialogue node '${nodeId}' must have a textKey or a text function`
    );
  }

  if (!Array.isArray(fields.choices)) {
    throw new Error(`Dialogue node '${nodeId}' must have choices array`);
  }

  fields.choices.forEach((choice, index) => {
    validateDialogueChoice(nodeId, index, choice);
  });
}

/**
 * @param {string} nodeId - Named in the error
 * @param {number} choiceIndex - Named in the error
 * @param {unknown} choice
 * @throws {Error} If the choice is malformed
 * @internal
 */
export function validateDialogueChoice(nodeId, choiceIndex, choice) {
  if (!choice || typeof choice !== 'object') {
    throw new Error(
      `Choice ${choiceIndex} in node '${nodeId}' must be an object`
    );
  }
  const fields = /** @type {Record<string, unknown>} */ (choice);

  if (typeof fields.textKey !== 'string' || fields.textKey === '') {
    throw new Error(
      `Choice ${choiceIndex} in node '${nodeId}' must have a textKey`
    );
  }

  if (fields.next !== null && typeof fields.next !== 'string') {
    throw new Error(
      `Choice ${choiceIndex} in node '${nodeId}' next must be string or null`
    );
  }

  if (fields.repGain !== undefined && typeof fields.repGain !== 'number') {
    throw new Error(
      `Choice ${choiceIndex} in node '${nodeId}' repGain must be number`
    );
  }

  if (
    fields.condition !== undefined &&
    typeof fields.condition !== 'function'
  ) {
    throw new Error(
      `Choice ${choiceIndex} in node '${nodeId}' condition must be function`
    );
  }

  if (fields.action !== undefined && typeof fields.action !== 'function') {
    throw new Error(
      `Choice ${choiceIndex} in node '${nodeId}' action must be function`
    );
  }
}
