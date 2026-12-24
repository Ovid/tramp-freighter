/**
 * @fileoverview Puts React elements, such as bold words, inside a translated
 * sentence.
 */

import { Fragment } from 'react';

// t() returns plain text, so each element goes in as a marked parameter and is
// put back after formatting. A private-use character can't occur in a message.
const MARK = '';
const SLOT_PATTERN = /(\w+)/;

/**
 * A message with elements in it, as React children. The sentence stays one
 * message, so a translation can move an element anywhere in it.
 * @param {import('@i18n/index.js').Translator} t
 * @param {import('@i18n/index.js').MessageKey} key
 * @param {Record<string, JSX.Element>} elements - By message parameter name
 * @param {Record<string, unknown>} [params] - The message's other parameters
 */
export function withElements(t, key, elements, params = {}) {
  const marked = Object.fromEntries(
    Object.keys(elements).map((name) => [name, MARK + name + MARK])
  );
  return t(key, { ...params, ...marked })
    .split(SLOT_PATTERN)
    .map((part, i) => (
      <Fragment key={i}>{i % 2 ? elements[part] : part}</Fragment>
    ));
}
