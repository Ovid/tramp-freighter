import { COLE_DEBT_CONFIG, PASSENGER_CONFIG } from '@game/constants.js';
import { missionText } from '@game/mission-text.js';
import { starName } from '@game/utils/display-names.js';
import { keyOf, t } from '@i18n/index.js';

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
      good: 'sealed_package',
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
 */
export function buildColeFavorOffer({ mission, mandatory }) {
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
  /** @type {import('@game/state/game-state').NarrativeChoice[]} */
  const choices = [
    {
      text: t('game.mission.cole.accept'),
      next: null,
      effects: { costs: {}, rewards: { coleFavor: 'accept' } },
    },
  ];
  if (!mandatory) {
    choices.push({
      text: t('game.mission.cole.decline'),
      // Display only: declineFavor applies these, not the outcome's costs
      costLabel: t('game.mission.cole.declineCost', {
        heat: COLE_DEBT_CONFIG.HEAT_DECLINE_FAVOR,
        rep: Math.abs(COLE_DEBT_CONFIG.REP_DECLINE_FAVOR),
      }),
      next: null,
      effects: { costs: {}, rewards: { coleFavor: 'decline' } },
    });
  }
  return {
    text: [
      t(keyOf('game.mission.cole', `${template.id}.offer`)),
      missionText(mission).description,
      t('game.mission.cole.destination', {
        system: starName(destination.systemId),
        days: mission.requirements.deadline,
      }),
      ...(mandatory ? [t('game.mission.cole.mandatory')] : []),
    ],
    art: `scene/${mission.templateId}`,
    choices,
  };
}
