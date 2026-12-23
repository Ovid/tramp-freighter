import { afterEach, describe, expect, it } from 'vitest';

import { CAPTAIN_VASQUEZ_DIALOGUE } from '@game/data/dialogue/captain-vasquez.js';
import { selectChoice } from '@game/game-dialogue.js';
import { setLocale, t, withParams } from '@i18n/index.js';
import FR from '@i18n/locales/fr/index.js';

import { createTestGame } from '../test-utils.js';

// A French line that needs the conversation's form of address
const KEY = 'dialogue.cole_sol.greeting.debtCleared';
const TU = 'Tu m’as surpris.';
const VOUS = 'Vous m’avez surpris.';

describe('withParams', () => {
  afterEach(() => setLocale('en'));

  it('adds its params to every message formatted inside it', () => {
    setLocale('fr');
    expect(withParams({ register: 'tu' }, () => t(KEY))).toContain(TU);
  });

  it("lets a message's own params win", () => {
    setLocale('fr');
    const text = withParams({ register: 'tu' }, () =>
      t(KEY, { register: 'vous' })
    );
    expect(text).toContain(VOUS);
  });

  it('returns what the callback returns', () => {
    expect(withParams({ register: 'tu' }, () => 42)).toBe(42);
  });

  it('merges nested params and restores the outer ones afterwards', () => {
    setLocale('fr');
    const seen = withParams({ register: 'vous' }, () => {
      const inner = withParams({ register: 'tu' }, () => t(KEY));
      return [inner, t(KEY)];
    });
    expect(seen[0]).toContain(TU);
    expect(seen[1]).toContain(VOUS);
  });

  it('removes its params once the callback returns', () => {
    setLocale('fr');
    withParams({ register: 'tu' }, () => t(KEY));
    expect(() => t(KEY)).toThrow();
  });

  // After its first await the params are gone, so its later lines would
  // silently lose the form of address
  it('refuses an async callback', () => {
    expect(() => withParams({ register: 'tu' }, async () => 1)).toThrow(
      /synchronous/
    );
  });

  it('removes its params when the callback throws', () => {
    setLocale('fr');
    expect(() =>
      withParams({ register: 'tu' }, () => {
        throw new Error('boom');
      })
    ).toThrow('boom');
    expect(() => t(KEY)).toThrow();
  });
});

describe('a choice', () => {
  const DELIVERED = 'dialogue.vasquez_epsilon.tanaka_message.delivered';
  const original = FR[DELIVERED];

  afterEach(() => {
    FR[DELIVERED] = original;
    setLocale('en');
  });

  it('gives its action the form of address, like every other line', () => {
    FR[DELIVERED] =
      '{register, select, tu {Dit à toi.} other {Dit à vous.}}' +
      '{captainRegister, select, tu { Bien.} other { Très bien.}}';
    setLocale('fr');
    const index = CAPTAIN_VASQUEZ_DIALOGUE.greeting.choices.findIndex(
      (c) => c.textKey === 'dialogue.vasquez_epsilon.greeting.yukiMessage'
    );
    const result = selectChoice('vasquez_epsilon', index, createTestGame());
    expect(result.warning).toBeUndefined();
    expect(result.message).toMatch(
      /^Dit à (?:toi|vous)\. (?:Bien|Très bien)\.$/
    );
  });
});
