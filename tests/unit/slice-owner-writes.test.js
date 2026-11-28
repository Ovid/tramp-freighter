import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { createTestGame } from '../test-utils.js';
import { InformationBroker } from '@game/game-information-broker.js';
import { STAR_DATA } from '@game/data/star-data.js';
import { EVENT_NAMES, INTELLIGENCE_CONFIG } from '@game/constants.js';

// Writes go through the manager that owns the slice, so pure helpers must
// leave state alone and hand back what to apply.

describe('slice owner writes', () => {
  let game;

  beforeEach(() => {
    vi.spyOn(console, 'log').mockImplementation(() => {});
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    game = createTestGame();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('InformationBroker.purchaseIntelligence', () => {
    it('leaves the state alone and returns the cost and price entry', () => {
      const state = game.state;
      state.player.credits = 10000;
      const before = JSON.parse(JSON.stringify(state));

      const result = InformationBroker.purchaseIntelligence(
        state,
        1,
        STAR_DATA
      );

      expect(state).toEqual(before);
      expect(result.success).toBe(true);
      expect(result.cost).toBe(game.getIntelligenceCost(1));
      expect(result.priceEntry.source).toBe(
        INTELLIGENCE_CONFIG.SOURCES.INTELLIGENCE_BROKER
      );
    });
  });

  describe('intelligence purchase price write', () => {
    it('records the purchased prices through the price-knowledge owner', () => {
      game.state.player.credits = 10000;
      const updatePriceKnowledge = vi.spyOn(
        game.tradingManager,
        'updatePriceKnowledge'
      );

      game.purchaseIntelligence(1);

      expect(updatePriceKnowledge).toHaveBeenCalledWith(
        1,
        expect.any(Object),
        0,
        INTELLIGENCE_CONFIG.SOURCES.INTELLIGENCE_BROKER
      );
    });
  });

  describe('resetNPCInteractions', () => {
    it('zeroes the count, saves, and reports the NPC change', () => {
      game.npcManager.getNPCState('yumi_delta_pavonis').interactions = 5;
      const markDirty = vi.spyOn(game, 'markDirty');
      const npcEvents = [];
      game.subscribe(EVENT_NAMES.NPCS_CHANGED, (n) => npcEvents.push(n));

      game.resetNPCInteractions('yumi_delta_pavonis');

      expect(
        game.npcManager.getNPCState('yumi_delta_pavonis').interactions
      ).toBe(0);
      expect(markDirty).toHaveBeenCalled();
      expect(npcEvents).toHaveLength(1);
      expect(npcEvents[0].yumi_delta_pavonis.interactions).toBe(0);
    });
  });

  describe('recordNPCInteraction', () => {
    it('counts one interaction dated today, saves, and reports the NPC change', () => {
      const npcId = 'yumi_delta_pavonis';
      game.state.player.daysElapsed = 7;
      const before = game.npcManager.getNPCState(npcId).interactions;
      const markDirty = vi.spyOn(game, 'markDirty');
      const npcEvents = [];
      game.subscribe(EVENT_NAMES.NPCS_CHANGED, (n) => npcEvents.push(n));

      game.recordNPCInteraction(npcId);

      expect(game.npcManager.getNPCState(npcId).interactions).toBe(before + 1);
      expect(game.npcManager.getNPCState(npcId).lastInteraction).toBe(7);
      expect(markDirty).toHaveBeenCalled();
      expect(npcEvents).toHaveLength(1);
    });
  });

  describe('free repair NPC write', () => {
    it('dates the free repair and the interaction through the NPC owner', () => {
      const npcId = 'whisper_sirius';
      game.state.player.daysElapsed = 9;
      const before = game.npcManager.getNPCState(npcId).interactions;
      const npcEvents = [];
      game.subscribe(EVENT_NAMES.NPCS_CHANGED, (n) => npcEvents.push(n));

      game.npcManager.recordFreeRepair(npcId);

      const npcState = game.npcManager.getNPCState(npcId);
      expect(npcState.lastFreeRepairDay).toBe(9);
      expect(npcState.lastInteraction).toBe(9);
      expect(npcState.interactions).toBe(before + 1);
      expect(npcEvents).toHaveLength(1);
    });
  });

  describe('addNPCFlags', () => {
    it('adds only the missing flags and reports a change only when one was added', () => {
      const npcId = 'whisper_sirius';
      const npcEvents = [];
      game.subscribe(EVENT_NAMES.NPCS_CHANGED, (n) => npcEvents.push(n));

      game.addNPCFlags(npcId, ['met', 'met', 'trusted']);
      game.addNPCFlags(npcId, ['trusted']);

      expect(game.npcManager.getNPCState(npcId).flags).toEqual([
        'met',
        'trusted',
      ]);
      expect(npcEvents).toHaveLength(1);
    });
  });

  describe('claimNPCRepGain', () => {
    it('claims a key once: true the first time, false after', () => {
      const npcId = 'whisper_sirius';
      const markDirty = vi.spyOn(game, 'markDirty');

      expect(game.claimNPCRepGain(npcId, 'greeting:Hello')).toBe(true);
      expect(markDirty).toHaveBeenCalled();
      expect(game.claimNPCRepGain(npcId, 'greeting:Hello')).toBe(false);
      expect(game.npcManager.getNPCState(npcId).repGainsClaimed).toEqual([
        'greeting:Hello',
      ]);
    });
  });

  describe('hold writes from read-only stacks', () => {
    const stack = {
      good: 'grain',
      qty: 5,
      buyPrice: 10,
      buySystem: 0,
      buySystemName: 'Sol',
      buyDate: 0,
    };

    it('updateCargo stores plain stacks when given the stacks of a view', () => {
      game.updateCargo([stack]);

      game.updateCargo([...game.getShip().cargo]);

      expect(() => {
        game.state.ship.cargo[0].qty = 4;
      }).not.toThrow();
    });

    it('updateHiddenCargo stores plain stacks when given the stacks of a view', () => {
      game.updateHiddenCargo([stack]);

      game.updateHiddenCargo([...game.getHiddenCargo()]);

      expect(() => {
        game.state.ship.hiddenCargo[0].qty = 4;
      }).not.toThrow();
    });
  });

  describe('quest reward ship writes', () => {
    it('restores the engine through the ship condition owner', () => {
      const { hull, lifeSupport } = game.state.ship;
      const updateShipCondition = vi.spyOn(
        game.shipManager,
        'updateShipCondition'
      );

      game.questManager.capabilities.setShipEngine(100);

      expect(updateShipCondition).toHaveBeenCalledWith(hull, 100, lifeSupport);
    });

    it('installs an upgrade through the upgrade owner, so its effects apply', () => {
      const addUpgrade = vi.spyOn(game.shipManager, 'addUpgrade');

      game.questManager.capabilities.addShipUpgrade('advanced_sensors');

      expect(addUpgrade).toHaveBeenCalledWith('advanced_sensors');
      expect(game.state.ship.upgrades).toContain('advanced_sensors');
    });

    it('installs a quest-only upgrade the shop never offers', () => {
      game.questManager.capabilities.addShipUpgrade('range_extender');

      expect(game.state.ship.upgrades).toContain('range_extender');
    });
  });

  describe('arrival price snapshot write', () => {
    it('stores the snapshot through the price owner', () => {
      const prices = { grain: 12 };

      game.tradingManager.setCurrentSystemPrices(prices);

      expect(game.state.world.currentSystemPrices).toBe(prices);
    });
  });

  describe('old intelligence cleanup', () => {
    it('runs through the price owner', () => {
      const cleanup = vi.spyOn(game.tradingManager, 'cleanupOldIntelligence');

      game.eventsManager.capabilities.cleanupOldIntelligence();

      expect(cleanup).toHaveBeenCalled();
    });
  });

  describe('docked systems write', () => {
    it('records a docked system once, through the narrative-event owner', () => {
      game.eventEngineManager.markDocked(5);
      game.eventEngineManager.markDocked(5);

      expect(game.state.world.narrativeEvents.dockedSystems).toEqual([5]);
    });
  });

  describe('StateManager.updateStats', () => {
    it('adds the delta, starting a missing counter at zero', () => {
      const stats = game.state.stats;
      stats.cargoHauled = 4;
      delete stats.rumorsPurchased;

      game.stateManager.updateStats('cargoHauled', 3);
      game.stateManager.updateStats('rumorsPurchased', 1);

      expect(stats.cargoHauled).toBe(7);
      expect(stats.rumorsPurchased).toBe(1);
    });

    it('does nothing when the save has no stats', () => {
      delete game.state.stats;

      expect(() =>
        game.stateManager.updateStats('cargoHauled', 1)
      ).not.toThrow();
      expect(game.state.stats).toBeUndefined();
    });
  });

  describe('fuel clamp on upgrade removal', () => {
    it('sets fuel through the fuel owner', () => {
      const ship = game.state.ship;
      ship.upgrades.push('extended_tank');
      ship.fuelCapacity = game.shipManager.getFuelCapacity();
      ship.fuel = ship.fuelCapacity;
      const updateFuel = vi.spyOn(game.stateManager, 'updateFuel');

      game.shipManager.removeUpgrade('extended_tank');

      expect(updateFuel).toHaveBeenCalledWith(
        game.shipManager.getFuelCapacity()
      );
    });
  });
});
