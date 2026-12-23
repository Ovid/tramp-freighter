/**
 * @fileoverview Holds narrative text as catalog keys, so an event already on
 * screen follows a language switch.
 */

import { starName } from '@game/utils/display-names.js';
import { t } from '@i18n/index.js';

/**
 * @typedef {import('@i18n/index.js').MessageKey} MessageKey
 * @typedef {import('@game/state/game-state').NarrativeContent} NarrativeContent
 * @typedef {import('@game/state/game-state').NarrativeChoice} NarrativeChoice
 */

/**
 * A narrative line in the active language. A star is held as `systemId` and
 * inserted as `system`, so its name follows a switch too.
 *
 * @param {MessageKey} key
 * @param {Record<string, string | number>} [params]
 */
export function narrativeLine(key, params) {
  const systemId = params?.systemId;
  return t(
    key,
    typeof systemId === 'number'
      ? { ...params, system: starName(systemId) }
      : params
  );
}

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
      return textKeys.map((key) => narrativeLine(key, params));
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
      return narrativeLine(textKey, params);
    },
  };
}
