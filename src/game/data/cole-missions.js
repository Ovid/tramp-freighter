import { COLE_DEBT_CONFIG, PASSENGER_CONFIG } from '@game/constants.js';

export const COLE_FAVOR_MISSIONS = [
  {
    id: 'cole_courier',
    offer:
      '"A small package. It goes where I say, it arrives sealed, and you never wonder what\'s in it."',
    type: 'delivery',
    source: 'cole',
    title: 'Sealed Package',
    description: 'Cole needs a sealed package delivered. No questions asked.',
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
    offer: '"A friend of mine needs a ride. He likes quiet, and so do I."',
    type: 'passenger',
    source: 'cole',
    title: 'Discreet Passenger',
    description: "One of Cole's associates needs quiet transport.",
    requirements: {
      deadline: 14,
      cargoSpace: 5,
    },
    reward: 0,
    abandonable: false,
    coleRepReward: 10,
    passenger: {
      name: 'Mr. Lisle',
      type: 'business',
      satisfaction: PASSENGER_CONFIG.INITIAL_SATISFACTION,
      satisfactionWeights: {
        ...PASSENGER_CONFIG.TYPES.business.satisfactionWeights,
      },
      dialogue: "Mr. Cole said you'd be discreet.",
    },
  },
  {
    id: 'cole_intimidation',
    offer:
      '"Nothing to carry. Just dock where I tell you. They\'ll know who sent you."',
    type: 'delivery',
    source: 'cole',
    title: 'Show of Presence',
    description: 'Dock at the specified station. Your arrival is the message.',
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
  const template = COLE_FAVOR_MISSIONS.find((t) => t.id === mission.templateId);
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
      text: 'Take the job.',
      next: null,
      effects: { costs: {}, rewards: { coleFavor: 'accept' } },
    },
  ];
  if (!mandatory) {
    choices.push({
      text: 'Not this time.',
      // Display only: declineFavor applies these, not the outcome's costs
      costLabel: `+${COLE_DEBT_CONFIG.HEAT_DECLINE_FAVOR} heat · Cole rep −${Math.abs(COLE_DEBT_CONFIG.REP_DECLINE_FAVOR)}`,
      next: null,
      effects: { costs: {}, rewards: { coleFavor: 'decline' } },
    });
  }
  return {
    text: [
      template.offer,
      // A mission's description is optional; a favor's is copied from here
      template.description,
      `Destination: ${destination.name}. ${mission.requirements.deadline} days.`,
      ...(mandatory ? ['"This isn\'t a request."'] : []),
    ],
    art: `scene/${mission.templateId}`,
    choices,
  };
}
