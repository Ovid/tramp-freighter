import { describe, expect, it } from 'vitest';

import EN from '@i18n/locales/en/index.js';

import { TRANSLATIONS } from '../translations.js';

/**
 * A player finds a system by the name the starmap gives it in their language,
 * so prose must not use an English name the map translates.
 */

// Translations have only the curly apostrophe, English star names the straight
const names = (text, english) => text.replaceAll('’', "'").includes(english);

describe.each(Object.entries(TRANSLATIONS))('%s messages', (_, catalog) => {
  const renamed = Object.keys(catalog)
    .filter((key) => key.startsWith('star.') && catalog[key] !== EN[key])
    .map((key) => EN[key]);
  const prose = Object.entries(catalog).filter(
    ([key]) => !key.startsWith('star.')
  );

  it('finds an English name written with a curly apostrophe', () => {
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
