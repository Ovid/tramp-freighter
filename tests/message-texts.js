import { IntlMessageFormat } from 'intl-messageformat';

// The parser's element type for literal text
const LITERAL = 0;

function texts(elements) {
  let out = [''];
  for (const el of elements) {
    const parts =
      el.type === LITERAL
        ? [el.value]
        : el.options
          ? Object.values(el.options).flatMap((o) => texts(o.value))
          : ['0'];
    // Each option once is enough; every combination would grow without bound
    out = [
      ...out.slice(1).map((text) => text + parts[0]),
      ...parts.map((part) => out[0] + part),
    ];
  }
  return out;
}

/**
 * Every text a message can show: one per option, a placeholder as 0
 * @param {string} message
 * @param {string} lang
 */
export const shownTexts = (message, lang) =>
  texts(
    new IntlMessageFormat(message, lang, undefined, {
      ignoreTag: true,
    }).getAst()
  );
