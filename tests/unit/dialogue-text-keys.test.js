import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { YUKI_TANAKA_DIALOGUE } from '@game/data/dialogue/tanaka-dialogue.js';
import { selectChoice, showDialogue } from '@game/game-dialogue.js';
import { setLocale } from '@i18n/index.js';

import { createRealGame } from '../test-utils.js';

/**
 * A dialogue choice or node holds a message key; it is shown in the active
 * language, and its rep-gain claim is the English text, so a claim made in
 * one language (or saved by 6.x) still counts in another.
 */
const NPC = 'tanaka_barnards';
const NODE = 'about_work';
const KEYED = { textKey: 'common.cancel', next: null, repGain: 1 };

describe('dialogue text keys', () => {
  let game;
  const node = YUKI_TANAKA_DIALOGUE[NODE];

  beforeEach(() => {
    game = createRealGame();
    node.choices.unshift(KEYED);
  });
  afterEach(() => {
    node.choices.shift();
  });

  const rep = () => game.npcManager.ensureNPCState(NPC).rep;
  const choose = () => {
    showDialogue(NPC, NODE, game);
    selectChoice(NPC, 0, game);
    game.clearDialogueState();
  };

  it('shows a keyed choice in the active language', () => {
    expect(showDialogue(NPC, NODE, game).choices[0].text).toBe('Cancel');
    setLocale('fr');
    expect(showDialogue(NPC, NODE, game).choices[0].text).toBe('Annuler');
  });

  it('refuses a gain claimed in English after a switch to French', () => {
    choose();
    const afterFirst = rep();
    setLocale('fr');
    choose();
    expect(rep()).toBe(afterFirst);
  });

  it("honours a 6.x save's claim on the English text", () => {
    game.claimNPCRepGain(NPC, `${NODE}:Cancel`);
    const before = rep();
    choose();
    expect(rep()).toBe(before);
  });

  it('shows a keyed node in the active language', () => {
    const saved = { text: node.text, textKey: node.textKey };
    node.textKey = 'common.cancel';
    delete node.text;
    try {
      setLocale('fr');
      expect(showDialogue(NPC, NODE, game).text).toBe('Annuler');
    } finally {
      Object.assign(node, saved);
      for (const [k, v] of Object.entries(saved)) {
        if (v === undefined) delete node[k];
      }
    }
  });
});
