import { describe, it, expect, afterEach, vi } from 'vitest';
import { render, screen, cleanup } from '@testing-library/react';
import { DistressCallPanel } from '@features/danger/DistressCallPanel.jsx';
import { RepairPanel } from '@features/repair/RepairPanel.jsx';
import { MechanicalFailurePanel } from '@features/danger/MechanicalFailurePanel.jsx';
import { createWrapper } from '../react-test-utils.jsx';
import { createRealGame } from '../test-utils.js';

// Responding costs days, and a delay lowers every passenger's satisfaction
// and so their fare; the preview listed only the days.
describe('DistressCallPanel delay previews', () => {
  afterEach(() => {
    cleanup();
  });

  const renderWith = (activeJobs) => {
    const game = createRealGame({ navigation: true });
    game.state.missions.active = activeJobs;
    render(
      <DistressCallPanel
        distressCall={{ description: 'Help!', type: 'stranded' }}
        onChoice={() => {}}
        onClose={() => {}}
      />,
      { wrapper: createWrapper(game) }
    );
  };

  it('warns on Respond and Loot, which both cost days, that passengers mind', () => {
    renderWith([{ id: 'p-1', title: 'Ride to Sirius', type: 'passenger' }]);
    expect(screen.getAllByText('Upset by the delay (lower fare)')).toHaveLength(
      2
    );
  });

  it('says nothing about passengers with none aboard', () => {
    renderWith([]);
    expect(screen.queryByText('Upset by the delay (lower fare)')).toBeNull();
  });
});

describe('MechanicalFailurePanel call for help preview', () => {
  afterEach(() => {
    cleanup();
  });

  it('warns that the delay upsets passengers aboard', () => {
    const game = createRealGame({ navigation: true });
    game.state.player.credits = 100000;
    game.state.missions.active = [
      { id: 'p-1', title: 'Ride to Sirius', type: 'passenger' },
    ];
    render(
      <MechanicalFailurePanel
        failure={{ type: 'engine_failure', severity: 30 }}
        onChoice={() => {}}
        onClose={() => {}}
      />,
      { wrapper: createWrapper(game) }
    );
    expect(
      screen.getByText('Upset by the delay (lower fare)')
    ).toBeInTheDocument();
  });
});

describe('RepairPanel emergency patch', () => {
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it('warns that the days it takes upset passengers aboard', () => {
    const game = createRealGame();
    game.state.player.currentSystem = 0;
    game.state.missions.active = [
      { id: 'p-1', title: 'Ride to Sirius', type: 'passenger' },
    ];
    vi.spyOn(game, 'validateEmergencyPatch').mockReturnValue({
      valid: true,
      reason: null,
    });
    render(<RepairPanel onClose={() => {}} />, {
      wrapper: createWrapper(game),
    });
    expect(screen.getByText(/passengers.*lower fare/i)).toBeInTheDocument();
  });
});
