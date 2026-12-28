/**
 * @fileoverview The translation system: the active language, and t(), which
 * gives a message in it. Components use useT() from @hooks/useLocale.js
 * instead.
 */

import { IntlMessageFormat } from 'intl-messageformat';

import { LANGUAGE_TIMEOUT_MS } from '@components/ui-config.js';

import { CATALOG_LOADERS } from './catalog-loaders.js';
import EN from './locales/en/index.js';

/** @typedef {import('./locales/en/index.js').MessageKey} MessageKey */
/** @typedef {keyof typeof LOCALES} Locale */
/** @typedef {(key: MessageKey, params?: Record<string, unknown>) => string} Translator */

/** Each language named in its own language, so a player can find theirs. */
export const LOCALES = {
  en: 'English',
  de: 'Deutsch',
  es: 'Español',
  fr: 'Français',
  id: 'Bahasa Indonesia',
  ja: '日本語',
  'pt-BR': 'Português (Brasil)',
  'zh-Hans': '简体中文',
};

/**
 * The forms a player may ask to be addressed in, in every language. Neutral is
 * the default.
 */
export const CAPTAIN_FORMS = /** @type {const} */ ([
  'neutral',
  'masculine',
  'feminine',
]);

/** @typedef {typeof CAPTAIN_FORMS[number]} CaptainForm */

// Not part of the save: the language belongs to the browser, not the game, and
// so does the form of address, which a player may want different in each
const LOCALE_STORAGE_KEY = 'trampFreighterLocale';
const FORMS_STORAGE_KEY = 'trampFreighterAddressForms';

/**
 * The languages downloaded so far. A language becomes active only once it is
 * here, so t() never waits.
 * @type {Partial<Record<Locale, Partial<Record<MessageKey, string>>>>}
 */
const CATALOGS = { en: EN };

/** @param {unknown} value @returns {value is Locale} */
function isLocale(value) {
  return typeof value === 'string' && Object.hasOwn(LOCALES, value);
}

/**
 * The first of the browser's languages the game has, so most players never
 * need the picker; a region (fr-CA) counts as its language. So does a script:
 * a browser in Traditional Chinese (zh-TW) starts in Simplified, the only
 * Chinese the game has, and one in European Portuguese in Brazilian.
 * @returns {Locale}
 */
function browserLocale() {
  const preferred = globalThis.navigator?.languages ?? [];
  const found = preferred
    .map((tag) =>
      Object.keys(LOCALES).find(
        (code) => code.split('-')[0] === tag.split('-')[0]?.toLowerCase()
      )
    )
    .find(isLocale);
  return found ?? 'en';
}

/** @returns {Locale} */
function readStoredLocale() {
  try {
    const stored = globalThis.localStorage?.getItem(LOCALE_STORAGE_KEY);
    return isLocale(stored) ? stored : browserLocale();
  } catch {
    // Storage can be disabled (private browsing, site settings)
    return browserLocale();
  }
}

/**
 * The stored form of each language, as it is: a value may be for a language or
 * a form this version doesn't have. Null if there is nothing to read.
 * @returns {Record<string, unknown> | null}
 */
function readStoredForms() {
  try {
    const stored = JSON.parse(
      globalThis.localStorage?.getItem(FORMS_STORAGE_KEY) ?? 'null'
    );
    return typeof stored === 'object' && !Array.isArray(stored) ? stored : null;
  } catch {
    // Storage can be disabled, and its text can be damaged
    return null;
  }
}

/** @type {Locale} */
let locale = 'en';
// The current game's, '' for none. The game sets it whenever it changes.
let captainName = '';
/** @type {Record<string, unknown>} */
let forms = {};
// Whether `forms` holds a choice that storage refused
let formsUnsaved = false;
// Counts the switches asked for. Only the latest may change the language or
// report a failure, even when an earlier one asked for the same language.
let latestSwitch = 0;
/** @type {Set<() => void>} */
const listeners = new Set();
/** @type {Map<string, IntlMessageFormat>} */
const formatters = new Map();
/** @type {Map<Locale, Translator>} */
const translators = new Map();
/** @type {Map<Locale, Record<string, unknown>>} */
let captainParams = new Map();
// Added to every message formatted inside withParams(), so a conversation's
// form of address reaches every line its data files build with t()
/** @type {Record<string, unknown>} */
let sharedParams = {};

// Chinese and Japanese run sentences and list items together
/** @type {readonly Locale[]} */
const WITHOUT_SPACES = ['ja', 'zh-Hans'];

/** @returns {Locale} */
export function getLocale() {
  return locale;
}

/**
 * Joins short items ("Hull (10%)", "-5 heat") with commas alone in English,
 * no "and", in the language's own way.
 * @param {Locale} [lang] - React passes useLocale(), so it re-renders on a switch
 */
export function unitList(lang = locale) {
  // A unit list has only a space between its items in Japanese, and nothing at
  // all in Chinese; a conjunction has 、 in both
  const type = WITHOUT_SPACES.includes(lang) ? 'conjunction' : 'unit';
  return new Intl.ListFormat(lang, { type, style: 'short' });
}

/**
 * The sentences run together, spaced as the active language does it. Empty ones
 * are left out, and spaces around one are dropped.
 * @param {...string} sentences
 */
export function joinSentences(...sentences) {
  // Not Intl.ListFormat: German and Georgian put commas in even a narrow list
  const space = WITHOUT_SPACES.includes(locale) ? '' : ' ';
  return sentences
    .map((sentence) => sentence.trim())
    .filter(Boolean)
    .map((sentence, i, { length }) => {
      if (i === length - 1) return sentence;
      // Japanese parts ！ and ？ from the next sentence
      const mark = locale === 'ja' && /[！？]$/u.test(sentence);
      return sentence + (mark ? '\u3000' : space);
    })
    .join('');
}

/**
 * Rejects if the download fails or stalls. One that arrives after that is
 * still kept, so the next pick of the language switches at once.
 * @param {Locale} lang
 */
async function load(lang) {
  if (lang === 'en' || CATALOGS[lang]) return;
  const arrived = CATALOG_LOADERS[lang]().then((module) => {
    CATALOGS[lang] = module.default;
  });
  /** @type {ReturnType<typeof setTimeout> | undefined} */
  let timer;
  // A stalled download never rejects by itself
  const stalled = new Promise((_, reject) => {
    timer = setTimeout(
      () => reject(new Error('Download timed out')),
      LANGUAGE_TIMEOUT_MS
    );
  });
  try {
    await Promise.race([arrived, stalled]);
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Starts the game in the stored language, else the browser's. Call it before
 * the first render. It never rejects: if the download fails or stalls, the game
 * runs in English and the stored choice waits for the next visit.
 */
export async function initLocale() {
  forms = readStoredForms() ?? {};
  const lang = readStoredLocale();
  try {
    await load(lang);
    locale = lang;
  } catch (error) {
    console.warn(`Could not load language ${lang}:`, error);
  }
}

/**
 * Switches at once if the language is loaded, and returns nothing. Otherwise
 * switches once it arrives; the promise rejects if the download fails or
 * stalls. Throws if `next` is not one of the game's languages. A later call
 * cancels a switch still waiting, whose promise then resolves without
 * switching. The choice is stored for the next visit when the switch happens.
 * @param {string} next
 * @returns {Promise<void> | undefined}
 */
export function setLocale(next) {
  if (!isLocale(next)) throw new Error(`Unknown locale: ${next}`);
  latestSwitch += 1;
  if (!CATALOGS[next]) return switchWhenLoaded(next);
  activate(next);
  return undefined;
}

/** @param {Locale} next */
async function switchWhenLoaded(next) {
  const thisSwitch = latestSwitch;
  try {
    await load(next);
  } catch (error) {
    if (thisSwitch === latestSwitch) throw error;
    return;
  }
  if (thisSwitch === latestSwitch) activate(next);
}

/** @param {Locale} next */
function activate(next) {
  try {
    globalThis.localStorage?.setItem(LOCALE_STORAGE_KEY, next);
  } catch {
    // Full or disabled storage only costs remembering the choice next visit;
    // the switch itself still happens
  }
  if (next === locale) return;
  locale = next;
  for (const listener of listeners) listener();
}

/**
 * The form the player chose for the language, or neutral
 * @param {Locale} [lang]
 * @returns {CaptainForm}
 */
export function getCaptainForm(lang = locale) {
  const chosen = Object.hasOwn(forms, lang) ? forms[lang] : undefined;
  return CAPTAIN_FORMS.find((form) => form === chosen) ?? 'neutral';
}

/**
 * Sets how the active language addresses the player, at once and for the next
 * visit. The other languages keep theirs. Throws if there is no such form.
 * @param {string} form
 */
export function setCaptainForm(form) {
  if (!CAPTAIN_FORMS.some((f) => f === form)) {
    throw new Error(`Unknown form of address: ${form}`);
  }
  const changed = form !== getCaptainForm();
  // Read again, as another tab may have stored or removed a choice since
  const known = formsUnsaved ? forms : (readStoredForms() ?? forms);
  forms = { ...known, [locale]: form };
  if (form === 'neutral') delete forms[locale];
  try {
    globalThis.localStorage?.setItem(FORMS_STORAGE_KEY, JSON.stringify(forms));
    formsUnsaved = false;
  } catch {
    // As with the language: only the next visit forgets it
    formsUnsaved = true;
  }
  if (changed) captainChanged();
}

/**
 * Sets the name every message is given. Only the game calls it, with the name
 * it keeps, so that it is always the current game's.
 * @param {string} name - '' for none
 */
export function setCaptainName(name) {
  if (name === captainName) return;
  captainName = name;
  captainChanged();
}

/** Every message may read differently now, so components need new translators */
function captainChanged() {
  captainParams.clear();
  translators.clear();
  for (const listener of listeners) listener();
}

// Hebrew, Arabic, and the other scripts written right to left
const RIGHT_TO_LEFT =
  /[\u0590-\u08FF\uFB1D-\uFDFF\uFE70-\uFEFC\u{10800}-\u{10FFF}\u{1E800}-\u{1EFFF}]/u;

/**
 * The name as a message shows it. What is added is invisible: a word joiner
 * marks each asterisk as the player's own, as the dialogue panel reads a pair
 * of them as emphasis; one after a final full stop lets formatWith() tell it
 * from the sentence's own; and isolates keep a right-to-left name from
 * reordering the text around it.
 */
function shownCaptainName() {
  const name = captainName.replaceAll('*', '*\u2060').replace(/\.$/, '.\u2060');
  return RIGHT_TO_LEFT.test(name) ? `\u2068${name}\u2069` : name;
}

/**
 * What every message is given about the captain, whoever asks for it: the name,
 * or the title when there is none; whether there is one; and the form of
 * address.
 * @param {Locale} lang
 */
function captainParamsFor(lang) {
  let params = captainParams.get(lang);
  if (!params) {
    const captainForm = getCaptainForm(lang);
    params = {
      captainForm,
      captainNamed: captainName ? 'yes' : 'no',
      captainName: captainName
        ? shownCaptainName()
        : formatWith(lang, 'common.captain', { captainForm }),
    };
    captainParams.set(lang, params);
  }
  return params;
}

/** @param {() => void} listener @returns {() => void} */
export function subscribe(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/**
 * @param {Locale} lang
 * @param {MessageKey} key
 * @param {Record<string, unknown>} [params]
 */
function format(lang, key, params) {
  return formatWith(lang, key, {
    ...captainParamsFor(lang),
    ...sharedParams,
    ...params,
  });
}

/**
 * @param {Locale} lang
 * @param {MessageKey} key
 * @param {Record<string, unknown>} values - Every parameter there is
 */
function formatWith(lang, key, values) {
  // A test keeps every translation complete, so the English fallback is only a
  // safety net
  const catalog = CATALOGS[lang];
  // Falling back here would cache the English as this language's message
  if (!catalog) throw new Error(`Language not loaded: ${lang}`);
  const message = catalog[key] ?? EN[key];
  if (message === undefined) throw new Error(`No English message: ${key}`);
  const cacheKey = `${lang}\u0000${key}`;
  let formatter = formatters.get(cacheKey);
  if (!formatter) {
    formatter = new IntlMessageFormat(message, lang);
    formatters.set(cacheKey, formatter);
  }
  return (
    String(formatter.format(values))
      // A word joiner, invisible: without it a browser may leave the sign at
      // the end of a line, and a loss then reads as a plain amount
      .replace(/([-−+])₡/g, '$1\u2060₡')
      // "Reyes Jr." ends the sentence too, but not one that trails off in "..."
      .replace(/\.\u2060(\u2069?)\.(?!\.)/g, '.$1')
  );
}

/**
 * Runs fn with params added to every message it formats; a message's own
 * params win. A message that doesn't use one ignores it.
 * Throws if fn returns a promise: the params are gone after its first await.
 * @template T
 * @param {Record<string, unknown>} params
 * @param {() => T} fn
 * @returns {T}
 */
export function withParams(params, fn) {
  const outer = sharedParams;
  sharedParams = { ...outer, ...params };
  try {
    const result = fn();
    if (result instanceof Promise) {
      throw new Error('withParams needs a synchronous callback');
    }
    return result;
  } finally {
    sharedParams = outer;
  }
}

/**
 * Returns what fn returns, with t() in English and the captain unnamed and
 * addressed in neutral form while it runs. For a check, or a key to store or compare, that must not depend on
 * the player's settings; subscribers aren't told.
 * Only fn's synchronous part runs in English.
 * @template T
 * @param {() => T} fn
 * @returns {T}
 */
export function inEnglish(fn) {
  const active = { locale, captainName, captainParams, forms };
  locale = 'en';
  captainName = '';
  forms = {};
  captainParams = new Map();
  try {
    return fn();
  } finally {
    ({ locale, captainName, captainParams, forms } = active);
  }
}

/**
 * Whether English has a message for the key: for the optional member of a
 * family keyed by id (an upgrade with no tradeoff)
 * @param {MessageKey} key
 */
export function hasMessage(key) {
  return EN[key] !== undefined;
}

/**
 * Text in the active language. React components use useT() instead, so
 * they re-render on a switch. Throws if English lacks the key, or if the
 * message uses a parameter that neither `params` nor withParams gives; those
 * about the captain (`captainName`, `captainNamed`, `captainForm`) are always
 * there.
 * @param {MessageKey} key
 * @param {Record<string, unknown>} [params]
 */
export function t(key, params) {
  return format(locale, key, params);
}

/**
 * A translator bound to one language. Its identity is new when the language, the
 * captain's name, or the form of address changes, and at no other time, so
 * a hook's dependents re-run whenever a message may read differently.
 * @param {Locale} lang
 * @returns {Translator}
 * @internal
 */
export function translatorFor(lang) {
  let translator = translators.get(lang);
  if (!translator) {
    translator = (key, params) => format(lang, key, params);
    translators.set(lang, translator);
  }
  return translator;
}

/** The active language's translator, for useT(). */
export function getTranslator() {
  return translatorFor(locale);
}

/**
 * The key for one member of a family named by id (`star.0`, `good.grain`).
 * Not checked by tsc; t() throws if English lacks it, and the tests walk
 * every id of each family.
 * @param {string} prefix
 * @param {string | number} id
 * @returns {MessageKey}
 */
export function keyOf(prefix, id) {
  return /** @type {MessageKey} */ (`${prefix}.${id}`);
}
