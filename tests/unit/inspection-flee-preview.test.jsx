import { describe, it, expect, afterEach } from 'vitest';
import { render, screen, cleanup } from '@testing-library/react';
import { FACTION_CONFIG } from '@game/constants.js';
import { InspectionPanel } from '@features/danger/InspectionPanel.jsx';
import { createWrapper } from '../react-test-utils.jsx';
import { createRealGame } from '../test-utils.js';

// Fleeing customs became an emergency burn (fuel and hull) with no patrol
// fight, but the option still promised one.
describe('InspectionPanel flee option', () => {
  afterEach(() => {
    cleanup();
  });

  it('shows the emergency burn costs and no patrol combat', () => {
    render(
      <InspectionPanel
        inspection={{ securityLevel: 'standard' }}
        onChoice={() => {}}
        onClose={() => {}}
      />,
      { wrapper: createWrapper(createRealGame({ navigation: true })) }
    );

    expect(screen.queryByText(/patrol/i)).toBeNull();
    expect(screen.getByText('-5% fuel, -5% hull')).toBeInTheDocument();
  });

  it('previews no authority loss when standing is already at the floor', () => {
    const game = createRealGame({ navigation: true });
    game.state.player.factions.authorities = FACTION_CONFIG.MIN;
    render(
      <InspectionPanel
        inspection={{ securityLevel: 'standard' }}
        onChoice={() => {}}
        onClose={() => {}}
      />,
      { wrapper: createWrapper(game) }
    );

    expect(
      screen.getByText('0 authority reputation for resisting inspection')
    ).toBeInTheDocument();
  });
});
