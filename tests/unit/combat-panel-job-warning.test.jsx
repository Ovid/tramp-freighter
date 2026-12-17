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
          type: 'delivery',
          missionCargo: { good: 'unmarked_crates', quantity: 7 },
          requirements: { destination: 0 },
        },
      ],
    });
    expect(screen.getByText('Jobs failed:').nextSibling.textContent).toMatch(
      /Cargo Run: Unmarked Crates to Sol/
    );
  });

  it('shows the reputation each failed job costs', () => {
    renderPanel({
      cargo: [
        { good: 'unmarked_crates', qty: 7, buyPrice: 0, missionId: 'job_1' },
      ],
      active: [
        {
          id: 'job_1',
          type: 'delivery',
          missionCargo: { good: 'unmarked_crates', quantity: 7 },
          requirements: { destination: 0 },
          penalties: { failure: { faction: { traders: -2 } } },
        },
      ],
    });
    expect(screen.getByText('Jobs failed:').nextSibling.textContent).toBe(
      'Cargo Run: Unmarked Crates to Sol (-2 Traders reputation)'
    );
  });

  it("shows what failing one of Cole's favors costs with him", () => {
    renderPanel({
      cargo: [
        { good: 'sealed_package', qty: 2, buyPrice: 0, missionId: 'cole_1' },
      ],
      active: [
        {
          id: 'cole_1',
          type: 'delivery',
          source: 'cole',
          templateId: 'cole_courier',
          requirements: { destination: 0 },
          mandatory: true,
          missionCargo: { good: 'sealed_package', quantity: 2 },
        },
      ],
    });
    expect(screen.getByText('Jobs failed:').nextSibling.textContent).toBe(
      'Sealed Package (-5 Cole reputation, +15 heat)'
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

describe('CombatPanel Return Fire job warning', () => {
  afterEach(cleanup);

  // A failed Return Fire takes the whole hold, so even a job one unit
  // could not fail through Dump Cargo fails here
  it('names the jobs a failed Return Fire would fail', () => {
    renderPanel({
      cargo: [
        { good: 'unmarked_crates', qty: 1, buyPrice: 0, missionId: 'job_1' },
      ],
      active: [
        {
          id: 'job_1',
          type: 'delivery',
          missionCargo: { good: 'unmarked_crates', quantity: 1 },
          requirements: { destination: 0 },
          penalties: { failure: { faction: { traders: -2 } } },
        },
      ],
    });
    expect(screen.getByText(/lose the hold's cargo and/).textContent).toMatch(
      /, jobs failed: Cargo Run: Unmarked Crates to Sol \(-2 Traders reputation\)$/
    );
  });
});
