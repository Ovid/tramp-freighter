import { describe, expect, it } from 'vitest';
import { STAR_DATA } from '@game/data/star-data.js';

import {
  applyMigrations,
  migrateFromV6ToV7,
} from '@game/state/save-migrations.js';
import { findStructureProblem } from '@game/state/save-structure.js';

import { TEST_STAR_DATA, createRealGame } from '../test-utils.js';

const BARNARDS = 4;

/** A 6.x save's mission: its text was saved with it */
const cargoRun = () => ({
  id: 'cargo_run_3_12',
  type: 'delivery',
  title: 'Cargo Run: Grain to Sol',
  description: 'Standard delivery contract.',
  requirements: { destination: 0, deadline: 7 },
  destination: { systemId: 0, name: 'Sol' },
  missionCargo: { good: 'grain', quantity: 5 },
  rewards: { credits: 200 },
});
const passengerJob = (dialogue) => ({
  id: 'passenger_3_40',
  type: 'passenger',
  title: 'Passenger: Ada to Sol',
  description: 'Transport Ada to Sol.',
  requirements: { destination: 0, deadline: 7, cargoSpace: 2 },
  destination: { systemId: 0, name: 'Sol' },
  rewards: { credits: 800 },
  passenger: { name: 'Ada', type: 'scientist', satisfaction: 50, dialogue },
});
const coleFavor = () => ({
  id: 'cole_passenger_3_7',
  templateId: 'cole_passenger',
  type: 'passenger',
  source: 'cole',
  title: 'Discreet Passenger',
  description: "One of Cole's associates needs quiet transport.",
  requirements: { destination: BARNARDS, deadline: 14, cargoSpace: 5 },
  destination: { systemId: BARNARDS, name: "Barnard's Star" },
  rewards: { credits: 0 },
  passenger: {
    name: 'Mr. Lisle',
    type: 'business',
    satisfaction: 50,
    dialogue: "Mr. Cole said you'd be discreet.",
  },
});

// Built as a function because the migration changes the save in place
const v6Save = (openEncounter) => ({
  meta: { version: '6.0.0' },
  player: {
    finance: { pendingFavor: { mission: coleFavor(), mandatory: false } },
  },
  ship: {
    cargo: [
      // Bought before stacks kept their system id
      { good: 'grain', qty: 5, buyPrice: 12, buySystemName: "Barnard's Star" },
      {
        good: 'parts',
        qty: 2,
        buyPrice: 0,
        buySystem: 0,
        buySystemName: 'Salvaged',
      },
      { good: 'ore', qty: 1, buyPrice: 9, buySystem: 0, buySystemName: 'Sol' },
    ],
    hiddenCargo: [
      { good: 'ore', qty: 1, buyPrice: 9, buySystemName: 'Atlantis' },
    ],
  },
  npcs: {
    wei_chen: {
      storedCargo: [
        { good: 'ore', qty: 3, buyPrice: 14, buySystemName: 'Sol' },
      ],
    },
  },
  world: { openEncounter },
  missions: {
    active: [cargoRun(), passengerJob("I'm studying stellar phenomena.")],
    board: [passengerJob('Lines change between releases.')],
    pendingFailureNotices: [
      {
        id: 'cargo_run_1_3',
        title: 'Cargo Run: Ore to Sol',
        destination: 'Sol',
        bannedFrom: 0,
        fee: 50,
      },
    ],
  },
});

const DISTRESS = {
  type: 'distress_call',
  encounter: {
    id: 'distress_3_0',
    type: 'civilian_distress',
    description: 'A civilian vessel is broadcasting a distress signal.',
    options: ['respond', 'ignore', 'loot'],
  },
};
const DISTRESS_OPEN = {
  encounter: DISTRESS,
  phase: 'initial',
  escalated: false,
};
const PIRATE = {
  type: 'pirate',
  encounter: { id: 'p1', type: 'pirate', systemId: 0, threatLevel: 'moderate' },
};

describe('migrateFromV6ToV7', () => {
  it('stamps 7.0.0', () => {
    expect(migrateFromV6ToV7(v6Save(null), STAR_DATA).meta.version).toBe(
      '7.0.0'
    );
  });

  it('drops the text saved with each mission', () => {
    const s = migrateFromV6ToV7(v6Save(null), STAR_DATA);
    const missions = [
      ...s.missions.active,
      ...s.missions.board,
      s.player.finance.pendingFavor.mission,
    ];
    for (const mission of missions) {
      expect(mission, mission.id).not.toHaveProperty('title');
      expect(mission, mission.id).not.toHaveProperty('description');
      expect(mission.destination, mission.id).toEqual({
        systemId: mission.requirements.destination,
      });
      if (mission.passenger) {
        expect(mission.passenger, mission.id).not.toHaveProperty('dialogue');
      }
    }
  });

  it("finds a passenger's line by its English text, or takes the first", () => {
    const s = migrateFromV6ToV7(v6Save(null), STAR_DATA);
    expect(s.missions.active[1].passenger.line).toBe(1);
    expect(s.missions.board[0].passenger.line).toBe(0);
  });

  it("keeps no name or line on a Cole favor's passenger", () => {
    const { passenger } = migrateFromV6ToV7(v6Save(null), STAR_DATA).player
      .finance.pendingFavor.mission;
    expect(passenger).not.toHaveProperty('name');
    expect(passenger).not.toHaveProperty('line');
  });

  it('names the template of a Cole favor saved before favors kept it', () => {
    const save = v6Save(null);
    const { templateId, ...favor } = coleFavor();
    save.missions.active.push(favor);
    save.player.finance.pendingFavor.mission = { ...favor };
    const s = migrateFromV6ToV7(save, STAR_DATA);
    expect(s.missions.active[2].templateId).toBe(templateId);
    expect(s.player.finance.pendingFavor.mission.templateId).toBe(templateId);
  });

  it('drops pending failure notices, whose text cannot be rebuilt', () => {
    expect(
      migrateFromV6ToV7(v6Save(null), STAR_DATA).missions.pendingFailureNotices
    ).toEqual([]);
  });

  it('resolves an origin name against the map it is given', () => {
    const stack = (name) => ({
      good: 'ore',
      qty: 1,
      buyPrice: 9,
      buySystemName: name,
    });
    const save = {
      meta: { version: '6.0.0' },
      ship: { cargo: [stack('Proxima Centauri'), stack("Barnard's Star")] },
    };
    const [offMap, onMap] = applyMigrations(save, TEST_STAR_DATA).ship.cargo;
    expect(offMap).not.toHaveProperty('buySystem');
    expect(onMap).toMatchObject({ buySystem: BARNARDS });
  });

  it('keeps where cargo came from as an id, never a name', () => {
    const s = migrateFromV6ToV7(v6Save(null), STAR_DATA);
    const [bought, salvaged, sol] = s.ship.cargo;
    expect(bought).toMatchObject({ buySystem: BARNARDS });
    expect(salvaged).toMatchObject({ buySystem: 0, salvaged: true });
    expect(sol).toMatchObject({ buySystem: 0 });
    expect(sol).not.toHaveProperty('salvaged');
    const [unknown] = s.ship.hiddenCargo;
    expect(unknown).not.toHaveProperty('buySystem');
    const stacks = [
      ...s.ship.cargo,
      ...s.ship.hiddenCargo,
      ...s.npcs.wei_chen.storedCargo,
    ];
    for (const stack of stacks)
      expect(stack).not.toHaveProperty('buySystemName');
  });

  it('renames the mission good a day of early builds called sealed_containers', () => {
    const old = () => ({ good: 'sealed_containers', qty: 5, buyPrice: 0 });
    const job = () => ({
      ...cargoRun(),
      missionCargo: { good: 'sealed_containers', quantity: 5 },
    });
    const save = v6Save();
    save.ship.cargo = [old()];
    save.ship.hiddenCargo = [old()];
    save.npcs.wei_chen.storedCargo = [old()];
    save.missions.active = [job()];
    save.missions.board = [job()];

    const { ship, npcs, missions } = migrateFromV6ToV7(save, STAR_DATA);

    const goods = [
      ship.cargo[0],
      ship.hiddenCargo[0],
      npcs.wei_chen.storedCargo[0],
      missions.active[0].missionCargo,
      missions.board[0].missionCargo,
    ].map(({ good }) => good);
    expect(goods).toEqual(Array(goods.length).fill('registered_freight'));
  });

  it('drops the text saved with an open distress call', () => {
    const s = migrateFromV6ToV7(
      v6Save(structuredClone(DISTRESS_OPEN)),
      STAR_DATA
    );
    expect(s.world.openEncounter.encounter.encounter).not.toHaveProperty(
      'description'
    );
  });

  it("keeps a failed flee's damage and drops its text", () => {
    const s = migrateFromV6ToV7(
      v6Save({
        encounter: PIRATE,
        phase: 'combat',
        escalated: false,
        fleeFailed: {
          hullDamage: 20,
          description: 'Evasive maneuvers failed.',
        },
      }),
      STAR_DATA
    );
    expect(s.world.openEncounter.fleeFailed).toEqual({ hullDamage: 20 });
  });
});

describe('a 7.x save', () => {
  // Cargo or a passenger is enough to build a title, but a job of a type the
  // game doesn't know could be accepted and never completed
  it.each([
    ['cargo', { missionCargo: { good: 'grain', quantity: 5 } }],
    ['a passenger', { passenger: { name: 'Ada', type: 'family', line: 0 } }],
    ['nothing', {}],
  ])('is refused for a mission of unknown type carrying %s', (_, load) => {
    const game = createRealGame();
    const save = structuredClone(game.state);
    save.missions.board = [
      {
        id: 'odd_1',
        type: 'unknown',
        requirements: { destination: 0 },
        ...load,
      },
    ];
    expect(findStructureProblem(save)).toBe(
      'missions.board[0] has no text: No text for mission type unknown'
    );
  });
});
