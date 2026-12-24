/**
 * @fileoverview Splits JavaScript source into parts to colour. It tells kinds
 * of word apart, not what they mean, and never changes the text.
 */

import jsTokens from 'js-tokens';

/** @typedef {'comment' | 'keyword' | 'number' | 'string' | 'tag'} Kind */
/** @typedef {{text: string, kind: Kind | null}} Part */

/** @type {Partial<Record<import('js-tokens').Token['type'] | import('js-tokens').JSXToken['type'], Kind>>} */
const KINDS = {
  HashbangComment: 'comment',
  MultiLineComment: 'comment',
  SingleLineComment: 'comment',
  NumericLiteral: 'number',
  StringLiteral: 'string',
  NoSubstitutionTemplate: 'string',
  TemplateHead: 'string',
  TemplateMiddle: 'string',
  TemplateTail: 'string',
  RegularExpressionLiteral: 'string',
  JSXString: 'string',
  JSXIdentifier: 'tag',
  // Only the words in KEYWORD
  IdentifierName: 'keyword',
};

// ponytail: a variable named from, of, or as is coloured too; telling them
// apart takes a parser
const KEYWORD =
  /^(?:as|async|await|break|case|catch|class|const|continue|default|delete|do|else|export|extends|false|finally|for|from|function|if|import|in|instanceof|let|new|null|of|return|static|super|switch|this|throw|true|try|typeof|undefined|void|while|yield)$/;

/**
 * @param {string} source
 * @returns {Part[]} Neighbours are always of different kinds
 */
export function highlight(source) {
  /** @type {Part[]} */
  const parts = [];
  let before = '';
  for (const { type, value } of jsTokens(source, { jsx: true })) {
    const found = KINDS[type] ?? null;
    const isName =
      found === 'keyword' &&
      (!KEYWORD.test(value) || before === '.' || before === '?.');
    const kind = isName ? null : found;
    const last = parts.at(-1);
    if (last?.kind === kind) last.text += value;
    else parts.push({ text: value, kind });
    before = value;
  }
  return parts;
}
