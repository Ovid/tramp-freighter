import { describe, it, expect, afterEach } from 'vitest';
import { render, cleanup, screen, act } from '@testing-library/react';
import { RefuelPanel } from '@features/refuel/RefuelPanel.jsx';
import { createWrapper } from '../react-test-utils.jsx';
import { createRealGame } from '../test-utils.js';

describe('RefuelPanel validation message', () => {
  afterEach(cleanup);

  it('shows the engine reason when the chosen amount becomes unaffordable', () => {
    const game = createRealGame();
    game.state.player.currentSystem = 0;
    game.state.ship.fuel = 20;
    game.state.player.credits = 10000;
    render(<RefuelPanel onClose={() => {}} />, {
      wrapper: createWrapper(game),
    });

    act(() => game.updateCredits(0));

    expect(
      screen.getByText('Insufficient credits for refuel')
    ).toBeInTheDocument();
  });
});
