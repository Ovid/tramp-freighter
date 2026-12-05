import { describe, it, expect, afterEach } from 'vitest';
import { render, screen, cleanup } from '@testing-library/react';
import { GameProvider } from '../../src/context/GameContext.jsx';
import { PirateEncounterPanel } from '../../src/features/danger/PirateEncounterPanel.jsx';
import { createRealGame } from '../test-utils.js';

// A damaged hull can make a crew Strong on its own; the player must see why.
const HULL_LINE = "They've seen your damaged hull.";

function renderPanel(encounter) {
  render(
    <GameProvider game={createRealGame()}>
      <PirateEncounterPanel
        encounter={{ id: 'p', type: 'pirate', systemId: 0, ...encounter }}
        onChoice={() => {}}
        onClose={() => {}}
      />
    </GameProvider>
  );
}

describe('PirateEncounterPanel threat cause', () => {
  afterEach(cleanup);

  it('names a damaged hull as the reason for a strong crew', () => {
    renderPanel({ threatLevel: 'strong', threatCause: 'hull' });
    expect(screen.getByText(HULL_LINE)).toBeInTheDocument();
  });

  it('gives no hull reason when the hold set the tier', () => {
    renderPanel({ threatLevel: 'strong' });
    expect(screen.queryByText(HULL_LINE)).not.toBeInTheDocument();
  });
});
