import { describe, expect, it } from 'vitest';

import { showDialogue } from '@game/game-dialogue.js';
import { setLocale } from '@i18n/index.js';

import { createRealGame } from '../test-utils.js';

/** Each station NPC's greeting and its choices are shown in French */
describe('station NPC dialogue in French', () => {
  const CASES = [
    [
      'kim_tau_ceti',
      'Bienvenue à la station Tau de la Baleine',
      'Parlez-moi des opérations de la station.',
    ],
    [
      'osman_luyten',
      'Encore quelqu’un qui vient faire fortune',
      'Parle-moi du commerce.',
    ],
    [
      'kowalski_alpha_centauri',
      'Encore un vaisseau marchand',
      'Parlez-moi de la gestion de cette station.',
    ],
    [
      'liu_wolf359',
      'Une nouvelle tête à la table',
      'Parle-moi du business du jeu.',
    ],
  ];

  it.each(CASES)('%s greets in French', (npcId, greeting, firstChoice) => {
    const game = createRealGame();
    setLocale('fr');
    const shown = showDialogue(npcId, 'greeting', game);
    expect(shown.text).toContain(greeting);
    expect(shown.choices[0].text).toBe(firstChoice);
  });
});
