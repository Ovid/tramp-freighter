import { describe, it, expect, afterEach } from 'vitest';
import { act, render, screen, cleanup, within } from '@testing-library/react';
import { COMBAT_CONFIG, FACTION_CONFIG } from '@game/constants.js';
import { InspectionPanel } from '@features/danger/InspectionPanel.jsx';
import { createWrapper } from '../react-test-utils.jsx';
import { createRealGame } from '../test-utils.js';

describe('InspectionPanel flee option', () => {
  afterEach(() => {
    cleanup();
  });

  it('shows the emergency burn costs and no patrol combat', () => {
    render(
      <InspectionPanel
        inspection={{ securityLevel: 'standard' }}
        onChoice={() => {}}
      />,
      { wrapper: createWrapper(createRealGame({ navigation: true })) }
    );

    expect(screen.queryByText(/patrol/i)).toBeNull();
    expect(screen.getByText('-5 fuel, -5% hull')).toBeInTheDocument();
  });

  it('previews no authority loss when standing is already at the floor', () => {
    const game = createRealGame({ navigation: true });
    game.state.player.factions.authorities = FACTION_CONFIG.MIN;
    render(
      <InspectionPanel
        inspection={{ securityLevel: 'standard' }}
        onChoice={() => {}}
      />,
      { wrapper: createWrapper(game) }
    );

    expect(
      screen.getByText('0 authority reputation for resisting inspection')
    ).toBeInTheDocument();
  });

  const renderFlee = (game) => {
    render(
      <InspectionPanel
        inspection={{ securityLevel: 'standard' }}
        onChoice={() => {}}
      />,
      { wrapper: createWrapper(game) }
    );
    return within(screen.getByRole('button', { name: /^Flee.*Evasion/ }));
  };

  function plainGame() {
    const game = createRealGame({ navigation: true });
    Object.assign(game.state.ship, {
      quirks: [],
      upgrades: [],
      engine: 100,
      cargo: [],
      hiddenCargo: [],
    });
    return game;
  }

  it('shows the chance of escape, and follows the engine', () => {
    const game = plainGame();
    const flee = renderFlee(game);
    expect(flee.getByText('Success Chance:')).toBeInTheDocument();
    expect(flee.getByText('60%')).toBeInTheDocument();

    act(() =>
      game.updateShipCondition(
        100,
        COMBAT_CONFIG.ENGINE_PENALTY_THRESHOLD - 1,
        100
      )
    );
    expect(flee.getByText('50%')).toBeInTheDocument();
  });

  it('says what escaping and being caught each bring', () => {
    const game = plainGame();
    game.state.player.credits = 10000;
    const flee = renderFlee(game);

    expect(flee.getByText('Avoid inspection')).toBeInTheDocument();
    expect(
      flee.getByText(
        "Pay ₡15,000, then a full inspection, with Cooperate's fines, confiscation and reputation losses (₡5,000 added to debt)"
      )
    ).toBeInTheDocument();
  });
});
