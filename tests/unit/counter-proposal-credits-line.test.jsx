import { describe, it, expect, afterEach } from 'vitest';
import { act, render, screen, cleanup } from '@testing-library/react';
import { NegotiationPanel } from '@features/danger/NegotiationPanel.jsx';
import { PirateEncounterPanel } from '@features/danger/PirateEncounterPanel.jsx';
import { createWrapper } from '../react-test-utils.jsx';
import { createRealGame } from '../test-utils.js';

const encounter = {
  id: 'p',
  type: 'pirate',
  systemId: 0,
  threatLevel: 'moderate',
};

// With no trade cargo a won counter-proposal takes credits, and a purse
// short of the reduced demand gives up only what it holds
function shortPurseGame() {
  const game = createRealGame();
  game.state.ship.cargo = [];
  game.state.player.credits = 300;
  return game;
}

describe('counter-proposal credits line', () => {
  afterEach(cleanup);

  it('PirateEncounterPanel shows the credits a short purse can give', () => {
    render(<PirateEncounterPanel encounter={encounter} onChoice={() => {}} />, {
      wrapper: createWrapper(shortPurseGame()),
    });
    expect(
      screen.getByText('Success: Reduced credit demand (₡300)')
    ).toBeInTheDocument();
  });

  it('NegotiationPanel shows the credits a short purse can give', () => {
    render(<NegotiationPanel encounter={encounter} onChoice={() => {}} />, {
      wrapper: createWrapper(shortPurseGame()),
    });
    expect(
      screen.getByText('Reduced credit demand (₡300)')
    ).toBeInTheDocument();
  });

  it('NegotiationPanel redraws the line when the purse changes', () => {
    const game = shortPurseGame();
    render(<NegotiationPanel encounter={encounter} onChoice={() => {}} />, {
      wrapper: createWrapper(game),
    });
    act(() => game.updateCredits(200));
    expect(
      screen.getByText('Reduced credit demand (₡200)')
    ).toBeInTheDocument();
  });
});
