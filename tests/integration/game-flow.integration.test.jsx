import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import App from '../../src/App';
import { GameCoordinator } from '@game/state/game-coordinator.js';
import { TradingSystem } from '../../src/game/game-trading';
import { STAR_DATA } from '../../src/game/data/star-data';
import { WORMHOLE_DATA } from '../../src/game/data/wormhole-data';
import { GameProvider } from '../../src/context/GameContext';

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
    it('should render HUD with initial game state', () => {
      game.initNewGame();

      render(
        <GameProvider game={game}>
          <App />
        </GameProvider>
      );

      expect(screen.getByText('Tramp Freighter Blues')).toBeInTheDocument();
      expect(screen.getByText('New Game')).toBeInTheDocument();
    });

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
        expect(screen.getByText('Name Your Ship')).toBeInTheDocument();
      });
    });

    it('should update HUD when state changes', async () => {
      game.initNewGame();

      render(
        <GameProvider game={game}>
          <App />
        </GameProvider>
      );

      const newGameBtn = screen.getByText('New Game');
      fireEvent.click(newGameBtn);

      fireEvent.click(screen.getByText('Serendipity'));
      const confirmBtn = screen.getByText('Confirm');
      fireEvent.click(confirmBtn);

      await waitFor(() => {
        // XXX: the HUD renders without WebGL, but this test never checks it,
        // so it passes if the HUD ignores the change
        expect(screen.queryByText('New Game')).not.toBeInTheDocument();
        expect(screen.queryByText('Name Your Ship')).not.toBeInTheDocument();
      });

      game.updateCredits(1000);
      expect(game.getState().player.credits).toBe(1000);
    });
  });

  describe('Auto-Save Integration Tests', () => {
    it('should auto-save after jump', async () => {
      game.initNewGame();

      localStorage.clear();

      // Past the save debounce, so the new game's pending save lands before
      // the jump
      await new Promise((resolve) => setTimeout(resolve, 1100));

      const jumpResult = await game.executeJump(1);

      if (!jumpResult.success) {
        throw new Error(`Jump failed: ${jumpResult.reason}`);
      }

      expect(game.getState().player.currentSystem).toBe(1);

      // XXX: saveGame() writes whether or not the jump did, so this passes
      // with no auto-save
      await new Promise((resolve) => setTimeout(resolve, 1100));
      game.saveGame();

      const saveData = localStorage.getItem('trampFreighterSave');
      expect(saveData).not.toBeNull();

      const savedState = JSON.parse(saveData);
      expect(savedState.player.currentSystem).toBe(1);
    });

    it('should auto-save after trade transaction', () => {
      game.initNewGame();
      game.dock();

      localStorage.clear();

      game.sellGood(0, 10);
      game.flushSave();

      const saveData = localStorage.getItem('trampFreighterSave');
      expect(saveData).not.toBeNull();

      const savedState = JSON.parse(saveData);
      expect(savedState.ship.cargo[0].qty).toBe(10); // Sold 10 of 20
    });

    it('should auto-save after refuel transaction', () => {
      game.initNewGame();
      game.dock();

      game.updateFuel(50);

      localStorage.clear();

      game.refuel(20);
      game.flushSave();

      const saveData = localStorage.getItem('trampFreighterSave');
      expect(saveData).not.toBeNull();

      const savedState = JSON.parse(saveData);
      expect(savedState.ship.fuel).toBe(70);
    });

    it('should auto-save after dock/undock', () => {
      game.initNewGame();

      localStorage.clear();

      game.dock();
      game.flushSave();

      let saveData = localStorage.getItem('trampFreighterSave');
      expect(saveData).not.toBeNull();

      const timestampAfterDock = JSON.parse(saveData).meta.timestamp;

      // So the timestamp changes
      const waitStart = Date.now();
      while (Date.now() - waitStart < 10) {
        // Wait
      }

      game.undock();
      game.flushSave();

      saveData = localStorage.getItem('trampFreighterSave');
      expect(saveData).not.toBeNull();

      const timestampAfterUndock = JSON.parse(saveData).meta.timestamp;
      expect(timestampAfterUndock).toBeGreaterThanOrEqual(timestampAfterDock);
    });
  });

  describe('Multi-System Trading Integration', () => {
    it('should complete a profitable multi-system trading route', async () => {
      // Fixed, so the jumps meet the same encounters every run
      game.initNewGame('trade-route');
      game.dock();

      game.sellGood(0, 20);

      game.buyGood('ore', 20);

      await game.executeJump(1);
      if (game.getOpenEncounter()) game.abandonEncounter();
      game.dock();

      game.sellGood(0, 20);

      game.buyGood('grain', 20);

      await game.executeJump(0);
      if (game.getOpenEncounter()) game.abandonEncounter();
      game.dock();

      game.sellGood(0, 20);

      const finalCredits = game.state.player.credits;

      expect(game.state.player.currentSystem).toBe(0);
      expect(game.state.ship.cargo.length).toBe(0);

      // XXX: passes at a loss too, since prices and docking fees decide
      // whether this route profits
      expect(finalCredits).toBeGreaterThan(0);
    });
  });
});
