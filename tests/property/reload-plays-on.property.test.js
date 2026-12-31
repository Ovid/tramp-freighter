import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import fc from 'fast-check';

import { COMMODITY_TYPES } from '@game/constants/economy.js';
import { GAME_MODES } from '@game/constants/game.js';
import { PIRATE_PHASE_CHOICES } from '@game/constants/danger.js';
import { REPAIR_CONFIG, SHIP_CONFIG } from '@game/constants/ship.js';
import { createRealGame, keptBySave, reloaded } from '../test-utils.js';

/**
 * Validates: docs/plans/2026-02-24-restore-state-design.md#a-reloaded-game-plays-on-exactly-as-the-game-that-was-saved
 */

const pick = (list, n) => list[n % list.length];

// Hiding cargo needs the panels, so they come up as often as all the others
const UPGRADE_IDS = Object.keys(SHIP_CONFIG.UPGRADES).flatMap((id) => [
  id,
  'smuggler_panels',
]);

const ENCOUNTER_CHOICES = {
  inspection: ['cooperate', 'bribe', 'flee'],
  distress_call: ['respond', 'ignore', 'loot'],
  mechanical_failure: [
    'emergency_restart',
    'jury_rig',
    'call_for_help',
    'lucky',
  ],
};

/** Answers the open encounter or the story on screen, if there is one */
function answer(game, n) {
  const open = game.getOpenEncounter();
  if (open) {
    const { type } = open.encounter;
    const choices =
      type === 'pirate'
        ? PIRATE_PHASE_CHOICES[open.phase]
        : ENCOUNTER_CHOICES[type];
    return game.chooseEncounterOption(pick(choices, n));
  }
  const story = game.getCurrentNarrative();
  if (!story) return null;
  return game.resolveNarrativeChoice(story, pick(story.content.choices, n));
}

/** A whole conversation, because one left open is not saved */
function talk(game, n) {
  const npcs = game.getNPCsHere();
  if (!game.isDocked() || npcs.length === 0) return null;
  const { id } = pick(npcs, n);
  game.startDialogue(id);
  const results = [];
  for (let i = 0; i < 4 && game.getDialogueState().isActive; i++) {
    const choices = game.getDialogueState().display?.choices ?? [];
    if (choices.length === 0) break;
    results.push(game.selectDialogueChoice(id, (n + i) % choices.length));
  }
  game.clearDialogueState();
  return results;
}

function withNPC(game, n, act) {
  const npcs = game.getNPCsHere();
  return npcs.length === 0 ? null : act(pick(npcs, n).id);
}

/** The first system on a shortest way there */
function nextTowards(game, from, to) {
  const cameFrom = new Map([[to, to]]);
  for (const system of cameFrom.keys()) {
    for (const near of game.getConnectedSystems(system)) {
      if (!cameFrom.has(near)) cameFrom.set(near, system);
    }
  }
  return cameFrom.get(from);
}

/** Each takes the game and a number to choose with, and returns its result */
const ACTIONS = {
  jump: (game, n) =>
    game.executeJump(
      pick(game.getConnectedSystems(game.getCurrentSystem().id), n)
    ),
  dock: (game) => game.dock(),
  undock: (game) => game.undock(),
  answer,
  talk,
  buy: (game, n) => game.buyGood(pick(COMMODITY_TYPES, n), 1 + (n % 9)),
  sell: (game, n) => game.sellGood(n % 3, 1 + (n % 5)),
  refuel: (game, n) =>
    game.refuel(Math.min(Math.floor(game.getMaxRefuel()), 1 + (n % 60))),
  repair: (game, n) =>
    game.repairShipSystem(pick(REPAIR_CONFIG.SYSTEMS, n), 1 + (n % 10)),
  borrow: (game, n) => game.borrowFromCole(500 + (n % 1000)),
  pay: (game, n) => game.makeDebtPayment(100 + (n % 1000)),
  takeJob: (game, n) => {
    const board = game.isDocked() ? game.refreshMissionBoard() : [];
    return board.length === 0 ? null : game.acceptMission(pick(board, n).id);
  },
  // One step of the job, since a random walk seldom finishes any in time
  deliver: (game) => {
    const [job] = game.getActiveMissions();
    if (!job) return null;
    const { destination } = job.requirements;
    const here = game.getCurrentSystem().id;
    if (here !== destination) {
      return game.executeJump(nextTowards(game, here, destination));
    }
    return game.isDocked() ? game.completeMission(job.id) : game.dock();
  },
  finishJob: (game) =>
    game.getCompletableMissions().map(({ id }) => game.completeMission(id)),
  abandonJob: (game, n) => {
    const jobs = game.getActiveMissions();
    return jobs.length === 0 ? null : game.abandonMission(pick(jobs, n).id);
  },
  loan: (game, n) => withNPC(game, n, (id) => game.requestLoan(id)),
  repayLoan: (game, n) => withNPC(game, n, (id) => game.repayLoan(id)),
  tip: (game, n) => withNPC(game, n, (id) => game.takeTip(id)),
  store: (game, n) =>
    withNPC(game, n, (id) =>
      game.storeCargo(id, [{ stackIndex: 0, qty: 1 + (n % 5) }])
    ),
  hide: (game, n) => game.moveToHiddenCargo(0, 1 + (n % 5)),
  upgrade: (game, n) => game.purchaseUpgrade(pick(UPGRADE_IDS, n)),
  rumor: (game) => game.purchaseRumor(),
};

const step = fc.record({
  // Jobs and travel come up more often, so more jobs are finished
  action: fc.constantFrom(
    ...Object.keys(ACTIONS),
    ...['takeJob', 'takeJob', ...Array(8).fill('deliver'), 'refuel']
  ),
  n: fc.nat({ max: 9999 }),
});

/**
 * A new game, or one well under way, whose worn ship, credits, and standing
 * lead to breakdowns, loans, and debts paid off
 */
function start(seed, mode, established) {
  const game = createRealGame({ seed: `reload-${seed}` });
  game.chooseGameMode(mode);
  if (established) {
    game.setCredits(60000);
    game.updateShipCondition(55, 45, 45);
    for (const { id } of game.getAllNPCs()) game.setNpcRep(id, 60);
  }
  return game;
}

/** Does the action, or first answers what is on screen, as a player must */
async function play(game, { action, n }) {
  game.acknowledgeShipLoss();
  const waiting = game.getOpenEncounter() || game.getCurrentNarrative();
  const result = await ACTIONS[waiting ? 'answer' : action](game, n);
  return JSON.stringify(result ?? null);
}

/**
 * The story that loading the game queued, or null. Only one that was due and
 * held back may be, so any other is an error.
 */
function storyQueuedByLoad(game, twin) {
  const before = game.state.world.narrativeEvents.pending;
  const after = twin.state.world.narrativeEvents.pending;
  if (after.length !== before.length + 1) return null;
  const id = after[after.length - 1];
  expect(['time', 'condition']).toContain(twin.getEventById(id).type);
  return id;
}

const onScreen = (game) =>
  JSON.parse(JSON.stringify(game.getCurrentNarrative()));

/**
 * Whether loading took a story back to its first step. Only the news broadcast
 * may, as its later steps are not saved and cost nothing, so any other
 * difference in what is on screen is an error.
 */
function storyRestartedByLoad(game, twin) {
  const kept = onScreen(game);
  const loaded = onScreen(twin);
  if (JSON.stringify(kept) === JSON.stringify(loaded)) return false;
  expect(loaded?.id).toBe('time_news_broadcast');
  const later = [];
  for (let next = loaded; next; ) {
    next = next.content.choices.find((choice) => choice.nextEvent)?.nextEvent;
    if (next) later.push(next);
  }
  expect(later).toContainEqual(kept);
  return true;
}

/** What the runs came across, so that a run proving nothing fails */
function note(seen, game) {
  const { player, ship, missions, world } = game.state;
  if (player.pendingArrival) seen.add('unpaid arrival');
  if (Object.keys(missions.boardBans).length > 0) seen.add('ban');
  if (missions.completionHistory.length > 0) seen.add('finished job');
  if (missions.active.length > 0) seen.add('job aboard');
  if (Object.keys(world.narrativeEvents.cooldowns).length > 0) {
    seen.add('resting story');
  }
  if (world.narrativeEvents.pending.length > 0) seen.add('waiting story');
  if (ship.upgrades.length > 0) seen.add('upgrade');
  if (world.openEncounter) seen.add(world.openEncounter.encounter.type);
}

describe('a game saved and loaded after every action', () => {
  beforeEach(() => {
    // The save a change schedules would otherwise outlive the test
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    vi.spyOn(console, 'log').mockImplementation(() => {});
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('equals the game that was never reloaded, and stays equal after the next action', async () => {
    const seen = new Set();

    await fc.assert(
      fc.asyncProperty(
        fc.nat(),
        fc.constantFrom(...GAME_MODES),
        fc.boolean(),
        fc.array(step, { minLength: 20, maxLength: 60 }),
        async (seed, mode, established, steps) => {
          const game = start(seed, mode, established);

          for (const next of steps) {
            const twin = reloaded(game);
            const kept = keptBySave(game);
            const loaded = keptBySave(twin);
            const early = storyQueuedByLoad(game, twin);
            if (early) loaded.world.narrativeEvents.pending.pop();
            expect(loaded).toEqual(kept);
            const differs = early !== null || storyRestartedByLoad(game, twin);
            note(seen, game);

            const result = await play(game, next);
            // With another story on screen the twin has something else to
            // answer, so only the comparison above applies
            if (!differs) {
              expect(await play(twin, next)).toBe(result);
              expect(keptBySave(twin)).toEqual(keptBySave(game));
            }
            // A captain who died has no save to load
            if (game.getShipLoss() && !game.getShipLoss().rescue) return;
          }
        }
      ),
      { numRuns: 100 }
    );

    // Each comes up in at least one game in six
    expect([...seen]).toEqual(
      expect.arrayContaining([
        'unpaid arrival',
        'ban',
        'finished job',
        'job aboard',
        'resting story',
        'waiting story',
        'upgrade',
        'pirate',
        'inspection',
      ])
    );
  }, 120000);
});
