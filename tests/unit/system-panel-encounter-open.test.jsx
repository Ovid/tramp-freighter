import { describe, it, expect, afterEach } from 'vitest';
import { act, render, screen, cleanup } from '@testing-library/react';
import { SystemPanel } from '@features/navigation/SystemPanel.jsx';
import { GameProvider } from '@context/GameContext.jsx';
import { StarmapProvider } from '@context/StarmapContext.jsx';
import { SOL_SYSTEM_ID } from '@game/constants.js';
import { noopStarmap } from '../react-test-utils.jsx';
import { createRealGame } from '../test-utils.js';

/**
 * The star map stays clickable around an encounter panel, so the Jump
 * button must reflect an encounter that opens while a route is shown.
 *
 * Feature: open encounter, Decision 2 (no jump while open)
 */
describe('SystemPanel while an encounter opens', () => {
  afterEach(() => {
    cleanup();
  });

  it('disables Jump and says why', () => {
    const game = createRealGame({ navigation: true });
    const target = game.getConnectedSystems(SOL_SYSTEM_ID)[0];

    render(
      <GameProvider game={game}>
        <StarmapProvider value={noopStarmap}>
          <SystemPanel
            viewingSystemId={target}
            onClose={() => {}}
            onJumpStart={() => {}}
            onJumpComplete={() => {}}
          />
        </StarmapProvider>
      </GameProvider>
    );
    expect(screen.getByText('Jump to System')).not.toBeDisabled();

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

    expect(screen.getByText('Jump to System')).toBeDisabled();
    expect(
      screen.getByText('Finish the encounter before jumping')
    ).toBeInTheDocument();
  });
});
