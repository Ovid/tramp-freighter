import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render as rtlRender, screen } from '@testing-library/react';
import { NegotiationPanel } from '../../src/features/danger/NegotiationPanel.jsx';
import { createWrapper } from '../react-test-utils.jsx';
import { createRealGame } from '../test-utils.js';

let game;
const render = (ui) => rtlRender(ui, { wrapper: createWrapper(game) });
const encounter = {
  id: 'p1',
  type: 'pirate',
  threatLevel: 'moderate',
  demandPercent: 20,
};

beforeEach(() => {
  game = createRealGame();
  game.state.player.karma = 0;
});

// The choices a new game's player has when pirates demand a cut
describe('NegotiationPanel options in a new game', () => {
  it('offers a counter-proposal and accepting the demand, nothing for intel', () => {
    game.state.ship.cargo = [{ good: 'grain', qty: 20, buyPrice: 10 }];
    render(<NegotiationPanel encounter={encounter} onChoice={vi.fn()} />);

    expect(screen.getByText('Counter-Proposal')).toBeInTheDocument();
    expect(screen.getByText('Accept Demand')).toBeInTheDocument();
    expect(screen.queryByText('Medicine Claim')).not.toBeInTheDocument();
    expect(screen.queryByText('Intelligence Offer')).not.toBeInTheDocument();
  });

  it('adds the medicine claim when medicine is aboard', () => {
    game.state.ship.cargo = [{ good: 'medicine', qty: 20, buyPrice: 33 }];
    render(<NegotiationPanel encounter={encounter} onChoice={vi.fn()} />);

    expect(screen.getByText('Medicine Claim')).toBeInTheDocument();
    expect(screen.queryByText('Intelligence Offer')).not.toBeInTheDocument();
  });

  it('starts the counter-proposal failure line with a capital, like its siblings', () => {
    render(<NegotiationPanel encounter={encounter} onChoice={vi.fn()} />);

    expect(screen.getByText(/^Crew escalates to Strong/)).toBeInTheDocument();
  });
});
