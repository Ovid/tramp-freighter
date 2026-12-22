import { LOCALES } from '@i18n/index.js';

/**
 * Every catalog but English, by language code, so a test over them covers a
 * new language as soon as it is in LOCALES.
 * @type {Record<string, Record<string, string>>}
 */
export const TRANSLATIONS = Object.fromEntries(
  await Promise.all(
    Object.keys(LOCALES)
      .filter((code) => code !== 'en')
      .map(async (code) => [
        code,
        (await import(`../src/i18n/locales/${code}/index.js`)).default,
      ])
  )
);
