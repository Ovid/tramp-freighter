import { ALL_DIALOGUE_TREES } from '@game/data/dialogue-trees.js';

/**
 * Message keys of what the player says: dialogue and narrative choices, and
 * danger replies
 * @param {Record<string, string>} catalog
 */
export function playerLineKeys(catalog) {
  const keys = new Set(
    Object.keys(catalog).filter((key) =>
      /^danger\.(?:distress|negotiation)\.(?:say$|.*Quote$)|^narrative\.(?:.*\.)?choice\.|^game\.mission\.cole\.(?:accept|decline)$|^news\.(?:listen|off)$/.test(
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
