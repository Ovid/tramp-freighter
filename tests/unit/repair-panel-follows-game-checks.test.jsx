import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, cleanup } from '@testing-library/react';
import { RepairPanel } from '@features/repair/RepairPanel.jsx';
import { createWrapper } from '../react-test-utils.jsx';
import { createRealGame } from '../test-utils.js';

// The panel holds no repair rule of its own, so its buttons follow whatever
// the game's checks answer, even an answer the panel could not predict.
describe('RepairPanel follows the game checks', () => {
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  function renderDamagedShip() {
    const game = createRealGame();
    game.state.player.currentSystem = 0;
    game.state.player.credits = 10000;
    Object.assign(game.state.ship, { hull: 50, engine: 50, lifeSupport: 50 });
    return game;
  }

  it('turns the repair buttons off when the game refuses them', () => {
    const game = renderDamagedShip();
    const refusal = { valid: false, reason: 'refused' };
    vi.spyOn(game, 'validateRepair').mockReturnValue(refusal);
    vi.spyOn(game, 'validateRepairAll').mockReturnValue(refusal);

    render(<RepairPanel onClose={() => {}} />, {
      wrapper: createWrapper(game),
    });

    const buttons = screen.getAllByRole('button', { name: /₡/ });
    expect(buttons.length).toBeGreaterThan(0);
    buttons.forEach((button) => expect(button).toBeDisabled());
  });

  it('offers an emergency patch exactly where the game would allow one', () => {
    const game = renderDamagedShip();
    vi.spyOn(game, 'validateEmergencyPatch').mockImplementation((system) =>
      system === 'engine'
        ? { valid: true, reason: null }
        : { valid: false, reason: 'refused' }
    );

    render(<RepairPanel onClose={() => {}} />, {
      wrapper: createWrapper(game),
    });

    expect(
      screen.getAllByRole('button', { name: /Emergency Patch/ })
    ).toHaveLength(1);
    expect(
      screen.getByRole('button', { name: /Emergency Patch Engine/ })
    ).toBeInTheDocument();
  });
});
