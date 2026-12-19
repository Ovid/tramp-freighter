import { describe, it, expect } from 'vitest';

import { setLocale, t } from '@i18n/index.js';
import { outcomeDescription, translateKeyed } from '@i18n/keyed-text.js';

describe('keyed text', () => {
  it('translates a line that quotes another, in the active language', () => {
    const quoted = outcomeDescription('game.negotiation.creditDemand', {
      amount: { key: 'common.credits', params: { amount: 1200 } },
    });
    const line = outcomeDescription('game.negotiation.medicineThenDemand', {
      demand: { key: quoted.descriptionKey, params: quoted.descriptionParams },
    });

    setLocale('fr');

    expect(translateKeyed(line.descriptionKey, line.descriptionParams)).toBe(
      t('game.negotiation.medicineThenDemand', {
        demand: t('game.negotiation.creditDemand', {
          amount: t('common.credits', { amount: 1200 }),
        }),
      })
    );
    expect(line.description).toMatch(/^Pirates acknowledged/);
  });
});
