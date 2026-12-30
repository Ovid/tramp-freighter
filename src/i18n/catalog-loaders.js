/** @fileoverview Downloads the translations. */

/** @typedef {import('./index.js').Locale} Locale */
/** @typedef {import('./locales/en/index.js').MessageKey} MessageKey */

/**
 * Downloads each language but English, which is built in. A module of its own
 * so that tests can hold or fail a download.
 * @type {Record<Exclude<Locale, 'en'>, () => Promise<{ default: Partial<Record<MessageKey, string>> }>>}
 */
export const CATALOG_LOADERS = {
  de: () => import('./locales/de/index.js'),
  es: () => import('./locales/es/index.js'),
  fr: () => import('./locales/fr/index.js'),
  id: () => import('./locales/id/index.js'),
  ja: () => import('./locales/ja/index.js'),
  'pt-BR': () => import('./locales/pt-BR/index.js'),
  ru: () => import('./locales/ru/index.js'),
  'zh-Hans': () => import('./locales/zh-Hans/index.js'),
};
