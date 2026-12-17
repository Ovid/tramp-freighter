import { beforeEach, describe, expect, it } from 'vitest';

import { showDialogue } from '@game/game-dialogue.js';
import { setLocale } from '@i18n/index.js';

import { createRealGame } from '../test-utils.js';

/** Cole, Okonkwo and Vasquez speak French when the game is in French */
describe('Cole, Okonkwo and Vasquez in French', () => {
  let game;

  beforeEach(() => {
    game = createRealGame();
    setLocale('fr');
  });

  it('Marcus Cole greets in French', () => {
    const shown = showDialogue('cole_sol', 'greeting', game);
    expect(shown.text).toContain('Votre dette reste impayée.');
    expect(shown.choices.map((c) => c.text)).toContain('À propos de ma dette…');
  });

  it('Father Okonkwo greets in French', () => {
    const shown = showDialogue('okonkwo_ross154', 'greeting', game);
    expect(shown.text).toContain('Vous voilà de retour, mon enfant.');
    expect(shown.choices.map((c) => c.text)).toContain(
      'Parlez-moi de votre foi.'
    );
  });

  it('Captain Vasquez greets in French', () => {
    const shown = showDialogue('vasquez_epsilon', 'greeting', game);
    expect(shown.text).toContain('Moi, c’est Vasquez');
    expect(shown.choices.map((c) => c.text)).toContain(
      'Parlez-moi du commerce dans ce secteur.'
    );
  });
});
