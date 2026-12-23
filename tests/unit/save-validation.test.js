/**
 * Unit Tests for State Validators Module
 *
 * Tests the validation and migration helper functions extracted during refactoring.
 * These functions handle cargo normalization, config ID validation, and cargo repair.
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { STAR_DATA } from '@game/data/star-data.js';
import {
  isVersionCompatible,
  applyMigrations,
} from '../../src/game/state/save-migrations.js';
import { validateStateStructure } from '../../src/game/state/save-structure.js';
import { addStateDefaults } from '../../src/game/state/save-repairs.js';
import { createRealGame, createTestGame } from '../test-utils.js';
import { COMMODITY_TYPES } from '../../src/game/constants/economy.js';
import { NEW_GAME_DEFAULTS } from '../../src/game/constants/game.js';
import { SHIP_CONFIG } from '../../src/game/constants/ship.js';
import { COLE_FAVOR_MISSIONS } from '../../src/game/data/cole-missions.js';
import { SAVE_FORMAT_VERSION } from '../../src/game/save-format.js';

const TEST_STAR_DATA = [
  { id: 0, name: 'Sol', x: 0, y: 0, z: 0 },
  { id: 1, name: 'Alpha Centauri', x: 43, y: 0, z: 0 },
  { id: 2, name: 'Barnard', x: 60, y: 0, z: 0 },
];

// What loading does to an older save: migrate, validate, then fill defaults
const loadOldSave = (state) => {
  const migrated = applyMigrations(state, STAR_DATA);
  expect(validateStateStructure(migrated)).toBe(true);
  return addStateDefaults(migrated, TEST_STAR_DATA);
};

describe('State Validators Module', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('isVersionCompatible', () => {
    it('should return true for exact version match', () => {
      expect(isVersionCompatible('2.1.0')).toBe(true);
    });

    it('should return true for v1.0.0 (migratable)', () => {
      expect(isVersionCompatible('1.0.0')).toBe(true);
    });

    it('should return true for v2.0.0 (migratable)', () => {
      expect(isVersionCompatible('2.0.0')).toBe(true);
    });

    it('should return false for incompatible versions', () => {
      expect(isVersionCompatible('0.9.0')).toBe(false);
      expect(isVersionCompatible('3.0.0')).toBe(false);
    });

    it('should return false for null or undefined', () => {
      expect(isVersionCompatible(null)).toBe(false);
      expect(isVersionCompatible(undefined)).toBe(false);
    });
  });

  describe('validateStateStructure', () => {
    let validState;

    beforeEach(() => {
      validState = {
        player: {
          credits: 1000,
          debt: 5000,
          currentSystem: 0,
          daysElapsed: 10,
        },
        ship: {
          name: 'Test Ship',
          fuel: 100,
          cargoCapacity: 50,
          cargo: [],
        },
        world: {
          visitedSystems: [0, 1],
        },
        meta: {
          version: '2.1.0',
          timestamp: Date.now(),
        },
      };
    });

    it('should return true for valid state', () => {
      expect(validateStateStructure(validState)).toBe(true);
    });

    it('should return false for null state', () => {
      expect(validateStateStructure(null)).toBe(false);
    });

    it('should return false for missing player', () => {
      delete validState.player;
      expect(validateStateStructure(validState)).toBe(false);
    });

    it('should return false for invalid player.credits type', () => {
      validState.player.credits = 'invalid';
      expect(validateStateStructure(validState)).toBe(false);
    });

    it('should return false for missing ship', () => {
      delete validState.ship;
      expect(validateStateStructure(validState)).toBe(false);
    });

    it('should return false for invalid ship.cargo type', () => {
      validState.ship.cargo = 'not an array';
      expect(validateStateStructure(validState)).toBe(false);
    });

    it('should return false for missing world', () => {
      delete validState.world;
      expect(validateStateStructure(validState)).toBe(false);
    });

    it('should return false for missing meta', () => {
      delete validState.meta;
      expect(validateStateStructure(validState)).toBe(false);
    });

    // The HUD computes days left from it on every render
    it('rejects an active job with no deadline day', () => {
      validState.missions = { active: [{ id: 'job_1', type: 'delivery' }] };
      expect(validateStateStructure(validState)).toBe(false);
    });

    it('rejects a board ban that is not a day number', () => {
      validState.missions = { boardBans: { 3: 'soon' } };
      expect(validateStateStructure(validState)).toBe(false);
    });

    it('accepts an active job with a deadline day', () => {
      validState.missions = {
        active: [
          {
            id: 'job_1',
            type: 'delivery',
            deadlineDay: 12,
            missionCargo: { good: 'registered_freight', quantity: 5 },
            requirements: { destination: 0, deadline: 7 },
          },
        ],
      };
      expect(validateStateStructure(validState)).toBe(true);
    });

    it('should accept optional ship condition fields', () => {
      validState.ship.hull = 85;
      validState.ship.engine = 90;
      validState.ship.lifeSupport = 95;
      expect(validateStateStructure(validState)).toBe(true);
    });

    it('should reject invalid ship condition field types', () => {
      validState.ship.hull = 'invalid';
      expect(validateStateStructure(validState)).toBe(false);
    });

    it('should accept cargo with old field names', () => {
      validState.ship.cargo = [{ good: 'grain', qty: 10, purchasePrice: 100 }];
      expect(validateStateStructure(validState)).toBe(true);
    });

    it('should accept cargo with new field names', () => {
      validState.ship.cargo = [{ good: 'grain', qty: 10, buyPrice: 100 }];
      expect(validateStateStructure(validState)).toBe(true);
    });

    it('should reject cargo missing price field', () => {
      validState.ship.cargo = [{ good: 'grain', qty: 10 }];
      expect(validateStateStructure(validState)).toBe(false);
    });
  });

  describe('loading a v1.0.0 save', () => {
    let v1State;

    beforeEach(() => {
      v1State = {
        player: {
          credits: 1000,
          debt: 5000,
          currentSystem: 0,
          daysElapsed: 10,
        },
        ship: {
          name: 'Test Ship',
          fuel: 100,
          cargoCapacity: 50,
          cargo: [
            { good: 'grain', qty: 10, purchasePrice: 100 },
            { good: 'ore', qty: 5, purchasePrice: 200 },
          ],
        },
        world: {
          visitedSystems: [0, 1],
        },
        meta: {
          version: '1.0.0',
          timestamp: Date.now(),
        },
      };
    });

    it('should add ship condition fields with max values', () => {
      const migrated = loadOldSave(v1State);

      expect(migrated.ship.hull).toBe(SHIP_CONFIG.CONDITION_BOUNDS.MAX);
      expect(migrated.ship.engine).toBe(SHIP_CONFIG.CONDITION_BOUNDS.MAX);
      expect(migrated.ship.lifeSupport).toBe(SHIP_CONFIG.CONDITION_BOUNDS.MAX);
    });

    it('should migrate cargo field names from old to new', () => {
      const migrated = loadOldSave(v1State);

      migrated.ship.cargo.forEach((stack) => {
        expect(stack.buyPrice).toBeDefined();
        expect(stack.purchasePrice).toBeUndefined();
      });
    });

    it('should add cargo metadata with defaults', () => {
      const migrated = loadOldSave(v1State);

      migrated.ship.cargo.forEach((stack) => {
        expect(stack.buySystem).toBe(0);
        expect(stack.buyDate).toBe(0);
      });
    });

    it('should initialize ship personality fields', () => {
      const migrated = loadOldSave(v1State);

      expect(Array.isArray(migrated.ship.quirks)).toBe(true);
      expect(Array.isArray(migrated.ship.upgrades)).toBe(true);
      expect(Array.isArray(migrated.ship.hiddenCargo)).toBe(true);
      expect(migrated.ship.hiddenCargoCapacity).toBe(0);
    });

    it('should initialize price knowledge', () => {
      const migrated = loadOldSave(v1State);

      expect(migrated.world.priceKnowledge).toBeDefined();
      expect(migrated.world.priceKnowledge[0]).toBeDefined();
      expect(migrated.world.priceKnowledge[0].lastVisit).toBe(0);
      expect(migrated.world.priceKnowledge[0].prices).toBeDefined();
    });

    it('should initialize active events array', () => {
      const migrated = loadOldSave(v1State);

      expect(Array.isArray(migrated.world.activeEvents)).toBe(true);
      expect(migrated.world.activeEvents).toHaveLength(0);
    });

    it('should initialize market conditions', () => {
      const migrated = loadOldSave(v1State);

      expect(migrated.world.marketConditions).toBeDefined();
      expect(typeof migrated.world.marketConditions).toBe('object');
    });

    it('should update version to the current one', () => {
      const migrated = loadOldSave(v1State);

      expect(migrated.meta.version).toBe(SAVE_FORMAT_VERSION);
    });

    it('should throw error if current system not found in star data', () => {
      v1State.player.currentSystem = 999;

      expect(() => {
        loadOldSave(v1State);
      }).toThrow('Load failed');
    });

    it('should filter out unknown quirk IDs', () => {
      v1State.ship.quirks = ['valid_quirk', 'unknown_quirk'];

      vi.spyOn(console, 'warn').mockImplementation(() => {});

      const migrated = loadOldSave(v1State);

      // Should only keep valid quirks (none in this case since we don't have real quirk IDs)
      expect(Array.isArray(migrated.ship.quirks)).toBe(true);
    });

    it('should filter out unknown upgrade IDs', () => {
      v1State.ship.upgrades = ['valid_upgrade', 'unknown_upgrade'];

      vi.spyOn(console, 'warn').mockImplementation(() => {});

      const migrated = loadOldSave(v1State);

      // Should only keep valid upgrades (none in this case since we don't have real upgrade IDs)
      expect(Array.isArray(migrated.ship.upgrades)).toBe(true);
    });
  });

  describe('loading a v2.0.0 save', () => {
    let v2State;

    beforeEach(() => {
      v2State = {
        player: {
          credits: 1000,
          debt: 5000,
          currentSystem: 0,
          daysElapsed: 10,
        },
        ship: {
          name: 'Test Ship',
          fuel: 100,
          hull: 85,
          engine: 90,
          lifeSupport: 95,
          cargoCapacity: 50,
          cargo: [],
        },
        world: {
          visitedSystems: [0, 1],
          priceKnowledge: {},
          activeEvents: [],
        },
        meta: {
          version: '2.0.0',
          timestamp: Date.now(),
        },
      };
    });

    it('should add market conditions', () => {
      const migrated = loadOldSave(v2State);

      expect(migrated.world.marketConditions).toBeDefined();
      expect(typeof migrated.world.marketConditions).toBe('object');
    });

    it('should update version to the current one', () => {
      const migrated = loadOldSave(v2State);

      expect(migrated.meta.version).toBe(SAVE_FORMAT_VERSION);
    });

    it('should preserve existing state', () => {
      const migrated = loadOldSave(v2State);

      expect(migrated.player.credits).toBe(10000);
      expect(migrated.ship.hull).toBe(85);
      expect(migrated.world.priceKnowledge).toBeDefined();
    });
  });

  describe('addStateDefaults', () => {
    describe('fuel', () => {
      const loadWithFuel = (fuel, upgrades = []) => {
        const state = JSON.parse(JSON.stringify(createTestGame().state));
        state.ship.fuel = fuel;
        state.ship.upgrades = upgrades;
        return addStateDefaults(state, TEST_STAR_DATA).ship;
      };

      it('rounds fractional fuel from an older save to a whole unit', () => {
        expect(loadWithFuel(75.6).fuel).toBe(76);
      });

      it('still clamps fuel to the recomputed capacity', () => {
        expect(loadWithFuel(149.6).fuel).toBe(SHIP_CONFIG.FUEL_CAPACITY);
        expect(loadWithFuel(149.6, ['extended_tank']).fuel).toBe(150);
      });
    });

    it('gives a save from before board bans an empty ban list', () => {
      const state = JSON.parse(JSON.stringify(createTestGame().state));
      delete state.missions.boardBans;
      expect(
        addStateDefaults(state, TEST_STAR_DATA).missions.boardBans
      ).toEqual({});
    });

    describe('short jobs in old saves', () => {
      const loadWith = ({ cargo, hiddenCargo = [], quantity = 7 }) => {
        const state = JSON.parse(JSON.stringify(createTestGame().state));
        state.ship.cargo = cargo;
        state.ship.hiddenCargo = hiddenCargo;
        state.missions.active = [
          {
            id: 'job_1',
            type: 'delivery',
            title: 'Crates',
            missionCargo: { good: 'unmarked_crates', quantity },
            requirements: { destination: 1, deadline: 10 },
            rewards: { credits: 200 },
            penalties: { failure: {} },
            deadlineDay: 20,
          },
        ];
        return addStateDefaults(state, TEST_STAR_DATA).missions.active[0];
      };
      const crates = (qty) => ({
        good: 'unmarked_crates',
        qty,
        buyPrice: 0,
        missionId: 'job_1',
      });

      it('lowers a short job to what is aboard, counting the hidden compartment', () => {
        expect(
          loadWith({ cargo: [crates(4)], hiddenCargo: [crates(2)] })
            .missionCargo.quantity
        ).toBe(6);
      });

      it('leaves a full job alone', () => {
        expect(loadWith({ cargo: [crates(7)] }).missionCargo.quantity).toBe(7);
      });

      it('leaves a job with nothing aboard alone', () => {
        expect(loadWith({ cargo: [] }).missionCargo.quantity).toBe(7);
      });
    });

    let partialState;

    beforeEach(() => {
      partialState = {
        player: {
          credits: 1000,
          debt: 5000,
          currentSystem: 0,
          daysElapsed: 10,
        },
        ship: {
          name: 'Test Ship',
          fuel: 100,
          cargoCapacity: 50,
          cargo: [],
        },
        world: {
          visitedSystems: [0, 1],
        },
        meta: {
          version: '2.1.0',
          timestamp: Date.now(),
        },
      };
    });

    // incrementDangerFlag skips keys that are not numbers, so a counter added
    // after a save was written would never count on that save.
    it('fills danger counters missing from an older save', () => {
      partialState.world.dangerFlags = { piratesFought: 3 };
      const normalized = addStateDefaults(partialState, TEST_STAR_DATA);
      expect(normalized.world.dangerFlags.piratesFought).toBe(3);
      expect(normalized.world.dangerFlags.inspectionsFled).toBe(0);
    });

    it('fills preference keys missing from a partial preferences record', () => {
      partialState.preferences = { jumpWarningsEnabled: false };
      const normalized = addStateDefaults(partialState, TEST_STAR_DATA);
      expect(normalized.preferences).toEqual({
        jumpWarningsEnabled: false,
        autoRotationSpeed: null,
        restrictedExplained: false,
        regionsVisible: true,
        tutorialStep: null,
      });
    });

    // The trade panel and the buy and sell paths read a price for every
    // commodity, so one missing price would crash the panel or charge NaN.
    it('prices commodities missing from a partial current-price snapshot', () => {
      partialState.world.currentSystemPrices = { grain: 123 };
      const normalized = addStateDefaults(partialState, TEST_STAR_DATA);
      expect(normalized.world.currentSystemPrices.grain).toBe(123);
      for (const good of COMMODITY_TYPES) {
        expect(
          Number.isFinite(normalized.world.currentSystemPrices[good])
        ).toBe(true);
      }
    });

    // The quest manager writes into data without a guard
    it('fills fields missing from a partial quest record', () => {
      partialState.quests = { tanaka: { stage: 2 } };
      const normalized = addStateDefaults(partialState, TEST_STAR_DATA);
      expect(normalized.quests.tanaka).toEqual({
        stage: 2,
        data: {},
        startedDay: null,
        completedDay: null,
      });
    });

    // Stands in for a dialogue key added after the save was written.
    it("resets an older save's partial dialogue to the inactive defaults", () => {
      partialState.dialogue = {
        currentNpcId: 'chen',
        currentNodeId: null,
        isActive: false,
      };
      const normalized = addStateDefaults(partialState, TEST_STAR_DATA);
      expect(normalized.dialogue.currentNpcId).toBeNull();
      expect(normalized.dialogue.display).toBeNull();
    });

    // Play applies quest-upgrade effects, so loading must keep them too.
    it('keeps a quest upgrade capacity effect when recomputing on load', () => {
      const questUpgrade = SHIP_CONFIG.QUEST_UPGRADES.range_extender;
      const savedEffects = questUpgrade.effects;
      questUpgrade.effects = { cargoCapacity: 10 };
      try {
        partialState.ship.upgrades = ['range_extender'];
        const normalized = addStateDefaults(partialState, TEST_STAR_DATA);
        expect(normalized.ship.cargoCapacity).toBe(
          NEW_GAME_DEFAULTS.STARTING_CARGO_CAPACITY + 10
        );
      } finally {
        questUpgrade.effects = savedEffects;
      }
    });

    it('drops stored NPC cargo that has a missionId', () => {
      partialState.npcs = {
        rodriguez_procyon: {
          storedCargo: [
            { good: 'grain', qty: 2, buyPrice: 10 },
            {
              good: 'sealed_containers',
              qty: 3,
              buyPrice: 0,
              missionId: 'active_mission',
            },
            {
              good: 'medicine',
              qty: 1,
              buyPrice: 0,
              missionId: 'gone_mission',
            },
          ],
        },
      };

      const normalized = addStateDefaults(partialState, TEST_STAR_DATA);

      expect(
        normalized.npcs.rodriguez_procyon.storedCargo.map((s) => s.good)
      ).toEqual(['grain']);
    });

    it('drops untagged mission goods that older saves stripped of their missionId', () => {
      // These can't be sold, delivered or jettisoned, so they block space forever
      const grain = { good: 'grain', qty: 2, buyPrice: 10 };
      const tagged = {
        good: 'registered_freight',
        qty: 3,
        buyPrice: 0,
        missionId: 'active_mission',
      };
      partialState.ship.cargo = [
        { ...grain },
        { good: 'registered_freight', qty: 3, buyPrice: 0 },
        { ...tagged },
      ];
      partialState.ship.hiddenCargo = [
        { good: 'unmarked_crates', qty: 1, buyPrice: 0 },
      ];
      partialState.npcs = {
        rodriguez_procyon: {
          storedCargo: [
            { ...grain },
            { good: 'prohibited_tech', qty: 1, buyPrice: 0 },
          ],
        },
      };

      const normalized = addStateDefaults(partialState, TEST_STAR_DATA);

      expect(normalized.ship.cargo.map((s) => s.good)).toEqual([
        'grain',
        'registered_freight',
      ]);
      expect(normalized.ship.cargo[1].missionId).toBe('active_mission');
      expect(normalized.ship.hiddenCargo).toEqual([]);
      expect(
        normalized.npcs.rodriguez_procyon.storedCargo.map((s) => s.good)
      ).toEqual(['grain']);
    });

    it('leaves NPCs without storedCargo alone', () => {
      partialState.npcs = { chen_barnards: { rep: 5 } };
      const normalized = addStateDefaults(partialState, TEST_STAR_DATA);
      expect(normalized.npcs.chen_barnards).toEqual({ rep: 5 });
    });

    it('should add missing ship condition fields', () => {
      const normalized = addStateDefaults(partialState, TEST_STAR_DATA);

      expect(normalized.ship.hull).toBe(SHIP_CONFIG.CONDITION_BOUNDS.MAX);
      expect(normalized.ship.engine).toBe(SHIP_CONFIG.CONDITION_BOUNDS.MAX);
      expect(normalized.ship.lifeSupport).toBe(
        SHIP_CONFIG.CONDITION_BOUNDS.MAX
      );
    });

    it('should preserve existing ship condition fields', () => {
      partialState.ship.hull = 75;
      partialState.ship.engine = 80;

      const normalized = addStateDefaults(partialState, TEST_STAR_DATA);

      expect(normalized.ship.hull).toBe(75);
      expect(normalized.ship.engine).toBe(80);
      expect(normalized.ship.lifeSupport).toBe(
        SHIP_CONFIG.CONDITION_BOUNDS.MAX
      );
    });

    it('should add missing ship personality fields', () => {
      const normalized = addStateDefaults(partialState, TEST_STAR_DATA);

      expect(Array.isArray(normalized.ship.quirks)).toBe(true);
      expect(Array.isArray(normalized.ship.upgrades)).toBe(true);
      expect(Array.isArray(normalized.ship.hiddenCargo)).toBe(true);
      expect(normalized.ship.hiddenCargoCapacity).toBe(0);
    });

    it('should normalize cargo field names', () => {
      partialState.ship.cargo = [
        { good: 'grain', qty: 10, purchasePrice: 100 },
      ];

      const normalized = addStateDefaults(partialState, TEST_STAR_DATA);

      expect(normalized.ship.cargo[0].buyPrice).toBe(100);
      expect(normalized.ship.cargo[0].purchasePrice).toBeUndefined();
    });

    it('should repair cargo with missing metadata', () => {
      partialState.ship.cargo = [{ good: 'grain', qty: 10, buyPrice: 100 }];

      const normalized = addStateDefaults(partialState, TEST_STAR_DATA);

      expect(normalized.ship.cargo[0].buySystem).toBe(0);
      expect(normalized.ship.cargo[0].buyDate).toBe(0);
    });

    it('keeps quest-reward upgrades like the Range Extender on load', () => {
      partialState.ship.upgrades = ['range_extender'];

      const normalized = addStateDefaults(partialState, TEST_STAR_DATA);

      expect(normalized.ship.upgrades).toEqual(['range_extender']);
    });

    it('should initialize missing price knowledge', () => {
      const normalized = addStateDefaults(partialState, TEST_STAR_DATA);

      expect(normalized.world.priceKnowledge).toBeDefined();
      expect(normalized.world.priceKnowledge[0]).toBeDefined();
    });

    it('should initialize missing active events', () => {
      const normalized = addStateDefaults(partialState, TEST_STAR_DATA);

      expect(Array.isArray(normalized.world.activeEvents)).toBe(true);
    });

    it('should initialize missing market conditions', () => {
      const normalized = addStateDefaults(partialState, TEST_STAR_DATA);

      expect(normalized.world.marketConditions).toBeDefined();
    });

    it('should throw error if current system not found', () => {
      partialState.player.currentSystem = 999;

      expect(() => {
        addStateDefaults(partialState, TEST_STAR_DATA);
      }).toThrow('Load failed');
    });

    it('should filter out unknown quirk IDs', () => {
      // Every object inherits 'constructor', so it must not pass as a known id
      partialState.ship.quirks = ['unknown_quirk', 'constructor'];

      vi.spyOn(console, 'warn').mockImplementation(() => {});

      const normalized = addStateDefaults(partialState, TEST_STAR_DATA);

      expect(normalized.ship.quirks).toHaveLength(0);
    });

    it('should filter out unknown upgrade IDs', () => {
      partialState.ship.upgrades = ['unknown_upgrade', 'constructor'];

      vi.spyOn(console, 'warn').mockImplementation(() => {});

      const normalized = addStateDefaults(partialState, TEST_STAR_DATA);

      expect(normalized.ship.upgrades).toHaveLength(0);
    });

    it('should add narrativeEvents defaults when missing from world', () => {
      // Simulate old save: no world.narrativeEvents at all
      expect(partialState.world.narrativeEvents).toBeUndefined();

      const normalized = addStateDefaults(partialState, TEST_STAR_DATA);

      expect(normalized.world.narrativeEvents).toEqual({
        fired: [],
        cooldowns: {},
        flags: {},
        dockedSystems: [],
        pending: [],
      });
    });

    it('should preserve existing narrativeEvents when present', () => {
      partialState.world.narrativeEvents = {
        fired: ['dock_sol_first'],
        cooldowns: { some_event: 20 },
        flags: { met_chen: true },
        dockedSystems: [0],
      };

      const normalized = addStateDefaults(partialState, TEST_STAR_DATA);

      expect(normalized.world.narrativeEvents.fired).toContain(
        'dock_sol_first'
      );
      expect(normalized.world.narrativeEvents.cooldowns.some_event).toBe(20);
      expect(normalized.world.narrativeEvents.flags.met_chen).toBe(true);
      expect(normalized.world.narrativeEvents.dockedSystems).toContain(0);
    });
  });

  describe('finance.pendingFavor', () => {
    function stateWith(pendingFavor) {
      const game = createRealGame();
      game.state.player.finance = {
        ...game.debtManager.getFinance(),
        pendingFavor,
      };
      return game.state;
    }

    function favorMission() {
      return createRealGame().debtManager.generateFavorMission();
    }

    it('accepts a pending favor', () => {
      expect(
        validateStateStructure(
          stateWith({ mission: favorMission(), mandatory: false })
        )
      ).toBe(true);
    });

    // Refusing one Cole really offers would cost the player their game
    it('accepts every favor Cole offers', () => {
      const templates = new Set();
      for (let i = 0; i < 20; i++) {
        const mission = createRealGame({
          seed: `favor-${i}`,
        }).debtManager.generateFavorMission();
        templates.add(mission.templateId);
        expect(
          validateStateStructure(stateWith({ mission, mandatory: false }))
        ).toBe(true);
      }
      expect(templates.size).toBe(COLE_FAVOR_MISSIONS.length);
    });

    it('rejects a favor whose mission has no destination', () => {
      const mission = { ...favorMission(), destination: undefined };
      expect(
        validateStateStructure(stateWith({ mission, mandatory: false }))
      ).toBe(false);
    });

    it('accepts no pending favor', () => {
      expect(validateStateStructure(stateWith(null))).toBe(true);
    });

    it('rejects a favor whose template no longer exists', () => {
      const mission = { ...favorMission(), templateId: 'cole_removed' };
      expect(
        validateStateStructure(stateWith({ mission, mandatory: false }))
      ).toBe(false);
    });

    it('rejects a favor whose mission has no requirements', () => {
      const mission = { ...favorMission(), requirements: undefined };
      expect(
        validateStateStructure(stateWith({ mission, mandatory: false }))
      ).toBe(false);
    });

    // Taking the favor would throw on the unknown name when the job is done
    it('rejects a favor whose mission rewards a faction the game lacks', () => {
      const mission = {
        ...favorMission(),
        rewards: { credits: 100, faction: { pirates_guild: 5 } },
      };
      expect(
        validateStateStructure(stateWith({ mission, mandatory: false }))
      ).toBe(false);
    });

    // Taking the favor puts its cargo in the hold, where a good with no name
    // gets the whole save refused later
    it('rejects a favor whose cargo is a good the game lacks', () => {
      const mission = {
        ...favorMission(),
        missionCargo: { good: 'moon_cheese', quantity: 1 },
      };
      expect(
        validateStateStructure(stateWith({ mission, mandatory: false }))
      ).toBe(false);
    });

    it('rejects a favor whose cargo has no whole quantity', () => {
      const mission = {
        ...favorMission(),
        missionCargo: { good: 'sealed_package', quantity: 'one' },
      };
      expect(
        validateStateStructure(stateWith({ mission, mandatory: false }))
      ).toBe(false);
    });

    // The job's text names requirements.destination, not destination.systemId
    it('rejects a favor whose job goes to a star the map lacks', () => {
      const mission = favorMission();
      mission.requirements.destination = 999;
      expect(
        validateStateStructure(stateWith({ mission, mandatory: false }))
      ).toBe(false);
    });

    it('rejects a favor whose mission is not an object', () => {
      expect(
        validateStateStructure(stateWith({ mission: 'x', mandatory: true }))
      ).toBe(false);
    });

    it('rejects a favor whose mandatory flag is not a boolean', () => {
      expect(
        validateStateStructure(
          stateWith({ mission: favorMission(), mandatory: 'yes' })
        )
      ).toBe(false);
    });
  });
});
