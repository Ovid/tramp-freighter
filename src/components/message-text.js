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
 * may hold a refusal (`{ key: 'repair.panel.repairFailed', params: { reason: result } }`).
 *
 * @typedef {string | RefusalLike | { key: MessageKey, params?: Record<string, unknown> } | null | undefined} StoredMessage
 */

/** @param {unknown} value @returns {value is RefusalLike} */
const isRefusal = (value) =>
  typeof value === 'object' &&
  value !== null &&
  ('reasonKey' in value || 'reason' in value);

/**
 * The text of a stored message in the active language. A refusal is drawn
 * from its key, so it follows a language switch; one without a key falls
 * back to its text.
 *
 * @param {Translator} t - From useT(), so the caller re-renders on a switch
 * @param {StoredMessage} message
 * @returns {string | null | undefined}
 */
export function messageText(t, message) {
  if (message === null || message === undefined) return message;
  if (typeof message === 'string') return message;
  if ('key' in message) {
    const params = Object.fromEntries(
      Object.entries(message.params ?? {}).map(([name, value]) => [
        name,
        isRefusal(value) ? messageText(t, value) : value,
      ])
    );
    return t(message.key, params);
  }
  return message.reasonKey
    ? t(message.reasonKey, message.reasonParams)
    : (message.reason ?? null);
}
