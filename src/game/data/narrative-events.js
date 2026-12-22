import { PASSENGER_CONFIG } from '@game/constants/missions.js';
import {
  CONDITION_TYPES,
  ENDGAME_CONFIG,
  NARRATIVE_EVENT_CONFIG,
} from '@game/constants/narrative.js';
import { buildColeFavorOffer } from '@game/data/cole-missions.js';
import { keyedChoice, keyedContent } from '@game/data/narrative-text.js';
import { buildNewsBroadcast } from '@game/data/news-snippets.js';
import { formsOfAddress, MARCUS_COLE } from '@game/data/npc-data.js';
import { getFuelPricePerUnit } from '@game/utils/navigation-formulas.js';
import { buildEncounterSeed, SeededRandom } from '@game/utils/seeded-random.js';
import { getWormholeGraph } from '@game/utils/wormhole-graph.js';

const {
  NARRATIVE_PRIORITY_COLE_FAVOR,
  NARRATIVE_PRIORITY_CRITICAL,
  NARRATIVE_PRIORITY_HIGH,
  NARRATIVE_PRIORITY_DEFAULT,
  NARRATIVE_PRIORITY_LOW,
  RUMOR_MAX_HOPS,
  CHEAP_FUEL_FILL_TO,
  CHEAP_FUEL_PRICE_MULTIPLIER,
  REGION_EVENT_BRIBE,
} = NARRATIVE_EVENT_CONFIG;

/**
 * The cost tag shows the price, so the text says how much fuel it buys.
 * @param {import('@game/state/game-state').NarrativeChoice['effects']} effects
 */
const cheapFuelDeal = (effects) =>
  keyedChoice(
    'narrative.dock_cheap_fuel.choice.deal',
    { next: null, effects },
    { fuel: CHEAP_FUEL_FILL_TO }
  );

/**
 * One first-dock event per region. A story event outranks these, and each
 * fires once, so a region's event comes on the first dock with none due.
 * @param {import('@game/state/game-state').RegionId} id
 * @param {string} art
 * @param {import('@i18n/index.js').MessageKey[]} lines
 * @param {[import('@i18n/index.js').MessageKey, import('@game/state/game-state').NarrativeChoice['effects']][]} choices
 * @returns {import('@game/state/game-state').EventDefinition}
 */
function regionDock(id, art, lines, choices) {
  return {
    id: `dock_region_${id}`,
    type: 'dock',
    category: 'narrative',
    trigger: {
      system: null,
      condition: { type: 'in_region', region: id },
      chance: 1.0,
    },
    once: true,
    cooldown: 0,
    priority: NARRATIVE_PRIORITY_DEFAULT,
    content: keyedContent(lines, {
      speaker: null,
      art,
      mood: 'neutral',
      choices: choices.map(([key, effects]) =>
        keyedChoice(key, { next: null, effects })
      ),
    }),
  };
}

const noEffect = { costs: {}, rewards: {} };
const karma = (/** @type {number} */ k) => ({
  costs: {},
  rewards: { karma: k },
});

function regionDockEvents() {
  return [
    regionDock(
      'sol_sphere',
      'encounter/inspection',
      [
        'narrative.dock_region_sol_sphere.0',
        'narrative.dock_region_sol_sphere.1',
      ],
      [
        ['narrative.dock_region_sol_sphere.choice.forms', noEffect],
        [
          'narrative.dock_region_sol_sphere.choice.bribe',
          { costs: { credits: REGION_EVENT_BRIBE }, rewards: { karma: -1 } },
        ],
      ]
    ),
    regionDock(
      'centauri_cluster',
      'narrative/scene_region_centauri',
      [
        'narrative.dock_region_centauri_cluster.0',
        'narrative.dock_region_centauri_cluster.1',
      ],
      [
        ['narrative.dock_region_centauri_cluster.choice.share', karma(1)],
        ['narrative.dock_region_centauri_cluster.choice.decline', noEffect],
      ]
    ),
    regionDock(
      'sirius_compact',
      'narrative/scene_region_sirius',
      [
        'narrative.dock_region_sirius_compact.0',
        'narrative.dock_region_sirius_compact.1',
      ],
      [
        ['narrative.dock_region_sirius_compact.choice.toast', karma(1)],
        ['narrative.dock_region_sirius_compact.choice.slip', karma(-1)],
      ]
    ),
    regionDock(
      'eridani_federation',
      'narrative/scene_region_eridani',
      [
        'narrative.dock_region_eridani_federation.0',
        'narrative.dock_region_eridani_federation.1',
      ],
      [
        ['narrative.dock_region_eridani_federation.choice.respect', karma(1)],
        ['narrative.dock_region_eridani_federation.choice.cross', karma(-1)],
      ]
    ),
    regionDock(
      'outer_reach',
      'narrative/scene_region_outer_reach',
      [
        'narrative.dock_region_outer_reach.0',
        'narrative.dock_region_outer_reach.1',
      ],
      [
        ['narrative.dock_region_outer_reach.choice.take', karma(-1)],
        ['narrative.dock_region_outer_reach.choice.refuse', karma(1)],
      ]
    ),
  ];
}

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
 * - content: { text[], speaker, art, mood, choices[] }, built by
 *   keyedContent and keyedChoice so its words come from the catalog
 *   speaker is an NPC id, or null; art is a 'category/key' portrait path,
 *   for events without an NPC speaker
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
    content: keyedContent(
      [
        'narrative.dock_sol_first.0',
        'narrative.dock_sol_first.1',
        'narrative.dock_sol_first.2',
      ],
      {
        speaker: null,
        art: 'narrative/scene_dock_sol_first',
        mood: 'neutral',
        choices: [
          keyedChoice('narrative.dock_sol_first.choice.work', {
            next: null,
            effects: { costs: {}, rewards: {} },
          }),
        ],
      }
    ),
  },

  {
    id: 'dock_barnards_first',
    type: 'dock',
    category: 'narrative',
    trigger: { system: 4, condition: { type: 'first_dock' }, chance: 1.0 },
    once: true,
    cooldown: 0,
    priority: NARRATIVE_PRIORITY_HIGH,
    content: keyedContent(
      [
        'narrative.dock_barnards_first.0',
        'narrative.dock_barnards_first.1',
        'narrative.dock_barnards_first.2',
      ],
      {
        speaker: null,
        art: 'npc/chen_barnards',
        mood: 'neutral',
        choices: [
          keyedChoice('narrative.dock_barnards_first.choice.wave', {
            next: null,
            effects: { costs: {}, rewards: {} },
          }),
          keyedChoice('narrative.dock_barnards_first.choice.introduce', {
            next: null,
            effects: { costs: {}, rewards: { karma: 1 } },
          }),
          keyedChoice('narrative.dock_barnards_first.choice.ignore', {
            next: null,
            effects: { costs: {}, rewards: { karma: -1 } },
          }),
        ],
      }
    ),
  },

  {
    id: 'dock_generic_rumor',
    type: 'dock',
    category: 'narrative',
    trigger: { system: null, condition: null, chance: 0.15 },
    once: false,
    cooldown: 10,
    priority: NARRATIVE_PRIORITY_LOW,
    generateContent(state, starData, wormholeData) {
      const activeEvents = state.world.activeEvents || [];
      const currentSystem = state.player.currentSystem;
      // Never lists the current system: a tip about the station the player is
      // docked at tells them nothing the market screen doesn't
      const reachable = getWormholeGraph(
        starData,
        wormholeData
      ).getReachableSystems(currentSystem, RUMOR_MAX_HOPS);
      const reachableIds = new Set(reachable.map((r) => r.systemId));

      const nearbyEvents = activeEvents.filter((e) =>
        reachableIds.has(e.systemId)
      );

      const event = nearbyEvents[0];
      if (event) {
        const system = starData.find((s) => s.id === event.systemId);
        const commodity = Object.keys(event.modifiers || {})[0];

        if (system && commodity) {
          // The commodity id reads as the English word; French picks its own
          return keyedContent(
            [
              'narrative.dockworker.approach',
              'narrative.dock_generic_rumor.tip',
            ],
            {},
            { good: commodity, systemId: system.id }
          );
        }
      }

      return keyedContent(
        ['narrative.dockworker.approach', 'narrative.dock_generic_rumor.vague'],
        {}
      );
    },
    content: keyedContent(
      ['narrative.dockworker.approach', 'narrative.dock_generic_rumor.vague'],
      {
        speaker: null,
        art: 'narrative/dockworker_m',
        mood: 'neutral',
        choices: [
          keyedChoice('narrative.dock_generic_rumor.choice.thanks', {
            next: null,
            effects: { costs: {}, rewards: {} },
          }),
          keyedChoice('narrative.choice.mindOwnBusiness', {
            next: null,
            effects: { costs: {}, rewards: { karma: -1 } },
          }),
        ],
      }
    ),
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
    content: keyedContent(
      [
        'narrative.dock_beyond_the_lanes_rumor.0',
        'narrative.dock_beyond_the_lanes_rumor.1',
        'narrative.dock_beyond_the_lanes_rumor.2',
      ],
      {
        speaker: null,
        art: 'narrative/dockworker_f',
        mood: 'mysterious',
        choices: [
          keyedChoice('narrative.dock_beyond_the_lanes_rumor.choice.where', {
            next: null,
            effects: { costs: {}, rewards: {} },
          }),
          keyedChoice('narrative.dock_beyond_the_lanes_rumor.choice.enough', {
            next: null,
            effects: { costs: {}, rewards: {} },
          }),
        ],
      }
    ),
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
    content: keyedContent(
      [
        'narrative.dockworker.approach',
        'narrative.dock_barnards_engineer_rumor.1',
        'narrative.dock_barnards_engineer_rumor.2',
      ],
      {
        speaker: null,
        art: 'narrative/dockworker_m',
        mood: 'neutral',
        choices: [
          keyedChoice('narrative.dock_barnards_engineer_rumor.choice.visit', {
            next: null,
            effects: { costs: {}, rewards: {} },
          }),
          keyedChoice('narrative.choice.mindOwnBusiness', {
            next: null,
            effects: { costs: {}, rewards: { karma: -1 } },
          }),
        ],
      }
    ),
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
          cheapFuelDeal({
            costs: { credits: price },
            rewards: { fuelMinimum: CHEAP_FUEL_FILL_TO },
          }),
          keyedChoice('narrative.dock_cheap_fuel.choice.no', {
            next: null,
            effects: { costs: {}, rewards: {} },
          }),
        ],
      };
    },
    content: keyedContent(
      ['narrative.dock_cheap_fuel.0', 'narrative.dock_cheap_fuel.1'],
      {
        speaker: null,
        art: 'narrative/mechanic_fuel',
        mood: 'tense',
        choices: [
          cheapFuelDeal({
            costs: { credits: 500 },
            rewards: { fuelMinimum: CHEAP_FUEL_FILL_TO },
          }),
          keyedChoice('narrative.dock_cheap_fuel.choice.no', {
            next: null,
            effects: { costs: {}, rewards: {} },
          }),
        ],
      }
    ),
  },

  ...regionDockEvents(),

  // === JUMP EVENTS ===

  {
    id: 'jump_salvage',
    type: 'jump',
    category: 'narrative',
    trigger: { system: null, condition: null, chance: 'salvage_chance' },
    once: false,
    cooldown: 5,
    priority: NARRATIVE_PRIORITY_DEFAULT,
    content: keyedContent(
      ['narrative.jump_salvage.0', 'narrative.jump_salvage.1'],
      {
        speaker: null,
        art: 'narrative/scene_jump_salvage',
        mood: 'neutral',
        choices: [
          keyedChoice('narrative.jump_salvage.choice.investigate', {
            next: 'jump_salvage_result',
            effects: { costs: { fuel: 2 }, rewards: {} },
          }),
          keyedChoice('narrative.jump_salvage.choice.keepMoving', {
            next: null,
            effects: { costs: {}, rewards: {} },
          }),
        ],
      }
    ),
  },

  {
    id: 'jump_salvage_result',
    type: 'chain',
    category: 'narrative',
    trigger: { system: null, condition: null, chance: 1.0 },
    once: false,
    cooldown: 0,
    priority: 0,
    content: keyedContent(
      ['narrative.jump_salvage_result.0', 'narrative.jump_salvage_result.1'],
      {
        speaker: null,
        art: 'narrative/scene_jump_salvage_result',
        mood: 'neutral',
        choices: [
          keyedChoice('narrative.jump_salvage_result.choice.load', {
            next: null,
            effects: {
              costs: {},
              rewards: {
                cargo: [
                  {
                    good: 'parts',
                    qty: 3,
                    buyPrice: 0,
                  },
                ],
              },
            },
          }),
        ],
      }
    ),
  },

  {
    id: 'jump_quiet_moment',
    type: 'jump',
    category: 'narrative',
    trigger: { system: null, condition: null, chance: 0.08 },
    once: false,
    cooldown: 3,
    priority: NARRATIVE_PRIORITY_LOW,
    content: keyedContent(
      [
        'narrative.jump_quiet_moment.0',
        'narrative.jump_quiet_moment.1',
        'narrative.jump_quiet_moment.2',
      ],
      {
        speaker: null,
        art: 'narrative/scene_jump_quiet_moment',
        mood: 'calm',
        choices: [
          keyedChoice('narrative.jump_quiet_moment.choice.enjoy', {
            next: null,
            effects: { costs: {}, rewards: { karma: 1 } },
          }),
          keyedChoice('narrative.jump_quiet_moment.choice.work', {
            next: null,
            effects: { costs: {}, rewards: {} },
          }),
        ],
      }
    ),
  },

  {
    id: 'jump_strange_signal',
    type: 'jump',
    category: 'narrative',
    trigger: { system: null, condition: null, chance: 0.04 },
    once: false,
    cooldown: 7,
    priority: NARRATIVE_PRIORITY_DEFAULT,
    content: keyedContent(
      [
        'narrative.jump_strange_signal.0',
        'narrative.jump_strange_signal.1',
        'narrative.jump_strange_signal.2',
      ],
      {
        speaker: null,
        art: 'narrative/scene_jump_strange_signal',
        mood: 'mysterious',
        choices: [
          keyedChoice('narrative.jump_strange_signal.choice.log', {
            next: null,
            effects: { costs: {}, rewards: { karma: 1 } },
          }),
          keyedChoice('narrative.jump_strange_signal.choice.ignore', {
            next: null,
            effects: { costs: {}, rewards: {} },
          }),
        ],
      }
    ),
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
    content: keyedContent(
      ['narrative.cole.message', 'narrative.time_debt_warning.1'],
      {
        speaker: 'cole_sol',
        mood: 'threatening',
        choices: [
          keyedChoice('narrative.time_debt_warning.choice.delete', {
            next: null,
            effects: { costs: {}, rewards: {} },
          }),
        ],
      }
    ),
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
    content: keyedContent(
      ['narrative.cole.message', 'narrative.cole_first_payment_hint.1'],
      {
        speaker: 'cole_sol',
        mood: 'neutral',
        choices: [
          keyedChoice('narrative.cole_first_payment_hint.choice.keepInMind', {
            next: null,
            effects: { costs: {}, rewards: {} },
          }),
        ],
      }
    ),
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
      const rep = state.npcs?.[MARCUS_COLE.id]?.rep ?? MARCUS_COLE.initialRep;
      return buildColeFavorOffer(
        pendingFavor,
        formsOfAddress(MARCUS_COLE, rep).register
      );
    },
    // Shown only if generation is skipped; the data tests require content
    content: keyedContent(['narrative.cole_favor_offer.0'], {
      speaker: 'cole_sol',
      art: 'scene/cole_courier',
      mood: 'neutral',
      choices: [
        keyedChoice('narrative.cole_favor_offer.choice.take', {
          next: null,
          effects: { costs: {}, rewards: { coleFavor: 'accept' } },
        }),
      ],
    }),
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
    content: keyedContent(['narrative.time_news_broadcast.0'], {
      speaker: null,
      art: 'narrative/news_anchor',
      mood: 'neutral',
      choices: [
        keyedChoice('news.off', {
          next: null,
          effects: { costs: {}, rewards: {} },
        }),
      ],
    }),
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
    content: keyedContent(
      [
        'narrative.cond_low_fuel.0',
        'narrative.cond_low_fuel.1',
        'narrative.cond_low_fuel.2',
      ],
      {
        speaker: null,
        art: 'narrative/scene_cond_low_fuel',
        mood: 'tense',
        choices: [
          keyedChoice('narrative.cond_low_fuel.choice.topOff', {
            next: null,
            effects: { costs: {}, rewards: {} },
          }),
        ],
      }
    ),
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
    content: keyedContent(
      [
        'narrative.cond_hull_damage.0',
        'narrative.cond_hull_damage.1',
        'narrative.cond_hull_damage.2',
      ],
      {
        speaker: null,
        art: 'narrative/scene_cond_hull_damage',
        mood: 'tense',
        choices: [
          keyedChoice('narrative.cond_hull_damage.choice.repair', {
            next: null,
            effects: { costs: {}, rewards: {} },
          }),
        ],
      }
    ),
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
    content: keyedContent(
      [
        'narrative.cond_debt_free.0',
        'narrative.cond_debt_free.1',
        'narrative.cond_debt_free.2',
        'narrative.cond_debt_free.3',
      ],
      {
        speaker: null,
        art: 'narrative/scene_cond_debt_free',
        mood: 'triumphant',
        choices: [
          keyedChoice('narrative.cond_debt_free.choice.free', {
            next: null,
            effects: { costs: {}, rewards: { karma: 2 } },
          }),
        ],
      }
    ),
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
    content: keyedContent(
      [
        'narrative.passenger_complaint_comfort.0',
        'narrative.passenger_complaint_comfort.1',
      ],
      {
        speaker: null,
        art: 'narrative/passenger_business',
        mood: 'annoyed',
        choices: [
          keyedChoice(
            'narrative.passenger_complaint_comfort.choice.apologize',
            {
              next: null,
              effects: {
                costs: { credits: 200 },
                rewards: { passengerSatisfaction: 5 },
              },
            }
          ),
          keyedChoice(
            'narrative.passenger_complaint_comfort.choice.freighter',
            {
              next: null,
              effects: { costs: { passengerSatisfaction: 10 }, rewards: {} },
            }
          ),
          keyedChoice('narrative.passenger_complaint_comfort.choice.ignore', {
            next: null,
            effects: { costs: { passengerSatisfaction: 5 }, rewards: {} },
          }),
        ],
      }
    ),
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
          keyedChoice('narrative.passenger_wealthy_tip.choice.accept', {
            next: null,
            effects: { costs: {}, rewards: { credits: tip } },
          }),
          keyedChoice('narrative.passenger_wealthy_tip.choice.decline', {
            next: null,
            effects: { costs: {}, rewards: { passengerSatisfaction: 10 } },
          }),
        ],
      };
    },
    // Shown only if generation is skipped; the data tests require content.
    content: keyedContent(
      [
        'narrative.passenger_wealthy_tip.0',
        'narrative.passenger_wealthy_tip.1',
      ],
      {
        speaker: null,
        art: 'narrative/passenger_wealthy',
        mood: 'pleased',
        choices: [
          keyedChoice('narrative.passenger_wealthy_tip.choice.accept', {
            next: null,
            effects: { costs: {}, rewards: {} },
          }),
          keyedChoice('narrative.passenger_wealthy_tip.choice.decline', {
            next: null,
            effects: { costs: {}, rewards: { passengerSatisfaction: 10 } },
          }),
        ],
      }
    ),
  },

  {
    id: 'passenger_family_children',
    type: 'jump',
    category: 'narrative',
    trigger: { condition: { type: 'has_family_passenger' }, chance: 0.2 },
    once: false,
    cooldown: 3,
    priority: NARRATIVE_PRIORITY_DEFAULT,
    content: keyedContent(
      [
        'narrative.passenger_family_children.0',
        'narrative.passenger_family_children.1',
      ],
      {
        speaker: null,
        art: 'narrative/passenger_family',
        mood: 'neutral',
        choices: [
          keyedChoice('narrative.passenger_family_children.choice.cockpit', {
            next: null,
            effects: { costs: {}, rewards: { passengerSatisfaction: 10 } },
          }),
          keyedChoice('narrative.passenger_family_children.choice.snacks', {
            next: null,
            effects: {
              costs: { credits: 100 },
              rewards: { passengerSatisfaction: 18 },
            },
          }),
          keyedChoice('narrative.passenger_family_children.choice.ignore', {
            next: null,
            effects: { costs: { passengerSatisfaction: 5 }, rewards: {} },
          }),
        ],
      }
    ),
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
    content: keyedContent(
      [
        'narrative.dock_barnards_pre_tanaka.0',
        'narrative.dock_barnards_pre_tanaka.1',
        'narrative.dock_barnards_pre_tanaka.2',
      ],
      {
        speaker: null,
        art: 'narrative/dock_tech_barnards',
        mood: 'neutral',
        choices: [
          keyedChoice('narrative.dock_barnards_pre_tanaka.choice.howMany', {
            next: 'dock_barnards_pre_tanaka_followup',
            effects: { costs: {}, rewards: {} },
          }),
          keyedChoice('narrative.dock_barnards_pre_tanaka.choice.back', {
            next: null,
            effects: { costs: {}, rewards: {} },
          }),
        ],
      }
    ),
  },

  {
    id: 'dock_barnards_pre_tanaka_followup',
    type: 'chain',
    category: 'narrative',
    trigger: { system: null, condition: null, chance: 1.0 },
    once: false,
    cooldown: 0,
    priority: 0,
    content: keyedContent(
      [
        'narrative.dock_barnards_pre_tanaka_followup.0',
        'narrative.dock_barnards_pre_tanaka_followup.1',
      ],
      {
        speaker: null,
        art: 'narrative/dock_tech_barnards',
        mood: 'neutral',
        choices: [
          keyedChoice(
            'narrative.dock_barnards_pre_tanaka_followup.choice.explore',
            {
              next: null,
              effects: { costs: {}, rewards: {} },
            }
          ),
        ],
      }
    ),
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
    content: keyedContent(
      [
        'narrative.tanaka_intro.0',
        'narrative.tanaka_intro.1',
        'narrative.tanaka_intro.2',
        'narrative.tanaka_intro.3',
      ],
      {
        speaker: 'tanaka_barnards',
        mood: 'mysterious',
        choices: [
          keyedChoice('narrative.tanaka_intro.choice.goodDrive', {
            next: null,
            effects: { rewards: { karma: 1 } },
            flags: ['tanaka_met'],
          }),
          keyedChoice('narrative.tanaka_intro.choice.theTanaka', {
            next: null,
            effects: { rewards: { karma: 1 } },
            flags: ['tanaka_met'],
          }),
          keyedChoice('narrative.tanaka_intro.choice.whatWant', {
            next: null,
            effects: {},
            flags: ['tanaka_met'],
          }),
        ],
      }
    ),
  },
];
