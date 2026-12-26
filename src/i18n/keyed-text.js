/**
 * @fileoverview Text held as a message key and parameters, for anything
 * translated later than it is created.
 */

import { t, unitList } from '@i18n/index.js';

/** @typedef {import('./locales/en/index.js').MessageKey} MessageKey */

/**
 * Text kept as its catalog key and params, so it can be translated when it
 * is drawn and follow a language switch (ADR 0019)
 *
 * @typedef {object} KeyedText
 * @property {MessageKey} key
 * @property {Record<string, unknown>} [params]
 */

/**
 * @param {unknown} value
 * @returns {value is KeyedText}
 */
function isKeyedText(value) {
  return typeof value === 'object' && value !== null && 'key' in value;
}

/**
 * Translates `key`, first translating any param that is itself keyed text,
 * so one line can quote another or a formatted amount. A param that is an array
 * of keyed text becomes a list, joined as unitList does.
 *
 * @param {MessageKey} key
 * @param {Record<string, unknown>} [params]
 * @returns {string}
 */
export function translateKeyed(key, params = {}) {
  /** @param {unknown} value @returns {unknown} */
  const draw = (value) => {
    if (Array.isArray(value))
      return unitList().format(value.map((v) => String(draw(v))));
    return isKeyedText(value) ? translateKeyed(value.key, value.params) : value;
  };
  return t(
    key,
    Object.fromEntries(
      Object.entries(params).map(([name, value]) => [name, draw(value)])
    )
  );
}

/**
 * An outcome's explanation as the key and params the outcome screen
 * translates when it draws, never as text, so it follows a language switch.
 * Spread into a resolved outcome.
 *
 * @param {MessageKey} key
 * @param {Record<string, unknown>} [params]
 */
export function outcomeDescription(key, params = {}) {
  return {
    descriptionKey: key,
    descriptionParams: params,
  };
}
