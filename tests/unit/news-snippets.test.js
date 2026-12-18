import { describe, it, expect } from 'vitest';
import { starName } from '@game/utils/display-names.js';
import { SeededRandom } from '../../src/game/utils/seeded-random.js';
import {
  NEWS_SNIPPET_KEYS,
  buildNewsBroadcast,
} from '../../src/game/data/news-snippets.js';
import { t } from '../../src/i18n/index.js';
import { ALL_NPCS } from '../../src/game/data/npc-data.js';
import { npcName } from '../../src/game/utils/npc-text.js';
import { STAR_DATA } from '../../src/game/data/star-data.js';
import { WORMHOLE_DATA } from '../../src/game/data/wormhole-data.js';
import { getWormholeGraph } from '../../src/game/utils/wormhole-graph.js';

const { getShortestPath } = getWormholeGraph(STAR_DATA, WORMHOLE_DATA);

// The rules are about the words, so check them in English
const NEWS_SNIPPETS = NEWS_SNIPPET_KEYS.map((key) => t(key));

/**
 * Feature: news feed. The newsfeed is flavor only, so it must not leak the
 * endgame or point at characters.
 */
describe('NEWS_SNIPPETS', () => {
  it('holds at least 30 distinct snippets', () => {
    expect(new Set(NEWS_SNIPPETS).size).toBe(NEWS_SNIPPETS.length);
    expect(NEWS_SNIPPETS.length).toBeGreaterThanOrEqual(30);
  });

  it('never mentions the endgame or wormholes', () => {
    for (const snippet of NEWS_SNIPPETS) {
      for (const word of ['Tanaka', 'Pavonis', 'wormhole']) {
        expect(snippet.toLowerCase()).not.toContain(word.toLowerCase());
      }
    }
  });

  it('never names an NPC, even by one part of their name', () => {
    // Titles alone ("Captain", "Father") are ordinary news words.
    const titles = new Set(['Father', 'Captain', 'Dr', 'Station', 'Master']);
    const nameParts = ALL_NPCS.flatMap((n) =>
      npcName(n.id).match(/[A-Za-z]+/g)
    ).filter((part) => !titles.has(part));
    for (const snippet of NEWS_SNIPPETS) {
      const words = new Set(snippet.match(/[A-Za-z]+/g));
      for (const part of nameParts) {
        expect(words.has(part), `"${part}" in ${snippet}`).toBe(false);
      }
    }
  });

  it('names only systems the player can reach from Sol', () => {
    const escape = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    for (const star of STAR_DATA) {
      const named = new RegExp(`\\b${escape(starName(star.id))}\\b`);
      for (const snippet of NEWS_SNIPPETS.filter((s) => named.test(s))) {
        expect(
          getShortestPath(0, star.id),
          `${starName(star.id)} in ${snippet}`
        ).not.toBeNull();
      }
    }
  });
});

/** Follows "Keep listening." from the first step to the last. */
function stepsOf(content) {
  const steps = [content];
  let listen = content.choices.find((c) => c.text === 'Keep listening.');
  while (listen) {
    steps.push(listen.nextEvent.content);
    listen = listen.nextEvent.content.choices.find(
      (c) => c.text === 'Keep listening.'
    );
  }
  return steps;
}

describe('buildNewsBroadcast', () => {
  it('chains three distinct snippets, ending in static with only an off switch', () => {
    const steps = stepsOf(buildNewsBroadcast(new SeededRandom('news-test')));

    expect(steps).toHaveLength(3);
    expect(steps[0].text[0]).toBe('The newsfeed crackles to life.');
    expect(steps[2].text.at(-1)).toBe('The signal dissolves into static.');

    const snippets = steps.map((s) =>
      s.text.find((t) => NEWS_SNIPPETS.includes(t))
    );
    expect(new Set(snippets).size).toBe(3);

    expect(steps[0].choices.map((c) => c.text)).toEqual([
      'Keep listening.',
      'Switch it off.',
    ]);
    expect(steps[1].choices.map((c) => c.text)).toEqual([
      'Keep listening.',
      'Switch it off.',
    ]);
    expect(steps[2].choices.map((c) => c.text)).toEqual(['Switch it off.']);

    for (const step of steps) {
      expect(step.art).toBe('narrative/news_anchor');
    }
  });

  it('plays the "and finally" sign-off only as the last snippet', () => {
    const isSignOff = (t) => t.startsWith('"...and finally');
    let heard = 0;
    for (let seed = 0; seed < 200; seed++) {
      const steps = stepsOf(
        buildNewsBroadcast(new SeededRandom(`news-${seed}`))
      );
      const at = steps.findIndex((s) => s.text.some(isSignOff));
      if (at === -1) continue;
      heard++;
      expect(at).toBe(steps.length - 1);
    }
    expect(heard).toBeGreaterThan(0);
  });
});
