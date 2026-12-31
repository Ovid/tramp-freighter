import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import fc from 'fast-check';

import { COMMODITY_TYPES, DOCKING_CONFIG } from '@game/constants/economy.js';
import { MISSION_CONFIG } from '@game/constants/missions.js';
import { COLE_DEBT_CONFIG, NPC_BENEFITS_CONFIG } from '@game/constants/npcs.js';
import { REPAIR_CONFIG } from '@game/constants/ship.js';
import { EVENT_NAMES } from '@game/event-names.js';
import { ceilCredits, floorCredits } from '@game/utils/credits.js';
import { nextTowards, pick } from '../random-play.js';
import { createRealGame } from '../test-utils.js';

/**
 * Validates: docs/plans/2026-02-21-cole-debt-system-design.md#the-books-balance-over-any-sequence-of-play
 */

const COLE = COLE_DEBT_CONFIG;
const units = (stacks) => stacks.reduce((sum, { qty }) => sum + qty, 0);
const lotOf = ({ good, buyPrice, buySystem }) =>
  `${good} bought at ${buyPrice} in ${buySystem}`;

// --- The ledger, kept beside the game and never read back from it ---

function move(books, stack, qty) {
  const lot = lotOf(stack);
  const left = (books.lots[lot] ?? 0) + qty;
  if (left === 0) delete books.lots[lot];
  else books.lots[lot] = left;
}

function openBooks(game) {
  const { credits, debt } = game.state.player;
  return {
    credits,
    debt,
    borrowed: 0,
    repaid: 0,
    cuts: 0,
    lots: lotsHeld(game),
    jobs: { active: [], completed: [], failed: [] },
    // Not part of the books: what came up, so that a run proving nothing fails
    seen: new Set(),
  };
}

function settle(books, id, outcome) {
  books.jobs.active = books.jobs.active.filter((active) => active !== id);
  books.jobs[outcome].push(id);
}

function forTier(heat, name) {
  if (heat <= COLE.HEAT_TIER_LOW_MAX) return COLE[`${name}_LOW`];
  if (heat <= COLE.HEAT_TIER_MEDIUM_MAX) return COLE[`${name}_MEDIUM`];
  if (heat <= COLE.HEAT_TIER_HIGH_MAX) return COLE[`${name}_HIGH`];
  return COLE[`${name}_CRITICAL`];
}

/** Pays the player for a sale or a job, less Cole's cut of the liened part */
function earn(books, heat, pay, liened) {
  const rate = books.debt > 0 ? forTier(heat, 'LIEN_RATE') : 0;
  const cut = ceilCredits(liened * rate);
  books.credits += pay - cut;
  books.cuts += cut;
}

function chargeContractFee(books, job) {
  const fee = ceilCredits(
    (job.rewards.credits ?? 0) * MISSION_CONFIG.ABANDON_FEE_RATE
  );
  books.credits -= Math.min(fee, books.credits);
}

// --- What the game holds, in the ledger's terms ---

const heatOf = (game) => game.state.player.finance.heat;

function lotsHeld(game) {
  const { ship, npcs } = game.state;
  const held = { lots: {} };
  const stored = Object.values(npcs).flatMap((npc) => npc.storedCargo ?? []);
  for (const stack of [...ship.cargo, ...ship.hiddenCargo, ...stored]) {
    if (!stack.missionId) move(held, stack, stack.qty);
  }
  return held.lots;
}

function expectBalanced(game, books) {
  const { player, ship, missions } = game.state;
  const { seen, ...entries } = books;
  const { finance } = player;

  expect({
    credits: player.credits,
    debt: player.debt,
    borrowed: finance.totalBorrowed,
    repaid: finance.totalRepaid,
    cuts: game.getStatsSnapshot().creditsWithheld,
    lots: lotsHeld(game),
    jobs: {
      active: missions.active.map(({ id }) => id).sort(),
      completed: [...missions.completed].sort(),
      failed: [...missions.failed].sort(),
    },
  }).toEqual({
    ...entries,
    jobs: {
      active: [...books.jobs.active].sort(),
      completed: [...books.jobs.completed].sort(),
      failed: [...books.jobs.failed].sort(),
    },
  });

  for (const amount of [player.credits, player.debt]) {
    expect(Number.isInteger(amount) && amount >= 0).toBe(true);
  }
  if (player.debt === 0) {
    expect(finance.heat).toBe(0);
    expect(finance.pendingFavor ?? null).toBeNull();
  }

  const jobCargo = {};
  for (const { good, qty, missionId } of [...ship.cargo, ...ship.hiddenCargo]) {
    if (!missionId) continue;
    const key = `${missionId}: ${good}`;
    jobCargo[key] = (jobCargo[key] ?? 0) + qty;
  }
  expect(jobCargo).toEqual(
    Object.fromEntries(
      missions.active
        .filter(({ missionCargo }) => missionCargo)
        .map(({ id, missionCargo: { good, quantity } }) => [
          `${id}: ${good}`,
          quantity,
        ])
    )
  );

  const seats = missions.active
    .filter(({ type }) => type === 'passenger')
    .reduce((sum, { requirements }) => sum + requirements.cargoSpace, 0);
  const aboard = units(ship.cargo) + seats;
  const hidden = units(ship.hiddenCargo);
  expect(aboard).toBeLessThanOrEqual(ship.cargoCapacity);
  expect(hidden).toBeLessThanOrEqual(ship.hiddenCargoCapacity);

  if (aboard === ship.cargoCapacity) seen.add('full hold');
  if (hidden === ship.hiddenCargoCapacity) seen.add('full compartment');
  if (ship.hiddenCargo.some(({ missionId }) => missionId)) {
    seen.add('hidden job cargo');
  }
}

// --- What a player can do. Each returns whether the game allowed it, and
// enters in the books what it should have cost and paid. ---

/** Enters what the days that `act` takes bring: expired jobs and interest */
async function passDays(game, books, act) {
  const jobs = [...game.state.missions.active];
  const { lastInterestDay } = game.state.player.finance;
  // Read as the interest lands, because a favor of Cole's that expires in the
  // same days raises the heat first
  let terms = null;
  const read = () => {
    terms ??= {
      heat: heatOf(game),
      discount: game.getDebtInfo().interestDiscount,
    };
  };
  game.subscribe(EVENT_NAMES.DEBT_CHANGED, read);
  const result = await act();
  game.unsubscribe(EVENT_NAMES.DEBT_CHANGED, read);

  const today = game.getDaysElapsed();
  for (const job of jobs.filter(({ deadlineDay }) => today > deadlineDay)) {
    books.seen.add(job.source === 'cole' ? 'late favor' : 'late job');
    settle(books, job.id, 'failed');
    chargeContractFee(books, job);
  }
  const due = today - lastInterestDay >= COLE.INTEREST_PERIOD_DAYS;
  expect(terms !== null).toBe(due && books.debt > 0);
  if (terms) {
    books.seen.add('interest');
    const rate = forTier(terms.heat, 'INTEREST_RATE');
    books.debt += ceilCredits(books.debt * rate * (1 - terms.discount));
  }
  return result;
}

async function jump(game, books, to) {
  // Wear and an empty tank would end most games early. Losing the ship has
  // tests of its own.
  game.updateShipCondition(80, 80, 80);
  if (!game.previewJump(to).valid) game.setFuel(game.getFuelCapacity());
  const { success } = await passDays(game, books, () => game.executeJump(to));
  // What an encounter costs is an action of its own here
  if (game.getOpenEncounter()) game.abandonEncounter();
  return success;
}

function dock(game, books) {
  const here = game.getCurrentSystem().id;
  const arriving = game.state.player.pendingArrival;
  const { discount } = game.getBestServiceDiscount('docking');
  const { success, arrival } = game.dock();
  if (!success) return false;
  expect(arrival !== null).toBe(arriving);
  if (arriving) {
    const fee = ceilCredits(
      DOCKING_CONFIG.FEES[game.getDangerZone(here)] * (1 - discount)
    );
    const paid = Math.min(fee, books.credits);
    books.credits -= paid;
    books.debt += fee - paid;
    if (arrival.gift?.qty) {
      const gift = { good: 'medicine', buyPrice: 0, buySystem: here };
      move(books, gift, arrival.gift.qty);
    }
  }
  return true;
}

async function travel(game, books, to) {
  const jumped = await jump(game, books, to);
  expectBalanced(game, books);
  return jumped && dock(game, books);
}

/** Applies an encounter's costs, which can take cargo and so fail its jobs */
function suffer(game, books, costs, taken = []) {
  for (const { stack, qty } of taken) {
    if (!stack.missionId) move(books, stack, -qty);
    else if (books.jobs.active.includes(stack.missionId)) {
      settle(books, stack.missionId, 'failed');
    }
  }
  game.applyEncounterOutcome({ costs });
}

/** Any amount, or often one that just fits or is one too many */
const aroundLimit = (free, n) =>
  n % 3 === 0 ? 1 + (n % 20) : Math.max(1, free + (n % 3) - 1);

const whole = (stack) => ({ stack, qty: stack.qty });

const sellAs = (method) => (game, books, n) => {
  const { cargo } = game.state.ship;
  const fenced = method === 'fenceGood';
  const quoted = cargo.findIndex((_, i) => game.getFenceQuote(i, 1));
  const index = fenced && quoted >= 0 ? quoted : n % 4;
  const stack = cargo[index];
  const qty = 1 + (n % 7);
  const here = game.getCurrentSystem().id;
  const heat = heatOf(game);
  let price = game.getCurrentSystemPrices()[stack?.good];
  if (stack && stack.buySystem !== undefined && stack.buySystem !== here) {
    const { discount } = game.getBestServiceDiscount('trade');
    price = floorCredits(price * (1 + discount));
  }
  if (fenced) price = game.getFenceQuote(index, qty)?.pricePerUnit;
  if (!game[method](index, qty).success) return false;
  move(books, stack, -qty);
  const profit = Math.max(0, (price - stack.buyPrice) * qty);
  earn(books, heat, price * qty, profit);
  return true;
};

const atNPC = (act) => (game, books, n) => {
  const npcs = game.getNPCsHere();
  return npcs.length > 0 && act(game, books, pick(npcs, n).id, n);
};

const ACTIONS = {
  jump: (game, books, n) =>
    jump(
      game,
      books,
      pick(game.getConnectedSystems(game.getCurrentSystem().id), n)
    ),
  dock,
  travel: (game, books, n) =>
    travel(
      game,
      books,
      pick(game.getConnectedSystems(game.getCurrentSystem().id), n)
    ),
  buy: (game, books, n) => {
    // aroundLimit reads n % 3, so without the division each good would always
    // get the same kind of amount
    const good = pick(COMMODITY_TYPES, Math.floor(n / 3));
    const qty = aroundLimit(game.getCargoRemaining(), n);
    const price = game.getCurrentSystemPrices()[good];
    if (!game.buyGood(good, qty).success) return false;
    books.credits -= price * qty;
    const buySystem = game.getCurrentSystem().id;
    move(books, { good, buyPrice: price, buySystem }, qty);
    books.seen.add(good);
    return true;
  },
  sell: sellAs('sellGood'),
  fence: sellAs('fenceGood'),
  hide: (game, _books, n) => {
    const index = n % 4;
    const free = game.getHiddenCargoRemaining();
    const wanted = aroundLimit(free, n);
    const held = game.state.ship.cargo[index]?.qty ?? 0;
    // Most stacks are smaller than the compartment, so they go in whole
    return game.moveToHiddenCargo(index, Math.min(wanted, held)).success;
  },
  unhide: (game, _books, n) => {
    const { hiddenCargo } = game.state.ship;
    if (hiddenCargo.length === 0) return false;
    const index = n % hiddenCargo.length;
    const qty = 1 + (n % hiddenCargo[index].qty);
    return game.moveToRegularCargo(index, qty).success;
  },
  jettison: (game, books, n) => {
    const hidden = n % 2 === 1;
    const { cargo, hiddenCargo } = game.state.ship;
    const stackIndex = n % 3;
    const stack = (hidden ? hiddenCargo : cargo)[stackIndex];
    const qty = 1 + (n % 5);
    if (!game.jettisonCargo({ stackIndex, qty, hidden }).success) return false;
    move(books, stack, -qty);
    return true;
  },
  store: atNPC(
    (game, _books, id, n) =>
      game.storeCargo(id, [{ stackIndex: n % 3, qty: 1 + (n % 5) }]).success
  ),
  retrieve: (game, _books, n) => {
    // Any NPC here may hold some, but only a few ever do
    const keeper = game
      .getNPCsHere()
      .find(({ id }) => game.getNPCState(id).storedCargo?.length > 0);
    return (
      keeper !== undefined &&
      game.retrieveCargo(keeper.id, [{ stackIndex: 0, qty: 1 + (n % 3) }])
        .success
    );
  },
  borrow: (game, books, n) => {
    const amount = COLE.MIN_DRAW + (n % 1000);
    if (!game.borrowFromCole(amount).success) return false;
    books.credits += amount;
    books.debt += amount;
    books.borrowed += amount;
    return true;
  },
  pay: (game, books, n) => {
    // A big one now and then, so that some debts are cleared
    const asked = n % 3 === 0 ? books.debt : 1 + n;
    const { lastBorrowDay } = game.state.player.finance;
    const early =
      lastBorrowDay !== null &&
      game.getDaysElapsed() - lastBorrowDay < COLE.EARLY_REPAYMENT_WINDOW_DAYS;
    const result = game.makeDebtPayment(asked);
    if (!result.success) return false;
    const { amount } = result;
    expect(amount).toBeLessThanOrEqual(Math.min(asked, books.debt));
    const rate = early ? COLE.EARLY_REPAYMENT_FEE_RATE : 0;
    books.credits -= amount + ceilCredits(amount * rate);
    books.debt -= amount;
    books.repaid += amount;
    if (books.debt === 0) books.seen.add('debt cleared');
    return true;
  },
  loan: atNPC((game, books, id) => {
    if (!game.requestLoan(id).success) return false;
    books.credits += NPC_BENEFITS_CONFIG.EMERGENCY_LOAN_AMOUNT;
    return true;
  }),
  repayLoan: (game, books) => {
    const lender = game
      .getNPCsHere()
      .find(({ id }) => game.getNPCState(id).loanAmount);
    if (!lender || !game.repayLoan(lender.id).success) return false;
    books.credits -= NPC_BENEFITS_CONFIG.EMERGENCY_LOAN_AMOUNT;
    return true;
  },
  refuel: (game, books, n) => {
    const amount = 1 + (n % 20);
    const { cost } = game.validateRefuel(amount);
    if (!game.refuel(amount).success) return false;
    books.credits -= cost;
    return true;
  },
  repair: (game, books, n) => {
    const system = pick(REPAIR_CONFIG.SYSTEMS, n);
    const amount = 1 + (n % 10);
    const { discount } = game.getBestServiceDiscount('repair');
    if (!game.repairShipSystem(system, amount).success) return false;
    books.credits -= ceilCredits(
      amount * REPAIR_CONFIG.COST_PER_PERCENT * (1 - discount)
    );
    return true;
  },
  takeJob: (game, books, n) => {
    const board = game.isDocked() ? game.refreshMissionBoard() : [];
    if (board.length === 0) return false;
    const { id } = pick(board, n);
    if (!game.acceptMission(id).success) return false;
    books.jobs.active.push(id);
    return true;
  },
  // One step of the job, since a random walk seldom finishes any in time
  deliver: async (game, books, n) => {
    const jobs = game.getActiveMissions();
    if (jobs.length === 0) return false;
    const { id, requirements } = pick(jobs, n);
    const here = game.getCurrentSystem().id;
    if (here !== requirements.destination) {
      const next = nextTowards(game, here, requirements.destination);
      await travel(game, books, next);
      return false;
    }
    const pay = game
      .getCompletableMissions()
      .find((job) => job.id === id)?.grossCredits;
    const heat = heatOf(game);
    if (!game.completeMission(id).success) return false;
    settle(books, id, 'completed');
    earn(books, heat, pay, pay);
    return true;
  },
  abandonJob: (game, books, n) => {
    const jobs = game.getActiveMissions();
    if (jobs.length === 0) return false;
    const job = pick(jobs, n);
    if (!game.abandonMission(job.id).success) return false;
    settle(books, job.id, 'failed');
    chargeContractFee(books, job);
    return true;
  },
  takeFavor: (game, books) => {
    const favor = game.state.player.finance.pendingFavor;
    if (!favor || game.resolveColeFavor('accept') !== null) return false;
    books.jobs.active.push(favor.mission.id);
    return true;
  },
  declineFavor: (game) => {
    if (!game.state.player.finance.pendingFavor) return false;
    game.resolveColeFavor('decline');
    return true;
  },
  fine: (game, books, n) => {
    const paid = Math.min(n, books.credits);
    books.credits -= paid;
    books.debt += n - paid;
    suffer(game, books, { credits: n, isFine: true });
    return n > paid;
  },
  toll: (game, books, n) => {
    books.credits -= Math.min(n, books.credits);
    suffer(game, books, { credits: n });
    return n > 0;
  },
  raid: (game, books, n) => {
    const percent = 10 + (n % 50);
    const includeJobCargo = n % 2 === 0;
    const taken = game.state.ship.cargo
      .filter(({ missionId }) => includeJobCargo || !missionId)
      .map((stack) => ({ stack, qty: Math.floor((stack.qty * percent) / 100) }))
      .filter(({ qty }) => qty > 0);
    suffer(game, books, { cargoPercent: percent, includeJobCargo }, taken);
    return taken.length > 0;
  },
  seizure: (game, books) => {
    const { cargo, hiddenCargo } = game.state.ship;
    const here = game.getCurrentSystem().id;
    const zone = game.getDangerZone(here);
    const restricted = cargo.filter(
      (stack) => game.countRestrictedGoods([stack], zone, here) > 0
    );
    const taken = [...restricted, ...hiddenCargo].map(whole);
    suffer(
      game,
      books,
      { restrictedGoodsConfiscated: true, hiddenCargoConfiscated: true },
      taken
    );
    return taken.length > 0;
  },
  kidnapping: (game, books) => {
    const job = game.getActiveMissions().find(({ passenger }) => passenger);
    if (!job) return false;
    settle(books, job.id, 'failed');
    suffer(game, books, { kidnappedPassengerId: job.id });
    return true;
  },
  delay: async (game, books, n) => {
    await passDays(game, books, () =>
      game.applyEncounterOutcome({ costs: { days: 1 + (n % 5) } })
    );
    return true;
  },
};

const step = fc.record({
  // The ones that make the others possible come up more often
  action: fc.constantFrom(
    ...Object.keys(ACTIONS),
    ...['buy', 'buy', 'buy', 'hide', 'hide', 'takeJob', 'takeJob', 'takeJob'],
    ...['takeFavor', 'store', 'retrieve', 'retrieve', 'repayLoan', 'repayLoan'],
    ...[
      'fence',
      'fence',
      'fence',
      'retrieve',
      'unhide',
      'travel',
      'travel',
      'travel',
    ],
    ...Array(8).fill('deliver')
  ),
  n: fc.nat({ max: 9999 }),
});

const beginning = fc.record({
  seed: fc.nat(),
  credits: fc.constantFrom(300, 5000, 60000),
  debt: fc.constantFrom(0, 3000, 100000),
  heat: fc.constantFrom(0, 40, 60, 90),
});

/** A captain well known everywhere, so that favors, loans, and fences open up */
function start({ seed, credits, debt, heat }) {
  const game = createRealGame({ seed: `books-${seed}` });
  game.setCredits(credits);
  game.setDebt(debt);
  game.state.player.finance.heat = debt === 0 ? 0 : heat;
  for (const { id } of game.getAllNPCs()) game.setNpcRep(id, 60);
  game.setFactionRep('outlaws', 60);
  // Before anything is aboard, because the panels shrink the hold
  game.addUpgrade('smuggler_panels');
  return game;
}

describe('the books', () => {
  beforeEach(() => {
    // The save a change schedules would otherwise outlive the test
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    vi.spyOn(console, 'log').mockImplementation(() => {});
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('balance after every action, in any order', async () => {
    const seen = new Set();

    await fc.assert(
      fc.asyncProperty(
        beginning,
        fc.array(step, { maxLength: 120, size: 'max' }),
        async (from, steps) => {
          const game = start(from);
          const books = openBooks(game);
          expectBalanced(game, books);
          for (const { action, n } of steps) {
            if (await ACTIONS[action](game, books, n)) books.seen.add(action);
            expectBalanced(game, books);
          }
          books.seen.forEach((what) => seen.add(what));
        }
      ),
      { numRuns: 300 }
    );

    // What never happened was never checked
    expect([...seen]).toEqual(
      expect.arrayContaining([
        ...Object.keys(ACTIONS),
        ...COMMODITY_TYPES,
        'debt cleared',
        'full compartment',
        'full hold',
        'hidden job cargo',
        'interest',
        'late favor',
        'late job',
      ])
    );
  }, 120000);
});
