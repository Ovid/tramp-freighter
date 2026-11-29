import { describe, it, expect, afterEach } from 'vitest';
import { render, cleanup, screen, act } from '@testing-library/react';
import { RefuelPanel } from '@features/refuel/RefuelPanel.jsx';
import { GameCoordinator } from '@game/state/game-coordinator.js';
import { STAR_DATA } from '@game/data/star-data.js';
import { WORMHOLE_DATA } from '@game/data/wormhole-data.js';
import { createWrapper } from '../react-test-utils.jsx';

describe('RefuelPanel validation message', () => {
  afterEach(cleanup);

  it('shows the engine reason when the chosen amount becomes unaffordable', () => {
    const game = new GameCoordinator(STAR_DATA, WORMHOLE_DATA);
    game.initNewGame();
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
