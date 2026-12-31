import { describe, it, expect } from 'vitest';
import {
  generateEpilogue,
  generateStats,
} from '../../src/game/data/epilogue-data.js';
import { REPUTATION_BOUNDS } from '../../src/game/constants/npcs.js';
import { LOCALES, setLocale, t } from '@i18n/index.js';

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

  it.each([
    [50, 'epilogue.reputation.default'],
    [0, 'epilogue.reputation.default'],
    [-50, 'epilogue.reputation.default'],
    [-51, 'epilogue.reputation.free'],
  ])('shows the reputation text for karma %i', (karma, textKey) => {
    const state = {
      player: { karma, daysElapsed: 100 },
      npcs: { a: { rep: 70 }, b: { rep: 80 }, c: { rep: 65 } },
      world: { visitedSystems: [0] },
      missions: { completed: [] },
    };
    const rep = generateEpilogue(state).find((s) => s.id === 'reputation');
    expect(rep.text).toBe(t(textKey));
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
    expect(generateStats(state)).toEqual({
      daysElapsed: 127,
      systemsVisited: 5,
      creditsEarned: 47320,
      missionsCompleted: 2,
      trustedNPCs: 1,
      cargoHauled: 340,
      jumpsCompleted: 89,
    });
  });
});

describe('Epilogue cargo total', () => {
  // The achievements screen shows the same total as a bare number
  it.each(Object.keys(LOCALES))('is not grouped in %s', (lang) => {
    setLocale(lang);
    expect(t('endgame.epilogue.units', { count: 12345 })).toContain('12345');
  });
});

describe('Epilogue cargo total in Spanish', () => {
  it('counts one unit in the singular', () => {
    setLocale('es');
    expect(t('endgame.epilogue.units', { count: 1 })).toBe('1 unidad');
  });
});

describe('Closing credits quote', () => {
  it.each(Object.keys(LOCALES))('repeats the epilogue in %s', (lang) => {
    setLocale(lang);
    const plain = (text) => text.replaceAll("'", '’');
    const quote = plain(t('endgame.credits.quote'))
      .replace(/[“”„«»「」]/gu, '')
      .trim();
    expect(plain(t('epilogue.reflection.neutral'))).toContain(quote);
  });
});
