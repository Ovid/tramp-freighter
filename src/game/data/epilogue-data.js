/**
 * @fileoverview Chooses the epilogue's paragraphs and statistics from how the
 * player lived.
 */

import { REPUTATION_BOUNDS } from '@game/constants/npcs.js';
import { t } from '@i18n/index.js';

/**
 * Every field set must hold for a variant to apply; null always applies.
 * karmaAbove and karmaBelow leave out the value itself, but npcRep includes it.
 * @typedef {{npcRep?: [string, number], karmaAbove?: number, karmaBelow?: number, trustedNPCs?: number}} EpilogueCondition
 */
/** @typedef {{condition: EpilogueCondition|null, textKey: import('@i18n/index.js').MessageKey, art?: string}} EpilogueVariant */

/**
 * A section shows its first variant that applies, so order them strictest first.
 *
 * @type {{sections: Array<{id: string, variants: EpilogueVariant[]}>}}
 * @internal
 */
export const EPILOGUE_CONFIG = {
  sections: [
    {
      id: 'arrival',
      variants: [
        {
          condition: null,
          textKey: 'epilogue.arrival',
        },
      ],
    },
    {
      id: 'tanaka',
      variants: [
        {
          condition: {
            npcRep: ['tanaka_barnards', REPUTATION_BOUNDS.FAMILY_MIN],
          },
          art: 'npc/tanaka_barnards_arrived',
          textKey: 'epilogue.tanaka.family',
        },
        {
          condition: {
            npcRep: ['tanaka_barnards', REPUTATION_BOUNDS.TRUSTED_MIN],
          },
          art: 'npc/tanaka_barnards_arrived',
          textKey: 'epilogue.tanaka.trusted',
        },
      ],
    },
    {
      id: 'reputation',
      variants: [
        {
          condition: { karmaAbove: 50, trustedNPCs: 3 },
          textKey: 'epilogue.reputation.remembered',
        },
        {
          condition: { karmaBelow: -50 },
          textKey: 'epilogue.reputation.free',
        },
        {
          condition: null,
          textKey: 'epilogue.reputation.default',
        },
      ],
    },
    {
      id: 'reflection',
      variants: [
        {
          condition: { karmaAbove: 30 },
          art: 'keyart/epilogue_good',
          textKey: 'epilogue.reflection.good',
        },
        {
          condition: { karmaBelow: -30 },
          art: 'keyart/epilogue_bad',
          textKey: 'epilogue.reflection.bad',
        },
        {
          condition: null,
          art: 'keyart/epilogue_neutral',
          textKey: 'epilogue.reflection.neutral',
        },
      ],
    },
  ],
};

/**
 * Returns the epilogue in the active language: call it again after a language
 * switch. A section none of whose variants apply is left out.
 * @param {import('@game/state/game-state').GameState} gameState
 * @returns {Array<{id: string, text: string, art: string|undefined}>}
 */
export function generateEpilogue(gameState) {
  /** @type {Array<{id: string, text: string, art: string|undefined}>} */
  const sections = [];

  for (const section of EPILOGUE_CONFIG.sections) {
    for (const variant of section.variants) {
      if (evaluateEpilogueCondition(variant.condition, gameState)) {
        sections.push({
          id: section.id,
          text: t(variant.textKey),
          art: variant.art,
        });
        break;
      }
    }
  }

  return sections;
}

/**
 * @param {EpilogueCondition|null} condition
 * @param {import('@game/state/game-state').GameState} gameState
 * @returns {boolean}
 */
function evaluateEpilogueCondition(condition, gameState) {
  if (!condition) return true;

  if (condition.npcRep) {
    const [npcId, threshold] = condition.npcRep;
    if ((gameState.npcs[npcId]?.rep ?? 0) < threshold) return false;
  }

  if (condition.karmaAbove != null) {
    if (gameState.player.karma <= condition.karmaAbove) return false;
  }

  if (condition.karmaBelow != null) {
    if (gameState.player.karma >= condition.karmaBelow) return false;
  }

  if (condition.trustedNPCs != null) {
    const count = Object.values(gameState.npcs).filter(
      (n) => n.rep >= REPUTATION_BOUNDS.TRUSTED_MIN
    ).length;
    if (count < condition.trustedNPCs) return false;
  }

  return true;
}

/** @param {import('@game/state/game-state').GameState} gameState */
export function generateStats(gameState) {
  return {
    daysElapsed: gameState.player.daysElapsed,
    systemsVisited: gameState.world.visitedSystems.length,
    creditsEarned: gameState.stats?.creditsEarned ?? 0,
    missionsCompleted: gameState.missions.completed.length,
    trustedNPCs: Object.values(gameState.npcs).filter(
      (n) => n.rep >= REPUTATION_BOUNDS.TRUSTED_MIN
    ).length,
    cargoHauled: gameState.stats?.cargoHauled ?? 0,
    jumpsCompleted: gameState.stats?.jumpsCompleted ?? 0,
  };
}
