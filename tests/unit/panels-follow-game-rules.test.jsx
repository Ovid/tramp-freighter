import { describe, it, expect, afterEach, vi } from 'vitest';
import { render, screen, cleanup } from '@testing-library/react';
import { NegotiationPanel } from '@features/danger/NegotiationPanel.jsx';
import { CombatPanel } from '@features/danger/CombatPanel.jsx';
import { DistressCallPanel } from '@features/danger/DistressCallPanel.jsx';
import { MissionCompleteNotifier } from '@features/missions/MissionCompleteNotifier.jsx';
import { PirateEncounterPanel } from '@features/danger/PirateEncounterPanel.jsx';
import { createWrapper } from '../react-test-utils.jsx';
import { COMBAT_CONFIG, DISTRESS_CONFIG } from '@game/constants/danger.js';
import { createRealGame } from '../test-utils.js';

// The panels hold no game rule of their own: what they show follows the
// game's answer, even one the panel could not work out from what it reads
describe('panels follow the game rules', () => {
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  const pirates = {
    id: 'p1',
    type: 'pirate',
    threatLevel: 'moderate',
    demandPercent: 20,
  };

  it('both pirate panels offer the medicine claim when the game says medicine is aboard', () => {
    const game = createRealGame();
    game.state.ship.cargo = [{ good: 'grain', qty: 20, buyPrice: 10 }];
    vi.spyOn(game, 'hasMedicineAboard').mockReturnValue(true);

    render(<NegotiationPanel encounter={pirates} onChoice={() => {}} />, {
      wrapper: createWrapper(game),
    });
    expect(screen.getByText('Medicine Claim')).toBeInTheDocument();
    cleanup();

    render(<PirateEncounterPanel encounter={pirates} onChoice={() => {}} />, {
      wrapper: createWrapper(game),
    });
    expect(screen.getByText('Medicine Sympathy:')).toBeInTheDocument();
  });

  it('the distress panel calls fuel and life support short when the game says so', () => {
    const game = createRealGame();
    vi.spyOn(game, 'hasRespondFuel').mockReturnValue(false);
    vi.spyOn(game, 'hasRespondLifeSupport').mockReturnValue(false);

    render(
      <DistressCallPanel
        distressCall={{ type: 'stranded' }}
        onChoice={() => {}}
      />,
      { wrapper: createWrapper(game) }
    );

    expect(screen.getByText('Insufficient fuel reserves')).toBeInTheDocument();
    expect(
      screen.getByText('Limited life support capacity')
    ).toBeInTheDocument();
  });

  it('the delivery notice labels a passenger by the tier the game gives', () => {
    const game = createRealGame();
    vi.spyOn(game, 'getCompletableMissions').mockReturnValue([
      {
        id: 'passenger_001',
        type: 'passenger',
        requirements: { destination: 4, deadline: 10, cargoSpace: 2 },
        rewards: { credits: 800 },
        passenger: {
          name: 'Dr. Chen',
          type: 'scientist',
          satisfaction: 10,
          line: 0,
        },
      },
    ]);
    vi.spyOn(game, 'getSatisfactionTier').mockReturnValue('VERY_SATISFIED');

    render(<MissionCompleteNotifier />, { wrapper: createWrapper(game) });

    expect(document.querySelector('.passenger-satisfaction')).toHaveTextContent(
      'Satisfaction: 10% (Very Satisfied)'
    );
  });

  it('the distress panel promises only the salvage that fits in the hold', () => {
    expect(DISTRESS_CONFIG.LOOT.SALVAGE_PARTS_QTY).toBeGreaterThan(1);
    const game = createRealGame();
    const capacity = game.getShip().cargoCapacity;
    game.state.ship.cargo = [
      { good: 'grain', qty: capacity - 1, buyPrice: 10 },
    ];

    render(
      <DistressCallPanel
        distressCall={{ type: 'stranded' }}
        onChoice={() => {}}
      />,
      { wrapper: createWrapper(game) }
    );
    expect(screen.getByText('1 part')).toBeInTheDocument();
    cleanup();

    game.state.ship.cargo = [{ good: 'grain', qty: capacity, buyPrice: 10 }];
    render(
      <DistressCallPanel
        distressCall={{ type: 'stranded' }}
        onChoice={() => {}}
      />,
      { wrapper: createWrapper(game) }
    );
    expect(screen.getByText('None: the hold is full')).toBeInTheDocument();
  });

  it('the distress panel counts hold space freed by a job expiring during the looting day', () => {
    const game = createRealGame();
    const capacity = game.getShip().cargoCapacity;
    const today = game.getPlayer().daysElapsed;
    game.state.missions.active = [
      {
        id: 'cargo_run_1',
        type: 'delivery',
        missionCargo: { good: 'medicine', quantity: 2 },
        requirements: { destination: 1, deadline: 1 },
        deadlineDay: today,
        penalties: { failure: {} },
      },
    ];
    game.state.ship.cargo = [
      { good: 'grain', qty: capacity - 2, buyPrice: 10 },
      { good: 'medicine', qty: 2, buyPrice: 0, missionId: 'cargo_run_1' },
    ];

    render(
      <DistressCallPanel
        distressCall={{ type: 'stranded' }}
        onChoice={() => {}}
      />,
      { wrapper: createWrapper(game) }
    );
    expect(screen.getByText('2 parts')).toBeInTheDocument();
    cleanup();

    game.applyEncounterOutcome(game.distressManager.resolveDistressLoot());
    expect(
      game.getShip().cargo.find((stack) => stack.good === 'parts')?.qty
    ).toBe(2);
  });

  it('the combat panel reports reduced evasion exactly when the engine penalty applies', () => {
    const at = COMBAT_CONFIG.ENGINE_PENALTY_THRESHOLD;
    const lineFor = (engine) => {
      const game = createRealGame();
      game.state.ship.engine = engine;
      render(
        <CombatPanel
          combat={{ threatLevel: 'moderate' }}
          onChoice={() => {}}
        />,
        { wrapper: createWrapper(game) }
      );
      const reduced = screen.queryByText('Reduced evasion capability') !== null;
      cleanup();
      return reduced;
    };

    expect([lineFor(at - 1), lineFor(at)]).toEqual([true, false]);
  });
});
