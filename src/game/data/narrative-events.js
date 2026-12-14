import {
  CONDITION_TYPES,
  ENDGAME_CONFIG,
  NARRATIVE_EVENT_CONFIG,
  PASSENGER_CONFIG,
} from '@game/constants.js';
import { buildColeFavorOffer } from '@game/data/cole-missions.js';
import { buildNewsBroadcast } from '@game/data/news-snippets.js';
import { getFuelPricePerUnit } from '@game/utils/navigation-formulas.js';
import { buildEncounterSeed, SeededRandom } from '@game/utils/seeded-random.js';
import { getReachableSystems } from '@game/utils/wormhole-graph.js';

const {
  NARRATIVE_PRIORITY_COLE_FAVOR,
  NARRATIVE_PRIORITY_CRITICAL,
  NARRATIVE_PRIORITY_HIGH,
  NARRATIVE_PRIORITY_DEFAULT,
  NARRATIVE_PRIORITY_LOW,
  RUMOR_MAX_HOPS,
  CHEAP_FUEL_FILL_TO,
  CHEAP_FUEL_PRICE_MULTIPLIER,
} = NARRATIVE_EVENT_CONFIG;

// The cost tag shows the price, so the text says how much fuel it buys.
const CHEAP_FUEL_DEAL_TEXT = `"Deal. Fill me to ${CHEAP_FUEL_FILL_TO} fuel."`;

/**
 * The wealthy passenger with the highest satisfaction; the tip event's
 * condition guarantees there is one.
 * @param {import('@game/state/game-state').GameState} state
 * @returns {import('@game/state/game-state').PassengerMission}
 */
function happiestWealthyPassenger(state) {
  const wealthy =
    /** @type {import('@game/state/game-state').PassengerMission[]} */ (
      state.missions.active.filter(
        (m) => m.type === 'passenger' && m.passenger?.type === 'wealthy'
      )
    );
  const tipper = wealthy.sort(
    (a, b) => b.passenger.satisfaction - a.passenger.satisfaction
  )[0];
  if (!tipper) {
    throw new Error('passenger_wealthy_tip with no wealthy passenger');
  }
  return tipper;
}

/**
 * Narrative event definitions.
 *
 * Each event follows the EventEngine schema:
 * - type: dock | jump | time | condition | chain
 * - category: always 'narrative'
 * - trigger: { system, condition, chance }
 * - content: { text[], speaker, art, mood, choices[] }
 *   art is a 'category/key' portrait path, for events without an NPC speaker
 * - choices[].effects: { costs: {}, rewards: {} }
 */
/** @type {import('@game/state/game-state').EventDefinition[]} */
export const NARRATIVE_EVENTS = [
  // === DOCK EVENTS ===

  {
    id: 'dock_sol_first',
    type: 'dock',
    category: 'narrative',
    trigger: { system: 0, condition: { type: 'first_dock' }, chance: 1.0 },
    once: true,
    cooldown: 0,
    priority: NARRATIVE_PRIORITY_HIGH,
    content: {
      text: [
        'Sol Station. The heart of human civilization.',
        'Massive. Gleaming. Expensive.',
        'You feel very small, and very poor.',
      ],
      speaker: null,
      art: 'narrative/scene_dock_sol_first',
      mood: 'neutral',
      choices: [
        {
          text: 'Time to get to work.',
          next: null,
          effects: { costs: {}, rewards: {} },
        },
      ],
    },
  },

  {
    id: 'dock_barnards_first',
    type: 'dock',
    category: 'narrative',
    trigger: { system: 4, condition: { type: 'first_dock' }, chance: 1.0 },
    once: true,
    cooldown: 0,
    priority: NARRATIVE_PRIORITY_HIGH,
    content: {
      text: [
        'The docking clamps engage with a shudder.',
        "Barnard's Station is smaller than you expected — a retrofitted mining platform.",
        "A dock worker waves you toward Bay 3. Her jumpsuit says 'CHEN' in faded stencil.",
      ],
      speaker: null,
      art: 'npc/chen_barnards',
      mood: 'neutral',
      choices: [
        {
          text: 'Wave back and head to the trading post.',
          next: null,
          effects: { costs: {}, rewards: {} },
        },
        {
          text: 'Stop to introduce yourself.',
          next: null,
          effects: { costs: {}, rewards: { karma: 1 } },
        },
        {
          text: 'Ignore her and check your cargo manifest.',
          next: null,
          effects: { costs: {}, rewards: { karma: -1 } },
        },
      ],
    },
  },

  {
    id: 'dock_generic_rumor',
    type: 'dock',
    category: 'narrative',
    trigger: { system: null, condition: null, chance: 0.15 },
    once: false,
    cooldown: 10,
    priority: NARRATIVE_PRIORITY_LOW,
    generateContent(state, starData) {
      const activeEvents = state.world.activeEvents || [];
      const currentSystem = state.player.currentSystem;
      const reachable = getReachableSystems(currentSystem, RUMOR_MAX_HOPS);
      const reachableIds = new Set(reachable.map((r) => r.systemId));
      // A tip about the station the player is already docked at tells them
      // nothing they can't see on the market screen
      reachableIds.delete(currentSystem);

      const nearbyEvents = activeEvents.filter((e) =>
        reachableIds.has(e.systemId)
      );

      if (nearbyEvents.length > 0) {
        const event = nearbyEvents[0];
        const system = starData.find((s) => s.id === event.systemId);
        const commodity = Object.keys(event.modifiers || {})[0];

        if (system && commodity) {
          return {
            text: [
              'A dockworker sidles up while you wait for clearance.',
              `"Heard ${commodity} prices are through the roof at ${system.name}. Just saying."`,
            ],
          };
        }
      }

      return {
        text: [
          'A dockworker sidles up while you wait for clearance.',
          '"Markets are shifting out there. Keep your eyes open."',
        ],
      };
    },
    content: {
      text: [
        'A dockworker sidles up while you wait for clearance.',
        '"Markets are shifting out there. Keep your eyes open."',
      ],
      speaker: null,
      art: 'narrative/dockworker_m',
      mood: 'neutral',
      choices: [
        {
          text: '"Thanks for the tip."',
          next: null,
          effects: { costs: {}, rewards: {} },
        },
        {
          text: '"Mind your own business."',
          next: null,
          effects: { costs: {}, rewards: { karma: -1 } },
        },
      ],
    },
  },

  {
    id: 'dock_beyond_the_lanes_rumor',
    type: 'dock',
    category: 'narrative',
    trigger: {
      system: null,
      condition: [
        {
          type: CONDITION_TYPES.SYSTEMS_VISITED_COUNT,
          value: ENDGAME_CONFIG.BEYOND_LANES_RUMOR_SYSTEMS,
        },
      ],
      chance: 1.0,
    },
    once: true,
    cooldown: 0,
    priority: NARRATIVE_PRIORITY_LOW,
    content: {
      text: [
        'A dockworker sidles up while you wait for clearance.',
        '"You ever talk to the old hands? Some of them swear there are routes that don\'t show on any starmap. Places beyond the wormhole network."',
        'She shrugs. "Probably just spacer talk. But who knows?"',
      ],
      speaker: null,
      art: 'narrative/dockworker_f',
      mood: 'mysterious',
      choices: [
        {
          text: '"Interesting. Where would I hear more?"',
          next: null,
          effects: { costs: {}, rewards: {} },
        },
        {
          text: '"I\'ve got enough to worry about on the known routes."',
          next: null,
          effects: { costs: {}, rewards: {} },
        },
      ],
    },
  },

  {
    id: 'dock_barnards_engineer_rumor',
    type: 'dock',
    category: 'narrative',
    trigger: {
      system: null,
      condition: [
        {
          type: CONDITION_TYPES.SYSTEMS_VISITED_COUNT,
          value: ENDGAME_CONFIG.BARNARDS_ENGINEER_RUMOR_SYSTEMS,
        },
        {
          type: CONDITION_TYPES.FLAG_NOT_SET,
          flag: 'tanaka_met',
        },
      ],
      chance: 1.0,
    },
    once: true,
    cooldown: 0,
    priority: NARRATIVE_PRIORITY_DEFAULT,
    content: {
      text: [
        'A dockworker sidles up while you wait for clearance.',
        '"Hey, you run a Tanaka drive, right? Heard the designer\'s daughter works out of Barnard\'s Star. Does something with experimental drive tech — pushing ships further than the wormhole network was meant to go."',
        'He lowers his voice. "Picky about who she works with, though."',
      ],
      speaker: null,
      art: 'narrative/dockworker_m',
      mood: 'neutral',
      choices: [
        {
          text: '"Thanks. Might be worth a visit."',
          next: null,
          effects: { costs: {}, rewards: {} },
        },
        {
          text: '"Mind your own business."',
          next: null,
          effects: { costs: {}, rewards: { karma: -1 } },
        },
      ],
    },
  },

  {
    id: 'dock_cheap_fuel',
    type: 'dock',
    category: 'narrative',
    trigger: {
      system: null,
      condition: { type: 'fuel_below', value: 20 },
      chance: 0.5,
    },
    once: false,
    cooldown: 5,
    priority: NARRATIVE_PRIORITY_DEFAULT,
    // A flat price overcharged near the trigger threshold, so price the actual
    // top-up at half the local station rate to keep "half price" honest.
    generateContent(state, starData) {
      const price = Math.ceil(
        (CHEAP_FUEL_FILL_TO - state.ship.fuel) *
          getFuelPricePerUnit(state.player.currentSystem, starData) *
          CHEAP_FUEL_PRICE_MULTIPLIER
      );
      return {
        choices: [
          {
            text: CHEAP_FUEL_DEAL_TEXT,
            next: null,
            effects: {
              costs: { credits: price },
              rewards: { fuelMinimum: CHEAP_FUEL_FILL_TO },
            },
          },
          {
            text: '"No thanks, I like living dangerously."',
            next: null,
            effects: { costs: {}, rewards: {} },
          },
        ],
      };
    },
    content: {
      text: [
        'A mechanic notices your fuel gauge as you dock.',
        '"Running on fumes, huh? I can hook you up off the books. Half price, no questions."',
      ],
      speaker: null,
      art: 'narrative/mechanic_fuel',
      mood: 'tense',
      choices: [
        {
          text: CHEAP_FUEL_DEAL_TEXT,
          next: null,
          effects: {
            costs: { credits: 500 },
            rewards: { fuelMinimum: CHEAP_FUEL_FILL_TO },
          },
        },
        {
          text: '"No thanks, I like living dangerously."',
          next: null,
          effects: { costs: {}, rewards: {} },
        },
      ],
    },
  },

  // === JUMP EVENTS ===

  {
    id: 'jump_salvage',
    type: 'jump',
    category: 'narrative',
    trigger: { system: null, condition: null, chance: 'salvage_chance' },
    once: false,
    cooldown: 5,
    priority: NARRATIVE_PRIORITY_DEFAULT,
    content: {
      text: [
        'Your sensors ping. Debris field ahead.',
        'Looks like a cargo container. Intact, maybe.',
      ],
      speaker: null,
      art: 'narrative/scene_jump_salvage',
      mood: 'neutral',
      choices: [
        {
          text: 'Investigate the wreckage.',
          next: 'jump_salvage_result',
          effects: { costs: { fuel: 2 }, rewards: {} },
        },
        {
          text: 'Keep moving.',
          next: null,
          effects: { costs: {}, rewards: {} },
        },
      ],
    },
  },

  {
    id: 'jump_salvage_result',
    type: 'chain',
    category: 'narrative',
    trigger: { system: null, condition: null, chance: 1.0 },
    once: false,
    cooldown: 0,
    priority: 0,
    content: {
      text: [
        'You crack the seal. Inside: a crate of spare parts.',
        'Salvage rights. Finders keepers.',
      ],
      speaker: null,
      art: 'narrative/scene_jump_salvage_result',
      mood: 'neutral',
      choices: [
        {
          text: 'Load it up.',
          next: null,
          effects: {
            costs: {},
            rewards: {
              cargo: [
                {
                  good: 'parts',
                  qty: 3,
                  buyPrice: 0,
                  buySystemName: 'Salvaged',
                },
              ],
            },
          },
        },
      ],
    },
  },

  {
    id: 'jump_quiet_moment',
    type: 'jump',
    category: 'narrative',
    trigger: { system: null, condition: null, chance: 0.08 },
    once: false,
    cooldown: 3,
    priority: NARRATIVE_PRIORITY_LOW,
    content: {
      text: [
        'The wormhole transit is smooth. Unusually smooth.',
        'For a moment, the stars outside look almost peaceful.',
        'You wonder how many other freighter captains are out here right now, alone with their thoughts.',
      ],
      speaker: null,
      art: 'narrative/scene_jump_quiet_moment',
      mood: 'calm',
      choices: [
        {
          text: 'Enjoy the silence.',
          next: null,
          effects: { costs: {}, rewards: { karma: 1 } },
        },
        {
          text: 'Back to work.',
          next: null,
          effects: { costs: {}, rewards: {} },
        },
      ],
    },
  },

  {
    id: 'jump_strange_signal',
    type: 'jump',
    category: 'narrative',
    trigger: { system: null, condition: null, chance: 0.04 },
    once: false,
    cooldown: 7,
    priority: NARRATIVE_PRIORITY_DEFAULT,
    content: {
      text: [
        'Your comms array picks up a signal. Old. Looping.',
        'It sounds like a distress beacon, but the encryption is centuries out of date.',
        'Whatever sent it is long gone.',
      ],
      speaker: null,
      art: 'narrative/scene_jump_strange_signal',
      mood: 'mysterious',
      choices: [
        {
          text: 'Log the coordinates and move on.',
          next: null,
          effects: { costs: {}, rewards: { karma: 1 } },
        },
        {
          text: 'Ignore it. Not your problem.',
          next: null,
          effects: { costs: {}, rewards: {} },
        },
      ],
    },
  },

  // === TIME EVENTS ===

  {
    id: 'time_debt_warning',
    type: 'time',
    category: 'narrative',
    trigger: {
      system: null,
      condition: [
        { type: 'days_past', value: 30 },
        { type: 'debt_above', value: 80000 },
      ],
      chance: 1.0,
    },
    once: true,
    cooldown: 0,
    priority: NARRATIVE_PRIORITY_HIGH,
    content: {
      text: [
        'A message from Marcus Cole.',
        '"Grace period\'s over. Interest starts accruing. And the lien on your trades just got heavier."',
      ],
      speaker: 'Marcus Cole',
      mood: 'threatening',
      choices: [
        {
          text: 'Delete message.',
          next: null,
          effects: { costs: {}, rewards: {} },
        },
      ],
    },
  },

  {
    id: 'cole_first_payment_hint',
    type: 'dock',
    category: 'narrative',
    trigger: {
      system: null,
      condition: [
        { type: CONDITION_TYPES.FLAG_SET, flag: 'cole_first_payment_hint' },
      ],
      chance: 1.0,
    },
    once: true,
    cooldown: 0,
    priority: NARRATIVE_PRIORITY_HIGH,
    content: {
      text: [
        'A message from Marcus Cole.',
        '"Good. You\'re learning." A pause. "But paying me back is just the first step \u2014 the captains who really get out of this life? They made the right friends along the way."',
      ],
      speaker: 'Marcus Cole',
      mood: 'neutral',
      choices: [
        {
          text: '"I\'ll keep that in mind."',
          next: null,
          effects: { costs: {}, rewards: {} },
        },
      ],
    },
  },

  {
    id: 'cole_favor_offer',
    type: 'dock',
    category: 'narrative',
    trigger: {
      system: null,
      condition: { type: CONDITION_TYPES.COLE_FAVOR_OFFERABLE },
      chance: 1.0,
    },
    once: false,
    cooldown: 0,
    priority: NARRATIVE_PRIORITY_COLE_FAVOR,
    generateContent(state) {
      const pendingFavor = state.player.finance?.pendingFavor;
      if (!pendingFavor) {
        throw new Error('cole_favor_offer fired with no pending favor');
      }
      return buildColeFavorOffer(pendingFavor);
    },
    // Shown only if generation is skipped; the data tests require content
    content: {
      text: ['A message from Marcus Cole is waiting for you.'],
      speaker: 'Marcus Cole',
      art: 'scene/cole_courier',
      mood: 'neutral',
      choices: [
        {
          text: 'Take the job.',
          next: null,
          effects: { costs: {}, rewards: { coleFavor: 'accept' } },
        },
      ],
    },
  },

  {
    id: 'time_news_broadcast',
    type: 'time',
    category: 'narrative',
    trigger: {
      system: null,
      condition: { type: 'days_past', value: 15 },
      chance: 0.2,
    },
    once: false,
    cooldown: 5,
    priority: NARRATIVE_PRIORITY_LOW,
    // Seeded by day and system, so a reloaded save hears the same broadcast.
    generateContent(state) {
      const day = Math.floor(state.player.daysElapsed);
      return buildNewsBroadcast(
        new SeededRandom(
          buildEncounterSeed(
            day,
            state.player.currentSystem,
            'news',
            state.meta.seed
          )
        )
      );
    },
    // Shown only if generation is skipped; the data tests require content.
    content: {
      text: ['The newsfeed crackles to life, then fades to static.'],
      speaker: null,
      art: 'narrative/news_anchor',
      mood: 'neutral',
      choices: [
        {
          text: 'Switch it off.',
          next: null,
          effects: { costs: {}, rewards: {} },
        },
      ],
    },
  },

  // === CONDITION EVENTS ===

  {
    id: 'cond_low_fuel',
    type: 'condition',
    category: 'narrative',
    trigger: {
      system: null,
      condition: { type: 'fuel_below', value: 10 },
      chance: 1.0,
    },
    once: false,
    cooldown: 5,
    priority: NARRATIVE_PRIORITY_DEFAULT,
    content: {
      text: [
        'The fuel warning light blinks insistently.',
        'You tap it. It keeps blinking.',
        "You're running on fumes.",
      ],
      speaker: null,
      art: 'narrative/scene_cond_low_fuel',
      mood: 'tense',
      choices: [
        {
          text: 'Time to top off the tanks.',
          next: null,
          effects: { costs: {}, rewards: {} },
        },
      ],
    },
  },

  {
    id: 'cond_hull_damage',
    type: 'condition',
    category: 'narrative',
    trigger: {
      system: null,
      condition: { type: 'hull_below', value: 30 },
      chance: 1.0,
    },
    once: false,
    cooldown: 5,
    priority: NARRATIVE_PRIORITY_DEFAULT,
    content: {
      text: [
        'A deep groan reverberates through the hull.',
        'The patch job from last time is holding, but barely.',
        "One more hard knock and you'll be breathing vacuum.",
      ],
      speaker: null,
      art: 'narrative/scene_cond_hull_damage',
      mood: 'tense',
      choices: [
        {
          text: 'Note to self: find a repair dock.',
          next: null,
          effects: { costs: {}, rewards: {} },
        },
      ],
    },
  },

  {
    id: 'cond_debt_free',
    type: 'condition',
    category: 'narrative',
    trigger: {
      system: null,
      condition: { type: 'debt_below', value: 1 },
      chance: 1.0,
    },
    once: true,
    cooldown: 0,
    priority: NARRATIVE_PRIORITY_HIGH,
    content: {
      text: [
        'You stare at the balance sheet. Read it again.',
        'Zero. You owe nothing.',
        'The weight lifts. For the first time since you bought this ship, you can breathe.',
        "Perhaps it's time to see what opportunities the stations ahead have to offer.",
      ],
      speaker: null,
      art: 'narrative/scene_cond_debt_free',
      mood: 'triumphant',
      choices: [
        {
          text: "I'm free.",
          next: null,
          effects: { costs: {}, rewards: { karma: 2 } },
        },
      ],
    },
  },

  // === PASSENGER EVENTS ===

  {
    id: 'passenger_complaint_comfort',
    type: 'jump',
    category: 'narrative',
    trigger: { condition: { type: 'has_passenger' }, chance: 0.15 },
    once: false,
    cooldown: 3,
    priority: NARRATIVE_PRIORITY_DEFAULT,
    // Any passenger type can complain, so show whoever is on board.
    generateContent(state) {
      const passengerType = state.missions.active.find(
        (m) => m.type === 'passenger' && m.passenger?.type
      )?.passenger?.type;
      return passengerType
        ? { art: `narrative/passenger_${passengerType}` }
        : {};
    },
    content: {
      text: [
        'Your passenger complains about the cramped quarters.',
        "They're clearly uncomfortable.",
      ],
      speaker: null,
      art: 'narrative/passenger_business',
      mood: 'annoyed',
      choices: [
        {
          text: 'Apologize and offer refreshments.',
          next: null,
          effects: {
            costs: { credits: 200 },
            rewards: { passengerSatisfaction: 5 },
          },
        },
        {
          text: "It's a freighter, not a cruise ship.",
          next: null,
          effects: { costs: { passengerSatisfaction: 10 }, rewards: {} },
        },
        {
          text: 'Ignore the complaint.',
          next: null,
          effects: { costs: { passengerSatisfaction: 5 }, rewards: {} },
        },
      ],
    },
  },

  {
    id: 'passenger_wealthy_tip',
    type: 'dock',
    category: 'narrative',
    // Only a passenger no less pleased than when they boarded tips.
    trigger: {
      condition: {
        type: 'has_wealthy_passenger',
        value: PASSENGER_CONFIG.INITIAL_SATISFACTION,
      },
      // Less likely the less pleased the passenger is.
      chance: (state) =>
        (PASSENGER_CONFIG.WEALTHY_TIP_MAX_CHANCE *
          happiestWealthyPassenger(state).passenger.satisfaction) /
        100,
    },
    once: false,
    cooldown: 5,
    priority: NARRATIVE_PRIORITY_DEFAULT,
    // The happiest wealthy passenger tips, in proportion to their fare.
    generateContent(state) {
      const tipper = happiestWealthyPassenger(state);
      const fare = tipper.rewards.credits;
      if (fare === undefined) {
        throw new Error(`Passenger job ${tipper.id} has no fare`);
      }
      const tip = Math.round(
        (fare *
          PASSENGER_CONFIG.WEALTHY_TIP_FARE_SHARE *
          tipper.passenger.satisfaction) /
          100
      );
      return {
        choices: [
          {
            text: 'Accept graciously.',
            next: null,
            effects: { costs: {}, rewards: { credits: tip } },
          },
          {
            text: 'Decline politely.',
            next: null,
            effects: { costs: {}, rewards: { passengerSatisfaction: 10 } },
          },
        ],
      };
    },
    // Shown only if generation is skipped; the data tests require content.
    content: {
      text: [
        'Your wealthy passenger is impressed with your service.',
        'They offer a generous tip.',
      ],
      speaker: null,
      art: 'narrative/passenger_wealthy',
      mood: 'pleased',
      choices: [
        {
          text: 'Accept graciously.',
          next: null,
          effects: { costs: {}, rewards: {} },
        },
        {
          text: 'Decline politely.',
          next: null,
          effects: { costs: {}, rewards: { passengerSatisfaction: 10 } },
        },
      ],
    },
  },

  {
    id: 'passenger_family_children',
    type: 'jump',
    category: 'narrative',
    trigger: { condition: { type: 'has_family_passenger' }, chance: 0.2 },
    once: false,
    cooldown: 3,
    priority: NARRATIVE_PRIORITY_DEFAULT,
    content: {
      text: [
        'The children are getting restless.',
        'The parents look apologetic.',
      ],
      speaker: null,
      art: 'narrative/passenger_family',
      mood: 'neutral',
      choices: [
        {
          text: 'Show them the cockpit.',
          next: null,
          effects: { costs: {}, rewards: { passengerSatisfaction: 10 } },
        },
        {
          text: 'Give them some snacks.',
          next: null,
          effects: {
            costs: { credits: 100 },
            rewards: { passengerSatisfaction: 18 },
          },
        },
        {
          text: 'Ignore it.',
          next: null,
          effects: { costs: { passengerSatisfaction: 5 }, rewards: {} },
        },
      ],
    },
  },

  // === QUEST EVENTS ===

  {
    id: 'dock_barnards_pre_tanaka',
    type: 'dock',
    category: 'narrative',
    trigger: {
      system: ENDGAME_CONFIG.TANAKA_SYSTEM,
      condition: [
        {
          type: CONDITION_TYPES.FLAG_NOT_SET,
          flag: 'tanaka_met',
        },
        {
          type: CONDITION_TYPES.QUEST_STAGE,
          questId: 'tanaka',
          value: 0,
        },
      ],
      chance: 1.0,
    },
    once: true,
    cooldown: 0,
    priority: NARRATIVE_PRIORITY_HIGH,
    content: {
      text: [
        'You ask around about an engineer who works on drive modifications.',
        'A dock tech looks you over. "Tanaka? Yeah, she\'s here. But she doesn\'t talk to green pilots."',
        '"She wants pilots who\'ve seen the sector — been to enough ports to prove they\'re not just running one lane back and forth."',
      ],
      speaker: null,
      art: 'narrative/dock_tech_barnards',
      mood: 'neutral',
      choices: [
        {
          text: '"How many ports are we talking?"',
          next: 'dock_barnards_pre_tanaka_followup',
          effects: { costs: {}, rewards: {} },
        },
        {
          text: '"I\'ll be back."',
          next: null,
          effects: { costs: {}, rewards: {} },
        },
      ],
    },
  },

  {
    id: 'dock_barnards_pre_tanaka_followup',
    type: 'chain',
    category: 'narrative',
    trigger: { system: null, condition: null, chance: 1.0 },
    once: false,
    cooldown: 0,
    priority: 0,
    content: {
      text: [
        '"More than you\'ve got." The dock tech counts on her fingers.',
        '"Visit more systems. Get to know the network. She\'ll notice when you\'ve earned your stripes."',
      ],
      speaker: null,
      art: 'narrative/dock_tech_barnards',
      mood: 'neutral',
      choices: [
        {
          text: '"Got it. I\'ll explore more first."',
          next: null,
          effects: { costs: {}, rewards: {} },
        },
      ],
    },
  },

  {
    id: 'tanaka_intro',
    type: 'dock',
    category: 'narrative',
    trigger: {
      system: ENDGAME_CONFIG.TANAKA_SYSTEM,
      condition: [
        {
          type: CONDITION_TYPES.SYSTEMS_VISITED_COUNT,
          value: ENDGAME_CONFIG.TANAKA_UNLOCK_SYSTEMS_VISITED,
        },
        { type: CONDITION_TYPES.QUEST_STAGE, questId: 'tanaka', value: 0 },
      ],
      chance: 1.0,
    },
    once: true,
    cooldown: 0,
    priority: NARRATIVE_PRIORITY_CRITICAL,
    content: {
      text: [
        "A woman in engineer's coveralls watches your ship dock. She approaches as you exit the airlock.",
        '"Tanaka drive. Mark III, if I\'m not mistaken."',
        'She circles your ship, running a hand along the hull.',
        '"I\'m Yuki Tanaka. I designed that drive. Well, my father did. I improved it."',
      ],
      speaker: 'Yuki Tanaka',
      mood: 'mysterious',
      choices: [
        {
          text: '"It\'s a good drive. Reliable."',
          next: null,
          effects: { rewards: { karma: 1 } },
          flags: ['tanaka_met'],
        },
        {
          text: '"You\'re THE Tanaka? I\'ve heard of you."',
          next: null,
          effects: { rewards: { karma: 1 } },
          flags: ['tanaka_met'],
        },
        {
          text: '"What do you want?"',
          next: null,
          effects: {},
          flags: ['tanaka_met'],
        },
      ],
    },
  },
];
