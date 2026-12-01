import { PASSENGER_CONFIG } from '@game/constants.js';

export const COLE_FAVOR_MISSIONS = [
  {
    id: 'cole_courier',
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
      dialogue: ["Mr. Cole said you'd be discreet."],
    },
  },
  {
    id: 'cole_intimidation',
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
