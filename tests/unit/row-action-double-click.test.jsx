import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';

import { InfoBrokerPanel } from '../../src/features/info-broker/InfoBrokerPanel.jsx';
import { MissionBoardPanel } from '../../src/features/missions/MissionBoardPanel.jsx';
import { TradePanel } from '../../src/features/trade/TradePanel.jsx';
import { createWrapper } from '../react-test-utils.jsx';
import { createRealGame } from '../test-utils.js';

const LUYTENS_STAR = 34;
const stack = (good) => ({
  good,
  qty: 3,
  buyPrice: 10,
  buySystem: LUYTENS_STAR,
  buyDate: 0,
});

// The browser sends both clicks to whatever button is under the pointer, which
// after the first is the next row's
function doubleClickFirst(name) {
  fireEvent.click(screen.getAllByRole('button', { name })[0], { detail: 1 });
  fireEvent.click(screen.getAllByRole('button', { name })[0], { detail: 2 });
}

// A run of quick clicks in one place, each counted by the browser
function quickClicksOnFirst(name, count) {
  for (let detail = 1; detail <= count; detail++) {
    fireEvent.click(screen.getAllByRole('button', { name })[0], { detail });
  }
}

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

    quickClicksOnFirst(/^Sell 1$/, 4);

    expect(game.getShip().cargo.map((s) => [s.good, s.qty])).toEqual([
      ['ore', 3],
    ]);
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

  it('separate clicks each act', () => {
    game.updateCargo([stack('grain'), stack('ore')]);
    renderTrade();

    for (const _ of [1, 2]) {
      fireEvent.click(screen.getAllByRole('button', { name: /^Sell All/ })[0], {
        detail: 1,
      });
    }

    expect(game.getShip().cargo).toEqual([]);
  });
});
