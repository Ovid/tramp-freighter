import { readdirSync, readFileSync } from 'node:fs';
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { GameCoordinator } from '@game/state/game-coordinator.js';
import { STAR_DATA } from '@game/data/star-data.js';
import { WORMHOLE_DATA } from '@game/data/wormhole-data.js';
import { FACTION_CONFIG } from '@game/constants/danger.js';
import { SHIP_CONFIG } from '@game/constants/ship.js';
import { SOL_SYSTEM_ID } from '@game/constants/game.js';

// The coordinator gates its development-only methods itself, so a production
// build refuses them whoever calls.

const AMOUNT = 4321;
const NPC_ID = 'tanaka_barnards';
const QUIRK_ID = Object.keys(SHIP_CONFIG.QUIRKS)[0];
const UPGRADE_ID = Object.keys(SHIP_CONFIG.UPGRADES)[0];
const FACTION = FACTION_CONFIG.FACTIONS[0];
const OTHER_STAR = STAR_DATA.find((s) => s.id !== SOL_SYSTEM_ID).id;

const CALLS = [
  ['setCredits', (g) => g.setCredits(AMOUNT)],
  ['updateCredits', (g) => g.updateCredits(AMOUNT)],
  ['setDebt', (g) => g.setDebt(AMOUNT)],
  ['updateDebt', (g) => g.updateDebt(AMOUNT)],
  ['setFuel', (g) => g.setFuel(1)],
  ['updateFuel', (g) => g.updateFuel(1)],
  ['addQuirk', (g) => g.addQuirk(QUIRK_ID)],
  ['removeQuirk', (g) => g.removeQuirk(g.getShip().quirks[0])],
  ['addUpgrade', (g) => g.addUpgrade(UPGRADE_ID)],
  ['removeUpgrade', (g) => g.removeUpgrade(UPGRADE_ID)],
  ['addToCargoArray', (g) => g.addToCargoArray([], { good: 'grain' }, 1)],
  ['updateHiddenCargo', (g) => g.updateHiddenCargo([])],
  ['setNpcRep', (g) => g.setNpcRep(NPC_ID, AMOUNT)],
  ['setKarma', (g) => g.setKarma(1)],
  ['setFactionRep', (g) => g.setFactionRep(FACTION, 1)],
  ['devTeleport', (g) => g.devTeleport(OTHER_STAR)],
  ['updateLocation', (g) => g.updateLocation(OTHER_STAR)],
  ['updateCargo', (g) => g.updateCargo([])],
  ['updateTime', (g) => g.updateTime(1)],
  ['updateShipCondition', (g) => g.updateShipCondition(1, 1, 1)],
  ['updateMarketConditions', (g) => g.updateMarketConditions(0, 'grain', 1)],
  ['updatePriceKnowledge', (g) => g.updatePriceKnowledge(OTHER_STAR, {})],
  ['updateActiveEvents', (g) => g.updateActiveEvents([])],
  ['updateQuestData', (g) => g.updateQuestData('tanaka', 'x', 1)],
  ['setDialogueState', (g) => g.setDialogueState(NPC_ID, 'greeting')],
  ['clearHiddenCargo', (g) => g.clearHiddenCargo()],
  ['setEventCooldown', (g) => g.setEventCooldown('x', 1)],
  ['setNarrativeFlag', (g) => g.setNarrativeFlag('x')],
  ['markEventFired', (g) => g.markEventFired('x')],
  ['incrementDangerFlag', (g) => g.incrementDangerFlag('piratesFought')],
  [
    'incrementPriceKnowledgeStaleness',
    (g) => g.incrementPriceKnowledgeStaleness(1),
  ],
  ['applyMarketRecovery', (g) => g.applyMarketRecovery(3)],
  [
    'recalculatePricesForKnownSystems',
    (g) => g.recalculatePricesForKnownSystems(),
  ],
  ['removeCargoForMission', (g) => g.removeCargoForMission('grain', 1)],
  ['addNPCFlags', (g) => g.addNPCFlags(NPC_ID, ['x'])],
  ['modifyColeRep', (g) => g.modifyColeRep(1)],
  ['modifyRepRaw', (g) => g.modifyRepRaw(NPC_ID, 1, 'test')],
  [
    'registerQuest',
    (g) => g.registerQuest({ id: 'x', stages: [], victoryStage: 1 }),
  ],
];

const READ_PREFIX = /^(get|is|has|can|count|validate)/;

/**
 * Method that nothing calls, or only a capability of the same name -> why it
 * still needs no gate
 */
const UNGATED = {
  modifyRep: 'applies the trust and quirk rules',
  applyTradeWithholding: 'applies a game rule',
  checkLoanDefaults: 'applies a game rule',
  checkMissionDeadlines: 'applies a game rule',
  applyEncounterOutcome: 'applies a game rule',
  assignShipQuirks: 'returns quirk ids and writes nothing',
  checkDistressCall: 'returns an encounter and writes nothing',
  registerEvent: 'event definitions are not game state',
  registerEvents: 'event definitions are not game state',
  saveGame: 'writes the save, not game state',
  applyQuirkModifiers: 'returns a number and writes nothing',
  checkQuestObjectives: 'returns whether they are met and writes nothing',
  startPavonisRun: 'sends an event and writes no game state',
  advanceQuest: 'applies a game rule',
  claimStageRewards: 'applies a game rule',
  contributeSupply: 'applies a game rule',
  takeTip: 'applies a game rule',
  claimNPCRepGain: 'applies a game rule',
  modifyKarma: 'applies a game rule',
  modifyFactionRep: 'applies a game rule',
  modifyAllPassengerSatisfaction: 'applies a game rule',
  failKidnappedPassengerJob: 'applies a game rule',
  recordNPCInteraction: 'records an event of play',
  completeJump: 'applies a game rule',
  resolveColeFavor: 'applies a game rule',
  removeRestrictedCargo: 'applies a game rule',
  failMissionsDueToCargoLoss: 'applies a game rule',
  updatePassengerSatisfaction: 'applies a game rule',
  calculateShipCapabilities: 'returns numbers and writes nothing',
};

describe('development-only coordinator methods in a production build', () => {
  let game;

  beforeEach(() => {
    vi.spyOn(console, 'log').mockImplementation(() => {});
    game = new GameCoordinator(STAR_DATA, WORMHOLE_DATA);
    game.initNewGame();
    vi.stubEnv('DEV', false);
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  it.each(CALLS)('%s refuses and changes nothing', (_name, call) => {
    const before = JSON.stringify(game.state);

    expect(() => call(game)).toThrow();
    expect(JSON.stringify(game.state)).toBe(before);
  });

  it('include every writer that only its own capability calls, or nothing', () => {
    const COORDINATOR = 'src/game/state/game-coordinator.js';
    // These call methods of the same names on what they are given, never on the
    // coordinator
    const NO_COORDINATOR =
      /^src\/game\/(state\/managers\/|data\/dialogue\/|game-dialogue\.js)/;
    // A capability that only passes its call to the method of the same name is
    // no caller: it could go to the manager instead
    const coordinator = readFileSync(COORDINATOR, 'utf8').replace(
      /\b(\w+): \(([^)]*)\) =>\s*this\.\1\(\2\)/g,
      ''
    );
    const callers = readdirSync('src', { recursive: true })
      .map((file) => `src/${file}`)
      .filter(
        (file) =>
          /\.jsx?$/.test(file) &&
          file !== COORDINATOR &&
          !NO_COORDINATOR.test(file)
      )
      .map((file) => readFileSync(file, 'utf8'))
      .join('\n');
    const isCalled = (name) =>
      new RegExp(`\\.${name}\\b`).test(callers) ||
      new RegExp(`\\bthis\\.${name}\\b`).test(coordinator);
    const gated = CALLS.map(([name]) => name);

    const uncalled = Object.entries(
      Object.getOwnPropertyDescriptors(GameCoordinator.prototype)
    )
      .filter(([, { value }]) => typeof value === 'function')
      .map(([name]) => name)
      .filter(
        (name) =>
          name !== 'constructor' &&
          !READ_PREFIX.test(name) &&
          !gated.includes(name) &&
          !isCalled(name)
      );

    expect(uncalled.sort()).toEqual(Object.keys(UNGATED).sort());
  });
});
