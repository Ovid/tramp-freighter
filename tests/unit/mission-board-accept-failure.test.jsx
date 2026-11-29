import { describe, it, expect, afterEach, vi } from 'vitest';
import { render, cleanup, screen, fireEvent } from '@testing-library/react';
import { MissionBoardPanel } from '@features/missions/MissionBoardPanel.jsx';
import { GameCoordinator } from '@game/state/game-coordinator.js';
import { STAR_DATA } from '@game/data/star-data.js';
import { WORMHOLE_DATA } from '@game/data/wormhole-data.js';
import { NavigationSystem } from '@game/game-navigation.js';
import { MISSION_CONFIG } from '@game/constants.js';
import { createWrapper } from '../react-test-utils.jsx';

describe('MissionBoardPanel accept failure', () => {
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it('shows the engine reason when accepting is refused', () => {
    vi.spyOn(console, 'log').mockImplementation(() => {});
    const game = new GameCoordinator(
      STAR_DATA,
      WORMHOLE_DATA,
      new NavigationSystem(STAR_DATA, WORMHOLE_DATA)
    );
    game.initNewGame();
    render(<MissionBoardPanel onClose={() => {}} />, {
      wrapper: createWrapper(game),
    });
    // Filled without an event, so the button the panel rendered stays enabled
    game.state.missions.active = Array.from(
      { length: MISSION_CONFIG.MAX_ACTIVE },
      (_, i) => ({ id: `filler_${i}` })
    );

    fireEvent.click(screen.getAllByRole('button', { name: 'Accept' })[0]);

    expect(
      screen.getByText('You have the maximum number of active missions.')
    ).toBeInTheDocument();
  });
});
