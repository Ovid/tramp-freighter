import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, cleanup } from '@testing-library/react';
import { GameProvider } from '../../src/context/GameContext.jsx';
import { ActiveMissions } from '../../src/features/hud/ActiveMissions.jsx';
import { createRealGame } from '../test-utils.js';

// A mission stays active and completable through its deadline day, so the
// HUD must not call it expired on that day.
describe('ActiveMissions deadline label', () => {
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  function renderWithDeadline(offset) {
    vi.spyOn(console, 'log').mockImplementation(() => {});
    const game = createRealGame({ seed: 'hud-deadline' });
    const today = game.state.player.daysElapsed;
    game.state.missions.active = [
      {
        id: 'm1',
        type: 'delivery',
        missionCargo: { good: 'registered_freight', quantity: 5 },
        requirements: { destination: 5 },
        deadlineDay: today + offset,
      },
    ];
    render(
      <GameProvider game={game}>
        <ActiveMissions />
      </GameProvider>
    );
  }

  it('says "Due today" on the deadline day', () => {
    renderWithDeadline(0);
    expect(screen.getByText('Due today')).toBeTruthy();
    expect(screen.queryByText('EXPIRED')).toBeNull();
  });

  it('counts days before the deadline', () => {
    renderWithDeadline(1);
    expect(screen.getByText('1d remaining')).toBeTruthy();
  });
});
