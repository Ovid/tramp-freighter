import { describe, it, expect, afterEach } from 'vitest';
import { render, cleanup } from '@testing-library/react';
import { SystemPanel } from '@features/navigation/SystemPanel.jsx';
import { GameProvider } from '@context/GameContext.jsx';
import { StarmapProvider } from '@context/StarmapContext.jsx';
import { noopStarmap } from '../react-test-utils.jsx';
import { createRealGame } from '../test-utils.js';

// 117 stars share 8 spectral classes, so the art is keyed by the class letter.
describe('System Info star banner', () => {
  afterEach(() => {
    cleanup();
  });

  it('shows the viewport scene for the system’s spectral class', () => {
    const game = createRealGame({ navigation: true });

    const { container } = render(
      <GameProvider game={game}>
        <StarmapProvider value={noopStarmap}>
          <SystemPanel
            viewingSystemId={0}
            onClose={() => {}}
            onJumpStart={() => {}}
            onJumpComplete={() => {}}
          />
        </StarmapProvider>
      </GameProvider>
    );

    expect(
      container.querySelector('img.scene-banner')?.getAttribute('src')
    ).toBe('/portraits/star/G.webp');
  });
});
