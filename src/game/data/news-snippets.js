import { NARRATIVE_EVENT_CONFIG } from '@game/constants.js';

const { NEWS_BROADCAST_LENGTH } = NARRATIVE_EVENT_CONFIG;

const NEWS_EVENT_ID = 'time_news_broadcast';
const LISTEN = 'Keep listening.';
const OFF = 'Switch it off.';
const NEWS_SIGN_OFF =
  '"...and finally: whatever system you\'re in tonight, somebody out there is looking up at your star and wondering what it\'s like..."';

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
export const NEWS_SNIPPETS = [
  '"...trade disputes continue between the inner and outer colonies. Commodity prices remain volatile..."',
  '"...the Sol Assembly has voted, for the fourth time this year, to postpone the vote on whether to hold a vote..."',
  "\"...Altair's habitat choir took first prize at the Interstellar Arts Festival, though judges admit the transmission delay made the live round 'interesting'...\"",
  '"...Ross 154\'s first public park has opened to great fanfare. It contains one tree. The tree already has a fan club..."',
  '"...a reminder that the outer colonies\' standard calendar and Sol\'s standard calendar still disagree by three days, and both committees insist the other is wrong..."',
  '"...in sport, the Tau Ceti Comets lost again at zero-g handball, extending their losing streak to forty-one matches. Fans describe the team as \'consistent\'..."',
  '"...children raised on low-gravity habitats are now officially taller than their grandparents. Tailors across the outer colonies are said to be delighted..."',
  '"...the Lalande 21185 settlement celebrates its fiftieth founding day. Residents are marking the occasion the traditional way: complaining about the air recyclers..."',
  '"...archaeologists on Earth have uncovered what may be the oldest surviving spaceflight souvenir: a plastic keychain shaped like a rocket..."',
  '"...a habitat cat on Wolf 359 has been elected honorary deputy mayor. Its first act in office was to knock the ceremonial gavel off the table..."',
  '"...the weather inside Ross 128\'s habitat ring will be warm and slightly humid, as it is every day, because the weather is set by a committee..."',
  '"...linguists report a new dialect forming among long-haul crews. It consists mostly of acronyms and sighs..."',
  '"...the Procyon Philharmonic resumes its season now that the concert hall\'s pressure seals have been replaced. Patrons are asked to stop bringing their own helmets..."',
  '"...a survey finds that nine out of ten spacers have never read a safety manual cover to cover. The tenth wrote the manual..."',
  "\"...Sol's Department of Standards has published a four-hundred-page document defining the word 'nearby'...\"",
  '"...the oldest resident of Kapteyn\'s Star turned one hundred and twelve today. She credits her long life to never once trusting an airlock..."',
  '"...historians mark the anniversary of the first child born beyond Sol. She is now a grandmother and would like everyone to stop asking about it..."',
  '"...the long-running drama \'Hull Breach\' begins its ninetieth season. Critics note the fictional ship has now been rebuilt more times than any real vessel in history..."',
  '"...the 70 Ophiuchi amateur astronomy club has announced a new comet. On closer inspection it was a smudge on the telescope. The club stands by its announcement..."',
  '"...a reminder from the Inner Systems Postal Service: parcels addressed simply to \'the colonies\' will be returned to sender..."',
  '"...Groombridge 1618 reports record attendance at its zero-gravity dance festival, and a record number of sprained ankles on the way home..."',
  '"...medical researchers say spacers who drink recycled coffee live just as long as those who don\'t. It only feels longer..."',
  '"...the oldest working freighter in human space marks one hundred and twenty years in service. Her owner says the secret is \'patience, patches and denial\'..."',
  '"...students at a station school have built a working robot from classroom scraps. It has already filed a complaint about the scraps..."',
  '"...after years of talks, the inner and outer colonies have agreed on a single standard for the shape of electrical plugs. Both sides are calling it a victory..."',
  '"...a Sirius habitat engineer has set a new record for the longest continuous shift: seventy-two hours. Supervisors are investigating how, and also why..."',
  '"...poets across the outer colonies are competing to write the definitive ode to the vacuum. Early entries have been described as \'empty\'..."',
  '"...a new study confirms that space smells faintly of burnt steak and hot metal. Several station diners are already advertising it as a flavor..."',
  '"...the Epsilon Eridani chess final ended in a draw after both finalists fell asleep at the board. Officials have declared them co-champions and sent them home..."',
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
  const pool = [...NEWS_SNIPPETS];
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
    const text = [snippet];
    if (i === 0) text.unshift('The newsfeed crackles to life.');
    if (i === last) text.push('The signal dissolves into static.');
    const choices = after
      ? [{ text: LISTEN, nextEvent: after }, { text: OFF }]
      : [{ text: OFF }];
    return {
      id: NEWS_EVENT_ID,
      content: {
        text,
        speaker: null,
        art: 'narrative/news_anchor',
        mood: 'neutral',
        choices,
      },
    };
  }, /** @type {NewsStep | null} */ (null));
  if (!first) {
    throw new Error('A news broadcast needs at least one snippet');
  }
  return first.content;
}
