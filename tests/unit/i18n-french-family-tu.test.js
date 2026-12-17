import { IntlMessageFormat } from 'intl-messageformat';
import { describe, expect, it } from 'vitest';

import { ALL_NPCS, FATHER_OKONKWO } from '@game/data/npc-data.js';
import FR from '@i18n/locales/fr/index.js';

/**
 * At the family tier NPC and captain say tu to each other, so no line
 * spoken in a conversation says vous once both registers are tu. Narration
 * (outside « » in a line that quotes speech) keeps the narrator's vous.
 */

// Every other placeholder gets a number: enough to format any message
const AT_FAMILY = new Proxy(
  { register: 'tu', captainRegister: 'tu' },
  {
    has: () => true,
    get: (target, name) => (name in target ? target[name] : 1),
  }
);

// A bare imperative ("Laissez-moi") is vous without saying the word, so any
// verb in -ez counts; the lookahead lists the words in -ez that are not verbs
const VOUS =
  /(?<!\p{L})(?:vous|votre|vos|dites|faites|êtes|(?!(?:chez|assez|nez|Vasquez|Rodriguez)(?!\p{L}))\p{L}+ez)(?!\p{L})/iu;

/**
 * The spoken part: inside « » when the line mixes narration and speech, else
 * all of it. Narrated lines open or close with a quote; « » only in the middle
 * is the speaker quoting a word.
 */
const speech = (text) =>
  /^«|»$/u.test(text.trim())
    ? [...text.matchAll(/«([^»]*)»/gu)].map(([, quoted]) => quoted).join(' ')
    : text;

// An NPC with a family greeting shows these only below family
const BELOW_FAMILY_GREETING =
  /\.greeting\.(?:trusted|friendly|warm|neutral|cold|hostile)$/u;

/** Whether the NPC can show the line at the family tier */
const shownAtFamily = (id, key) =>
  !(BELOW_FAMILY_GREETING.test(key) && `dialogue.${id}.greeting.family` in FR);

describe('French at the family tier', () => {
  it.each(ALL_NPCS.map((npc) => npc.id))('%s never says vous', (id) => {
    const problems = Object.entries(FR)
      .filter(
        ([key]) =>
          (key.startsWith(`dialogue.${id}.`) ||
            key.startsWith(`npc.${id}.tip.`) ||
            (id === FATHER_OKONKWO.id &&
              key.startsWith('game.config.okonkwo.'))) &&
          shownAtFamily(id, key)
      )
      .filter(([, message]) => {
        const text = String(
          new IntlMessageFormat(message, 'fr').format(AT_FAMILY)
        );
        return VOUS.test(speech(text));
      })
      .map(([key]) => key);
    expect(problems).toEqual([]);
  });
});
