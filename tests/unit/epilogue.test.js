import { describe, it, expect } from 'vitest';
import {
  generateEpilogue,
  generateStats,
} from '../../src/game/data/epilogue-data.js';
import { REPUTATION_BOUNDS } from '../../src/game/constants/npcs.js';
import { setLocale, t } from '@i18n/index.js';

describe('Epilogue generation', () => {
  it('always includes arrival section', () => {
    const state = {
      player: { karma: 0, daysElapsed: 100 },
      npcs: {},
      world: { visitedSystems: [0, 1, 4] },
      missions: { completed: [] },
      stats: { creditsEarned: 0, cargoHauled: 0, jumpsCompleted: 0 },
    };
    const sections = generateEpilogue(state);
    expect(sections.find((s) => s.id === 'arrival')).toBeDefined();
  });

  it('selects high-karma reputation variant', () => {
    const state = {
      player: { karma: 60, daysElapsed: 100 },
      npcs: {
        a: { rep: 70 },
        b: { rep: 80 },
        c: { rep: 65 },
      },
      world: { visitedSystems: [0] },
      missions: { completed: [] },
      stats: {
        creditsEarned: 0,
        cargoHauled: 0,
        jumpsCompleted: 0,
      },
    };
    const sections = generateEpilogue(state);
    const rep = sections.find((s) => s.id === 'reputation');
    expect(rep.text).toContain('remember you');
  });

  it('selects fallback reputation for neutral karma', () => {
    const state = {
      player: { karma: 0, daysElapsed: 100 },
      npcs: {},
      world: { visitedSystems: [0] },
      missions: { completed: [] },
      stats: {
        creditsEarned: 0,
        cargoHauled: 0,
        jumpsCompleted: 0,
      },
    };
    const sections = generateEpilogue(state);
    const rep = sections.find((s) => s.id === 'reputation');
    expect(rep).toBeDefined();
  });

  it.each([
    [31, 'keyart/epilogue_good'],
    [-31, 'keyart/epilogue_bad'],
    [0, 'keyart/epilogue_neutral'],
  ])('picks the karma %i hero art from the reflection', (karma, art) => {
    const state = {
      player: { karma },
      npcs: {},
      world: { visitedSystems: [] },
      missions: { completed: [] },
    };
    const reflection = generateEpilogue(state).find(
      (s) => s.id === 'reflection'
    );
    expect(reflection.art).toBe(art);
  });

  it.each([REPUTATION_BOUNDS.FAMILY_MIN, REPUTATION_BOUNDS.TRUSTED_MIN])(
    'shows Tanaka arrived at rep %i',
    (rep) => {
      const state = {
        player: { karma: 0 },
        npcs: { tanaka_barnards: { rep } },
        world: { visitedSystems: [] },
        missions: { completed: [] },
      };
      const tanaka = generateEpilogue(state).find((s) => s.id === 'tanaka');
      expect(tanaka.art).toBe('npc/tanaka_barnards_arrived');
    }
  );

  it('generates stats from game state', () => {
    const state = {
      player: { daysElapsed: 127 },
      world: { visitedSystems: [0, 1, 4, 5, 7] },
      npcs: { a: { rep: 70 } },
      missions: { completed: ['m1', 'm2'] },
      stats: { creditsEarned: 47320, cargoHauled: 340, jumpsCompleted: 89 },
    };
    const stats = generateStats(state);
    expect(stats.daysElapsed).toBe(127);
    expect(stats.systemsVisited).toBe(5);
    expect(stats.missionsCompleted).toBe(2);
    expect(stats.trustedNPCs).toBe(1);
  });
});

describe('Epilogue cargo total', () => {
  // The achievements screen shows the same total as a bare number
  it.each([
    ['en', '12345 units'],
    ['fr', '12345\u00a0unités'],
  ])('is not grouped in %s', (lang, expected) => {
    setLocale(lang);
    expect(t('endgame.epilogue.units', { count: 12345 })).toBe(expected);
  });
});

describe('Closing credits quote', () => {
  it.each([
    ['en', '“”'],
    ['fr', '«»'],
  ])('repeats the epilogue word for word in %s', (lang, quotes) => {
    setLocale(lang);
    const plain = (text) => text.replaceAll("'", '’');
    const quote = plain(t('endgame.credits.quote'))
      .replace(new RegExp(`[${quotes}]`, 'g'), '')
      .trim();
    expect(plain(t('epilogue.reflection.neutral'))).toContain(quote);
  });
});
