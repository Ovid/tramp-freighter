/**
 * @fileoverview Wei Chen Dialogue Tree
 *
 * A former ship captain who lost her ship in a bad deal. Cautiously optimistic
 * but slow to trust. Uses casual speech with simple vocabulary and drops articles.
 *
 * @module dialogue/wei-chen
 */

import {
  ENDGAME_CONFIG,
  REPUTATION_BOUNDS,
  TANAKA_SUPPLY_CONFIG,
} from '@game/constants.js';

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
 */
// Both ways through the story end here. Sharing the texts means their
// repGain is paid once, whichever way the player came
const AFTER_THE_STORY_CHOICES = [
  {
    text: 'Any advice for me?',
    next: 'wei_advice',
    repGain: 2,
  },
  {
    text: 'Thanks for sharing that with me.',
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
        baseText =
          'Hey there, friend! Good to see you again. Ship treating you well?';
      } else if (rep >= REPUTATION_BOUNDS.WARM_MIN) {
        baseText = "Oh, it's you. How's business? Ship holding together?";
      } else if (rep >= REPUTATION_BOUNDS.NEUTRAL_MIN) {
        baseText = 'Another trader. Docking fees paid? Good. What you need?';
      } else if (rep >= REPUTATION_BOUNDS.COLD_MIN) {
        baseText = 'You again. Keep your business quick. Got work to do.';
      } else {
        baseText = "Don't want trouble. State your business and move along.";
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
        text: "Just making conversation. How's work?",
        next: 'small_talk',
      },
      {
        text: 'Any dock worker tips for me?',
        next: 'ask_tip',
        condition: (rep, context) => {
          // Check both reputation requirement and tip availability
          if (rep < REPUTATION_BOUNDS.WARM_MIN) return false;
          return context.canGetTip.available;
        },
      },
      {
        text: 'Tell me about yourself.',
        next: 'backstory',
        condition: (rep) => rep >= REPUTATION_BOUNDS.FRIENDLY_MIN,
      },
      {
        text: 'I understand the risks of bad deals.',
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
        text: 'Any advice for staying out of trouble with authorities?',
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
        text: 'I try to help people when I can.',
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
        text: '"What\'s the deal with Bore Station 7?"',
        next: 'station_gossip',
        condition: (_rep, context) =>
          context && !context.narrativeFlags?.tanaka_met,
      },
      {
        text: '"Know anything about Tanaka?"',
        next: 'tanaka_gossip',
        condition: (_rep, context) => {
          if (!context || !context.narrativeFlags?.tanaka_met) return false;
          return context.getQuestStage('tanaka') === 0;
        },
      },
      {
        text: '"How\'s Tanaka doing these days?"',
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
        text: 'Nothing right now. Take care.',
        next: null,
      },
    ],
  },

  small_talk: {
    text: "Work's work. Docks don't run themselves. Ships come, ships go. Some captains know what they're doing, others... well, you learn to spot the difference.",
    choices: [
      {
        text: 'Sounds boring.',
        next: 'boring_response',
        repGain: -2,
      },
      {
        text: 'Honest work is good work.',
        next: 'honest_work',
        repGain: 3,
      },
      {
        text: 'I should let you get back to it.',
        next: 'greeting',
      },
    ],
  },

  boring_response: {
    text: "Boring? Maybe to you. But every ship that docks safe, every cargo load that gets where it's going... that matters. Not everything has to be exciting to be important.",
    choices: [
      {
        text: "You're right. I didn't mean to sound dismissive.",
        next: 'greeting',
        repGain: 2,
      },
      {
        text: 'If you say so.',
        next: 'greeting',
      },
    ],
  },

  honest_work: {
    text: "Exactly. Used to think excitement was everything. Adventure, risk, big scores... learned better. Steady work, steady pay, steady ground under your feet. That's worth something.",
    choices: [
      // Same text twice, so the repGain (keyed on text) is paid once. At
      // Friendly her greeting already offers the backstory, so she tells it
      {
        text: "Sounds like there's a story there.",
        next: 'honest_work_story',
        condition: (rep) => rep < REPUTATION_BOUNDS.FRIENDLY_MIN,
        repGain: 1,
      },
      {
        text: "Sounds like there's a story there.",
        next: 'backstory',
        condition: (rep) => rep >= REPUTATION_BOUNDS.FRIENDLY_MIN,
        repGain: 1,
      },
      {
        text: 'Wise words. Thanks for the chat.',
        next: 'greeting',
      },
    ],
  },

  honest_work_story: {
    text: 'Wei Chen gives you a long look. "Maybe there is. Ask me again when I know you better."',
    choices: [
      {
        text: "Fair enough. I'll hold you to that.",
        next: 'greeting',
      },
    ],
  },

  backstory: {
    text: (rep) => {
      if (rep >= REPUTATION_BOUNDS.TRUSTED_MIN) {
        return "Since you asked... used to captain my own ship. The 'Lucky Strike.' Thought I was smart, taking risks others wouldn't. One bad deal with the wrong people, and... well, now I work the docks. Ship's gone, crew scattered. But I'm still here.";
      } else {
        return "Had my own ship once. Took a bad deal, trusted the wrong people. Lost everything. But that's ancient history now. Docks are good to me.";
      }
    },
    flags: ['chen_backstory_1'],
    choices: [
      {
        text: "I'm sorry that happened to you.",
        next: 'backstory_2',
        repGain: 3,
      },
      {
        text: 'What kind of bad deal?',
        next: 'bad_deal',
        repGain: 1,
      },
      {
        text: 'We all make mistakes.',
        next: 'greeting',
        repGain: 1,
      },
    ],
  },

  backstory_2: {
    text: "Appreciate that. Point is, learned my lesson. These days I help other captains avoid the same mistakes. See a lot of young hotshots come through here, think they know everything. Try to give them good advice when they'll listen.",
    flags: ['chen_backstory_2'],
    choices: AFTER_THE_STORY_CHOICES,
  },

  bad_deal: {
    text: "That deal? Cargo run for a broker who swore the papers were clean. They weren't. Customs impounded the ship, and the broker vanished with everything I'd put up. Point is, learned my lesson. These days I help other captains avoid the same mistakes.",
    flags: ['chen_backstory_2'],
    choices: AFTER_THE_STORY_CHOICES,
  },

  wei_advice: {
    text: "Two things. Know who you're dealing with before you shake on it - ask around, check their record. And never stake everything on one run. Keep enough back that a bad deal stings instead of sinks you. Wish someone had told me.",
    choices: [
      {
        text: "I'll remember that.",
        next: 'greeting',
      },
    ],
  },

  ask_tip: {
    text: "Dock worker tip? Sure. Been working these docks for years - learned a few things about keeping cargo and ships safe. Here's something that might help you out there...",
    flags: ['chen_tip_requested'],
    choices: [
      {
        text: "That's really helpful. Thanks!",
        next: 'greeting',
        repGain: 2,
      },
      {
        text: 'Good to know. I appreciate it.',
        next: 'greeting',
        repGain: 1,
      },
    ],
  },

  bad_deal_sympathy: {
    text: "Yeah... I can see it in your eyes. You've made some hard choices, haven't you? The sector doesn't always give you clean options. Sometimes you do what you have to do to survive. I get that.",
    flags: ['chen_bad_deal_sympathy'],
    choices: [
      {
        text: 'Exactly. Sometimes there are no good choices.',
        next: 'greeting',
        repGain: 3,
      },
      {
        text: 'I try to do better when I can.',
        next: 'greeting',
        repGain: 2,
      },
      {
        text: 'Survival comes first.',
        next: 'greeting',
        repGain: 1,
      },
    ],
  },

  authority_advice: {
    text: "Authorities giving you trouble? Look, I've seen plenty of captains get sideways with the law. Best advice? Keep your head down, pay your fines, and don't give them more reasons to notice you. Time heals most grudges if you let it.",
    flags: ['chen_authority_advice'],
    choices: [
      {
        text: 'Good advice. I appreciate the warning.',
        next: 'greeting',
        repGain: 2,
      },
      {
        text: 'Sometimes they make it hard to stay clean.',
        next: 'greeting',
        repGain: 1,
      },
    ],
  },

  good_karma_response: {
    text: "That's good to hear. Sector needs more people like that. Too many captains only look out for themselves. When you help others, word gets around. Makes a difference in how people see you.",
    flags: ['chen_good_karma_response'],
    choices: [
      {
        text: 'We all need to look out for each other.',
        next: 'greeting',
        repGain: 3,
      },
      {
        text: 'It feels like the right thing to do.',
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
        return '"Engineer works in the back bay. Tanaka. Keeps to herself mostly. Does something with drive systems — way over my head." She glances toward the engineering section. "You\'ve been around enough, she might actually talk to you. Worth checking in next time you dock."';
      }
      return '"Engineer works in the back bay. Tanaka. Keeps to herself mostly. Does something with drive systems — way over my head." She shrugs. "Doesn\'t talk to just anyone though. Wants to see you\'ve actually been around the network before she\'ll give you the time of day. Can\'t blame her."';
    },
    choices: [
      {
        text: '"I\'ll keep that in mind."',
        next: 'greeting',
      },
      {
        text: '"What kind of drive systems?"',
        next: 'drive_systems',
      },
    ],
  },

  drive_systems: {
    text: '"Couldn\'t tell you." Wei Chen shrugs. "Heard her muttering about range once. Getting a ship further than it has any business going. Ask her yourself, if she\'ll talk to you."',
    choices: [
      {
        text: '"Maybe I will."',
        next: 'greeting',
      },
    ],
  },

  tanaka_gossip: {
    text: `"She's always short on supplies for her research. Electronics, medicine — that kind of thing. Bring her ${TANAKA_SUPPLY_CONFIG.QUANTITY} units of either and she'll notice." Wei Chen lowers her voice. "Not the type to ask for help, but she won't turn it down."`,
    choices: [
      {
        text: '"Good to know. Thanks."',
        next: 'greeting',
      },
      {
        text: `"${TANAKA_SUPPLY_CONFIG.QUANTITY} units? I can manage that."`,
        next: 'greeting',
      },
    ],
  },

  tanaka_progress: {
    text: "\"Tanaka's been mentioning your name. She's warming up, but she's careful. Keep bringing her research supplies — electronics or medicine. She notices, even if she doesn't say it.\"",
    choices: [
      {
        text: '"I\'ll keep at it."',
        next: 'greeting',
      },
      {
        text: '"Thanks for the heads up."',
        next: 'greeting',
      },
    ],
  },
};
