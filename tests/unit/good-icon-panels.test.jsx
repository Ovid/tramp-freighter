import { describe, it, expect, afterEach, vi } from 'vitest';
import { render, cleanup, fireEvent, screen } from '@testing-library/react';
import { CargoStoragePicker } from '@features/cargo-storage/CargoStoragePicker.jsx';
import { CargoManifestPanel } from '@features/cargo/CargoManifestPanel.jsx';
import { InspectionPanel } from '@features/danger/InspectionPanel.jsx';
import { InfoBrokerPanel } from '@features/info-broker/InfoBrokerPanel.jsx';
import { ActiveMissions } from '@features/hud/ActiveMissions.jsx';
import { SystemPanel } from '@features/navigation/SystemPanel.jsx';
import { MissionBoardPanel } from '@features/missions/MissionBoardPanel.jsx';
import { TradePanel } from '@features/trade/TradePanel.jsx';
import { GameProvider } from '@context/GameContext.jsx';
import { StarmapProvider } from '@context/StarmapContext.jsx';
import { createWrapper, noopStarmap } from '../react-test-utils.jsx';
import { SHIP_CONFIG } from '@game/constants.js';
import { createRealGame } from '../test-utils.js';

const srcs = (root) =>
  [...root.querySelectorAll('img')].map((img) => img.getAttribute('src'));

describe('good icons in panels', () => {
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it('Trade shows an icon for each market good and cargo stack', () => {
    const game = createRealGame();
    game.state.player.currentSystem = 0;
    game.state.ship.upgrades.push('smuggler_panels');
    game.state.ship.cargo = [{ good: 'grain', qty: 2, buyPrice: 10 }];
    game.state.ship.hiddenCargo = [{ good: 'ore', qty: 1, buyPrice: 10 }];

    render(<TradePanel onClose={() => {}} />, { wrapper: createWrapper(game) });

    expect(srcs(document.getElementById('market-goods'))).toContain(
      '/portraits/icon/commodity_tritium.webp'
    );
    expect(srcs(document.body)).toEqual(
      expect.arrayContaining([
        '/portraits/icon/commodity_grain.webp',
        '/portraits/icon/commodity_ore.webp',
      ])
    );
  });

  function boardJob(game, extra) {
    return {
      id: `board_${Object.keys(extra)[0]}`,
      type: 'delivery',
      title: 'Cargo Run',
      giverSystem: game.state.player.currentSystem,
      requirements: { destination: 1, deadline: 9 },
      destination: { systemId: 1, name: 'Alpha Centauri A' },
      rewards: { credits: 100 },
      ...extra,
    };
  }

  function renderBoard(game, jobs) {
    game.state.missions.board = jobs;
    game.state.missions.boardLastRefresh = Math.floor(
      game.state.player.daysElapsed
    );
    render(<MissionBoardPanel onClose={() => {}} />, {
      wrapper: createWrapper(game),
    });
  }

  it("Job Board shows a job cargo's icon", () => {
    const game = createRealGame({ navigation: true });
    renderBoard(game, [
      boardJob(game, {
        missionCargo: { good: 'registered_freight', quantity: 2 },
      }),
    ]);
    expect(srcs(document.body)).toContain(
      '/portraits/icon/cargo_registered_freight.webp'
    );
  });

  it("Job Board shows a trade delivery's good icon", () => {
    const game = createRealGame({ navigation: true });
    const job = boardJob(game, { title: 'Grain Run' });
    job.requirements = { ...job.requirements, cargo: 'grain', quantity: 5 };
    renderBoard(game, [job]);
    expect(srcs(document.body)).toContain(
      '/portraits/icon/commodity_grain.webp'
    );
  });

  it('Cargo Manifest shows an icon for each stack', () => {
    const game = createRealGame({ navigation: true });
    game.state.ship.cargo = [
      { good: 'sealed_package', qty: 1, buyPrice: 0, missionId: 'cole_1' },
    ];
    render(<CargoManifestPanel onClose={() => {}} />, {
      wrapper: createWrapper(game),
    });
    expect(srcs(document.body)).toContain(
      '/portraits/icon/cargo_sealed_package.webp'
    );
  });

  it("Info Broker's market data shows each commodity's icon", () => {
    const game = createRealGame({ navigation: true });
    render(<InfoBrokerPanel onClose={() => {}} />, {
      wrapper: createWrapper(game),
    });
    fireEvent.click(screen.getByRole('tab', { name: 'Market Data' }));
    expect(srcs(document.body)).toContain(
      '/portraits/icon/commodity_medicine.webp'
    );
  });

  it('Inspection shows an icon for each declared stack', () => {
    const game = createRealGame({ navigation: true });
    game.state.ship.cargo = [{ good: 'parts', qty: 3, buyPrice: 20 }];
    render(
      <InspectionPanel
        inspection={{ securityLevel: 'standard' }}
        onChoice={() => {}}
      />,
      { wrapper: createWrapper(game) }
    );
    expect(srcs(document.body)).toContain(
      '/portraits/icon/commodity_parts.webp'
    );
  });

  it('the cargo storage picker shows an icon for each stack', () => {
    const game = createRealGame({ navigation: true });
    game.state.ship.cargo = [{ good: 'electronics', qty: 2, buyPrice: 30 }];
    render(
      <CargoStoragePicker
        mode="store"
        npcId="rodriguez_procyon"
        npcName="Rodriguez"
        onConfirm={() => {}}
        onCancel={() => {}}
      />,
      { wrapper: createWrapper(game) }
    );
    expect(srcs(document.body)).toContain(
      '/portraits/icon/commodity_electronics.webp'
    );
  });

  it("the HUD shows a delivery's good icon by its progress", () => {
    const game = createRealGame({ navigation: true });
    game.state.missions.active = [
      {
        id: 'm1',
        type: 'delivery',
        title: 'Tritium Run',
        deadlineDay: game.state.player.daysElapsed + 5,
        requirements: { destination: 1, cargo: 'tritium', quantity: 4 },
      },
    ];
    render(<ActiveMissions />, { wrapper: createWrapper(game) });
    expect(srcs(document.body)).toContain(
      '/portraits/icon/commodity_tritium.webp'
    );
  });

  it("the HUD's delivery progress leaves out another job's cargo", () => {
    const game = createRealGame({ navigation: true });
    game.state.missions.active = [
      {
        id: 'm1',
        type: 'delivery',
        title: 'Tritium Run',
        deadlineDay: game.state.player.daysElapsed + 5,
        requirements: { destination: 1, cargo: 'tritium', quantity: 4 },
      },
    ];
    game.state.ship.cargo = [
      { good: 'tritium', qty: 4, buyPrice: 0, missionId: 'other_job' },
    ];
    render(<ActiveMissions />, { wrapper: createWrapper(game) });
    expect(document.body.textContent).toContain('0/4 tritium');
  });

  it('System Info shows the event scene on a connection row', () => {
    const game = createRealGame({ navigation: true });
    game.state.ship.upgrades.push('advanced_sensors');
    vi.spyOn(game, 'getActiveEventForSystem').mockReturnValue({
      type: 'festival',
      systemId: 1,
      endDay: 999,
    });

    render(
      <GameProvider game={game}>
        <StarmapProvider value={noopStarmap}>
          <SystemPanel
            viewingSystemId={game.state.player.currentSystem}
            onClose={() => {}}
            onJumpStart={() => {}}
            onJumpComplete={() => {}}
          />
        </StarmapProvider>
      </GameProvider>
    );

    expect(srcs(document.body)).toContain(
      '/portraits/scene/event_festival.webp'
    );
  });

  // Seeing connected events is a ship effect, so a quirk can grant it too
  it('System Info shows connection events for any source of event visibility', () => {
    SHIP_CONFIG.QUIRKS.test_long_ears = {
      name: 'Long Ears',
      description: 'Test quirk',
      flavor: '',
      effects: { eventVisibility: true },
    };
    try {
      const game = createRealGame({ navigation: true });
      game.state.ship.quirks = ['test_long_ears'];
      vi.spyOn(game, 'getActiveEventForSystem').mockReturnValue({
        type: 'festival',
        systemId: 1,
        endDay: 999,
      });

      render(
        <GameProvider game={game}>
          <StarmapProvider value={noopStarmap}>
            <SystemPanel
              viewingSystemId={game.state.player.currentSystem}
              onClose={() => {}}
              onJumpStart={() => {}}
              onJumpComplete={() => {}}
            />
          </StarmapProvider>
        </GameProvider>
      );

      expect(srcs(document.body)).toContain(
        '/portraits/scene/event_festival.webp'
      );
    } finally {
      delete SHIP_CONFIG.QUIRKS.test_long_ears;
    }
  });

  it('Trade shows the current event as its banner, with its details', () => {
    const game = createRealGame();
    game.state.player.currentSystem = 0;
    vi.spyOn(game, 'getActiveEventForSystem').mockReturnValue({
      type: 'mining_strike',
      systemId: 0,
      endDay: game.state.player.daysElapsed + 3,
    });

    render(<TradePanel onClose={() => {}} />, { wrapper: createWrapper(game) });

    expect(srcs(document.body)).toContain(
      '/portraits/scene/event_mining_strike.webp'
    );
    expect(srcs(document.body)).not.toContain(
      '/portraits/scene/service_trade.webp'
    );
    expect(screen.getByText(/Mining Strike/)).toBeInTheDocument();
    expect(screen.getByText(/3 days remaining/)).toBeInTheDocument();
  });

  it('Trade keeps its own banner when no event is running', () => {
    const game = createRealGame();
    vi.spyOn(game, 'getActiveEventForSystem').mockReturnValue(null);

    render(<TradePanel onClose={() => {}} />, { wrapper: createWrapper(game) });

    expect(srcs(document.body)).toContain(
      '/portraits/scene/service_trade.webp'
    );
  });
});
