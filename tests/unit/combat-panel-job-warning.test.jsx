import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { GameProvider } from '@context/GameContext.jsx';
import { CombatPanel } from '@features/danger/CombatPanel.jsx';

import { createRealGame } from '../test-utils.js';

function renderPanel({ cargo, active }) {
  const game = createRealGame();
  game.state.ship.cargo = cargo;
  game.state.missions.active = active;
  render(
    <GameProvider game={game}>
      <CombatPanel
        combat={{ id: 'pirate_test', type: 'pirate', systemId: 0 }}
        onChoice={vi.fn()}
      />
    </GameProvider>
  );
}

describe('CombatPanel Dump Cargo job warning', () => {
  afterEach(cleanup);

  it('names the jobs a dump would fail', () => {
    renderPanel({
      cargo: [
        { good: 'unmarked_crates', qty: 7, buyPrice: 0, missionId: 'job_1' },
      ],
      active: [
        {
          id: 'job_1',
          title: 'Crates to Sol',
          type: 'delivery',
          missionCargo: { good: 'unmarked_crates', quantity: 7 },
        },
      ],
    });
    expect(screen.getByText(/Crates to Sol/)).toBeInTheDocument();
  });

  it('shows the reputation each failed job costs', () => {
    renderPanel({
      cargo: [
        { good: 'unmarked_crates', qty: 7, buyPrice: 0, missionId: 'job_1' },
      ],
      active: [
        {
          id: 'job_1',
          title: 'Crates to Sol',
          type: 'delivery',
          missionCargo: { good: 'unmarked_crates', quantity: 7 },
          penalties: { failure: { faction: { traders: -2 } } },
        },
      ],
    });
    expect(screen.getByText('Jobs failed:').nextSibling.textContent).toBe(
      'Crates to Sol (-2 Traders reputation)'
    );
  });

  it('shows no warning when no job would fail', () => {
    renderPanel({
      cargo: [{ good: 'grain', qty: 10, buyPrice: 10 }],
      active: [],
    });
    expect(screen.queryByText('Jobs failed:')).not.toBeInTheDocument();
  });
});
