import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, cleanup } from '@testing-library/react';
import { GameProvider } from '../../src/context/GameContext.jsx';
import { ActiveMissions } from '../../src/features/hud/ActiveMissions.jsx';
import { createRealGame } from '../test-utils.js';

// MissionManager refuses to abandon a job marked abandonable: false (Cole's
// favors), so offering the button would confirm into a silent no-op.
describe('ActiveMissions abandon button', () => {
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it('is not offered for a job that cannot be abandoned', () => {
    vi.spyOn(console, 'log').mockImplementation(() => {});
    const game = createRealGame({ seed: 'hud-abandon' });
    const today = game.state.player.daysElapsed;
    game.state.missions.active = [
      { id: 'm1', type: 'delivery', title: 'Normal', deadlineDay: today + 5 },
      {
        id: 'm2',
        type: 'passenger',
        title: 'Cole Job',
        deadlineDay: today + 5,
        abandonable: false,
      },
    ];
    render(
      <GameProvider game={game}>
        <ActiveMissions />
      </GameProvider>
    );
    expect(screen.getAllByRole('button', { name: 'Abandon' })).toHaveLength(1);
  });
});
