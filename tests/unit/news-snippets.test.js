import { describe, it, expect } from 'vitest';
import { NEWS_SNIPPETS } from '../../src/game/data/news-snippets.js';
import { ALL_NPCS } from '../../src/game/data/npc-data.js';

/**
 * Feature: news feed. The newsfeed is flavor only, so it must not leak the
 * endgame or point at characters.
 */
describe('NEWS_SNIPPETS', () => {
  it('holds at least 30 distinct snippets', () => {
    expect(new Set(NEWS_SNIPPETS).size).toBe(NEWS_SNIPPETS.length);
    expect(NEWS_SNIPPETS.length).toBeGreaterThanOrEqual(30);
  });

  it('never mentions the endgame, wormholes or named NPCs', () => {
    const banned = [
      'Tanaka',
      'Pavonis',
      'wormhole',
      ...ALL_NPCS.map((n) => n.name),
    ];
    for (const snippet of NEWS_SNIPPETS) {
      for (const word of banned) {
        expect(snippet.toLowerCase()).not.toContain(word.toLowerCase());
      }
    }
  });
});
