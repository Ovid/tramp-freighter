'use strict';

import { describe, it, expect, beforeEach } from 'vitest';
import { InformationBroker } from '../../src/game/game-information-broker.js';
import { GameCoordinator } from '@game/state/game-coordinator.js';
import { INTELLIGENCE_CONFIG } from '../../src/game/constants/economy.js';

const INTELLIGENCE_MAX_AGE = INTELLIGENCE_CONFIG.MAX_AGE;

describe('Intelligence Cleanup', () => {
  const starData = [
    { id: 0, name: 'Sol', x: 0, y: 0, z: 0, type: 'G2V', st: 1 },
    { id: 1, name: 'Alpha Centauri', x: 10, y: 0, z: 0, type: 'G2V', st: 1 },
    { id: 2, name: 'Barnard', x: 0, y: 10, z: 0, type: 'M4V', st: 0 },
    { id: 3, name: 'Wolf 359', x: 0, y: 0, z: 10, type: 'M6V', st: 0 },
  ];

  const wormholeData = [
    [0, 1],
    [0, 2],
    [0, 3],
  ];

  describe('cleanupOldIntelligence', () => {
    it('should remove data older than INTELLIGENCE_MAX_AGE days', () => {
      const priceKnowledge = {
        1: {
          lastVisit: 0,
          prices: { grain: 10, ore: 15 },
        },
        2: {
          lastVisit: 50,
          prices: { grain: 12, ore: 18 },
        },
        3: {
          lastVisit: 150, // Past INTELLIGENCE_MAX_AGE
          prices: { grain: 11, ore: 16 },
        },
      };

      const cleanedCount =
        InformationBroker.cleanupOldIntelligence(priceKnowledge);

      expect(cleanedCount).toBe(1);
      expect(priceKnowledge).toHaveProperty('1');
      expect(priceKnowledge).toHaveProperty('2');
      expect(priceKnowledge).not.toHaveProperty('3');
    });

    it('should not remove data within INTELLIGENCE_MAX_AGE days', () => {
      const priceKnowledge = {
        1: {
          lastVisit: 0,
          prices: { grain: 10 },
        },
        2: {
          lastVisit: 50,
          prices: { grain: 12 },
        },
        3: {
          lastVisit: 99,
          prices: { grain: 11 },
        },
      };

      const cleanedCount =
        InformationBroker.cleanupOldIntelligence(priceKnowledge);

      expect(cleanedCount).toBe(0);
      expect(Object.keys(priceKnowledge).length).toBe(3);
    });

    it('should remove data exactly at INTELLIGENCE_MAX_AGE + 1 days', () => {
      const priceKnowledge = {
        1: {
          lastVisit: INTELLIGENCE_MAX_AGE,
          prices: { grain: 10 },
        },
        2: {
          lastVisit: INTELLIGENCE_MAX_AGE + 1,
          prices: { grain: 12 },
        },
      };

      const cleanedCount =
        InformationBroker.cleanupOldIntelligence(priceKnowledge);

      // Data exactly at the age limit is kept
      expect(cleanedCount).toBe(1);
      expect(priceKnowledge).toHaveProperty('1');
      expect(priceKnowledge).not.toHaveProperty('2');
    });

    it('keeps a system only seen from orbit, however old', () => {
      const { ORBIT, VISITED } = INTELLIGENCE_CONFIG.SOURCES;
      const lastVisit = INTELLIGENCE_MAX_AGE + 1;
      const priceKnowledge = {
        1: { lastVisit, prices: null, source: ORBIT },
        2: { lastVisit, prices: { grain: 12 }, source: VISITED },
      };

      const cleanedCount =
        InformationBroker.cleanupOldIntelligence(priceKnowledge);

      expect(cleanedCount).toBe(1);
      expect(Object.keys(priceKnowledge)).toEqual(['1']);
    });

    it('should handle empty price knowledge', () => {
      const priceKnowledge = {};

      const cleanedCount =
        InformationBroker.cleanupOldIntelligence(priceKnowledge);

      expect(cleanedCount).toBe(0);
      expect(Object.keys(priceKnowledge).length).toBe(0);
    });

    it('should return correct count of cleaned systems', () => {
      const priceKnowledge = {
        1: { lastVisit: 150, prices: {} },
        2: { lastVisit: 120, prices: {} },
        3: { lastVisit: 110, prices: {} },
        4: { lastVisit: 50, prices: {} },
      };

      const cleanedCount =
        InformationBroker.cleanupOldIntelligence(priceKnowledge);

      expect(cleanedCount).toBe(3);
      expect(priceKnowledge).not.toHaveProperty('1');
      expect(priceKnowledge).not.toHaveProperty('2');
      expect(priceKnowledge).not.toHaveProperty('3');
      expect(priceKnowledge).toHaveProperty('4');
    });
  });

  describe('Integration with GameCoordinator', () => {
    let game;

    beforeEach(() => {
      game = new GameCoordinator(starData, wormholeData);
      game.initNewGame();
    });

    it('should automatically clean up old data when time advances', () => {
      const state = game.state;

      state.world.priceKnowledge = {
        1: {
          lastVisit: 0,
          prices: { grain: 10 },
        },
        2: {
          lastVisit: 50,
          prices: { grain: 12 },
        },
      };

      // updateTime ages every lastVisit by the days that pass
      game.updateTime(120);

      const priceKnowledge = game.getPriceKnowledge();
      expect(priceKnowledge).not.toHaveProperty('1');
      expect(priceKnowledge).not.toHaveProperty('2');
    });

    it('should not clean up data when time does not advance', () => {
      const state = game.state;

      state.world.priceKnowledge = {
        1: {
          lastVisit: 150,
          prices: { grain: 10 },
        },
      };

      const currentDay = state.player.daysElapsed;

      game.updateTime(currentDay);

      const priceKnowledge = game.getPriceKnowledge();
      expect(priceKnowledge).toHaveProperty('1');
    });

    it('should clean up multiple old systems at once', () => {
      const state = game.state;

      state.world.priceKnowledge = {
        1: { lastVisit: 0, prices: { grain: 10 } },
        2: { lastVisit: 0, prices: { grain: 11 } },
        3: { lastVisit: 0, prices: { grain: 12 } },
      };

      game.updateTime(INTELLIGENCE_MAX_AGE + 10);

      const priceKnowledge = game.getPriceKnowledge();
      expect(Object.keys(priceKnowledge).length).toBe(0);
    });

    it('should preserve recently visited systems during cleanup', () => {
      const state = game.state;

      state.world.priceKnowledge = {
        1: { lastVisit: 90, prices: { grain: 10 } },
        2: { lastVisit: 80, prices: { grain: 12 } },
      };

      // System 1 passes the age limit and system 2 lands exactly on it
      game.updateTime(20);

      const priceKnowledge = game.getPriceKnowledge();
      expect(priceKnowledge).not.toHaveProperty('1');
      expect(priceKnowledge).toHaveProperty('2');
      expect(priceKnowledge[2].lastVisit).toBe(100);
    });
  });
});
