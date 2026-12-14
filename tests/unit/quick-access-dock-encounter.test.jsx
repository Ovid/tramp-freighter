import { describe, it, expect, afterEach } from 'vitest';
import { act, render, screen, cleanup } from '@testing-library/react';
import { QuickAccessButtons } from '@features/hud/QuickAccessButtons.jsx';
import { SOL_SYSTEM_ID } from '@game/constants.js';
import { createWrapper } from '../react-test-utils.jsx';
import { createRealGame } from '../test-utils.js';

/**
 * Encounter panels have no backdrop on desktop, so the HUD stays clickable
 * while one is open; Dock must say it is unavailable rather than do nothing.
 *
 * Feature: open encounter, Decision 2 (no jump while open), extended to docking
 */
describe('Dock button while an encounter opens', () => {
  afterEach(() => {
    cleanup();
  });

  it('is disabled', () => {
    const game = createRealGame({ navigation: true });
    game.setAnimationSystem({
      inputLockManager: { isInputLocked: () => false },
    });
    render(<QuickAccessButtons onDock={() => {}} onSystemInfo={() => {}} />, {
      wrapper: createWrapper(game),
    });
    expect(screen.getByText('Dock')).not.toBeDisabled();

    act(() => {
      game.startEncounter({
        type: 'inspection',
        encounter: {
          id: 'i1',
          type: 'inspection',
          systemId: SOL_SYSTEM_ID,
          severity: 'routine',
        },
      });
    });

    expect(screen.getByText('Dock')).toBeDisabled();
  });

  // The jump is refused mid-encounter, so the map panel would only sit
  // beside the encounter panel
  it('disables System Info too', () => {
    const game = createRealGame({ navigation: true });
    game.setAnimationSystem({
      inputLockManager: { isInputLocked: () => false },
    });
    render(<QuickAccessButtons onDock={() => {}} onSystemInfo={() => {}} />, {
      wrapper: createWrapper(game),
    });
    expect(screen.getByText('System Info')).not.toBeDisabled();

    act(() => {
      game.startEncounter({
        type: 'inspection',
        encounter: {
          id: 'i1',
          type: 'inspection',
          systemId: SOL_SYSTEM_ID,
          severity: 'routine',
        },
      });
    });

    expect(screen.getByText('System Info')).toBeDisabled();
  });
});
