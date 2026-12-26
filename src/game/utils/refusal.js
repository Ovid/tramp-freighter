/**
 * @fileoverview The shape of a refused action: a message key the UI can
 * translate, with its text.
 */

import { translateKeyed } from '@i18n/keyed-text.js';

/** @typedef {import('@i18n/index.js').MessageKey} MessageKey */

/**
 * Why an action was refused: the text in the active language, plus the
 * catalog key and params it came from. Code that branches on the reason
 * compares reasonKey, never the text (ADR 0019); UI that keeps a reason on
 * screen keeps the key and params and translates when it draws. So a param that
 * is a name or other text must be keyed text, not translated text.
 *
 * @typedef {object} RefusalReason
 * @property {string} reason
 * @property {MessageKey} reasonKey
 * @property {Record<string, unknown>} reasonParams
 */

/**
 * Spread into a refused result: `{ success: false, ...refusal(key) }`.
 *
 * @param {MessageKey} key
 * @param {Record<string, unknown>} [params]
 * @returns {RefusalReason}
 */
export function refusal(key, params = {}) {
  return {
    reason: translateKeyed(key, params),
    reasonKey: key,
    reasonParams: params,
  };
}

/**
 * The reason fields of another result, for passing a refusal on unchanged.
 * The reason keeps the type it had in the result it came from.
 *
 * @template {{ reason?: string | null }} R
 * @param {R & { reasonKey?: MessageKey, reasonParams?: Record<string, unknown> }} result
 * @returns {Pick<R, 'reason'> & Partial<Omit<RefusalReason, 'reason'>>}
 */
export function reasonOf({ reason, reasonKey, reasonParams }) {
  return /** @type {Pick<R, 'reason'>} */ ({ reason, reasonKey, reasonParams });
}
