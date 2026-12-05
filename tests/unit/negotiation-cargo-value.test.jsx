import { cleanup, render } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { GameProvider } from '@context/GameContext.jsx';
import { NegotiationPanel } from '@features/danger/NegotiationPanel.jsx';

import { createRealGame } from '../test-utils.js';

const encounter = {
  id: 'p1',
  type: 'pirate',
  threatLevel: 'moderate',
  demandPercent: 20,
};

describe('NegotiationPanel cargo value', () => {
  afterEach(cleanup);

  it('shows the hold at the value that set the crew tier', () => {
    const game = createRealGame();
    game.state.ship.cargo = [
      { good: 'grain', qty: 6, buyPrice: 10 },
      { good: 'registered_freight', qty: 1, buyPrice: 0, missionId: 'job1' },
    ];
    game.state.missions.active = [
      {
        id: 'job1',
        type: 'delivery',
        title: 'Job',
        requirements: { destination: 1 },
        rewards: { credits: 2500 },
      },
    ];

    const { container } = render(
      <GameProvider game={game}>
        <NegotiationPanel
          encounter={encounter}
          onChoice={vi.fn()}
          onClose={vi.fn()}
        />
      </GameProvider>
    );

    // 6 grain at 10 bought, plus the job's 2,500 pay
    expect(container.textContent).toContain('Cargo value:₡2,560');
  });
});
