import { describe, expect, it } from 'vitest';

import { REPUTATION_BOUNDS } from '@game/constants/npcs.js';
import { showDialogue } from '@game/game-dialogue.js';
import { setLocale } from '@i18n/index.js';

import { createRealGame } from '../test-utils.js';

/**
 * An NPC who says vous to the captain says tu once the captain is family,
 * and the captain answers in kind: the whole conversation switches together.
 */
describe('how an NPC addresses the captain in French', () => {
  const greet = (rep) => {
    const game = createRealGame();
    setLocale('fr');
    game.modifyRepRaw('kowalski_alpha_centauri', rep, 'test');
    return showDialogue('kowalski_alpha_centauri', 'greeting', game);
  };

  it('is vous below family', () => {
    const shown = greet(REPUTATION_BOUNDS.TRUSTED_MIN);
    expect(shown.text).toContain('Content de vous revoir');
    expect(shown.choices[0].text).toBe(
      'Parlez-moi de la gestion de cette station.'
    );
  });

  it('is tu at family, from both sides', () => {
    const shown = greet(REPUTATION_BOUNDS.FAMILY_MIN);
    expect(shown.text).toContain('Tiens, regarde qui revoilà');
    expect(shown.choices[0].text).toBe(
      'Parle-moi de la gestion de cette station.'
    );
  });
});
