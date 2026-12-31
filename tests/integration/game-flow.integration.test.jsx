import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import App from '../../src/App';
import { GameCoordinator } from '@game/state/game-coordinator.js';
import { TradingSystem } from '../../src/game/game-trading';
import { STAR_DATA } from '../../src/game/data/star-data';
import { WORMHOLE_DATA } from '../../src/game/data/wormhole-data';
import { GameProvider } from '../../src/context/GameContext';
import { MARK_DIRTY_DEBOUNCE_MS, SAVE_KEY } from '@game/save-format.js';

describe('Complete Game Flow Integration Tests (React)', () => {
  let game;

  beforeEach(() => {
    localStorage.clear();

    game = new GameCoordinator(STAR_DATA, WORMHOLE_DATA);

    // jsdom has no WebGL, and the errors it logs are expected
    vi.spyOn(console, 'log').mockImplementation(() => {});
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
  });

  describe('New Game → Jump → Trade → Refuel → Save → Load Cycle', () => {
    it('should complete a full game cycle successfully', async () => {
      const initialState = game.initNewGame();
      game.dock();

      expect(initialState.player.credits).toBe(5000);
      expect(initialState.player.debt).toBe(100000);
      expect(initialState.player.currentSystem).toBe(0); // Sol
      expect(initialState.player.daysElapsed).toBe(0);
      expect(initialState.ship.fuel).toBe(100);
      expect(initialState.ship.cargo.length).toBe(1); // Initial grain

      const jumpResult = await game.executeJump(1);
      if (game.getOpenEncounter()) game.abandonEncounter();
      game.dock();

      expect(jumpResult.success).toBe(true);
      expect(game.state.player.currentSystem).toBe(1);
      expect(game.state.ship.fuel).toBeLessThan(100);
      expect(game.state.player.daysElapsed).toBeGreaterThan(0);

      const fuelAfterJump = game.state.ship.fuel;

      const currentSystem = STAR_DATA.find((s) => s.id === 1);
      const currentDay = game.state.player.daysElapsed;
      const activeEvents = game.state.world.activeEvents || [];
      const marketConditions = game.state.world.marketConditions;

      const sellResult = game.sellGood(0, 20);

      expect(sellResult.success).toBe(true);
      expect(game.state.ship.cargo.length).toBe(0);
      expect(game.state.player.credits).toBeGreaterThan(5000);

      const creditsAfterSale = game.state.player.credits;

      const orePrice = TradingSystem.calculatePrice(
        'ore',
        currentSystem,
        currentDay,
        activeEvents,
        marketConditions
      );
      const buyQuantity = 10;

      const buyResult = game.buyGood('ore', buyQuantity);

      expect(buyResult.success).toBe(true);
      expect(game.state.ship.cargo.length).toBe(1);
      expect(game.state.ship.cargo[0].good).toBe('ore');
      expect(game.state.ship.cargo[0].qty).toBe(buyQuantity);
      expect(game.state.player.credits).toBe(
        creditsAfterSale - orePrice * buyQuantity
      );

      const creditsAfterPurchase = game.state.player.credits;

      const fuelPrice = game.getFuelPrice(1);
      const maxRefuelAmount = 100 - fuelAfterJump;
      const refuelAmount = Math.min(15, maxRefuelAmount);

      const refuelResult = game.refuel(refuelAmount);

      expect(refuelResult.success).toBe(true);
      expect(game.state.ship.fuel).toBe(fuelAfterJump + refuelAmount);
      expect(game.state.player.credits).toBe(
        creditsAfterPurchase - fuelPrice * refuelAmount
      );

      game.flushSave();

      expect(localStorage.getItem('trampFreighterSave')).not.toBeNull();

      const stateBeforeLoad = JSON.parse(JSON.stringify(game.state));

      const newGameCoordinator = new GameCoordinator(STAR_DATA, WORMHOLE_DATA);
      const loadedState = newGameCoordinator.loadGame();

      expect(loadedState).not.toBeNull();
      expect(loadedState.player.credits).toBe(stateBeforeLoad.player.credits);
      expect(loadedState.player.debt).toBe(stateBeforeLoad.player.debt);
      expect(loadedState.player.currentSystem).toBe(
        stateBeforeLoad.player.currentSystem
      );
      expect(loadedState.player.daysElapsed).toBe(
        stateBeforeLoad.player.daysElapsed
      );
      expect(loadedState.ship.fuel).toBe(stateBeforeLoad.ship.fuel);
      expect(loadedState.ship.cargo.length).toBe(
        stateBeforeLoad.ship.cargo.length
      );
      expect(loadedState.ship.cargo[0].good).toBe(
        stateBeforeLoad.ship.cargo[0].good
      );
      expect(loadedState.ship.cargo[0].qty).toBe(
        stateBeforeLoad.ship.cargo[0].qty
      );
    });

    it('should verify profit from trading cycle', async () => {
      game.initNewGame();
      game.dock();
      const initialCredits = game.state.player.credits;

      await game.executeJump(1);
      if (game.getOpenEncounter()) game.abandonEncounter();
      game.dock();

      game.sellGood(0, 20);

      const creditsAfterSale = game.state.player.credits;

      expect(creditsAfterSale).toBeGreaterThan(initialCredits);

      const profit = creditsAfterSale - initialCredits;
      expect(profit).toBeGreaterThan(0);
    });
  });

  describe('Error Scenario Integration Tests', () => {
    it('should handle invalid jump attempts correctly', async () => {
      game.initNewGame();

      // No wormhole joins Sol to this system
      const jumpResult = await game.executeJump(50);

      expect(jumpResult.success).toBe(false);
      expect(jumpResult.reason).toContain('No wormhole connection');

      expect(game.state.player.currentSystem).toBe(0);
      expect(game.state.ship.fuel).toBe(100);
      expect(game.state.player.daysElapsed).toBe(0);
    });

    it('should handle insufficient fuel for jump', async () => {
      game.initNewGame();

      game.updateFuel(5);

      const jumpResult = await game.executeJump(1);

      expect(jumpResult.success).toBe(false);
      expect(jumpResult.reason).toContain('Insufficient fuel');

      expect(game.state.player.currentSystem).toBe(0);
      expect(game.state.ship.fuel).toBe(5);
    });

    it('should handle insufficient credits for purchase', () => {
      game.initNewGame();
      game.dock();

      game.updateCredits(10);

      const buyResult = game.buyGood('tritium', 10);

      expect(buyResult.success).toBe(false);
      expect(buyResult.reason).toContain('Insufficient credits');

      expect(game.state.player.credits).toBe(10);
      expect(game.state.ship.cargo.length).toBe(1); // Only initial grain
    });

    it('should handle insufficient cargo space for purchase', () => {
      game.initNewGame();
      game.dock();
      // Sol's region makes grain dear; fund the fill so cargo space is the limit
      game.updateCredits(10000);

      // With the initial grain, this fills the hold
      game.buyGood('grain', 30);

      const buyResult = game.buyGood('grain', 1);

      expect(buyResult.success).toBe(false);
      expect(buyResult.reason).toContain('Not enough cargo space');

      const cargoUsed = game.getCargoUsed();
      expect(cargoUsed).toBe(50);
    });

    it('should handle insufficient credits for refuel', () => {
      game.initNewGame();
      game.dock();

      game.updateCredits(5);

      game.updateFuel(50);

      const refuelResult = game.refuel(50);

      expect(refuelResult.success).toBe(false);
      expect(refuelResult.reason).toContain('Insufficient credits');

      expect(game.state.ship.fuel).toBe(50);
      expect(game.state.player.credits).toBe(5);
    });

    it('should handle refuel beyond capacity', () => {
      game.initNewGame();
      game.dock();

      const refuelResult = game.refuel(10);

      expect(refuelResult.success).toBe(false);
      expect(refuelResult.reason).toContain(
        'Cannot refuel beyond 100 fuel capacity'
      );

      expect(game.state.ship.fuel).toBe(100);
    });
  });

  describe('React UI Integration Tests', () => {
    it('should transition from title screen to game on new game', async () => {
      game.initNewGame();

      render(
        <GameProvider game={game}>
          <App />
        </GameProvider>
      );

      const newGameBtn = screen.getByText('New Game');
      fireEvent.click(newGameBtn);

      await waitFor(() => {
        expect(
          screen.getByRole('dialog', { name: 'New Game' })
        ).toBeInTheDocument();
      });
    });
  });

  describe('Auto-Save Integration Tests', () => {
    beforeEach(() => {
      vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    });

    afterEach(() => {
      vi.useRealTimers();
    });

    /** Does `act` with no earlier change pending, and returns the save it causes */
    async function savedBy(act) {
      game.saveGame();
      localStorage.clear();
      await act();
      expect(localStorage.getItem(SAVE_KEY)).toBeNull();
      vi.advanceTimersByTime(MARK_DIRTY_DEBOUNCE_MS + 1);
      return JSON.parse(localStorage.getItem(SAVE_KEY));
    }

    it('should auto-save after jump', async () => {
      game.initNewGame();

      const saved = await savedBy(() => game.executeJump(1));

      expect(saved.player.currentSystem).toBe(1);
    });

    it('should auto-save after trade transaction', async () => {
      game.initNewGame();
      game.dock();

      const saved = await savedBy(() => game.sellGood(0, 10));

      expect(saved.ship.cargo[0].qty).toBe(10); // Sold 10 of 20
    });

    it('should auto-save after refuel transaction', async () => {
      game.initNewGame();
      game.dock();
      game.updateFuel(50);

      const saved = await savedBy(() => game.refuel(20));

      expect(saved.ship.fuel).toBe(70);
    });

    it('should auto-save after dock/undock', async () => {
      game.initNewGame();

      expect((await savedBy(() => game.dock())).player.docked).toBe(true);
      expect((await savedBy(() => game.undock())).player.docked).toBe(false);
    });
  });

  describe('Multi-System Trading Integration', () => {
    it('settles every sale, purchase, and fee of a round trip', async () => {
      // Fixed, so the jumps meet the same encounters every run
      game.initNewGame('trade-route');
      let ledger = game.state.player.credits;
      const price = (good) => game.state.world.currentSystemPrices[good];
      const dock = () => {
        ledger -= game.dock().arrival?.paid ?? 0;
      };
      const sellAll = () => {
        const [{ good, qty, buyPrice }] = game.state.ship.cargo;
        // Cole takes 5% of the profit, rounded up
        const profit = Math.max(0, qty * (price(good) - buyPrice));
        ledger += qty * price(good) - Math.ceil(profit * 0.05);
        expect(game.sellGood(0, qty).success).toBe(true);
      };
      const buy = (good) => {
        ledger -= 20 * price(good);
        expect(game.buyGood(good, 20).success).toBe(true);
      };
      const jump = async (systemId) => {
        expect((await game.executeJump(systemId)).success).toBe(true);
        // Costs nothing, so the ledger needs no entry
        if (game.getOpenEncounter()) game.abandonEncounter();
      };

      dock();
      sellAll();
      buy('ore');
      await jump(1);
      dock();
      sellAll();
      buy('grain');
      await jump(0);
      dock();
      sellAll();

      expect(game.state.player.currentSystem).toBe(0);
      expect(game.state.ship.cargo).toEqual([]);
      expect(game.state.player.credits).toBe(ledger);
      expect(ledger).toBeGreaterThan(5000);
    });
  });
});
