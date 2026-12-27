import { describe, expect, it } from 'vitest';

import { LOCALES, translatorFor } from '@i18n/index.js';

describe.each(Object.keys(LOCALES))('passenger wording in %s', (lang) => {
  const t = translatorFor(lang);

  // The number is hold space, not people, and it can be 1
  it('never counts hold space as passengers', () => {
    expect(
      t('cargo.manifest.capacitySplit', { cargo: 5, passengers: 1 })
    ).not.toMatch(/1 (?:passengers|Passagiere|passagers|pasajeros)/);
  });

  // Both are shown for passenger jobs, and "delivery" is for goods. English may
  // say a passenger is delivered
  const GOODS_WORD = /delivery|Lieferung|livraison|entrega/i;

  it('says a late job missed its deadline, not that a delivery failed', () => {
    const text = t('station.jobFailed.late', { title: 'X', destination: 'Y' });
    expect(text).not.toMatch(GOODS_WORD);
    expect(text).toContain('Y');
  });

  it('offers the on-time bonus for arriving, not for handing over goods', () => {
    expect(t('jobs.board.onTimeBonus', { percent: 10 })).not.toMatch(
      GOODS_WORD
    );
  });
});
