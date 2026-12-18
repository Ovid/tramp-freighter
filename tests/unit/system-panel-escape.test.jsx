import { describe, it, expect, afterEach, vi } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import { SystemPanel } from '@features/navigation/SystemPanel.jsx';
import { GameProvider } from '@context/GameContext.jsx';
import { StarmapProvider } from '@context/StarmapContext.jsx';
import { SOL_SYSTEM_ID } from '@game/constants.js';
import { noopStarmap } from '../react-test-utils.jsx';
import { createRealGame } from '../test-utils.js';

function renderPanel(onClose) {
  const game = createRealGame({ navigation: true });
  render(
    <GameProvider game={game}>
      <StarmapProvider value={noopStarmap}>
        <SystemPanel
          viewingSystemId={game.getConnectedSystems(SOL_SYSTEM_ID)[0]}
          onClose={onClose}
          onJumpStart={() => {}}
          onJumpComplete={() => {}}
        />
      </StarmapProvider>
    </GameProvider>
  );
}

describe('SystemPanel Escape key', () => {
  afterEach(() => {
    cleanup();
  });

  it('closes the panel on Escape', () => {
    const onClose = vi.fn();
    renderPanel(onClose);

    fireEvent.keyDown(screen.getByText('Jump to System'), { key: 'Escape' });

    expect(onClose).toHaveBeenCalledTimes(1);
  });

  // Cancelling the jump warning returns focus to Jump, inside this panel
  it('ignores a held Escape repeating', () => {
    const onClose = vi.fn();
    renderPanel(onClose);

    fireEvent.keyDown(screen.getByText('Jump to System'), {
      key: 'Escape',
      repeat: true,
    });

    expect(onClose).not.toHaveBeenCalled();
  });
});
