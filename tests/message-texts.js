import { IntlMessageFormat } from 'intl-messageformat';

// The parser's element type for literal text
const LITERAL = 0;

function texts(elements, standIn) {
  let out = [''];
  for (const el of elements) {
    const parts =
      el.type === LITERAL
        ? [el.value]
        : el.options
          ? Object.values(el.options).flatMap((o) => texts(o.value, standIn))
          : [standIn];
    // Each option once is enough; every combination would grow without bound
    out = [
      ...out.slice(1).map((text) => text + parts[0]),
      ...parts.map((part) => out[0] + part),
    ];
  }
  return out;
}

/**
 * Every text a message can show: one per option, a placeholder as `standIn`
 * @param {string} message
 * @param {string} lang
 * @param {string} [standIn]
 */
export const shownTexts = (message, lang, standIn = '0') =>
  texts(
    new IntlMessageFormat(message, lang, undefined, {
      ignoreTag: true,
    }).getAst(),
    standIn
  );

/**
 * Russian past tenses that have no -л in the masculine: "помог", "помогла".
 * Listed, as any consonant before -ла would also match nouns such as "числа".
 */
export const RUSSIAN_PAST_WITHOUT_L = {
  masculine: String.raw`(?:мог|нёс|вёз|спас|берёг|привык|погиб|умер)(?:ся)?`,
  feminine: String.raw`(?:мог|нес|вез|спас|берег|привык|погиб|умер)л(?:а|ась)`,
};
