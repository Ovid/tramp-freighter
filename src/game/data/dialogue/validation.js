/**
 * @fileoverview Dialogue Tree Validation Functions
 *
 * Provides validation utilities for dialogue tree structure integrity.
 * Used during game initialization to catch configuration errors early.
 *
 * @module dialogue/validation
 */

import { REPUTATION_BOUNDS } from '@game/constants.js';

/**
 * Validates that all required constants are properly defined
 * Call this during game initialization to catch configuration errors early
 * @throws {Error} If any required constants are missing or invalid
 */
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
      'REPUTATION_BOUNDS must be defined as an object in constants.js'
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

  // Validate bounds are in logical order for tier minimums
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

  // Validate that MAX is greater than all other bounds
  if (REPUTATION_BOUNDS.MAX <= REPUTATION_BOUNDS.FAMILY_MIN) {
    throw new Error(
      `REPUTATION_BOUNDS.MAX (${REPUTATION_BOUNDS.MAX}) must be greater than FAMILY_MIN (${REPUTATION_BOUNDS.FAMILY_MIN})`
    );
  }
}

/**
 * Validates that a dialogue tree has the required structure
 * @param {unknown} tree - Dialogue tree to validate
 * @throws {Error} If tree structure is invalid
 */
export function validateDialogueTree(tree) {
  if (!tree || typeof tree !== 'object') {
    throw new Error('Dialogue tree must be an object');
  }
  const nodes = /** @type {Record<string, unknown>} */ (tree);

  if (!nodes.greeting) {
    throw new Error('Dialogue tree must have a greeting node');
  }

  // Validate each node in the tree
  for (const [nodeId, node] of Object.entries(nodes)) {
    validateDialogueNode(nodeId, node);
  }
}

/**
 * Validates that a dialogue node has the required structure
 * @param {string} nodeId - Node identifier for error messages
 * @param {unknown} node - Dialogue node to validate
 * @throws {Error} If node structure is invalid
 */
export function validateDialogueNode(nodeId, node) {
  if (!node || typeof node !== 'object') {
    throw new Error(`Dialogue node '${nodeId}' must be an object`);
  }
  const fields = /** @type {Record<string, unknown>} */ (node);

  // A message key stands in for text
  const keyed = typeof fields.textKey === 'string' && fields.textKey !== '';

  if (!keyed && !fields.text) {
    throw new Error(`Dialogue node '${nodeId}' must have text property`);
  }

  if (
    !keyed &&
    typeof fields.text !== 'string' &&
    typeof fields.text !== 'function'
  ) {
    throw new Error(
      `Dialogue node '${nodeId}' text must be string or function`
    );
  }

  if (!Array.isArray(fields.choices)) {
    throw new Error(`Dialogue node '${nodeId}' must have choices array`);
  }

  // Validate each choice
  fields.choices.forEach((choice, index) => {
    validateDialogueChoice(nodeId, index, choice);
  });
}

/**
 * Validates that a dialogue choice has the required structure
 * @param {string} nodeId - Node identifier for error messages
 * @param {number} choiceIndex - Choice index for error messages
 * @param {unknown} choice - Dialogue choice to validate
 * @throws {Error} If choice structure is invalid
 */
export function validateDialogueChoice(nodeId, choiceIndex, choice) {
  if (!choice || typeof choice !== 'object') {
    throw new Error(
      `Choice ${choiceIndex} in node '${nodeId}' must be an object`
    );
  }
  const fields = /** @type {Record<string, unknown>} */ (choice);

  const keyed = typeof fields.textKey === 'string' && fields.textKey !== '';
  if (!keyed && (!fields.text || typeof fields.text !== 'string')) {
    throw new Error(
      `Choice ${choiceIndex} in node '${nodeId}' must have text string`
    );
  }

  // next can be string or null
  if (fields.next !== null && typeof fields.next !== 'string') {
    throw new Error(
      `Choice ${choiceIndex} in node '${nodeId}' next must be string or null`
    );
  }

  // repGain is optional but must be number if present
  if (fields.repGain !== undefined && typeof fields.repGain !== 'number') {
    throw new Error(
      `Choice ${choiceIndex} in node '${nodeId}' repGain must be number`
    );
  }

  // condition is optional but must be function if present
  if (
    fields.condition !== undefined &&
    typeof fields.condition !== 'function'
  ) {
    throw new Error(
      `Choice ${choiceIndex} in node '${nodeId}' condition must be function`
    );
  }

  // action is optional but must be function if present
  if (fields.action !== undefined && typeof fields.action !== 'function') {
    throw new Error(
      `Choice ${choiceIndex} in node '${nodeId}' action must be function`
    );
  }
}
