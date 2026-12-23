/** @fileoverview The newsfeed, assembled from interchangeable snippets. */

import { NARRATIVE_EVENT_CONFIG } from '@game/constants/narrative.js';
import { keyedChoice, keyedContent } from '@game/data/narrative-text.js';

const { NEWS_BROADCAST_LENGTH } = NARRATIVE_EVENT_CONFIG;

/** @typedef {import('@i18n/index.js').MessageKey} MessageKey */

const NEWS_EVENT_ID = 'time_news_broadcast';

/** @type {MessageKey} */
const NEWS_SIGN_OFF = 'news.snippet.signOff';

/**
 * Snippets for the rotating newsfeed (time_news_broadcast).
 *
 * The feed is flavor: it shows a lived-in universe and must give no game
 * clues. When adding a snippet:
 * - A named system is never tied to prices, shortages, goods, piracy,
 *   inspections or danger; keep that news vague ("the outer colonies").
 * - Name only systems the player can reach from Sol; news of a place they
 *   can never visit is a tease.
 * - Never mention Tanaka, Delta Pavonis, wormholes, or named NPCs.
 * A test checks both rules.
 */
/**
 * @type {MessageKey[]}
 * @internal
 */
export const NEWS_SNIPPET_KEYS = [
  'news.snippet.tradeDisputes',
  'news.snippet.solAssembly',
  'news.snippet.altairChoir',
  'news.snippet.rossPark',
  'news.snippet.calendars',
  'news.snippet.handball',
  'news.snippet.lowGravity',
  'news.snippet.lalandeFounding',
  'news.snippet.keychain',
  'news.snippet.cat',
  'news.snippet.weather',
  'news.snippet.dialect',
  'news.snippet.philharmonic',
  'news.snippet.safetyManual',
  'news.snippet.nearby',
  'news.snippet.oldestResident',
  'news.snippet.firstChild',
  'news.snippet.hullBreach',
  'news.snippet.comet',
  'news.snippet.postal',
  'news.snippet.danceFestival',
  'news.snippet.coffee',
  'news.snippet.oldestFreighter',
  'news.snippet.robot',
  'news.snippet.plugs',
  'news.snippet.longestShift',
  'news.snippet.vacuumOde',
  'news.snippet.spaceSmell',
  'news.snippet.chess',
  NEWS_SIGN_OFF,
];

/** @typedef {import('@game/state/game-state').NarrativeStep} NewsStep */

/**
 * Builds a broadcast of distinct snippets as a chain of steps. "Keep
 * listening." carries the next step inline as `nextEvent`, so the panel can
 * play a chain that exists only for this broadcast.
 *
 * @param {import('@game/utils/seeded-random.js').SeededRandom} rng
 * @returns {import('@game/state/game-state').NarrativeContent} Content for
 *   the first step
 */
export function buildNewsBroadcast(rng) {
  const pool = [...NEWS_SNIPPET_KEYS];
  const picks = Array.from({ length: NEWS_BROADCAST_LENGTH }, () => {
    const [pick] = pool.splice(rng.nextInt(0, pool.length - 1), 1);
    if (pick === undefined) {
      throw new Error('A news broadcast needs more snippets than it has');
    }
    return pick;
  });
  // "And finally" reads wrong anywhere but the end; a stable sort keeps the rest in order.
  picks.sort(
    (a, b) => Number(a === NEWS_SIGN_OFF) - Number(b === NEWS_SIGN_OFF)
  );
  const last = picks.length - 1;

  // Built last to first, so each step can hold the one after it.
  const first = picks.reduceRight((after, snippet, i) => {
    /** @type {MessageKey[]} */
    const textKeys = [snippet];
    if (i === 0) textKeys.unshift('news.open');
    if (i === last) textKeys.push('news.close');
    const off = keyedChoice('news.off', {});
    const choices = after
      ? [keyedChoice('news.listen', { nextEvent: after }), off]
      : [off];
    return {
      id: NEWS_EVENT_ID,
      content: keyedContent(textKeys, {
        speaker: null,
        art: 'narrative/news_anchor',
        mood: 'neutral',
        choices,
      }),
    };
  }, /** @type {NewsStep | null} */ (null));
  if (!first) {
    throw new Error('A news broadcast needs at least one snippet');
  }
  return first.content;
}
