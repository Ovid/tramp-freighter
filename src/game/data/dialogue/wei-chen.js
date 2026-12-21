/**
 * @fileoverview Wei Chen Dialogue Tree
 *
 * A former ship captain who lost her ship in a bad deal. Cautiously optimistic
 * but slow to trust. Uses casual speech with simple vocabulary and drops articles.
 *
 * @module dialogue/wei-chen
 */

import { TANAKA_SUPPLY_CONFIG } from '@game/constants/missions.js';
import { ENDGAME_CONFIG } from '@game/constants/narrative.js';
import { REPUTATION_BOUNDS } from '@game/constants/npcs.js';
import { t } from '@i18n/index.js';

import {
  getFactionAttitudeModifier,
  getKarmaFirstImpression,
  hasBadKarma,
  hasFactionRep,
  hasGoodKarma,
  isWantedByAuthorities,
} from './faction-karma-conditions.js';

/**
 * Wei Chen Dialogue Tree - Dock Worker at Barnard's Star
 *
 * A former ship captain who lost her ship in a bad deal. Cautiously optimistic
 * but slow to trust. Uses casual speech with simple vocabulary and drops articles.
 *
 * Dialogue Flow:
 * - greeting → small_talk → (boring_response | honest_work) → greeting
 * - greeting → backstory (FRIENDLY_MIN tier) → (backstory_2 | bad_deal) → greeting
 * - honest_work → backstory at FRIENDLY_MIN tier, honest_work_story below it
 * - greeting → region_talk → greeting
 */
// Both ways through the story end here. Sharing the texts means their
// repGain is paid once, whichever way the player came
/** @type {import('@game/game-dialogue.js').DialogueChoice[]} */
const AFTER_THE_STORY_CHOICES = [
  {
    textKey: 'dialogue.chen_barnards.afterStory.advice',
    next: 'wei_advice',
    repGain: 2,
  },
  {
    textKey: 'dialogue.chen_barnards.afterStory.thanks',
    next: 'greeting',
    repGain: 2,
  },
];

/** @type {Record<string, import('@game/game-dialogue.js').DialogueNode>} */
export const WEI_CHEN_DIALOGUE = {
  greeting: {
    text: (rep, context) => {
      let baseText;
      if (rep >= REPUTATION_BOUNDS.FRIENDLY_MIN) {
        baseText = t('dialogue.chen_barnards.greeting.friendly');
      } else if (rep >= REPUTATION_BOUNDS.WARM_MIN) {
        baseText = t('dialogue.chen_barnards.greeting.warm');
      } else if (rep >= REPUTATION_BOUNDS.NEUTRAL_MIN) {
        baseText = t('dialogue.chen_barnards.greeting.neutral');
      } else if (rep >= REPUTATION_BOUNDS.COLD_MIN) {
        baseText = t('dialogue.chen_barnards.greeting.cold');
      } else {
        baseText = t('dialogue.chen_barnards.greeting.hostile');
      }

      // Add karma-based first impression for new encounters
      if (context && rep < REPUTATION_BOUNDS.WARM_MIN && !context.metBefore) {
        const karmaModifier = getKarmaFirstImpression(context.karma, 'neutral');
        baseText += karmaModifier;
      }

      // Add faction attitude modifier if player has strong civilian reputation
      if (context && hasFactionRep('civilians', 50, context)) {
        baseText += getFactionAttitudeModifier('civilians', context);
      }

      return baseText;
    },
    choices: [
      {
        textKey: 'dialogue.chen_barnards.greeting.smallTalk',
        next: 'small_talk',
      },
      {
        textKey: 'dialogue.chen_barnards.greeting.askTip',
        next: 'ask_tip',
        condition: (rep, context) => {
          // Check both reputation requirement and tip availability
          if (rep < REPUTATION_BOUNDS.WARM_MIN) return false;
          return context.canGetTip.available;
        },
      },
      {
        textKey: 'dialogue.chen_barnards.greeting.aboutYou',
        next: 'backstory',
        condition: (rep) => rep >= REPUTATION_BOUNDS.FRIENDLY_MIN,
      },
      {
        textKey: 'dialogue.chen_barnards.greeting.badDeals',
        next: 'bad_deal_sympathy',
        condition: (rep, context) => {
          // Only available if player has bad karma (suggesting they've made questionable choices)
          // and at least neutral reputation with Wei Chen
          return (
            rep >= REPUTATION_BOUNDS.NEUTRAL_MIN &&
            context &&
            hasBadKarma(context)
          );
        },
      },
      {
        textKey: 'dialogue.chen_barnards.greeting.authorities',
        next: 'authority_advice',
        condition: (rep, context) => {
          // Only available if player is wanted by authorities and has warm+ reputation
          return (
            rep >= REPUTATION_BOUNDS.WARM_MIN &&
            context &&
            isWantedByAuthorities(context)
          );
        },
      },
      {
        textKey: 'dialogue.chen_barnards.greeting.helpPeople',
        next: 'good_karma_response',
        condition: (rep, context) => {
          // Only available if player has good karma and neutral+ reputation
          return (
            rep >= REPUTATION_BOUNDS.NEUTRAL_MIN &&
            context &&
            hasGoodKarma(context)
          );
        },
      },
      {
        textKey: 'dialogue.chen_barnards.greeting.boreStation',
        next: 'station_gossip',
        condition: (_rep, context) =>
          context && !context.narrativeFlags?.tanaka_met,
      },
      {
        textKey: 'dialogue.chen_barnards.greeting.tanakaGossip',
        next: 'tanaka_gossip',
        condition: (_rep, context) => {
          if (!context || !context.narrativeFlags?.tanaka_met) return false;
          return context.getQuestStage('tanaka') === 0;
        },
      },
      {
        textKey: 'dialogue.chen_barnards.greeting.tanakaProgress',
        next: 'tanaka_progress',
        condition: (_rep, context) => {
          if (!context || !context.narrativeFlags?.tanaka_met) return false;
          const stage = context.getQuestStage('tanaka');
          if (stage < 1 || stage >= 5) return false;
          const nextStage = stage + 1;
          return !context.canStartQuestStage('tanaka', nextStage);
        },
      },
      {
        textKey: 'dialogue.region.ask',
        next: 'region_talk',
      },
      {
        textKey: 'dialogue.chen_barnards.greeting.leave',
        next: null,
      },
    ],
  },

  region_talk: {
    textKey: 'dialogue.chen_barnards.region_talk',
    choices: [{ textKey: 'dialogue.region.back', next: 'greeting' }],
  },

  small_talk: {
    textKey: 'dialogue.chen_barnards.small_talk',
    choices: [
      {
        textKey: 'dialogue.chen_barnards.small_talk.boring',
        next: 'boring_response',
        repGain: -2,
      },
      {
        textKey: 'dialogue.chen_barnards.small_talk.honest',
        next: 'honest_work',
        repGain: 3,
      },
      {
        textKey: 'dialogue.chen_barnards.small_talk.getBack',
        next: 'greeting',
      },
    ],
  },

  boring_response: {
    textKey: 'dialogue.chen_barnards.boring_response',
    choices: [
      {
        textKey: 'dialogue.chen_barnards.boring_response.sorry',
        next: 'greeting',
        repGain: 2,
      },
      {
        textKey: 'dialogue.chen_barnards.boring_response.ifYouSay',
        next: 'greeting',
      },
    ],
  },

  honest_work: {
    textKey: 'dialogue.chen_barnards.honest_work',
    choices: [
      // Same text twice, so the repGain (keyed on text) is paid once. At
      // Friendly her greeting already offers the backstory, so she tells it
      {
        textKey: 'dialogue.chen_barnards.honest_work.story',
        next: 'honest_work_story',
        condition: (rep) => rep < REPUTATION_BOUNDS.FRIENDLY_MIN,
        repGain: 1,
      },
      {
        textKey: 'dialogue.chen_barnards.honest_work.story',
        next: 'backstory',
        condition: (rep) => rep >= REPUTATION_BOUNDS.FRIENDLY_MIN,
        repGain: 1,
      },
      {
        textKey: 'dialogue.chen_barnards.honest_work.wise',
        next: 'greeting',
      },
    ],
  },

  honest_work_story: {
    textKey: 'dialogue.chen_barnards.honest_work_story',
    choices: [
      {
        textKey: 'dialogue.chen_barnards.honest_work_story.holdYou',
        next: 'greeting',
      },
    ],
  },

  backstory: {
    text: (rep) => {
      if (rep >= REPUTATION_BOUNDS.TRUSTED_MIN) {
        return t('dialogue.chen_barnards.backstory.trusted');
      } else {
        return t('dialogue.chen_barnards.backstory.other');
      }
    },
    flags: ['chen_backstory_1'],
    choices: [
      {
        textKey: 'dialogue.chen_barnards.backstory.sorry',
        next: 'backstory_2',
        repGain: 3,
      },
      {
        textKey: 'dialogue.chen_barnards.backstory.whatDeal',
        next: 'bad_deal',
        repGain: 1,
      },
      {
        textKey: 'dialogue.chen_barnards.backstory.mistakes',
        next: 'greeting',
        repGain: 1,
      },
    ],
  },

  backstory_2: {
    textKey: 'dialogue.chen_barnards.backstory_2',
    flags: ['chen_backstory_2'],
    choices: AFTER_THE_STORY_CHOICES,
  },

  bad_deal: {
    textKey: 'dialogue.chen_barnards.bad_deal',
    flags: ['chen_backstory_2'],
    choices: AFTER_THE_STORY_CHOICES,
  },

  wei_advice: {
    textKey: 'dialogue.chen_barnards.wei_advice',
    choices: [
      {
        textKey: 'dialogue.chen_barnards.wei_advice.remember',
        next: 'greeting',
      },
    ],
  },

  ask_tip: {
    textKey: 'dialogue.chen_barnards.ask_tip',
    flags: ['chen_tip_requested'],
    choices: [
      {
        textKey: 'dialogue.chen_barnards.ask_tip.helpful',
        next: 'greeting',
        repGain: 2,
      },
      {
        textKey: 'dialogue.chen_barnards.ask_tip.appreciate',
        next: 'greeting',
        repGain: 1,
      },
    ],
  },

  bad_deal_sympathy: {
    textKey: 'dialogue.chen_barnards.bad_deal_sympathy',
    flags: ['chen_bad_deal_sympathy'],
    choices: [
      {
        textKey: 'dialogue.chen_barnards.bad_deal_sympathy.noGoodChoices',
        next: 'greeting',
        repGain: 3,
      },
      {
        textKey: 'dialogue.chen_barnards.bad_deal_sympathy.doBetter',
        next: 'greeting',
        repGain: 2,
      },
      {
        textKey: 'dialogue.chen_barnards.bad_deal_sympathy.survival',
        next: 'greeting',
        repGain: 1,
      },
    ],
  },

  authority_advice: {
    textKey: 'dialogue.chen_barnards.authority_advice',
    flags: ['chen_authority_advice'],
    choices: [
      {
        textKey: 'dialogue.chen_barnards.authority_advice.goodAdvice',
        next: 'greeting',
        repGain: 2,
      },
      {
        textKey: 'dialogue.chen_barnards.authority_advice.hardToStayClean',
        next: 'greeting',
        repGain: 1,
      },
    ],
  },

  good_karma_response: {
    textKey: 'dialogue.chen_barnards.good_karma_response',
    flags: ['chen_good_karma_response'],
    choices: [
      {
        textKey: 'dialogue.chen_barnards.good_karma_response.lookOut',
        next: 'greeting',
        repGain: 3,
      },
      {
        textKey: 'dialogue.chen_barnards.good_karma_response.rightThing',
        next: 'greeting',
        repGain: 2,
      },
    ],
  },

  station_gossip: {
    text: (_rep, context) => {
      if (
        context &&
        context.systemsVisited >= ENDGAME_CONFIG.TANAKA_UNLOCK_SYSTEMS_VISITED
      ) {
        return t('dialogue.chen_barnards.station_gossip.ready');
      }
      return t('dialogue.chen_barnards.station_gossip.notYet');
    },
    choices: [
      {
        textKey: 'dialogue.chen_barnards.station_gossip.keepInMind',
        next: 'greeting',
      },
      {
        textKey: 'dialogue.chen_barnards.station_gossip.driveSystems',
        next: 'drive_systems',
      },
    ],
  },

  drive_systems: {
    textKey: 'dialogue.chen_barnards.drive_systems',
    choices: [
      {
        textKey: 'dialogue.chen_barnards.drive_systems.maybe',
        next: 'greeting',
      },
    ],
  },

  tanaka_gossip: {
    text: () =>
      t('dialogue.chen_barnards.tanaka_gossip', {
        quantity: TANAKA_SUPPLY_CONFIG.QUANTITY,
      }),
    choices: [
      {
        textKey: 'dialogue.chen_barnards.tanaka_gossip.thanks',
        next: 'greeting',
      },
      {
        // Choice text takes no parameters, so the catalog spells out
        // TANAKA_SUPPLY_CONFIG.QUANTITY; a test holds the two together
        textKey: 'dialogue.chen_barnards.tanaka_gossip.canManage',
        next: 'greeting',
      },
    ],
  },

  tanaka_progress: {
    textKey: 'dialogue.chen_barnards.tanaka_progress',
    choices: [
      {
        textKey: 'dialogue.chen_barnards.tanaka_progress.keepAt',
        next: 'greeting',
      },
      {
        textKey: 'dialogue.chen_barnards.tanaka_progress.headsUp',
        next: 'greeting',
      },
    ],
  },
};
