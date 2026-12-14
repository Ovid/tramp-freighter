import { describe, it, expect, afterEach } from 'vitest';
import { render, screen, cleanup, act } from '@testing-library/react';
import { EVENT_NAMES } from '@game/event-names.js';
import { InspectionPanel } from '@features/danger/InspectionPanel.jsx';
import { createWrapper } from '../react-test-utils.jsx';
import { createRealGame } from '../test-utils.js';

// Cooperating with contraband aboard confiscates it and fails any job it
// belonged to; the preview listed only the fine.
describe('InspectionPanel cooperate option', () => {
  afterEach(() => {
    cleanup();
  });

  it('warns that restricted goods are confiscated and names the jobs lost', () => {
    const game = createRealGame({ navigation: true });
    game.state.player.currentSystem = 0;
    game.state.ship.cargo = [
      { good: 'unmarked_crates', qty: 5, buyPrice: 0, missionId: 'job-1' },
    ];
    game.state.missions.active = [
      { id: 'job-1', title: 'Quiet Delivery', type: 'delivery' },
    ];

    render(
      <InspectionPanel
        inspection={{ securityLevel: 'standard' }}
        onChoice={() => {}}
      />,
      { wrapper: createWrapper(game) }
    );

    expect(screen.getByText(/goods confiscated/i)).toBeInTheDocument();
    expect(screen.getByText(/Quiet Delivery/)).toBeInTheDocument();
  });

  // Failing a job costs the reputation its failure penalty names
  it('shows the reputation each failed job costs', () => {
    const game = createRealGame({ navigation: true });
    game.state.player.currentSystem = 0;
    game.state.ship.cargo = [
      { good: 'unmarked_crates', qty: 5, buyPrice: 0, missionId: 'job-1' },
    ];
    game.state.missions.active = [
      {
        id: 'job-1',
        title: 'Quiet Delivery',
        type: 'delivery',
        penalties: { failure: { faction: { traders: -2 } } },
      },
    ];

    render(
      <InspectionPanel
        inspection={{ securityLevel: 'standard' }}
        onChoice={() => {}}
      />,
      { wrapper: createWrapper(game) }
    );

    expect(screen.getByText('Jobs failed:').nextSibling.textContent).toBe(
      'Quiet Delivery (-2 Traders reputation)'
    );
  });

  // Finding hidden cargo makes the outcome a failure, so a clean hold
  // with a hidden compartment in use is not a guaranteed success
  it('does not promise success with hidden cargo aboard', () => {
    const game = createRealGame({ navigation: true });
    game.state.player.currentSystem = 0;
    game.state.ship.cargo = [];
    game.state.ship.hiddenCargo = [{ good: 'grain', qty: 5, buyPrice: 10 }];

    render(
      <InspectionPanel
        inspection={{ securityLevel: 'standard' }}
        onChoice={() => {}}
      />,
      { wrapper: createWrapper(game) }
    );

    expect(screen.queryByText('Guaranteed Success')).toBeNull();
    expect(screen.getByText(/hidden cargo may be found/i)).toBeInTheDocument();
  });

  // A failed bribe runs the full inspection, so its fines and confiscation
  // come on top of the bribe's own cost
  it('warns that a failed bribe also brings the inspection fines', () => {
    const game = createRealGame({ navigation: true });
    game.state.player.currentSystem = 0;

    render(
      <InspectionPanel
        inspection={{ securityLevel: 'standard' }}
        onChoice={() => {}}
      />,
      { wrapper: createWrapper(game) }
    );

    expect(
      screen.getByText(
        /full inspection, with Cooperate's fines and confiscation/i
      )
    ).toBeInTheDocument();
  });

  // The game announces a move with LOCATION_CHANGED, so a panel left open
  // across a jump judges the cargo by the new system's rules
  it('follows the current system when the location changes', () => {
    const game = createRealGame({ navigation: true });
    game.state.player.currentSystem = 0;
    game.state.ship.cargo = [{ good: 'parts', qty: 5, buyPrice: 10 }];

    render(
      <InspectionPanel
        inspection={{ securityLevel: 'standard' }}
        onChoice={() => {}}
      />,
      { wrapper: createWrapper(game) }
    );
    expect(screen.getByText('RESTRICTED')).toBeInTheDocument();

    act(() => {
      game.state.player.currentSystem = 4;
      game.emit(EVENT_NAMES.LOCATION_CHANGED, 4);
    });

    expect(screen.queryByText('RESTRICTED')).toBeNull();
  });
});
