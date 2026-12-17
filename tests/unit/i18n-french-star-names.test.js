import { describe, expect, it } from 'vitest';

import EN from '@i18n/locales/en/index.js';
import FR from '@i18n/locales/fr/index.js';

/**
 * A French player finds a system by the name the French starmap gives it,
 * so French prose must not use an English name the map translates.
 */
describe('French messages', () => {
  const renamed = Object.keys(FR)
    .filter((key) => key.startsWith('star.') && FR[key] !== EN[key])
    .map((key) => EN[key]);
  const prose = Object.entries(FR).filter(([key]) => !key.startsWith('star.'));

  // French text has only the curly apostrophe, English star names the straight
  const names = (text, english) => text.replaceAll('’', "'").includes(english);

  it('finds an English name written with a French apostrophe', () => {
    expect(renamed).toContain("Barnard's Star");
    expect(names('Cap sur Barnard’s Star.', "Barnard's Star")).toBe(true);
  });

  it.each(renamed)('never name %s in English', (english) => {
    const offending = prose
      .filter(([, text]) => names(text, english))
      .map(([key]) => key);
    expect(offending).toEqual([]);
  });
});
