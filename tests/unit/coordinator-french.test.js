import { afterEach, describe, expect, it, vi } from 'vitest';

import { ALL_DIALOGUE_TREES } from '@game/data/dialogue-trees.js';
import { setLocale } from '@i18n/index.js';

import { createRealGame } from '../test-utils.js';

describe('Coordinator messages in French', () => {
  afterEach(() => setLocale('en'));

  it('refuses a second jump in French', async () => {
    const game = createRealGame();
    game.setAnimationSystem({ isAnimating: true, playJumpAnimation: vi.fn() });
    setLocale('fr');

    const result = await game.executeJump(1);

    expect(result.reason).toBe('Saut déjà en cours');
  });

  it('warns in French when a dialogue action throws', async () => {
    const game = createRealGame();
    await game.startDialogue('chen_barnards', 'greeting');
    const choice = ALL_DIALOGUE_TREES.chen_barnards?.greeting?.choices[0];
    if (!choice) throw new Error('Wei Chen has no first greeting choice');
    const { action, next } = choice;
    choice.action = () => {
      throw new Error('test action error');
    };
    choice.next = 'greeting';
    vi.spyOn(console, 'error').mockImplementation(() => {});
    setLocale('fr');

    try {
      const result = await game.selectDialogueChoice('chen_barnards', 0);
      expect(result.warning).toBe(
        'Un problème est survenu avec cette demande. Elle n’a peut-être pas abouti.'
      );
    } finally {
      choice.action = action;
      choice.next = next;
    }
  });
});
