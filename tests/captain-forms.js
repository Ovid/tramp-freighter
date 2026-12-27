/** The forms of address, and whether the captain has a name, in every pairing */
export const CAPTAINS = ['neutral', 'masculine', 'feminine'].flatMap((form) =>
  ['no', 'yes'].map((named) => ({ form, named }))
);

const CAPTAIN_SELECT = /\{\s*(captainForm|captainNamed)\s*,\s*select\s*,/;

/** The index of the brace that closes the one at `open` */
function closing(text, open) {
  let depth = 0;
  for (let i = open; i < text.length; i++) {
    if (text[i] === '{') depth++;
    if (text[i] === '}' && --depth === 0) return i;
  }
  throw new Error(`Unclosed brace in: ${text}`);
}

/** The options of a select's body, by name */
function optionsOf(body) {
  const options = {};
  let rest = body;
  for (;;) {
    const open = rest.indexOf('{');
    if (open === -1) return options;
    const end = closing(rest, open);
    options[rest.slice(0, open).trim()] = rest.slice(open + 1, end);
    rest = rest.slice(end + 1);
  }
}

/**
 * The message as one captain gets it, still ICU: every choice by form of
 * address or by name is made, and nothing else is touched. A test of the
 * neutral wording reads this, so the masculine and feminine options, which the
 * player asks for, don't trip it.
 * @param {string} message
 * @param {{form?: string, named?: string}} [captain] - Neutral and unnamed if
 *   left out
 */
export function messageFor(message, { form = 'neutral', named = 'no' } = {}) {
  const found = CAPTAIN_SELECT.exec(message);
  if (!found) return message;
  const end = closing(message, found.index);
  const options = optionsOf(message.slice(found.index + found[0].length, end));
  const wanted = found[1] === 'captainForm' ? form : named;
  return messageFor(
    message.slice(0, found.index) +
      (options[wanted] ?? options.other) +
      message.slice(end + 1),
    { form, named }
  );
}

/** Every message of a catalog as one captain gets it */
export const catalogFor = (catalog, captain) =>
  Object.fromEntries(
    Object.entries(catalog).map(([key, message]) => [
      key,
      messageFor(message, captain),
    ])
  );

/**
 * What each choice of a form says, wherever it stands in the message
 * @param {string} message
 * @returns {Record<string, string>[]}
 */
export function formChoices(message) {
  return [...message.matchAll(/\{\s*captainForm\s*,\s*select\s*,/g)].map(
    (found) =>
      optionsOf(
        message.slice(
          found.index + found[0].length,
          closing(message, found.index)
        )
      )
  );
}
