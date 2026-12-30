import { describe, it, expect, vi, afterEach } from 'vitest';
import {
  render,
  screen,
  cleanup,
  fireEvent,
  within,
} from '@testing-library/react';
import { GameProvider } from '../../src/context/GameContext.jsx';
import { setLocale } from '@i18n/index.js';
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

  describe('the dialog', () => {
    const openDialog = () => {
      vi.spyOn(console, 'log').mockImplementation(() => {});
      const game = createRealGame({ seed: 'hud-abandon' });
      const deadlineDay = game.state.player.daysElapsed + 5;
      game.state.missions.active = ['m1', 'm2'].map((id, i) => ({
        id,
        type: 'delivery',
        missionCargo: { good: 'registered_freight', quantity: 5 },
        requirements: { destination: 5 },
        giverSystem: i,
        rewards: { credits: 3200 },
        deadlineDay,
      }));
      render(
        <GameProvider game={game}>
          <ActiveMissions />
        </GameProvider>
      );
      fireEvent.click(screen.getAllByRole('button', { name: 'Abandon' })[0]);
      return {
        game,
        credits: game.state.player.credits,
        dialog: within(screen.getByRole('dialog')),
      };
    };

    it('abandons that job, and charges the fee it quoted, on Abandon', () => {
      const { game, credits, dialog } = openDialog();
      fireEvent.click(dialog.getByRole('button', { name: 'Abandon' }));

      expect(game.state.missions.active.map(({ id }) => id)).toEqual(['m2']);
      expect(game.state.player.credits).toBe(credits - 320);
      expect(screen.queryByRole('dialog')).toBeNull();
      expect(screen.getAllByRole('button', { name: 'Abandon' })).toHaveLength(
        1
      );
    });

    it('changes nothing on Keep', () => {
      const { game, credits, dialog } = openDialog();
      fireEvent.click(dialog.getByRole('button', { name: /keep/i }));

      expect(game.state.missions.active).toHaveLength(2);
      expect(game.state.player.credits).toBe(credits);
      expect(screen.queryByRole('dialog')).toBeNull();
    });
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

  // Whole clauses: Chinese joins them with commas, and 、 and 和 only join nouns
  it.each([
    [
      'en',
      "You'll pay a ₡320 contract-breaking fee, Sol won't offer you work for 30 days, and your traders standing drops by 2.",
    ],
    [
      'zh-Hans',
      '你要支付₡320违约金，太阳系在30天内不会再给你委托，并且你在商人中的声望降低2。',
    ],
    [
      'ja',
      '違約金として₡320を支払い、太陽系では30日間依頼を受けられなくなり、交易商からの評判が2下がります。',
    ],
  ])('joins three penalties as clauses in %s', (lang, terms) => {
    vi.spyOn(console, 'log').mockImplementation(() => {});
    setLocale(lang);
    const game = createRealGame({ seed: 'hud-abandon' });
    game.state.missions.active = [
      {
        id: 'm1',
        type: 'delivery',
        missionCargo: { good: 'registered_freight', quantity: 5 },
        requirements: { destination: 5 },
        giverSystem: 0,
        rewards: { credits: 3200 },
        penalties: { failure: { faction: { traders: -2 } } },
        deadlineDay: game.state.player.daysElapsed + 5,
      },
    ];
    render(
      <GameProvider game={game}>
        <ActiveMissions />
      </GameProvider>
    );
    fireEvent.click(screen.getByRole('button', { name: /Abandon|放弃|放棄/ }));

    expect(screen.getByRole('dialog')).toHaveTextContent(terms);
  });
});
