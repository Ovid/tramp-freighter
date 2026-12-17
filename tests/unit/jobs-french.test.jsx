import { describe, it, expect, afterEach } from 'vitest';
import { render, screen, cleanup } from '@testing-library/react';
import { MissionBoardPanel } from '@features/missions/MissionBoardPanel.jsx';
import { MissionCompleteNotifier } from '@features/missions/MissionCompleteNotifier.jsx';
import { setLocale } from '@i18n/index.js';
import { createWrapper } from '../react-test-utils.jsx';
import { createRealGame } from '../test-utils.js';

const SIRIUS = 7;

describe('job screens in French', () => {
  afterEach(cleanup);

  it('shows the job board in French', () => {
    setLocale('fr');
    const game = createRealGame();
    // Refreshed today, so the panel keeps the posted job
    game.state.missions.boardLastRefresh = Math.floor(
      game.state.player.daysElapsed
    );
    game.state.missions.board = [
      {
        id: 'passenger_001',
        type: 'passenger',
        requirements: { destination: 13, deadline: 10, cargoSpace: 2 },
        rewards: { credits: 800 },
        passenger: {
          name: 'Dr. Chen',
          type: 'scientist',
          satisfaction: 50,
          line: 0,
        },
      },
    ];
    render(<MissionBoardPanel onClose={() => {}} />, {
      wrapper: createWrapper(game),
    });
    expect(screen.getByText('Tableau des missions')).toBeInTheDocument();
    expect(screen.getByText('Place requise : 2 unités')).toBeInTheDocument();
  });

  it('shows the completion dialog in French', () => {
    setLocale('fr');
    const game = createRealGame();
    game.state.player.currentSystem = SIRIUS;
    game.state.ship.cargo = [
      { good: 'parts', qty: 24, buyPrice: 0, missionId: 'delivery_001' },
    ];
    game.state.missions.active = [
      {
        id: 'delivery_001',
        type: 'delivery',
        requirements: { destination: SIRIUS },
        missionCargo: { good: 'parts', quantity: 24 },
        rewards: { credits: 216 },
      },
    ];
    render(<MissionCompleteNotifier />, { wrapper: createWrapper(game) });
    expect(screen.getByText('Mission accomplie !')).toBeInTheDocument();
    expect(screen.getByText('Encaisser')).toBeInTheDocument();
  });
});
