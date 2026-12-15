import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, cleanup, fireEvent } from '@testing-library/react';
import { GameProvider } from '../../src/context/GameContext.jsx';
import { ActiveMissions } from '../../src/features/hud/ActiveMissions.jsx';
import { createRealGame } from '../test-utils.js';

// MissionManager refuses to abandon a job marked abandonable: false (Cole's
// favors), so offering the button would confirm into a silent no-op.
describe('ActiveMissions abandon button', () => {
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it('is not offered for a job that cannot be abandoned', () => {
    vi.spyOn(console, 'log').mockImplementation(() => {});
    const game = createRealGame({ seed: 'hud-abandon' });
    const today = game.state.player.daysElapsed;
    game.state.missions.active = [
      {
        id: 'm1',
        type: 'delivery',
        missionCargo: { good: 'registered_freight', quantity: 5 },
        requirements: { destination: 5 },
        deadlineDay: today + 5,
      },
      {
        id: 'm2',
        type: 'passenger',
        source: 'cole',
        templateId: 'cole_passenger',
        requirements: { destination: 5, cargoSpace: 5 },
        deadlineDay: today + 5,
        abandonable: false,
      },
    ];
    render(
      <GameProvider game={game}>
        <ActiveMissions />
      </GameProvider>
    );
    expect(screen.getAllByRole('button', { name: 'Abandon' })).toHaveLength(1);
  });

  it('states the fee and the ban before you abandon', () => {
    vi.spyOn(console, 'log').mockImplementation(() => {});
    const game = createRealGame({ seed: 'hud-abandon' });
    const today = game.state.player.daysElapsed;
    game.state.missions.active = [
      {
        id: 'm1',
        type: 'delivery',
        missionCargo: { good: 'registered_freight', quantity: 5 },
        requirements: { destination: 5 },
        giverSystem: 0,
        rewards: { credits: 3200 },
        deadlineDay: today + 5,
      },
    ];
    render(
      <GameProvider game={game}>
        <ActiveMissions />
      </GameProvider>
    );
    fireEvent.click(screen.getByRole('button', { name: 'Abandon' }));

    expect(
      screen.getByText(
        'Abandon "Cargo Run: Registered Freight to Wolf 359"? You\'ll pay a ₡320 contract-breaking fee, and Sol won\'t offer you work for 30 days.'
      )
    ).toBeInTheDocument();
  });

  it('quotes only what the player can pay when the fee is more', () => {
    vi.spyOn(console, 'log').mockImplementation(() => {});
    const game = createRealGame({ seed: 'hud-abandon' });
    const today = game.state.player.daysElapsed;
    game.state.player.credits = 100;
    game.state.missions.active = [
      {
        id: 'm1',
        type: 'delivery',
        missionCargo: { good: 'registered_freight', quantity: 5 },
        requirements: { destination: 5 },
        giverSystem: 0,
        rewards: { credits: 3200 },
        deadlineDay: today + 5,
      },
    ];
    render(
      <GameProvider game={game}>
        <ActiveMissions />
      </GameProvider>
    );
    fireEvent.click(screen.getByRole('button', { name: 'Abandon' }));

    expect(
      screen.getByText(
        'Abandon "Cargo Run: Registered Freight to Wolf 359"? You\'ll pay a ₡100 contract-breaking fee, and Sol won\'t offer you work for 30 days.'
      )
    ).toBeInTheDocument();
  });

  // failMission bans only a known giving station, so the dialog must not
  // promise a ban (or print "undefined") for a job without one
  it('promises no ban for a job with no giving station', () => {
    vi.spyOn(console, 'log').mockImplementation(() => {});
    const game = createRealGame({ seed: 'hud-abandon' });
    const today = game.state.player.daysElapsed;
    game.state.missions.active = [
      {
        id: 'm1',
        type: 'delivery',
        missionCargo: { good: 'registered_freight', quantity: 5 },
        requirements: { destination: 5 },
        rewards: { credits: 3200 },
        deadlineDay: today + 5,
      },
    ];
    render(
      <GameProvider game={game}>
        <ActiveMissions />
      </GameProvider>
    );
    fireEvent.click(screen.getByRole('button', { name: 'Abandon' }));

    expect(
      screen.getByText(
        'Abandon "Cargo Run: Registered Freight to Wolf 359"? You\'ll pay a ₡320 contract-breaking fee.'
      )
    ).toBeInTheDocument();
  });

  it('leaves out the fee for a job that pays no credits', () => {
    vi.spyOn(console, 'log').mockImplementation(() => {});
    const game = createRealGame({ seed: 'hud-abandon' });
    const today = game.state.player.daysElapsed;
    game.state.missions.active = [
      {
        id: 'm1',
        type: 'delivery',
        missionCargo: { good: 'registered_freight', quantity: 5 },
        requirements: { destination: 5 },
        giverSystem: 0,
        rewards: {},
        deadlineDay: today + 5,
      },
    ];
    render(
      <GameProvider game={game}>
        <ActiveMissions />
      </GameProvider>
    );
    fireEvent.click(screen.getByRole('button', { name: 'Abandon' }));

    expect(
      screen.getByText(
        'Abandon "Cargo Run: Registered Freight to Wolf 359"? Sol won\'t offer you work for 30 days.'
      )
    ).toBeInTheDocument();
  });

  it('names the standing the job costs', () => {
    vi.spyOn(console, 'log').mockImplementation(() => {});
    const game = createRealGame({ seed: 'hud-abandon' });
    const today = game.state.player.daysElapsed;
    game.state.missions.active = [
      {
        id: 'm1',
        type: 'passenger',
        passenger: {
          name: 'Ada Kim',
          type: 'business',
          satisfaction: 50,
          line: 0,
        },
        requirements: { destination: 5, cargoSpace: 2 },
        giverSystem: 0,
        rewards: {},
        penalties: { failure: { faction: { civilians: -3 } } },
        deadlineDay: today + 5,
      },
    ];
    render(
      <GameProvider game={game}>
        <ActiveMissions />
      </GameProvider>
    );
    fireEvent.click(screen.getByRole('button', { name: 'Abandon' }));

    expect(
      screen.getByText(
        'Abandon "Passenger: Ada Kim to Wolf 359"? Sol won\'t offer you work for 30 days, and your civilians standing drops by 3.'
      )
    ).toBeInTheDocument();
  });

  // failMission stops standing at its bounds, so the dialog quotes the
  // change that will happen, not the raw penalty
  it('says what the standing will change by, stopping at its bound', () => {
    vi.spyOn(console, 'log').mockImplementation(() => {});
    const game = createRealGame({ seed: 'hud-abandon' });
    const today = game.state.player.daysElapsed;
    game.state.player.factions.authorities = -95;
    game.state.player.karma = -100;
    game.state.missions.active = [
      {
        id: 'm1',
        type: 'delivery',
        missionCargo: { good: 'registered_freight', quantity: 5 },
        requirements: { destination: 5 },
        rewards: {},
        penalties: {
          failure: { faction: { authorities: -10 }, karma: -5 },
        },
        deadlineDay: today + 5,
      },
    ];
    render(
      <GameProvider game={game}>
        <ActiveMissions />
      </GameProvider>
    );
    fireEvent.click(screen.getByRole('button', { name: 'Abandon' }));

    expect(
      screen.getByText(
        'Abandon "Cargo Run: Registered Freight to Wolf 359"? Your authorities standing drops by 5.'
      )
    ).toBeInTheDocument();
  });
});
