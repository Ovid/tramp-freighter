import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, cleanup, fireEvent } from '@testing-library/react';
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

  it('builds the cannibalize controls from the game plan and its check', () => {
    const game = renderDamagedShip();
    vi.spyOn(game, 'getCannibalizePlan').mockImplementation((system) =>
      system === 'engine'
        ? { required: 7, donors: [{ system: 'hull', max: 9 }] }
        : null
    );
    const check = vi
      .spyOn(game, 'validateCannibalize')
      .mockReturnValue({ valid: true, reason: null });
    const cannibalize = vi
      .spyOn(game, 'cannibalizeSystem')
      .mockReturnValue({ success: true, reason: null });

    render(<RepairPanel onClose={() => {}} />, {
      wrapper: createWrapper(game),
    });

    const slider = screen.getByRole('slider', { name: 'Cannibalize Hull' });
    expect(slider).toHaveAttribute('max', '9');
    expect(screen.getAllByRole('slider')).toHaveLength(1);
    fireEvent.change(slider, { target: { value: '3' } });
    fireEvent.click(screen.getByRole('button', { name: /Cannibalize \(/ }));

    expect(check).toHaveBeenCalledWith('engine', [
      { system: 'hull', amount: 3 },
    ]);
    expect(cannibalize).toHaveBeenCalledWith('engine', [
      { system: 'hull', amount: 3 },
    ]);
  });

  it('says a system at full condition is fully repaired instead of offering ₡0 repairs', () => {
    const game = renderDamagedShip();
    game.state.ship.hull = 100;

    render(<RepairPanel onClose={() => {}} />, {
      wrapper: createWrapper(game),
    });

    expect(screen.getAllByRole('button', { name: /^\+10%/ })).toHaveLength(2);
    expect(screen.getByText('Fully repaired')).toBeInTheDocument();
  });

  it('keeps a separate cannibalize allocation for each system being patched', () => {
    const game = renderDamagedShip();
    vi.spyOn(game, 'getCannibalizePlan').mockImplementation((system) =>
      system === 'hull'
        ? null
        : { required: 7, donors: [{ system: 'hull', max: 9 }] }
    );

    render(<RepairPanel onClose={() => {}} />, {
      wrapper: createWrapper(game),
    });

    const [first, second] = screen.getAllByRole('slider', {
      name: 'Cannibalize Hull',
    });
    fireEvent.change(first, { target: { value: '3' } });

    expect(first).toHaveValue('3');
    expect(second).toHaveValue('0');
  });
});
