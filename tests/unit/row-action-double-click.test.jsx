import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';

import {
  DOUBLE_CLICK_MS,
  DOUBLE_TAP_SLOP_PX,
} from '../../src/components/ui-config.js';
import { CargoManifestPanel } from '../../src/features/cargo/CargoManifestPanel.jsx';
import { InfoBrokerPanel } from '../../src/features/info-broker/InfoBrokerPanel.jsx';
import { MissionBoardPanel } from '../../src/features/missions/MissionBoardPanel.jsx';
import { TradePanel } from '../../src/features/trade/TradePanel.jsx';
import {
  clickAt,
  createWrapper,
  tapBesideOpener,
} from '../react-test-utils.jsx';
import { createRealGame } from '../test-utils.js';

const LUYTENS_STAR = 34;
const stack = (good) => ({
  good,
  qty: 3,
  buyPrice: 10,
  buySystem: LUYTENS_STAR,
  buyDate: 0,
});

const firstButton = (name) => screen.getAllByRole('button', { name })[0];

// The browser sends each click of a quick run to whatever button is under the
// pointer by then, and counts them all
function clickRun(...names) {
  names.forEach((name, i) =>
    clickAt(firstButton(name), {
      detail: i + 1,
      after: i === 0 ? undefined : 1,
    })
  );
}

const doubleClickFirst = (name) => clickRun(name, name);

// Safari and Firefox count every tap as a first click, so only its time and
// place say it belongs to a run
const tapFirst = (name, options) => clickAt(firstButton(name), options);

describe('double-clicking a button that removes or moves its row leaves the next row', () => {
  let game;

  beforeEach(() => {
    vi.spyOn(console, 'log').mockImplementation(() => {});
    game = createRealGame({ seed: 'double-click' });
    game.state.player.debt = 0;
  });

  afterEach(() => {
    vi.restoreAllMocks();
    cleanup();
  });

  const renderTrade = () =>
    render(<TradePanel onClose={() => {}} />, { wrapper: createWrapper(game) });

  it('Sell All', () => {
    game.updateCargo([stack('grain'), stack('ore')]);
    renderTrade();

    doubleClickFirst(/^Sell All/);

    expect(game.getShip().cargo.map((s) => s.good)).toEqual(['ore']);
  });

  it('Sell 1, when it sells the last unit', () => {
    game.updateCargo([{ ...stack('grain'), qty: 1 }, stack('ore')]);
    renderTrade();

    doubleClickFirst(/^Sell 1$/);

    expect(game.getShip().cargo.map((s) => [s.good, s.qty])).toEqual([
      ['ore', 3],
    ]);
  });

  it('Sell 1, clicked quickly once too often', () => {
    game.updateCargo([stack('grain'), stack('ore')]);
    renderTrade();

    clickRun(...Array(4).fill(/^Sell 1$/));

    expect(game.getShip().cargo.map((s) => [s.good, s.qty])).toEqual([
      ['ore', 3],
    ]);
  });

  it.each([
    ['Sell All, then Fence All', /^Sell All/, /^Fence All/, [30]],
    ['Sell All, then Fence 5', /^Sell All/, /^Fence 5/, [30]],
    ['Sell All, then Sell 1', /^Sell All/, /^Sell 1$/, [30]],
    ['Sell All, then Buy 1', /^Sell All/, /^Buy 1$/, [30]],
    ['Move to Hidden, then Fence 5', /hidden/i, /^Fence 5/, [2, 30]],
    ['Fence 5, then Sell All', /^Fence 5/, /^Sell All/, [7, 30]],
    ['Fence 5, then Fence All', /^Fence 5/, /^Fence All/, [7, 30]],
    ['Sell 1, then Fence 5', /^Sell 1$/, /^Fence 5/, [11, 30]],
    ['Buy 1, then Sell 1', /^Buy 1$/, /^Sell 1$/, [12, 30, 1]],
    ['a button that trades nothing, then Buy 1', /^Hide/, /^Buy 1$/, [12, 30]],
  ])('%s', (_name, first, second, left) => {
    game.addUpgrade('smuggler_panels');
    game.state.player.factions.outlaws = 50;
    game.updateCargo([
      { ...stack('electronics'), qty: 12 },
      { ...stack('electronics'), qty: 30, buyPrice: 11 },
    ]);
    renderTrade();
    clickRun(first, second);

    expect(game.getShip().cargo.map((s) => s.qty)).toEqual(left);
  });

  it('Sell 1, when the second click lands on another row', () => {
    game.updateCargo([stack('grain'), stack('ore')]);
    renderTrade();
    const [first, second] = screen.getAllByRole('button', { name: /^Sell 1$/ });

    clickAt(second, { detail: 1 });
    clickAt(first, { detail: 2, after: 1 });

    expect(game.getShip().cargo.map((s) => s.qty)).toEqual([3, 2]);
  });

  it('Fence All, when the next stack offers a part fence in its place', () => {
    game.state.player.factions.outlaws = 50;
    game.updateCargo([
      stack('electronics'),
      { ...stack('electronics'), qty: 30, buyPrice: 11 },
    ]);
    renderTrade();

    doubleClickFirst(/^Fence /);

    expect(game.getShip().cargo.map((s) => s.qty)).toEqual([30]);
  });

  it('Fence All', () => {
    game.state.player.factions.outlaws = 50;
    game.updateCargo([
      stack('electronics'),
      { ...stack('electronics'), qty: 4 },
    ]);
    renderTrade();

    doubleClickFirst(/^Fence All/);

    expect(game.getShip().cargo.map((s) => s.qty)).toEqual([4]);
  });

  it('moving a stack to the hidden hold and back', () => {
    game.addUpgrade('smuggler_panels');
    game.updateCargo([stack('grain'), stack('ore')]);
    renderTrade();

    doubleClickFirst(/hidden/i);
    expect(game.getShip().cargo.map((s) => s.good)).toEqual(['ore']);

    cleanup();
    game.updateHiddenCargo([stack('grain'), stack('tritium')]);
    renderTrade();
    doubleClickFirst(/regular/i);
    expect(game.getHiddenCargo().map((s) => s.good)).toEqual(['tritium']);
  });

  it('accepting a job', () => {
    game.refreshMissionBoard();
    // Only jobs the game would accept, so the second click could take one
    const { missions } = game.state;
    missions.board = missions.board.filter(
      ({ id }) => game.validateAcceptMission(id).valid
    );
    expect(missions.board.length).toBeGreaterThan(1);
    render(<MissionBoardPanel onClose={() => {}} />, {
      wrapper: createWrapper(game),
    });
    const before = game.getActiveMissions().length;

    doubleClickFirst(/accept/i);

    expect(game.getActiveMissions().length).toBe(before + 1);
  });

  // A browser presses the focused button for every keydown that isn't cancelled
  const pressEnter = (button, repeat) => {
    if (fireEvent.keyDown(button, { key: 'Enter', repeat })) {
      fireEvent.click(button, { detail: 0 });
    }
  };

  it('holding Enter on Sell All', () => {
    game.updateCargo([stack('grain'), stack('ore')]);
    renderTrade();
    const [button] = screen.getAllByRole('button', { name: /^Sell All/ });

    pressEnter(button, false);
    // React has reused the button for the next stack
    expect(button.isConnected).toBe(true);
    pressEnter(button, true);
    expect(game.getShip().cargo.map((s) => s.good)).toEqual(['ore']);

    pressEnter(button, false);
    expect(game.getShip().cargo).toEqual([]);
  });

  it('holding Enter on a move out of the hidden hold', () => {
    game.addUpgrade('smuggler_panels');
    game.updateHiddenCargo([stack('grain'), stack('tritium')]);
    renderTrade();
    const [button] = screen.getAllByRole('button', { name: /regular/i });

    pressEnter(button, false);
    pressEnter(button, true);

    expect(game.getHiddenCargo().map((s) => s.good)).toEqual(['tritium']);
  });

  // Each has a guard of its own, which only a tap from a neighbor can reach
  describe('a tap that slips off the button beside it', () => {
    const slipsOnto = (name, done) => {
      const before = done();
      tapBesideOpener(firstButton(name));
      expect(done()).toBe(before);

      clickAt(firstButton(name));
      expect(done()).not.toBe(before);
    };
    const held = () => game.getShip().cargo.reduce((n, s) => n + s.qty, 0);

    it.each([
      ['Buy 10', /^Buy 10\b/],
      ['Buy Max', /^Buy Max/],
    ])('%s', (_name, label) => {
      game.updateCredits(50000);
      game.updateCargo([]);
      renderTrade();
      slipsOnto(label, held);
    });

    it('Fence', () => {
      game.state.player.factions.outlaws = 50;
      game.updateCargo([{ ...stack('electronics'), qty: 12 }]);
      renderTrade();
      slipsOnto(/^Fence 5/, held);
    });

    it('Confirm jettison', () => {
      game.updateCargo([stack('grain')]);
      render(<CargoManifestPanel onClose={() => {}} />, {
        wrapper: createWrapper(game),
      });
      clickAt(firstButton('Jettison Grain'));
      slipsOnto('Confirm jettison', held);
    });

    it('Accept', () => {
      game.refreshMissionBoard();
      const { missions } = game.state;
      missions.board = missions.board.filter(
        ({ id }) => game.validateAcceptMission(id).valid
      );
      render(<MissionBoardPanel onClose={() => {}} />, {
        wrapper: createWrapper(game),
      });
      slipsOnto(/accept/i, () => game.getActiveMissions().length);
    });

    it('Purchase, for a system report', () => {
      game.updateCredits(5000);
      render(<InfoBrokerPanel onClose={() => {}} />, {
        wrapper: createWrapper(game),
      });
      slipsOnto(
        /^Purchase$/,
        () => Object.keys(game.getPriceKnowledge()).length
      );
    });
  });

  it('buying a system report, which moves its row down', () => {
    game.updateCredits(5000);
    render(<InfoBrokerPanel onClose={() => {}} />, {
      wrapper: createWrapper(game),
    });
    const known = () => Object.keys(game.getPriceKnowledge()).length;
    const before = known();

    doubleClickFirst(/^Purchase$/);

    expect(known()).toBe(before + 1);
  });

  describe('tapping, on a browser that counts every tap as the first', () => {
    beforeEach(() => {
      game.updateCargo([stack('grain'), stack('ore')]);
      renderTrade();
      tapFirst(/^Sell All/);
    });

    it('ignores the second tap of a double-tap', () => {
      tapFirst(/^Sell All/, {
        after: DOUBLE_CLICK_MS - 1,
        x: DOUBLE_TAP_SLOP_PX - 1,
      });

      expect(game.getShip().cargo.map((s) => s.good)).toEqual(['ore']);
    });

    it('takes a tap once a double-tap would be over', () => {
      tapFirst(/^Sell All/, { after: DOUBLE_CLICK_MS });

      expect(game.getShip().cargo).toEqual([]);
    });

    it('takes a quick tap somewhere else', () => {
      tapFirst(/^Sell All/, { after: 1, x: DOUBLE_TAP_SLOP_PX });

      expect(game.getShip().cargo).toEqual([]);
    });
  });
});
