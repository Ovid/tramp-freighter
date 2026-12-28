/**
 * @fileoverview The rule for a captain's name, for the fields where the player
 * types one, the game that keeps it, and a save that holds one. It refuses a
 * name it can't take and says why, and never cuts one. The ship's name builds
 * on the same rule (ship-name.js).
 */

import { CAPTAIN_NAME } from '@game/constants/game.js';
import { refusal } from '@game/utils/refusal.js';

// Control characters, line separators, private use (with-elements.jsx marks its
// slots with one), halves of a surrogate pair, and every invisible format
// character, which include the directional overrides. The two joiners stay:
// emoji, Persian, and Indic scripts are spelled with them.
const UNSAFE = /[\p{Cc}\p{Zl}\p{Zp}\p{Co}\p{Cs}]|(?![\u200C\u200D])\p{Cf}/u;

// U+2800 is a Braille pattern with no dots
const VISIBLE = /[^\s\u2800\p{Default_Ignorable_Code_Point}]/u;

// For browsers without Intl.Segmenter, such as Firefox 124: a flag, or any
// character with what attaches to it. Close enough to count with, as the name
// is never cut.
const CHARACTER =
  /\p{RI}{2}|[^](?:\u200D\p{Extended_Pictographic}|[\p{M}\p{Emoji_Modifier}\u200C\u200D])*/gu;

/**
 * @param {string} name
 * @returns {string[]} The characters as the player sees them
 */
function charactersOf(name) {
  if (typeof Intl.Segmenter !== 'function') {
    // Composed first, as a Korean syllable can be spelled in three letters
    return name.normalize('NFC').match(CHARACTER) ?? [];
  }
  // Where characters end doesn't depend on the language
  const segmenter = new Intl.Segmenter([], { granularity: 'grapheme' });
  return Array.from(segmenter.segment(name), ({ segment }) => segment);
}

/**
 * Returns the name without the space around it, '' for a blank one, or why it
 * can't be used.
 *
 * @param {unknown} typed
 * @param {number} maxCharacters - As the player sees them
 * @returns {{ success: true, name: string } | ({ success: false } & import('@game/utils/refusal.js').RefusalReason)}
 */
export function readName(typed, maxCharacters) {
  const invalid = () => ({
    success: /** @type {const} */ (false),
    ...refusal('components.captainName.invalid'),
  });
  if (typeof typed !== 'string') return invalid();
  const name = typed.trim();
  if (name === '') return { success: true, name };
  if (UNSAFE.test(name) || !VISIBLE.test(name)) return invalid();

  const characters = charactersOf(name);
  const { MAX_CODE_POINTS_PER_CHARACTER } = CAPTAIN_NAME;
  if (characters.some((c) => [...c].length > MAX_CODE_POINTS_PER_CHARACTER)) {
    return invalid();
  }
  if (characters.length > maxCharacters) {
    return {
      success: false,
      ...refusal('components.captainName.tooLong', {
        count: characters.length,
        max: maxCharacters,
      }),
    };
  }
  return { success: true, name };
}

/**
 * readName, for the captain's.
 *
 * @param {unknown} typed
 */
export function readCaptainName(typed) {
  return readName(typed, CAPTAIN_NAME.MAX_CHARACTERS);
}
