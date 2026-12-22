/**
 * @fileoverview Marcus Cole Dialogue Tree
 *
 * The player's creditor - cold, calculating, and purely business-focused.
 * Uses formal speech with educated vocabulary and short clipped sentences.
 *
 * Greeting text varies by heat tier (debt pressure level):
 * - Low (0-20): Professional, brief. Financial tips available.
 * - Medium (21-45): Curt. Mentions patterns. Warns about terms.
 * - High (46-70): Threatening. References consequences. Offers a job.
 * - Critical (71-100): Cold fury. Mandatory mission delivery.
 *
 * @module dialogue/marcus-cole
 */

import { REPUTATION_BOUNDS } from '@game/constants/npcs.js';
import { t } from '@i18n/index.js';

/**
 * Safely retrieves the heat tier from the context object.
 * Returns 'low' if the context is unavailable or lacks heat data.
 *
 * @param {{heat?: string}|null|undefined} context - Dialogue context object
 * @returns {string} Heat tier: 'low', 'medium', 'high', or 'critical'
 */
function safeGetHeatTier(context) {
  if (context && context.heat) {
    return context.heat;
  }
  return 'low';
}

/**
 * Returns the heat-tier-appropriate greeting text.
 * Falls back to reputation-based variants within each tier.
 *
 * @param {number} rep - Current reputation with Cole
 * @param {import('@game/game-dialogue.js').DialogueContext} context - Dialogue context object
 * @returns {string} Greeting text
 */
function getGreetingText(rep, context) {
  if (context?.debt === 0) {
    return t('dialogue.cole_sol.greeting.debtCleared');
  }

  const heatTier = safeGetHeatTier(context);

  switch (heatTier) {
    case 'critical':
      return t('dialogue.cole_sol.greeting.heatCritical');

    case 'high':
      if (rep >= REPUTATION_BOUNDS.NEUTRAL_MIN) {
        return t('dialogue.cole_sol.greeting.heatHighNeutral');
      }
      return t('dialogue.cole_sol.greeting.heatHigh');

    case 'medium':
      if (rep >= REPUTATION_BOUNDS.WARM_MIN) {
        return t('dialogue.cole_sol.greeting.heatMediumWarm');
      } else if (rep >= REPUTATION_BOUNDS.NEUTRAL_MIN) {
        return t('dialogue.cole_sol.greeting.heatMediumNeutral');
      }
      return t('dialogue.cole_sol.greeting.heatMedium');

    case 'low':
    default:
      if (rep >= REPUTATION_BOUNDS.WARM_MIN) {
        return t('dialogue.cole_sol.greeting.heatLowWarm');
      } else if (rep >= REPUTATION_BOUNDS.NEUTRAL_MIN) {
        return t('dialogue.cole_sol.greeting.heatLowNeutral');
      } else if (rep >= REPUTATION_BOUNDS.COLD_MIN) {
        return t('dialogue.cole_sol.greeting.heatLowCold');
      }
      return t('dialogue.cole_sol.greeting.heatLow');
  }
}

/**
 * Marcus Cole Dialogue Tree - Loan Shark at Sol
 *
 * The player's creditor - cold, calculating, and purely business-focused.
 * Uses formal speech with educated vocabulary and short clipped sentences.
 *
 * Dialogue Flow:
 * - greeting → debt_cleared (debt=0, tanaka stage=0) → tanaka_detail → tanaka_motive
 * - greeting → debt_cleared → future_business
 * - greeting → debt_talk → (payment_plan | defiant_response) → greeting
 * - greeting → business (NEUTRAL_MIN tier) → business_details → greeting
 * - greeting → cole_threat (high heat) → (comply | refuse_job) → greeting
 * - greeting → cole_demand (critical heat) → comply_demand → greeting
 * - greeting → region_talk → greeting
 */
/** @type {Record<string, import('@game/game-dialogue.js').DialogueNode>} */
export const MARCUS_COLE_DIALOGUE = {
  greeting: {
    text: (rep, context) => getGreetingText(rep, context),
    choices: [
      {
        textKey: 'dialogue.cole_sol.greeting.askOpportunity',
        next: 'debt_cleared',
        condition: (_rep, context) => {
          if (!context || context.narrativeFlags?.tanaka_met) return false;
          return (
            context?.debt === 0 && context?.getQuestStage?.('tanaka') === 0
          );
        },
      },
      {
        textKey: 'dialogue.cole_sol.greeting.aboutDebt',
        next: 'debt_talk',
        condition: (_rep, context) => context?.debt > 0,
      },
      {
        textKey: 'dialogue.cole_sol.greeting.askTip',
        next: 'ask_tip',
        condition: (rep, context) => {
          if (rep < REPUTATION_BOUNDS.WARM_MIN) return false;
          const heatTier = safeGetHeatTier(context);
          if (heatTier !== 'low') return false;
          return context.canGetTip.available;
        },
      },
      {
        textKey: 'dialogue.cole_sol.greeting.discussBusiness',
        next: 'business',
        condition: (rep, context) => {
          if (rep < REPUTATION_BOUNDS.NEUTRAL_MIN) return false;
          const heatTier = safeGetHeatTier(context);
          return heatTier === 'low' || heatTier === 'medium';
        },
      },
      {
        textKey: 'dialogue.cole_sol.greeting.whatJob',
        next: 'cole_threat',
        condition: (_rep, context) => {
          const heatTier = safeGetHeatTier(context);
          return heatTier === 'high';
        },
      },
      {
        textKey: 'dialogue.cole_sol.greeting.listening',
        next: 'cole_demand',
        condition: (_rep, context) => {
          const heatTier = safeGetHeatTier(context);
          return heatTier === 'critical';
        },
      },
      {
        textKey: 'dialogue.region.ask',
        next: 'region_talk',
      },
      {
        textKey: 'dialogue.cole_sol.greeting.leave',
        next: null,
      },
    ],
  },

  region_talk: {
    textKey: 'dialogue.cole_sol.region_talk',
    choices: [{ textKey: 'dialogue.region.back', next: 'greeting' }],
  },

  debt_talk: {
    text: (rep, context) => {
      const heatTier = safeGetHeatTier(context);

      if (heatTier === 'critical') {
        return t('dialogue.cole_sol.debt_talk.critical');
      }
      if (heatTier === 'high') {
        if (rep >= REPUTATION_BOUNDS.NEUTRAL_MIN) {
          return t('dialogue.cole_sol.debt_talk.highNeutral');
        }
        return t('dialogue.cole_sol.debt_talk.high');
      }
      if (heatTier === 'medium') {
        return t('dialogue.cole_sol.debt_talk.medium');
      }
      if (rep >= REPUTATION_BOUNDS.WARM_MIN) {
        return t('dialogue.cole_sol.debt_talk.lowWarm');
      } else if (rep >= REPUTATION_BOUNDS.NEUTRAL_MIN) {
        return t('dialogue.cole_sol.debt_talk.lowNeutral');
      }
      return t('dialogue.cole_sol.debt_talk.low');
    },
    choices: [
      {
        textKey: 'dialogue.cole_sol.debt_talk.moreTime',
        next: 'payment_plan',
        repGain: -1,
        condition: (_rep, context) => {
          const heatTier = safeGetHeatTier(context);
          return heatTier !== 'critical';
        },
      },
      {
        textKey: 'dialogue.cole_sol.debt_talk.defiant',
        next: 'defiant_response',
        repGain: -5,
      },
      {
        textKey: 'dialogue.cole_sol.debt_talk.working',
        next: 'greeting',
        repGain: 1,
      },
    ],
  },

  payment_plan: {
    textKey: 'dialogue.cole_sol.payment_plan',
    choices: [
      {
        textKey: 'dialogue.cole_sol.payment_plan.thanks',
        next: 'greeting',
        repGain: 2,
      },
      {
        textKey: 'dialogue.cole_sol.payment_plan.doBest',
        next: 'greeting',
      },
    ],
  },

  defiant_response: {
    text: (rep, context) => {
      const heatTier = safeGetHeatTier(context);

      if (heatTier === 'critical' || heatTier === 'high') {
        return t('dialogue.cole_sol.defiant_response.heated');
      }
      if (rep >= REPUTATION_BOUNDS.NEUTRAL_MIN) {
        return t('dialogue.cole_sol.defiant_response.neutral');
      }
      return t('dialogue.cole_sol.defiant_response.cold');
    },
    choices: [
      {
        textKey: 'dialogue.cole_sol.defiant_response.apologize',
        next: 'greeting',
        repGain: 1,
      },
      {
        textKey: 'dialogue.cole_sol.defiant_response.remember',
        next: 'greeting',
      },
    ],
  },

  business: {
    textKey: 'dialogue.cole_sol.business',
    choices: [
      {
        textKey: 'dialogue.cole_sol.business.whatOpportunities',
        next: 'business_details',
        repGain: 1,
      },
      {
        textKey: 'dialogue.cole_sol.business.anotherTime',
        next: 'greeting',
      },
    ],
  },

  business_details: {
    textKey: 'dialogue.cole_sol.business_details',
    choices: [
      {
        textKey: 'dialogue.cole_sol.business_details.earnTrust',
        next: 'earning_trust',
        repGain: 2,
      },
      {
        textKey: 'dialogue.cole_sol.business_details.keepInMind',
        next: 'greeting',
      },
    ],
  },

  earning_trust: {
    textKey: 'dialogue.cole_sol.earning_trust',
    choices: [
      {
        textKey: 'dialogue.cole_sol.earning_trust.understood',
        next: 'greeting',
      },
    ],
  },

  ask_tip: {
    textKey: 'dialogue.cole_sol.ask_tip',
    flags: ['cole_tip_requested'],
    choices: [
      {
        textKey: 'dialogue.cole_sol.ask_tip.valuable',
        next: 'greeting',
        repGain: 2,
      },
      {
        textKey: 'dialogue.cole_sol.ask_tip.consider',
        next: 'greeting',
        repGain: 1,
      },
    ],
  },

  cole_threat: {
    textKey: 'dialogue.cole_sol.cole_threat',
    choices: [
      {
        textKey: 'dialogue.cole_sol.cole_threat.take',
        next: 'comply',
        repGain: 2,
      },
      {
        textKey: 'dialogue.cole_sol.cole_threat.refuse',
        next: 'refuse_job',
        repGain: -5,
      },
      {
        textKey: 'dialogue.cole_sol.cole_threat.details',
        next: 'comply',
        repGain: 1,
      },
    ],
  },

  comply: {
    textKey: 'dialogue.cole_sol.comply',
    choices: [
      {
        textKey: 'dialogue.cole_sol.comply.understood',
        next: 'greeting',
        repGain: 1,
      },
      {
        textKey: 'dialogue.cole_sol.comply.willDeliver',
        next: null,
      },
    ],
  },

  refuse_job: {
    textKey: 'dialogue.cole_sol.refuse_job',
    choices: [
      {
        textKey: 'dialogue.cole_sol.refuse_job.willDo',
        next: 'comply',
        repGain: 1,
      },
      {
        textKey: 'dialogue.cole_sol.refuse_job.saidNo',
        next: null,
        repGain: -3,
      },
    ],
  },

  cole_demand: {
    textKey: 'dialogue.cole_sol.cole_demand',
    choices: [
      {
        textKey: 'dialogue.cole_sol.cole_demand.willHandle',
        next: 'comply_demand',
        repGain: 1,
      },
      {
        textKey: 'dialogue.cole_sol.cole_demand.cannotTakeShip',
        next: 'comply_demand',
        repGain: -2,
      },
    ],
  },

  comply_demand: {
    text: (rep) => {
      if (rep >= REPUTATION_BOUNDS.NEUTRAL_MIN) {
        return t('dialogue.cole_sol.comply_demand.neutral');
      }
      return t('dialogue.cole_sol.comply_demand.cold');
    },
    choices: [
      {
        textKey: 'dialogue.cole_sol.comply_demand.done',
        next: null,
      },
    ],
  },

  debt_cleared: {
    textKey: 'dialogue.cole_sol.debt_cleared',
    choices: [
      {
        textKey: 'dialogue.cole_sol.debt_cleared.aboutEngineer',
        next: 'tanaka_detail',
      },
      {
        textKey: 'dialogue.cole_sol.debt_cleared.futureBusiness',
        next: 'future_business',
      },
      {
        textKey: 'dialogue.cole_sol.debt_cleared.done',
        next: null,
      },
    ],
  },

  tanaka_detail: {
    textKey: 'dialogue.cole_sol.tanaka_detail',
    choices: [
      {
        textKey: 'dialogue.cole_sol.tanaka_detail.lookInto',
        next: null,
      },
      {
        textKey: 'dialogue.cole_sol.tanaka_detail.why',
        next: 'tanaka_motive',
      },
    ],
  },

  tanaka_motive: {
    textKey: 'dialogue.cole_sol.tanaka_motive',
    choices: [
      {
        textKey: 'dialogue.cole_sol.tanaka_motive.ofCourse',
        next: null,
      },
    ],
  },

  future_business: {
    textKey: 'dialogue.cole_sol.future_business',
    choices: [
      {
        textKey: 'dialogue.cole_sol.future_business.keepInMind',
        next: null,
      },
      {
        textKey: 'dialogue.cole_sol.future_business.ratherNot',
        next: null,
        repGain: -2,
      },
    ],
  },
};
