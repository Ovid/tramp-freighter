/**
 * @fileoverview Yumi Tanaka Post-Credits Dialogue Tree
 *
 * Fourth-wall-breaking comedy dialogue for the post-credits scene.
 * Three rounds of escalating exasperation, then a loop.
 * Tracks rounds via context.npcState.interactions.
 *
 * @module dialogue/yumi-tanaka
 */

import { t } from '@i18n/index.js';

const advanceRound = (
  /** @type {import('@game/game-dialogue.js').DialogueContext} */ context
) => {
  context.recordInteraction();
  return { success: true };
};

/** @type {Record<string, import('@game/game-dialogue.js').DialogueNode>} */
export const YUMI_TANAKA_POSTCREDITS_DIALOGUE = {
  greeting: {
    text: (rep, context) => {
      const round = context.npcState.interactions;
      if (round === 0) {
        return t('dialogue.yumi_delta_pavonis.greeting.line.round0');
      }
      if (round === 1) {
        return t('dialogue.yumi_delta_pavonis.greeting.line.round1');
      }
      if (round === 2) {
        return t('dialogue.yumi_delta_pavonis.greeting.line.round2');
      }
      return t('dialogue.yumi_delta_pavonis.greeting.line.later');
    },
    choices: [
      // Round 1 choices
      {
        textKey: 'dialogue.yumi_delta_pavonis.greeting.findYou',
        next: 'r1_find',
        condition: (rep, context) => context.npcState.interactions === 0,
      },
      {
        textKey: 'dialogue.yumi_delta_pavonis.greeting.secretEnding',
        next: 'r1_secret',
        condition: (rep, context) => context.npcState.interactions === 0,
      },
      {
        textKey: 'dialogue.yumi_delta_pavonis.greeting.colony',
        next: 'r1_colony',
        condition: (rep, context) => context.npcState.interactions === 0,
      },
      // Round 2 choices
      {
        textKey: 'dialogue.yumi_delta_pavonis.greeting.sister',
        next: 'r2_sister',
        condition: (rep, context) => context.npcState.interactions === 1,
      },
      {
        textKey: 'dialogue.yumi_delta_pavonis.greeting.job',
        next: 'r2_job',
        condition: (rep, context) => context.npcState.interactions === 1,
      },
      {
        textKey: 'dialogue.yumi_delta_pavonis.greeting.advice',
        next: 'r2_advice',
        condition: (rep, context) => context.npcState.interactions === 1,
      },
      // Round 3 choices
      {
        textKey: 'dialogue.yumi_delta_pavonis.greeting.like',
        next: 'r3_like',
        condition: (rep, context) => context.npcState.interactions === 2,
      },
      {
        textKey: 'dialogue.yumi_delta_pavonis.greeting.meridian',
        next: 'r3_meridian',
        condition: (rep, context) => context.npcState.interactions === 2,
      },
      {
        textKey: 'dialogue.yumi_delta_pavonis.greeting.seeTanaka',
        next: 'r3_tanaka',
        condition: (rep, context) => context.npcState.interactions === 2,
      },
      {
        textKey: 'dialogue.region.ask',
        next: 'region_talk',
      },
      // Goodbye (always available, no condition)
      {
        textKey: 'dialogue.yumi_delta_pavonis.goodbye',
        next: null,
        action: advanceRound,
      },
    ],
  },

  region_talk: {
    textKey: 'dialogue.yumi_delta_pavonis.region_talk',
    choices: [{ textKey: 'dialogue.region.back', next: 'greeting' }],
  },

  // Round 1 responses
  r1_find: {
    textKey: 'dialogue.yumi_delta_pavonis.r1_find',
    choices: [
      {
        textKey: 'dialogue.yumi_delta_pavonis.goodbye',
        next: null,
        action: advanceRound,
      },
    ],
  },
  r1_secret: {
    textKey: 'dialogue.yumi_delta_pavonis.r1_secret',
    choices: [
      {
        textKey: 'dialogue.yumi_delta_pavonis.goodbye',
        next: null,
        action: advanceRound,
      },
    ],
  },
  r1_colony: {
    textKey: 'dialogue.yumi_delta_pavonis.r1_colony',
    choices: [
      {
        textKey: 'dialogue.yumi_delta_pavonis.goodbye',
        next: null,
        action: advanceRound,
      },
    ],
  },

  // Round 2 responses
  r2_sister: {
    textKey: 'dialogue.yumi_delta_pavonis.r2_sister',
    choices: [
      {
        textKey: 'dialogue.yumi_delta_pavonis.goodbye',
        next: null,
        action: advanceRound,
      },
    ],
  },
  r2_job: {
    textKey: 'dialogue.yumi_delta_pavonis.r2_job',
    choices: [
      {
        textKey: 'dialogue.yumi_delta_pavonis.goodbye',
        next: null,
        action: advanceRound,
      },
    ],
  },
  r2_advice: {
    textKey: 'dialogue.yumi_delta_pavonis.r2_advice',
    choices: [
      {
        textKey: 'dialogue.yumi_delta_pavonis.goodbye',
        next: null,
        action: advanceRound,
      },
    ],
  },

  // Round 3 responses
  r3_like: {
    textKey: 'dialogue.yumi_delta_pavonis.r3_like',
    choices: [
      {
        textKey: 'dialogue.yumi_delta_pavonis.goodbye',
        next: null,
        action: advanceRound,
      },
    ],
  },
  r3_meridian: {
    textKey: 'dialogue.yumi_delta_pavonis.r3_meridian',
    choices: [
      {
        textKey: 'dialogue.yumi_delta_pavonis.goodbye',
        next: null,
        action: advanceRound,
      },
    ],
  },
  r3_tanaka: {
    textKey: 'dialogue.yumi_delta_pavonis.r3_tanaka',
    choices: [
      {
        textKey: 'dialogue.yumi_delta_pavonis.goodbye',
        next: null,
        action: advanceRound,
      },
    ],
  },
};
