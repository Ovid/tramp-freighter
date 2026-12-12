import { describe, it, expect, vi, afterEach } from 'vitest';
import { renderHook, act, cleanup } from '@testing-library/react';
import { GameProvider } from '../../src/context/GameContext.jsx';
import { useJumpValidation } from '../../src/hooks/useJumpValidation.js';
import { createRealGame } from '../test-utils.js';

const SOL_SYSTEM_ID = 0;

// The jump preview is read during render, so it is only as fresh as the
// events that re-render the hook. Each case changes one thing the preview
// reads, through the game's own API, and expects the hook to show it.
describe('useJumpValidation refreshes when what the preview reads changes', () => {
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  function setup() {
    vi.spyOn(console, 'log').mockImplementation(() => {});
    const game = createRealGame({ navigation: true, seed: 'jump-preview' });
    const target = game.navigationSystem.getConnectedSystems(SOL_SYSTEM_ID)[0];
    const wrapper = ({ children }) => (
      <GameProvider game={game}>{children}</GameProvider>
    );
    const hook = renderHook(() => useJumpValidation(target), { wrapper });
    return { game, target, hook };
  }

  it('shows the refusal once the fuel runs out', () => {
    const { game, hook } = setup();
    expect(hook.result.current.valid).toBe(true);

    act(() => game.updateFuel(0));

    expect(hook.result.current.valid).toBe(false);
  });

  it('shows the refusal once the hull is critically damaged', () => {
    const { game, hook } = setup();
    expect(hook.result.current.valid).toBe(true);

    act(() =>
      game.updateShipCondition(
        10,
        game.state.ship.engine,
        game.state.ship.lifeSupport
      )
    );

    expect(hook.result.current.valid).toBe(false);
  });

  it('previews from the new system after the ship moves', () => {
    const { game, target, hook } = setup();
    expect(hook.result.current.valid).toBe(true);

    act(() => game.updateLocation(target));

    expect(hook.result.current.valid).toBe(false);
  });

  it('shows the lower fuel cost once a fuel-saving quirk is added', () => {
    const { game, hook } = setup();
    const before = hook.result.current.fuelCost;

    act(() => {
      game.addQuirk('fuel_sipper');
    });

    expect(hook.result.current.fuelCost).toBeLessThan(before);
  });

  it('shows the lower fuel cost once a fuel-saving upgrade is installed', () => {
    const { game, hook } = setup();
    const before = hook.result.current.fuelCost;
    game.state.player.credits = 1_000_000;

    act(() => {
      const result = game.purchaseUpgrade('efficient_drive');
      expect(result.success).toBe(true);
    });

    expect(hook.result.current.fuelCost).toBeLessThan(before);
  });

  it('refuses the jump once an encounter opens', () => {
    const { game, hook } = setup();
    expect(hook.result.current.valid).toBe(true);

    act(() =>
      game.startEncounter({
        type: 'inspection',
        encounter: {
          id: 'i1',
          type: 'inspection',
          systemId: SOL_SYSTEM_ID,
          severity: 'routine',
        },
      })
    );

    expect(hook.result.current.code).toBe('encounter_open');
  });
});
