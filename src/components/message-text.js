/**
 * @fileoverview Turns a message held in component state, such as a refusal,
 * into text when it is drawn.
 */

import { unitList } from '@i18n/index.js';

/** @typedef {import('@i18n/index.js').MessageKey} MessageKey */
/** @typedef {import('@i18n/index.js').Translator} Translator */

/**
 * A refused result as a panel keeps it: the text, and the key and params to
 * draw it again in another language.
 *
 * @typedef {{ reason?: string | null, reasonKey?: MessageKey, reasonParams?: Record<string, unknown> }} RefusalLike
 */

/**
 * What a panel keeps on screen: text, a refusal, or a catalog key whose params
 * may hold a refusal (`{ key: 'repair.panel.repairFailed', params: { reason: result } }`)
 * or keyed text (a credit amount, a star's name), each drawn in the active
 * language.
 *
 * @typedef {string | RefusalLike | { key: MessageKey, params?: Record<string, unknown> } | null | undefined} StoredMessage
 */

/** @param {unknown} value @returns {value is RefusalLike} */
const isRefusal = (value) =>
  typeof value === 'object' &&
  value !== null &&
  ('reasonKey' in value || 'reason' in value);

/** @param {unknown} value @returns {value is { key: MessageKey }} */
const isKeyed = (value) =>
  typeof value === 'object' && value !== null && 'key' in value;

/**
 * The text of a stored message in the active language. A refusal is drawn
 * from its key, so it follows a language switch; one without a key falls
 * back to its text. A param that is itself a refusal or a keyed message is
 * translated too, and an array of them becomes a list, joined as unitList does.
 *
 * @param {Translator} t - From useT(), so the caller re-renders on a switch
 * @param {StoredMessage} message
 * @returns {string | null | undefined}
 */
export function messageText(t, message) {
  if (message === null || message === undefined) return message;
  if (typeof message === 'string') return message;
  if ('key' in message) {
    /** @param {unknown} value @returns {unknown} */
    const draw = (value) => {
      if (Array.isArray(value))
        return unitList().format(value.map((v) => String(draw(v))));
      return isRefusal(value) || isKeyed(value)
        ? messageText(t, /** @type {StoredMessage} */ (value))
        : value;
    };
    const params = Object.fromEntries(
      Object.entries(message.params ?? {}).map(([name, value]) => [
        name,
        draw(value),
      ])
    );
    return t(message.key, params);
  }
  return message.reasonKey
    ? messageText(t, { key: message.reasonKey, params: message.reasonParams })
    : (message.reason ?? null);
}
