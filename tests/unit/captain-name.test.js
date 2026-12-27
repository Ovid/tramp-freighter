import { afterEach, describe, expect, it, vi } from 'vitest';

import { CAPTAIN_NAME } from '@game/constants/game.js';
import { readCaptainName } from '@game/utils/captain-name.js';

const FAMILY = '👨‍👩‍👧‍👦';
const MAX = CAPTAIN_NAME.MAX_CHARACTERS;

/** What each name comes to, with and without Intl.Segmenter */
function onEveryBrowser(check) {
  check();
  // Firefox 124 has no Intl.Segmenter
  vi.stubGlobal('Intl', { ...Intl, Segmenter: undefined });
  check();
}

const nameOf = (typed) => readCaptainName(typed).name;
const problemOf = (typed) => readCaptainName(typed).reasonKey;

describe('readCaptainName', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('takes a name as typed, without the space around it', () => {
    expect(readCaptainName('  Ana María ')).toEqual({
      success: true,
      name: 'Ana María',
    });
  });

  it('takes a blank as no name', () => {
    for (const blank of ['', '   ', '\u3000']) {
      expect(readCaptainName(blank)).toEqual({ success: true, name: '' });
    }
  });

  it.each([
    'O’Neill-Díaz',
    "D'Arcy",
    'Nguyễn',
    'محمد',
    'می‌خواهم',
    '田中纯',
    'क्षत्रिय',
    'A*B {x} <b>',
    'common.ok',
    '__proto__',
  ])('takes %s verbatim', (name) => {
    onEveryBrowser(() => expect(nameOf(name)).toBe(name));
  });

  it.each([
    ['letters', 'M'],
    ['wide characters', '龘'],
    ['letters with a separate accent', 'e\u0301'],
    ['a family emoji', FAMILY],
    ['a flag', '🇫🇷'],
    ['an emoji with a skin tone', '👋🏽'],
    ['decomposed Hangul', '\u1112\u1161\u11ab'],
  ])('counts %s as the player sees them', (_, one) => {
    onEveryBrowser(() => {
      expect(nameOf(one.repeat(MAX))).toBe(one.repeat(MAX));
      expect(readCaptainName(one.repeat(MAX + 1))).toMatchObject({
        success: false,
        reasonKey: 'components.captainName.tooLong',
        reasonParams: { count: MAX + 1, max: MAX },
      });
    });
  });

  it.each([
    ['a control character', 'Ana\u0007'],
    ['a line break', 'Ana\nLee'],
    ['a line separator', 'Ana\u2028Lee'],
    ['a right-to-left override', 'Ana\u202Eeel'],
    ['a directional isolate', '\u2067Ana'],
    ['a zero-width space', 'A\u200Bna'],
    ['the mark an element slot uses', 'Ana\uE000'],
    ['half a surrogate pair', 'Ana\uD83D'],
    ['nothing visible', '\u200D'],
    ['a filler that looks blank', '\u3164'],
    ['a Braille pattern with no dots', '\u2800'],
    ['a stack of marks', `a${'\u0301'.repeat(40)}`],
  ])('refuses %s', (_, typed) => {
    onEveryBrowser(() =>
      expect(problemOf(typed)).toBe('components.captainName.invalid')
    );
  });

  it('refuses anything but text, as a damaged save may hold', () => {
    for (const value of [undefined, null, 7, {}, ['Ana']]) {
      expect(readCaptainName(value).success).toBe(false);
    }
  });
});
