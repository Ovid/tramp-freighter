import { describe, it, expect, afterEach, vi } from 'vitest';
import { render, cleanup, screen, fireEvent } from '@testing-library/react';
import { MissionBoardPanel } from '@features/missions/MissionBoardPanel.jsx';
import { MISSION_CONFIG } from '@game/constants.js';
import { createWrapper } from '../react-test-utils.jsx';
import { createRealGame } from '../test-utils.js';

describe('MissionBoardPanel accept failure', () => {
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it('shows the engine reason when accepting is refused', () => {
    vi.spyOn(console, 'log').mockImplementation(() => {});
    const game = createRealGame({ navigation: true });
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
