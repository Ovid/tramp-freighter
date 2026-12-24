/**
 * @fileoverview The jobs Marcus Cole demands as favors from a captain in his
 * debt, and the wording of his offers.
 */

import {
  PASSENGER_CONFIG,
  STORY_CARGO_TYPES,
} from '@game/constants/missions.js';
import { COLE_DEBT_CONFIG } from '@game/constants/npcs.js';
import { keyedChoice, keyedContent } from '@game/data/narrative-text.js';
import { keyOf } from '@i18n/index.js';

export const COLE_FAVOR_MISSIONS = [
  {
    id: 'cole_courier',
    type: 'delivery',
    source: 'cole',
    requirements: {
      deadline: 21,
      cargoSpace: 1,
    },
    missionCargo: {
      good: STORY_CARGO_TYPES[0],
      quantity: 1,
    },
    reward: 0,
    abandonable: false,
    coleRepReward: 8,
  },
  {
    id: 'cole_passenger',
    type: 'passenger',
    source: 'cole',
    requirements: {
      deadline: 14,
      cargoSpace: 5,
    },
    reward: 0,
    abandonable: false,
    coleRepReward: 10,
    passenger: {
      type: 'business',
      satisfaction: PASSENGER_CONFIG.INITIAL_SATISFACTION,
      satisfactionWeights: {
        ...PASSENGER_CONFIG.TYPES.business.satisfactionWeights,
      },
    },
  },
  {
    id: 'cole_intimidation',
    type: 'delivery',
    source: 'cole',
    requirements: {
      deadline: 21,
      cargoSpace: 0,
    },
    reward: 0,
    abandonable: false,
    coleRepReward: 12,
  },
];

/**
 * The offer narrative's content for a pending favor. A mandatory favor
 * has no way to say no.
 *
 * @param {{mission: import('@game/state/game-state').Mission, mandatory: boolean}} pendingFavor
 * @param {'tu' | 'vous'} register - How Cole addresses the captain
 * @throws {Error} If the mission's template is unknown, or it has no destination
 *   or deadline
 */
export function buildColeFavorOffer({ mission, mandatory }, register) {
  const template = COLE_FAVOR_MISSIONS.find(
    (favor) => favor.id === mission.templateId
  );
  if (!template) {
    throw new Error(`Unknown Cole favor template: ${mission.templateId}`);
  }
  if (!mission.destination) {
    throw new Error(`Cole favor ${mission.id} has no destination`);
  }
  const destination = mission.destination;
  const days = mission.requirements.deadline;
  if (days === undefined) {
    throw new Error(`Cole favor ${mission.id} has no deadline`);
  }
  /** @type {import('@game/state/game-state').NarrativeChoice[]} */
  const choices = [
    keyedChoice('game.mission.cole.accept', {
      next: null,
      effects: { costs: {}, rewards: { coleFavor: 'accept' } },
    }),
  ];
  if (!mandatory) {
    choices.push(
      keyedChoice(
        'game.mission.cole.decline',
        {
          // Display only: declineFavor applies these, not the outcome's costs
          costLabelKey: 'game.mission.cole.declineCost',
          next: null,
          effects: { costs: {}, rewards: { coleFavor: 'decline' } },
        },
        {
          heat: COLE_DEBT_CONFIG.HEAT_DECLINE_FAVOR,
          rep: Math.abs(COLE_DEBT_CONFIG.REP_DECLINE_FAVOR),
        }
      )
    );
  }
  return keyedContent(
    [
      keyOf('game.mission.cole', `${template.id}.offer`),
      keyOf('mission.cole', `${template.id}.description`),
      'game.mission.cole.destination',
      ...(mandatory
        ? /** @type {const} */ (['game.mission.cole.mandatory'])
        : []),
    ],
    { art: `scene/${mission.templateId}`, choices },
    { systemId: destination.systemId, days, register }
  );
}
