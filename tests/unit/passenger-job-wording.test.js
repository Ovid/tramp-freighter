import { describe, expect, it } from 'vitest';

import { LOCALES, translatorFor } from '@i18n/index.js';

/**
 * Words that are wrong for a passenger job: `people` counts hold space as
 * passengers, and `goods` is a delivery of goods. English and Chinese may say
 * a passenger is delivered.
 */
const WRONG = {
  de: { people: /1\s?Passagiere/, goods: /Lieferung/i },
  en: { people: /1\s?passengers/, goods: /delivery/i },
  es: { people: /1\s?pasajeros/, goods: /entrega/i },
  fr: { people: /1\s?passagers/, goods: /livraison/i },
  id: { people: /1\s?penumpang/, goods: /kirim|antar/i },
  ja: { people: /1\s?[名人]|乗客[：:]?\s?1/, goods: /配達|納品|配送/ },
  'pt-BR': { people: /1\s?passageiros/, goods: /entrega/i },
  ru: { people: /1\s?пассажир|пассажир\p{L}*:\s?1/iu, goods: /достав/i },
  'zh-Hans': { people: /1\s?[名位个]?乘客/, goods: /交付|交货|送货/ },
};

describe.each(Object.keys(LOCALES))('passenger wording in %s', (lang) => {
  const t = translatorFor(lang);

  // The number is hold space, not people, and it can be 1
  it('never counts hold space as passengers', () => {
    expect(
      t('cargo.manifest.capacitySplit', { cargo: 5, passengers: 1 })
    ).not.toMatch(WRONG[lang].people);
  });

  it('says a late job missed its deadline, not that a delivery failed', () => {
    const text = t('station.jobFailed.late', { title: 'X', destination: 'Y' });
    expect(text).not.toMatch(WRONG[lang].goods);
    expect(text).toContain('Y');
  });

  it('offers the on-time bonus for arriving, not for handing over goods', () => {
    expect(t('jobs.board.onTimeBonus', { percent: 10 })).not.toMatch(
      WRONG[lang].goods
    );
  });
});
