/**
 * @fileoverview Father Okonkwo Dialogue Tree
 *
 * Station chaplain and medic who serves travelers' spiritual and physical needs.
 * Uses warm speech with educated vocabulary and religious metaphors.
 *
 * @module dialogue/father-okonkwo
 */

import { REPUTATION_BOUNDS } from '@game/constants/npcs.js';
import { t } from '@i18n/index.js';

/**
 * Father Okonkwo Dialogue Tree - Chaplain at Ross 154
 *
 * Station chaplain and medic who serves travelers' spiritual and physical needs.
 * Uses warm speech with educated vocabulary and religious metaphors.
 *
 * Dialogue Flow:
 * - greeting → faith_talk → (agree | skeptical) → greeting
 * - greeting → help (WARM_MIN tier) → help_details → greeting
 * - greeting → region_talk → greeting
 */
/** @type {Record<string, import('@game/game-dialogue.js').DialogueNode>} */
export const FATHER_OKONKWO_DIALOGUE = {
  greeting: {
    text: (rep, context) => {
      // He starts out warm to strangers, who can't be welcomed back
      const welcomeBack = context?.metBefore !== false;
      if (rep >= REPUTATION_BOUNDS.FRIENDLY_MIN) {
        return t('dialogue.okonkwo_ross154.greeting.friendly');
      } else if (rep >= REPUTATION_BOUNDS.WARM_MIN && welcomeBack) {
        return t('dialogue.okonkwo_ross154.greeting.warm');
      } else if (rep >= REPUTATION_BOUNDS.NEUTRAL_MIN) {
        return t('dialogue.okonkwo_ross154.greeting.neutral');
      } else if (rep >= REPUTATION_BOUNDS.COLD_MIN) {
        return t('dialogue.okonkwo_ross154.greeting.cold');
      } else {
        return t('dialogue.okonkwo_ross154.greeting.hostile');
      }
    },
    choices: [
      {
        textKey: 'dialogue.okonkwo_ross154.greeting.askFaith',
        next: 'faith_talk',
      },
      {
        textKey: 'dialogue.okonkwo_ross154.greeting.askHelp',
        next: 'help',
        condition: (rep) => rep >= REPUTATION_BOUNDS.WARM_MIN,
      },
      {
        textKey: 'dialogue.region.ask',
        next: 'region_talk',
      },
      {
        textKey: 'dialogue.okonkwo_ross154.greeting.leave',
        next: null,
      },
    ],
  },

  region_talk: {
    textKey: 'dialogue.okonkwo_ross154.region_talk',
    choices: [{ textKey: 'dialogue.region.back', next: 'greeting' }],
  },

  faith_talk: {
    textKey: 'dialogue.okonkwo_ross154.faith_talk',
    choices: [
      {
        textKey: 'dialogue.okonkwo_ross154.faith_talk.beautiful',
        next: 'agree',
        repGain: 3,
      },
      {
        textKey: 'dialogue.okonkwo_ross154.faith_talk.instruments',
        next: 'skeptical',
        repGain: -1,
      },
      {
        textKey: 'dialogue.okonkwo_ross154.faith_talk.think',
        next: 'greeting',
        repGain: 1,
      },
    ],
  },

  agree: {
    textKey: 'dialogue.okonkwo_ross154.agree',
    choices: [
      {
        textKey: 'dialogue.okonkwo_ross154.agree.thanks',
        next: 'greeting',
        repGain: 2,
      },
      {
        textKey: 'dialogue.okonkwo_ross154.agree.gift',
        next: 'greeting',
        repGain: 1,
      },
    ],
  },

  skeptical: {
    textKey: 'dialogue.okonkwo_ross154.skeptical',
    choices: [
      {
        textKey: 'dialogue.okonkwo_ross154.skeptical.maybeRight',
        next: 'greeting',
        repGain: 2,
      },
      {
        textKey: 'dialogue.okonkwo_ross154.skeptical.ownWay',
        next: 'greeting',
      },
    ],
  },

  help: {
    textKey: 'dialogue.okonkwo_ross154.help',
    choices: [
      {
        textKey: 'dialogue.okonkwo_ross154.help.whatHelp',
        next: 'help_details',
        repGain: 1,
      },
      {
        textKey: 'dialogue.okonkwo_ross154.help.knowing',
        next: 'greeting',
        repGain: 2,
      },
    ],
  },

  help_details: {
    textKey: 'dialogue.okonkwo_ross154.help_details',
    flags: ['okonkwo_help_offered'],
    choices: [
      {
        textKey: 'dialogue.okonkwo_ross154.help_details.meansMore',
        next: 'greeting',
        repGain: 3,
      },
      {
        textKey: 'dialogue.okonkwo_ross154.help_details.remember',
        next: 'greeting',
        repGain: 2,
      },
    ],
  },
};
