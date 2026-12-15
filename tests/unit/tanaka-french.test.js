import { describe, expect, it } from 'vitest';

import {
  getFactionAttitudeModifier,
  getKarmaFirstImpression,
} from '@game/data/dialogue/faction-karma-conditions.js';
import { showDialogue } from '@game/game-dialogue.js';
import { setLocale } from '@i18n/index.js';

import { createRealGame } from '../test-utils.js';

describe('Tanaka dialogue in French', () => {
  it('Yuki Tanaka greets in French', () => {
    const game = createRealGame();
    setLocale('fr');
    const display = showDialogue('tanaka_barnards', 'about_work', game);
    expect(display.text).toContain('Je conçois des systèmes de propulsion.');
    expect(display.choices[0].text).toContain('Jusqu’où');
  });

  it('formats the Pavonis credits the French way', () => {
    const game = createRealGame();
    setLocale('fr');
    const { text } = showDialogue('tanaka_barnards', 'mission_5_offer', game);
    expect(text).toMatch(/150\s000 crédits/);
  });

  it('Yumi Tanaka greets in French', () => {
    const game = createRealGame();
    setLocale('fr');
    const display = showDialogue('yumi_delta_pavonis', 'greeting', game);
    expect(display.text).toContain('T’es encore là');
    expect(display.choices.at(-1).text).toContain('Au revoir.');
  });

  it('karma and faction asides are in French', () => {
    setLocale('fr');
    expect(getKarmaFirstImpression(100, 'lawful')).toBe(
      ' Vous avez l’air honnête.'
    );
    expect(
      getFactionAttitudeModifier('traders', {
        karma: 0,
        factionReps: { traders: 100 },
      })
    ).toBe(' Notre cause n’a pas de meilleur soutien que vous.');
  });

  it('asides follow the speaker: tu for an NPC who says tu', () => {
    setLocale('fr');
    expect(getKarmaFirstImpression(100, 'lawful', 'tu')).toBe(
      ' Tu as l’air honnête.'
    );
    expect(
      getFactionAttitudeModifier(
        'traders',
        { karma: 0, factionReps: { traders: 100 } },
        'tu'
      )
    ).toBe(' Notre cause n’a pas de meilleur soutien que toi.');
    // English has one form
    setLocale('en');
    expect(getKarmaFirstImpression(100, 'lawful', 'tu')).toBe(
      getKarmaFirstImpression(100, 'lawful')
    );
  });
});
