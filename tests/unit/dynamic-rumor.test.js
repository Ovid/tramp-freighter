import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { NARRATIVE_EVENTS } from '@game/data/narrative-events.js';
import { LOCALES, translatorFor } from '@i18n/index.js';

describe('dock_generic_rumor', () => {
  const rumor = NARRATIVE_EVENTS.find((e) => e.id === 'dock_generic_rumor');

  beforeEach(() => {
    vi.spyOn(console, 'log').mockImplementation(() => {});
    vi.spyOn(console, 'warn').mockImplementation(() => {});
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('should have a generateContent function', () => {
    expect(typeof rumor.generateContent).toBe('function');
  });

  it('should generate text referencing an active economic event at a reachable system', () => {
    // One lane away, so within RUMOR_MAX_HOPS
    const wormholes = [[0, 3]];

    const state = {
      player: { currentSystem: 0 },
      world: {
        activeEvents: [
          {
            type: 'mining_strike',
            systemId: 3,
            modifiers: { ore: 1.5 },
          },
        ],
        priceKnowledge: {},
      },
    };
    // The tip names the system by its id, as the starmap does
    const starData = [{ id: 3, name: 'Proxima Centauri' }];

    const content = rumor.generateContent(state, starData, wormholes);

    expect(content.text.length).toBeGreaterThan(0);
    const fullText = content.text.join(' ');
    expect(fullText).toContain('Proxima Centauri');
    expect(fullText.toLowerCase()).toMatch(/ore/i);
  });

  it('should generate vague text when active events are only at unreachable systems', () => {
    const wormholes = [];

    const state = {
      player: { currentSystem: 0 },
      world: {
        activeEvents: [
          {
            type: 'mining_strike',
            systemId: 99,
            modifiers: { ore: 1.5 },
          },
        ],
        priceKnowledge: {},
      },
    };
    const starData = [{ id: 99, name: 'Far Away System' }];

    const content = rumor.generateContent(state, starData, wormholes);

    const fullText = content.text.join(' ');
    expect(fullText).not.toContain('Far Away System');
    expect(fullText).toContain('Markets are shifting');
  });

  it('does not tip the player off about the station they are docked at', () => {
    // The station has a lane, but the map never lists where you are
    const wormholes = [[5, 6]];

    const state = {
      player: { currentSystem: 5 },
      world: {
        activeEvents: [
          {
            type: 'mining_strike',
            systemId: 5,
            modifiers: { ore: 1.5 },
          },
        ],
        priceKnowledge: {},
      },
    };
    const starData = [{ id: 5, name: 'Luyten 726-8' }];

    const content = rumor.generateContent(state, starData, wormholes);

    const fullText = content.text.join(' ');
    expect(fullText).not.toContain('Luyten 726-8');
    expect(fullText).toContain('Markets are shifting');
  });

  it('should generate vague text when no active events', () => {
    const state = {
      player: { currentSystem: 0 },
      world: {
        activeEvents: [],
        priceKnowledge: {},
      },
    };
    const starData = [];

    const content = rumor.generateContent(state, starData, []);

    expect(content.text.length).toBeGreaterThan(0);
    const fullText = content.text.join(' ');
    expect(fullText).toBeTruthy();
  });

  // The tip gets the good's id. English shows it as it is, but in another
  // language "electronics" is a word left in English
  it.each(Object.keys(LOCALES).filter((lang) => lang !== 'en'))(
    'names the good in %s, not by its English id',
    (lang) => {
      const shown = ['grain', 'ore', 'parts', 'medicine', 'electronics'].filter(
        (good) =>
          new RegExp(String.raw`\b${good}\b`).test(
            translatorFor(lang)('narrative.dock_generic_rumor.tip', {
              good,
              system: 'Sol',
            })
          )
      );
      expect(shown).toEqual([]);
    }
  );
});
