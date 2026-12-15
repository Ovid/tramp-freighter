import { t } from '@i18n/index.js';

/**
 * @typedef {import('@i18n/index.js').MessageKey} MessageKey
 * @typedef {import('@game/state/game-state').NarrativeContent} NarrativeContent
 * @typedef {import('@game/state/game-state').NarrativeChoice} NarrativeChoice
 */

/**
 * Narrative lines held as catalog keys. `text` reads them in the active
 * language whenever it is read, so code and tests that read the words still
 * can; the panel reads the keys, because an emitted copy of the content
 * holds `text` as it read at emit time.
 *
 * @template {Omit<Partial<NarrativeContent>, 'text' | 'textKeys' | 'params'>} C
 * @param {MessageKey[]} textKeys
 * @param {C} rest
 * @param {Record<string, string | number>} [params] - Values the lines insert
 */
export function keyedContent(textKeys, rest, params) {
  return {
    ...rest,
    textKeys,
    ...(params && { params }),
    get text() {
      return textKeys.map((key) => t(key, params));
    },
  };
}

/**
 * A narrative choice whose label is a catalog key; see keyedContent.
 *
 * @template {Omit<NarrativeChoice, 'text' | 'textKey' | 'params'>} C
 * @param {MessageKey} textKey
 * @param {C} rest
 * @param {Record<string, string | number>} [params]
 */
export function keyedChoice(textKey, rest, params) {
  return {
    ...rest,
    textKey,
    ...(params && { params }),
    get text() {
      return t(textKey, params);
    },
  };
}
