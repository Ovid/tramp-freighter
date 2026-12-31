import { describe, expect, it } from 'vitest';

import { acceptJob, createRealGame } from '../test-utils.js';

const SOL = 0;
const DESTINATION = 1;
const DEADLINE = 5;

const cargoJob = (credits) => ({
  id: 'job',
  type: 'delivery',
  giverSystem: SOL,
  requirements: { destination: DESTINATION, deadline: DEADLINE },
  missionCargo: { good: 'unmarked_crates', quantity: 5 },
  rewards: { credits },
  penalties: { failure: { faction: { traders: -2 } } },
});

const passengerJob = (credits) => ({
  id: 'job',
  type: 'passenger',
  giverSystem: SOL,
  requirements: { destination: DESTINATION, deadline: DEADLINE, cargoSpace: 2 },
  rewards: { credits },
  penalties: { failure: { faction: { civilians: -3 } } },
  passenger: {
    type: 'business',
    satisfaction: 50,
    satisfactionWeights: { speed: 0.6, comfort: 0.4 },
  },
});

function gameWithJob(job) {
  const game = createRealGame({ seed: 'settlement' });
  expect(acceptJob(game, job).success).toBe(true);
  return game;
}

const jobIds = ({ state }) => ({
  active: state.missions.active.map((job) => job.id),
  failed: state.missions.failed,
});

describe('a job past its deadline', () => {
  // A tenth of 2,485 is 248.5, and a fee rounds up
  it.each([
    ['cargo', 5000, 249, cargoJob],
    ['cargo', 100, 100, cargoJob],
    ['passenger', 5000, 249, passengerJob],
    ['passenger', 100, 100, passengerJob],
  ])(
    'charges a %s job its fee once: with %i credits, %i',
    (_type, credits, fee, makeJob) => {
      const game = gameWithJob(makeJob(2485));
      game.setDebt(0);
      game.setCredits(credits);

      game.updateTime(DEADLINE);
      expect(jobIds(game)).toEqual({ active: ['job'], failed: [] });
      expect(game.getPlayer().credits).toBe(credits);

      game.updateTime(DEADLINE + 1);
      const settled = () => {
        expect(jobIds(game)).toEqual({ active: [], failed: ['job'] });
        expect(game.getPlayer().credits).toBe(credits - fee);
        expect(game.state.missions.pendingFailureNotices).toMatchObject([
          { id: 'job', fee },
        ]);
      };
      settled();

      game.updateTime(DEADLINE + 2);
      settled();
      expect(game.getPlayer().debt).toBe(0);
    }
  );
});

describe("Cole's cut of a fare", () => {
  // Cole takes 5%, rounded up, of the fare after the passenger's mood and the
  // on-time tenth have changed it
  it.each([
    [80, 1400, 70],
    [60, 1250, 63],
    [40, 1100, 55],
    [20, 800, 40],
    [19, 600, 30],
  ])(
    'at satisfaction %i, a listed 1,000 pays %i less %i',
    (satisfaction, fare, cut) => {
      const game = gameWithJob(passengerJob(1000));
      expect(game.getDebtInfo().heat).toBe(0);
      game.state.missions.active[0].passenger.satisfaction = satisfaction;
      game.updateLocation(DESTINATION);
      const { credits } = game.getPlayer();
      const before = game.getStatsSnapshot();

      expect(game.completeMission('job')).toMatchObject({
        success: true,
        withheld: cut,
      });

      expect(game.getPlayer().credits - credits).toBe(fare - cut);
      const after = game.getStatsSnapshot();
      expect(after.creditsEarned - before.creditsEarned).toBe(fare);
      expect(after.creditsWithheld - before.creditsWithheld).toBe(cut);
    }
  );
});

describe('a cargo job whose cargo is taken', () => {
  it.each([
    [
      'customs empty the hidden compartment',
      5,
      { hiddenCargoConfiscated: true },
    ],
    [
      'customs empty the hidden compartment holding part of it',
      2,
      { hiddenCargoConfiscated: true },
    ],
    ['customs seize restricted goods', 0, { restrictedGoodsConfiscated: true }],
    ['the whole hold is lost', 0, { cargoLoss: true }],
    [
      'a share of the hold is lost, job cargo included',
      0,
      { cargoPercent: 50, includeJobCargo: true },
    ],
  ])('fails when %s', (_how, hidden, costs) => {
    const game = gameWithJob(cargoJob(2485));
    if (hidden > 0) {
      game.addUpgrade('smuggler_panels');
      const index = game.state.ship.cargo.findIndex((c) => c.missionId);
      expect(game.moveToHiddenCargo(index, hidden).success).toBe(true);
    }
    const { credits } = game.getPlayer();
    const traders = game.getFactionRep('traders');

    const { failedJobs } = game.applyEncounterOutcome({
      costs: { credits: 0, ...costs },
    });

    expect(jobIds(game)).toEqual({ active: [], failed: ['job'] });
    expect(failedJobs).toMatchObject([{ factionRep: { traders: -2 } }]);
    expect(game.getFactionRep('traders')).toBe(traders - 2);
    const { cargo, hiddenCargo } = game.state.ship;
    expect(
      [...cargo, ...hiddenCargo].filter((stack) => stack.missionId)
    ).toEqual([]);
    expect(game.getBoardBanDaysRemaining(SOL)).toBe(30);
    // Seized cargo isn't the player's breach, so there is no contract fee
    expect(game.getPlayer().credits).toBe(credits);
  });
});
