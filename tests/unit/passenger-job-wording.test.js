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
});
