import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ENDGAME_CONFIG } from '@game/constants/narrative.js';
import { createRealGame, showNarrative } from '../test-utils.js';
import { runCareer } from '../balance/harness.js';
import { POLICY, resolveOpenEvents } from '../balance/policy.js';

/** Does no business and always takes the lowest-id neighbour */
const wanderer = {
  name: 'wanderer',
  stationBusiness() {},
  /** @param {import('@game/state/game-coordinator.js').GameCoordinator} game */
  chooseDestination(game) {
    return Math.min(...game.getConnectedSystems(game.getCurrentSystem().id));
  },
};

describe('balance harness', () => {
  beforeEach(() => {
    vi.spyOn(console, 'log').mockImplementation(() => {});
    vi.spyOn(console, 'warn').mockImplementation(() => {});
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('runs a seeded career to its day limit', async () => {
    const result = await runCareer({ seed: 'b1', bot: wanderer, maxDays: 30 });

    expect(result.bot).toBe('wanderer');
    expect(result.seed).toBe('b1');
    expect(result.lastDay >= 30 || result.stall !== null).toBe(true);
  });

  it('remembers the prices at every station it docks at', async () => {
    /** @type {number[]} */
    const docked = [];
    const recorder = {
      ...wanderer,
      /** @type {typeof wanderer.stationBusiness} */
      stationBusiness(game, ctx) {
        const id = game.getCurrentSystem().id;
        docked.push(id);
        expect(ctx.memory.get(id)).toEqual({
          day: game.getDaysElapsed(),
          prices: { ...game.getCurrentSystemPrices() },
        });
      },
    };

    await runCareer({ seed: 'b1', bot: recorder, maxDays: 30 });

    expect(docked.length).toBeGreaterThan(1);
  });

  it('is deterministic per seed', async () => {
    const a = await runCareer({ seed: 'b1', bot: wanderer, maxDays: 30 });
    const b = await runCareer({ seed: 'b1', bot: wanderer, maxDays: 30 });

    expect(a).toEqual(b);
  });

  it.each(['surrender', 'fight', 'negotiate', 'flee'])(
    'closes a multi-phase pirate encounter when the pirate choice is %s',
    (choice) => {
      const game = createRealGame({ seed: 'b1' });
      game.undock();
      game.startEncounter(game.buildEncounter('pirate'));
      const original = POLICY.PIRATE_CHOICE;
      POLICY.PIRATE_CHOICE = choice;
      try {
        resolveOpenEvents(game, () => {});
      } finally {
        POLICY.PIRATE_CHOICE = original;
      }

      expect(game.getOpenEncounter()).toBeNull();
    }
  );

  it.each(['inspection', 'distress_call'])('closes a %s', (generator) => {
    const game = createRealGame({ seed: 'b1' });
    game.undock();
    game.startEncounter(game.buildEncounter(generator));

    resolveOpenEvents(game, () => {});

    expect(game.getOpenEncounter()).toBeNull();
  });

  it('drains a narrative chain', () => {
    const game = createRealGame({ seed: 'b1' });
    const last = { text: 'Done', next: null };
    const step = {
      id: 'balance_chain_2',
      content: { text: ['Second'], choices: [last] },
    };
    showNarrative(game, {
      id: 'balance_chain',
      category: 'narrative',
      type: 'dock',
      trigger: { system: null, condition: null, chance: 1 },
      once: false,
      priority: 1,
      content: {
        text: ['First'],
        choices: [{ text: 'Go on', nextEvent: step }],
      },
    });

    resolveOpenEvents(game, () => {});

    expect(game.getCurrentNarrative()).toBeNull();
  });

  it('stops on victory', async () => {
    let paid = false;
    /** @type {typeof wanderer} */
    const retiree = {
      ...wanderer,
      name: 'retiree',
      stationBusiness(game) {
        if (paid) return;
        paid = true;
        const { debt } = game.getDebtInfo();
        game.setCredits(ENDGAME_CONFIG.VICTORY_CREDITS + debt);
        game.makeDebtPayment(debt);
      },
    };

    const result = await runCareer({ seed: 'b1', bot: retiree, maxDays: 60 });

    expect(result.victoryDay).toBe(0);
    expect(result.payoffDay).toBe(0);
  });

  it('never touches game.state', () => {
    const dir = join(import.meta.dirname, '..', 'balance');
    /** @param {string} d @returns {string[]} */
    const files = (d) =>
      readdirSync(d).flatMap((f) =>
        statSync(join(d, f)).isDirectory() ? files(join(d, f)) : [join(d, f)]
      );
    for (const file of files(dir)) {
      expect(readFileSync(file, 'utf8'), file).not.toMatch(/\bgame\.state\b/);
    }
  });
});
