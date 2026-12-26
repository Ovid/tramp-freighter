import { ALL_DIALOGUE_TREES } from '@game/data/dialogue-trees.js';

/**
 * Whether Captain Vasquez says this message. Vasquez is they/them, so "I am
 * tired" may not agree with a gender there, as in the player's own lines.
 * @param {string} key
 */
export const isVasquezLine = (key) =>
  /^(?:dialogue|npc)\.vasquez_epsilon\./.test(key);

/**
 * Message keys of what the player says: dialogue and narrative choices, danger
 * replies, and the answer to Tanaka before the Pavonis run
 * @param {Record<string, string>} catalog
 */
export function playerLineKeys(catalog) {
  const keys = new Set(
    Object.keys(catalog).filter((key) =>
      /^danger\.(?:distress|negotiation)\.(?:say$|.*Quote$)|^narrative\.(?:.*\.)?choice\.|^game\.mission\.cole\.(?:accept|decline)$|^news\.(?:listen|off)$|^endgame\.pavonisRun\.(?:confirm|notYet)$/.test(
        key
      )
    )
  );
  for (const tree of Object.values(ALL_DIALOGUE_TREES)) {
    for (const node of Object.values(tree)) {
      for (const choice of node.choices ?? []) {
        if (choice.textKey) keys.add(choice.textKey);
      }
    }
  }
  return keys;
}
