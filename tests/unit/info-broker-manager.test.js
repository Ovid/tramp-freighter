'use strict';
import { rumorText } from '@game/game-information-broker.js';

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import {
  createTestGame,
  TEST_STAR_DATA,
  TEST_WORMHOLE_DATA,
} from '../test-utils.js';
import { GameCoordinator } from '@game/state/game-coordinator.js';
import { EVENT_NAMES } from '@game/event-names.js';
import { INTELLIGENCE_CONFIG } from '@game/constants/economy.js';
import { SHIP_CONFIG } from '@game/constants/ship.js';

/**
 * Unit tests for InfoBrokerManager
 *
 * InfoBrokerManager is a thin wrapper around InformationBroker that handles
 * event emission and state persistence via the Bridge Pattern.
 *
 * Test data: Player starts at Sol (id:0). Connected systems via wormholes:
 * Alpha Centauri A (1), Barnard's Star (4), Sirius A (7).
 */
describe('InfoBrokerManager', () => {
  let gsm;

  beforeEach(() => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    vi.spyOn(console, 'warn').mockImplementation(() => {});

    gsm = createTestGame();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('getIntelligenceCost', () => {
    it('returns a positive number for a valid connected system', () => {
      const cost = gsm.getIntelligenceCost(1);

      expect(cost).toBeGreaterThan(0);
    });

    it('cost is consistent across calls for same state', () => {
      const cost1 = gsm.getIntelligenceCost(1);
      const cost2 = gsm.getIntelligenceCost(1);

      expect(cost1).toBe(cost2);
    });
  });

  describe('purchaseIntelligence', () => {
    beforeEach(() => {
      const state = gsm.state;
      state.player.credits = 10000;
    });

    it('successful purchase returns { success: true }', () => {
      const result = gsm.purchaseIntelligence(1);

      expect(result.success).toBe(true);
    });

    it('successful purchase emits CREDITS_CHANGED event', () => {
      const callback = vi.fn();
      gsm.eventSystemManager.subscribe(EVENT_NAMES.CREDITS_CHANGED, callback);

      gsm.purchaseIntelligence(1);

      expect(callback).toHaveBeenCalled();
    });

    it('successful purchase emits PRICE_KNOWLEDGE_CHANGED event', () => {
      const callback = vi.fn();
      gsm.eventSystemManager.subscribe(
        EVENT_NAMES.PRICE_KNOWLEDGE_CHANGED,
        callback
      );

      gsm.purchaseIntelligence(1);

      expect(callback).toHaveBeenCalled();
    });

    it('successful purchase marks state dirty', () => {
      const markDirtySpy = vi.spyOn(gsm, 'markDirty');

      gsm.purchaseIntelligence(1);

      expect(markDirtySpy).toHaveBeenCalled();
    });

    it('purchase with insufficient credits returns { success: false }', () => {
      const state = gsm.state;
      state.player.credits = 0;

      const result = gsm.purchaseIntelligence(1);

      expect(result.success).toBe(false);
    });

    it('failed purchase does NOT emit events', () => {
      const state = gsm.state;
      state.player.credits = 0;

      const creditsCallback = vi.fn();
      const priceCallback = vi.fn();
      gsm.eventSystemManager.subscribe(
        EVENT_NAMES.CREDITS_CHANGED,
        creditsCallback
      );
      gsm.eventSystemManager.subscribe(
        EVENT_NAMES.PRICE_KNOWLEDGE_CHANGED,
        priceCallback
      );

      gsm.purchaseIntelligence(1);

      expect(creditsCallback).not.toHaveBeenCalled();
      expect(priceCallback).not.toHaveBeenCalled();
    });
  });

  describe('generateRumor', () => {
    it('returns a non-empty string', () => {
      const rumor = rumorText(gsm.infoBrokerManager.generateRumor());

      expect(rumor.length).toBeGreaterThan(0);
    });

    it('returns a string', () => {
      const rumor = rumorText(gsm.infoBrokerManager.generateRumor());

      expect(typeof rumor).toBe('string');
    });

    it('marks state dirty so counter persists across saves', () => {
      const markDirtySpy = vi.spyOn(gsm, 'markDirty');

      rumorText(gsm.infoBrokerManager.generateRumor());

      expect(markDirtySpy).toHaveBeenCalled();
    });

    it('increments rumorsPurchased counter in stats', () => {
      const state = gsm.state;
      const before = state.stats.rumorsPurchased || 0;

      rumorText(gsm.infoBrokerManager.generateRumor());

      expect(state.stats.rumorsPurchased).toBe(before + 1);
    });

    it('returns Tanaka hint when player has 5+ systems visited and tanaka_met not set', () => {
      const state = gsm.state;
      state.world.visitedSystems = [0, 1, 4, 5, 7];
      state.world.narrativeEvents = state.world.narrativeEvents || {};
      state.world.narrativeEvents.flags =
        state.world.narrativeEvents.flags || {};
      delete state.world.narrativeEvents.flags.tanaka_met;

      const rumors = new Set();
      for (let day = 0; day < 50; day++) {
        state.player.daysElapsed = day;
        rumors.add(rumorText(gsm.infoBrokerManager.generateRumor()));
      }
      const hasTanakaRumor = [...rumors].some(
        (r) => r.includes('Tanaka') || r.includes('Barnard')
      );
      expect(hasTanakaRumor).toBe(true);
    });

    it('does not return Tanaka hint when tanaka_met flag is set', () => {
      const state = gsm.state;
      state.world.visitedSystems = [0, 1, 4, 5, 7];
      state.world.narrativeEvents = state.world.narrativeEvents || {};
      state.world.narrativeEvents.flags =
        state.world.narrativeEvents.flags || {};
      state.world.narrativeEvents.flags.tanaka_met = true;

      const rumors = new Set();
      for (let day = 0; day < 50; day++) {
        state.player.daysElapsed = day;
        rumors.add(rumorText(gsm.infoBrokerManager.generateRumor()));
      }
      const hasTanakaRumor = [...rumors].some(
        // A best-price rumor may name Barnard's Star; only the hint names Tanaka
        (r) => r.includes('Tanaka')
      );
      expect(hasTanakaRumor).toBe(false);
    });

    it('does not return Tanaka hint when fewer than 5 systems visited', () => {
      const state = gsm.state;
      state.world.visitedSystems = [0, 1];
      state.world.narrativeEvents = state.world.narrativeEvents || {};
      state.world.narrativeEvents.flags =
        state.world.narrativeEvents.flags || {};

      const rumors = new Set();
      for (let day = 0; day < 50; day++) {
        state.player.daysElapsed = day;
        rumors.add(rumorText(gsm.infoBrokerManager.generateRumor()));
      }
      const hasTanakaRumor = [...rumors].some((r) => r.includes('Tanaka'));
      expect(hasTanakaRumor).toBe(false);
    });
  });

  // Stands in for an intel NPC at the station
  const offerIntelDiscount = (discount) =>
    vi
      .spyOn(gsm, 'getBestServiceDiscount')
      .mockReturnValue({ discount, npcName: 'Test Broker' });

  describe('validateIntelligencePurchase', () => {
    it('prices the purchase with the discount, rounded up', () => {
      const fullPrice = gsm.getIntelligenceCost(1);
      offerIntelDiscount(0.15);
      expect(gsm.getIntelligenceCost(1)).toBe(Math.ceil(fullPrice * 0.85));
    });

    it('refuses when the credits are one short of the discounted price', () => {
      offerIntelDiscount(0.15);
      gsm.state.player.credits = gsm.getIntelligenceCost(1) - 1;

      expect(gsm.validateIntelligencePurchase(1)).toEqual({
        valid: false,
        reason: 'Insufficient credits for intelligence',
        reasonKey: 'game.broker.cannotAffordIntelligence',
        reasonParams: {},
      });
      gsm.state.player.credits += 1;
      expect(gsm.validateIntelligencePurchase(1).valid).toBe(true);
    });

    it('refuses a system that is not on the star map', () => {
      gsm.state.player.credits = 10000;

      expect(gsm.validateIntelligencePurchase(99999)).toEqual({
        valid: false,
        reason: 'System not found',
        reasonKey: 'game.broker.systemNotFound',
        reasonParams: {},
      });
    });

    it('refuses a system whose prices are already current', () => {
      gsm.state.player.credits = 10000;
      gsm.state.world.priceKnowledge[1] = {
        lastVisit: 0,
        prices: {},
        source: INTELLIGENCE_CONFIG.SOURCES.VISITED,
      };
      const refusal = {
        valid: false,
        reason: 'Prices for this system are already current',
        reasonKey: 'game.broker.pricesCurrent',
        reasonParams: {},
      };

      expect(gsm.validateIntelligencePurchase(1)).toEqual(refusal);
      expect(gsm.purchaseIntelligence(1)).toEqual({
        success: false,
        reason: refusal.reason,
        reasonKey: 'game.broker.pricesCurrent',
        reasonParams: {},
      });
      expect(gsm.state.player.credits).toBe(10000);
    });
  });

  describe('purchaseRumor', () => {
    it('charges the discounted rumor price and returns the rumor', () => {
      gsm.state.player.credits = 1000;
      const before = gsm.state.stats.rumorsPurchased || 0;

      offerIntelDiscount(0.15);
      const result = gsm.purchaseRumor();

      expect(result.success).toBe(true);
      expect(typeof rumorText(result.rumor)).toBe('string');
      expect(gsm.state.player.credits).toBe(
        1000 - Math.ceil(INTELLIGENCE_CONFIG.PRICES.RUMOR * 0.85)
      );
      expect(gsm.state.stats.rumorsPurchased).toBe(before + 1);
    });

    it('refuses without charging or counting when credits are short', () => {
      gsm.state.player.credits = INTELLIGENCE_CONFIG.PRICES.RUMOR - 1;
      const before = gsm.state.stats.rumorsPurchased || 0;

      const result = gsm.purchaseRumor();

      expect(result).toEqual({
        success: false,
        reason: 'Insufficient credits for rumor',
        reasonKey: 'game.broker.cannotAffordRumor',
        reasonParams: {},
      });
      expect(gsm.state.player.credits).toBe(
        INTELLIGENCE_CONFIG.PRICES.RUMOR - 1
      );
      expect(gsm.state.stats.rumorsPurchased || 0).toBe(before);
    });

    it('validateRumorPurchase gives the same answer purchaseRumor acts on', () => {
      offerIntelDiscount(0.15);
      const cost = gsm.getRumorCost();
      gsm.state.player.credits = cost;
      expect(gsm.validateRumorPurchase().valid).toBe(true);

      gsm.state.player.credits = cost - 1;
      expect(gsm.validateRumorPurchase()).toEqual({
        valid: false,
        reason: 'Insufficient credits for rumor',
        reasonKey: 'game.broker.cannotAffordRumor',
        reasonParams: {},
      });
    });
  });

  describe('listAvailableIntelligence', () => {
    beforeEach(() => {
      gsm = new GameCoordinator(TEST_STAR_DATA, TEST_WORMHOLE_DATA);
      gsm.initNewGame();
    });

    it('returns an array', () => {
      const available = gsm.listAvailableIntelligence();

      expect(Array.isArray(available)).toBe(true);
    });

    it('each item has systemId and cost properties', () => {
      const available = gsm.listAvailableIntelligence();

      expect(available.length).toBeGreaterThan(0);
      for (const item of available) {
        expect(item).toHaveProperty('systemId');
        expect(item).toHaveProperty('cost');
      }
    });

    it('only lists systems connected to current system', () => {
      const available = gsm.listAvailableIntelligence();
      const systemIds = available.map((item) => item.systemId);

      // Sol (0) connects to Alpha Centauri A (1), Barnard's Star (4), Sirius A (7)
      expect(systemIds).toContain(1);
      expect(systemIds).toContain(4);
      expect(systemIds).toContain(7);

      // Should not include Sol itself or unconnected systems
      expect(systemIds).not.toContain(0);
      expect(systemIds).not.toContain(13); // Epsilon Eridani connects to Alpha Centauri, not Sol
    });

    it('with advanced_sensors upgrade, items may include event property', () => {
      const state = gsm.state;
      state.ship.upgrades.push('advanced_sensors');

      // Add an active event on a connected system (real event shape from createEvent)
      state.world.activeEvents = [
        {
          id: 'mining_strike_1_10',
          type: 'mining_strike',
          systemId: 1,
          startDay: 10,
          endDay: 50,
          modifiers: { ore: 1.5, tritium: 1.3 },
        },
      ];

      const available = gsm.listAvailableIntelligence();
      const alphaCentauri = available.find((item) => item.systemId === 1);

      expect(alphaCentauri).toBeDefined();
      expect(alphaCentauri.event).toBeDefined();
      expect(alphaCentauri.event.type).toBe('mining_strike');
      expect(alphaCentauri.event.commodities).toEqual(['ore', 'tritium']);
      expect(alphaCentauri.event.modifiers).toEqual({ ore: 1.5, tritium: 1.3 });
    });

    // System Info reads the same effect, so the two can't disagree
    it('a quirk with event visibility shows connected events too', () => {
      SHIP_CONFIG.QUIRKS.test_long_ears = {
        name: 'Long Ears',
        description: 'Test quirk',
        flavor: '',
        effects: { eventVisibility: true },
      };
      try {
        gsm.state.ship.quirks = ['test_long_ears'];
        gsm.state.world.activeEvents = [
          {
            id: 'mining_strike_1_10',
            type: 'mining_strike',
            systemId: 1,
            startDay: 10,
            endDay: 50,
            modifiers: { ore: 1.5 },
          },
        ];

        const available = gsm.listAvailableIntelligence();

        expect(
          available.find((item) => item.systemId === 1).event
        ).toBeDefined();
      } finally {
        delete SHIP_CONFIG.QUIRKS.test_long_ears;
      }
    });
  });
});
