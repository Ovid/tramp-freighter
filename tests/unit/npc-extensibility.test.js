import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import {
  ALL_NPCS,
  validateNPCDefinition,
} from '../../src/game/data/npc-data.js';
import {
  ALL_DIALOGUE_TREES,
  validateDialogueTree,
  validateAllDialogueTrees,
} from '../../src/game/data/dialogue-trees.js';
import { getNPCsAtSystem } from '../../src/game/game-npcs.js';
import { GameCoordinator } from '@game/state/game-coordinator.js';
import { ALPHA_CENTAURI_SYSTEM_ID } from '../../src/game/constants/game.js';
import { STAR_DATA } from '../../src/game/data/star-data.js';
import { WORMHOLE_DATA } from '../../src/game/data/wormhole-data.js';

describe('NPC System Extensibility', () => {
  let originalAllNPCs;
  let originalAllDialogueTrees;
  let game;

  const TEST_NPC = {
    id: 'test_trader_alpha_centauri',
    name: 'Test Trader',
    role: 'Merchant',
    system: ALPHA_CENTAURI_SYSTEM_ID,
    station: 'Alpha Centauri Station',
    personality: {
      trust: 0.5,
      greed: 0.4,
      loyalty: 0.6,
      morality: 0.7,
    },
    speechStyle: {
      greeting: 'friendly',
      vocabulary: 'simple',
      quirk: 'uses trade jargon',
    },
    initialRep: 5,
    tips: [
      'Buy low, sell high - the oldest rule in trading.',
      'Keep your cargo manifest accurate to avoid delays.',
      'Reputation matters more than quick profits.',
    ],
    discountService: 'trade',
  };

  const TEST_DIALOGUE_TREE = {
    greeting: {
      textKey: 'common.ok',
      choices: [
        {
          textKey: 'common.cancel',
          next: null,
        },
        {
          textKey: 'common.ok',
          next: 'goods_talk',
          repGain: 1,
        },
      ],
    },
    goods_talk: {
      textKey: 'common.ok',
      choices: [
        {
          textKey: 'common.ok',
          next: null,
          repGain: 1,
        },
      ],
    },
  };

  beforeEach(() => {
    originalAllNPCs = [...ALL_NPCS];
    originalAllDialogueTrees = { ...ALL_DIALOGUE_TREES };

    game = new GameCoordinator(STAR_DATA, WORMHOLE_DATA);
  });

  afterEach(() => {
    const testNPCIndex = ALL_NPCS.findIndex((npc) => npc.id === TEST_NPC.id);
    if (testNPCIndex !== -1) {
      ALL_NPCS.splice(testNPCIndex, 1);
    }

    if (ALL_DIALOGUE_TREES[TEST_NPC.id]) {
      delete ALL_DIALOGUE_TREES[TEST_NPC.id];
    }

    ALL_NPCS.length = 0;
    ALL_NPCS.push(...originalAllNPCs);
    Object.keys(ALL_DIALOGUE_TREES).forEach((key) => {
      delete ALL_DIALOGUE_TREES[key];
    });
    Object.assign(ALL_DIALOGUE_TREES, originalAllDialogueTrees);
  });

  describe('NPC Definition Creation', () => {
    it('should create new NPC definition with all required fields', () => {
      expect(() => validateNPCDefinition(TEST_NPC)).not.toThrow();

      expect(TEST_NPC.id).toBe('test_trader_alpha_centauri');
      expect(TEST_NPC.name).toBe('Test Trader');
      expect(TEST_NPC.role).toBe('Merchant');
      expect(TEST_NPC.system).toBe(ALPHA_CENTAURI_SYSTEM_ID);
      expect(TEST_NPC.station).toBe('Alpha Centauri Station');
      expect(TEST_NPC.initialRep).toBe(5);

      expect(TEST_NPC.personality.trust).toBe(0.5);
      expect(TEST_NPC.personality.greed).toBe(0.4);
      expect(TEST_NPC.personality.loyalty).toBe(0.6);
      expect(TEST_NPC.personality.morality).toBe(0.7);

      expect(TEST_NPC.speechStyle.greeting).toBe('friendly');
      expect(TEST_NPC.speechStyle.vocabulary).toBe('simple');
      expect(TEST_NPC.speechStyle.quirk).toBe('uses trade jargon');
    });

    it('should integrate new NPC with existing query functions', () => {
      ALL_NPCS.push(TEST_NPC);

      const npcsAtAlphaCentauri = getNPCsAtSystem(ALPHA_CENTAURI_SYSTEM_ID);
      expect(npcsAtAlphaCentauri).toContain(TEST_NPC);
    });

    it('should validate all NPCs including new NPC without errors', () => {
      ALL_NPCS.push(TEST_NPC);

      expect(() => ALL_NPCS.forEach(validateNPCDefinition)).not.toThrow();
    });
  });

  describe('Dialogue Tree Integration', () => {
    it('should create new dialogue tree following required structure', () => {
      expect(() => validateDialogueTree(TEST_DIALOGUE_TREE)).not.toThrow();

      expect(TEST_DIALOGUE_TREE.greeting).toBeDefined();
      expect(Array.isArray(TEST_DIALOGUE_TREE.greeting.choices)).toBe(true);
      expect(TEST_DIALOGUE_TREE.greeting.choices).toHaveLength(2);

      const firstChoice = TEST_DIALOGUE_TREE.greeting.choices[0];
      expect(firstChoice.next).toBe(null);

      const secondChoice = TEST_DIALOGUE_TREE.greeting.choices[1];
      expect(secondChoice.next).toBe('goods_talk');
      expect(secondChoice.repGain).toBe(1);

      expect(TEST_DIALOGUE_TREE.goods_talk).toBeDefined();
    });

    it('should integrate new dialogue tree with validation system', () => {
      ALL_DIALOGUE_TREES[TEST_NPC.id] = TEST_DIALOGUE_TREE;

      expect(() => validateAllDialogueTrees()).not.toThrow();
    });
  });

  describe('Save/Load System Integration', () => {
    it('should persist new NPC state in save/load cycle', () => {
      ALL_NPCS.push(TEST_NPC);

      let savedData = null;
      const originalLocalStorage = global.localStorage;
      global.localStorage = {
        getItem: () => savedData,
        setItem: (key, value) => {
          savedData = value;
        },
        removeItem: () => {
          savedData = null;
        },
      };

      try {
        game.initNewGame();

        game.modifyRep(TEST_NPC.id, 10, 'test interaction');

        const npcState = game.getNPCState(TEST_NPC.id);
        expect(npcState.rep).toBe(10); // 5 initial + (10 * 0.5 trust) = 10
        expect(npcState.interactions).toBe(1);

        game.flushSave();

        expect(savedData).not.toBeNull();
        const parsedSaveData = JSON.parse(savedData);
        expect(parsedSaveData.npcs[TEST_NPC.id]).toBeDefined();
        expect(parsedSaveData.npcs[TEST_NPC.id].rep).toBe(10);
        expect(parsedSaveData.npcs[TEST_NPC.id].interactions).toBe(1);

        const newGameCoordinator = new GameCoordinator(
          STAR_DATA,
          WORMHOLE_DATA
        );
        const loadedState = newGameCoordinator.loadGame();

        expect(loadedState).not.toBeNull();
        const loadedNPCState = newGameCoordinator.getNPCState(TEST_NPC.id);
        expect(loadedNPCState.rep).toBe(10);
        expect(loadedNPCState.interactions).toBe(1);
        expect(loadedNPCState.flags).toEqual([]);
      } finally {
        global.localStorage = originalLocalStorage;
      }
    });

    it('should handle new NPC without modifying core save/load systems', () => {
      ALL_NPCS.push(TEST_NPC);

      let savedData = null;
      const originalLocalStorage = global.localStorage;
      global.localStorage = {
        getItem: () => savedData,
        setItem: (key, value) => {
          savedData = value;
        },
        removeItem: () => {
          savedData = null;
        },
      };

      try {
        game.initNewGame();

        game.modifyRep('chen_barnards', 5, 'test');

        game.modifyRep(TEST_NPC.id, 8, 'test');

        game.flushSave();

        expect(savedData).not.toBeNull();
        const parsedSaveData = JSON.parse(savedData);
        expect(parsedSaveData.npcs['chen_barnards']).toBeDefined();
        expect(parsedSaveData.npcs[TEST_NPC.id]).toBeDefined();

        const newGameCoordinator = new GameCoordinator(
          STAR_DATA,
          WORMHOLE_DATA
        );
        const loadedState = newGameCoordinator.loadGame();

        expect(loadedState).not.toBeNull();

        expect(loadedState.npcs['chen_barnards']).toBeDefined();
        expect(loadedState.npcs[TEST_NPC.id]).toBeDefined();

        const chenState = newGameCoordinator.getNPCState('chen_barnards');
        const testNPCState = newGameCoordinator.getNPCState(TEST_NPC.id);

        expect(chenState.rep).toBe(2); // 0 initial + (5 * 0.3 trust) rounded = 2
        expect(testNPCState.rep).toBe(9); // 5 initial + (8 * 0.5 trust) = 9
      } finally {
        global.localStorage = originalLocalStorage;
      }
    });
  });

  describe('System Integration Without Core Modifications', () => {
    it('should work with existing systems without requiring core changes', () => {
      ALL_NPCS.push(TEST_NPC);
      ALL_DIALOGUE_TREES[TEST_NPC.id] = TEST_DIALOGUE_TREE;

      let savedData = null;
      const originalLocalStorage = global.localStorage;
      global.localStorage = {
        getItem: () => savedData,
        setItem: (key, value) => {
          savedData = value;
        },
        removeItem: () => {
          savedData = null;
        },
      };

      try {
        game.initNewGame();

        expect(() => ALL_NPCS.forEach(validateNPCDefinition)).not.toThrow();
        expect(() => validateAllDialogueTrees()).not.toThrow();

        const npcsAtAlphaCentauri = getNPCsAtSystem(ALPHA_CENTAURI_SYSTEM_ID);
        expect(npcsAtAlphaCentauri).toContain(TEST_NPC);

        game.modifyRep(TEST_NPC.id, 5, 'test');
        const npcState = game.getNPCState(TEST_NPC.id);
        expect(npcState.rep).toBe(8); // 5 initial + (5 * 0.5 trust) rounded = 8

        game.flushSave();

        expect(savedData).not.toBeNull();
        const parsedSaveData = JSON.parse(savedData);
        expect(parsedSaveData.npcs[TEST_NPC.id]).toBeDefined();

        game.modifyRep('chen_barnards', 3, 'test');
        const chenState = game.getNPCState('chen_barnards');
        expect(chenState.rep).toBe(1); // 0 initial + (3 * 0.3 trust) rounded = 1
      } finally {
        global.localStorage = originalLocalStorage;
      }
    });

    it('should maintain data integrity with mixed NPC operations', () => {
      ALL_NPCS.push(TEST_NPC);

      let savedData = null;
      const originalLocalStorage = global.localStorage;
      global.localStorage = {
        getItem: () => savedData,
        setItem: (key, value) => {
          savedData = value;
        },
        removeItem: () => {
          savedData = null;
        },
      };

      try {
        game.initNewGame();

        game.modifyRep('chen_barnards', 10, 'test');

        game.modifyRep('cole_sol', -5, 'test');

        game.modifyRep(TEST_NPC.id, 7, 'test');

        game.flushSave();

        const chenState = game.getNPCState('chen_barnards');
        const coleState = game.getNPCState('cole_sol');
        const testState = game.getNPCState(TEST_NPC.id);

        expect(chenState.rep).toBe(3); // 0 initial + (10 * 0.3 trust) = 3
        expect(coleState.rep).toBe(-25); // -20 initial - 5: trust only scales gains
        expect(testState.rep).toBe(9); // 5 initial + (7 * 0.5 trust) rounded = 9

        expect(chenState.interactions).toBe(1);
        expect(coleState.interactions).toBe(1);
        expect(testState.interactions).toBe(1);

        const newManager = new GameCoordinator(STAR_DATA, WORMHOLE_DATA);
        const loadedState = newManager.loadGame();

        expect(loadedState).not.toBeNull();

        expect(loadedState.npcs['chen_barnards']).toBeDefined();
        expect(loadedState.npcs['cole_sol']).toBeDefined();
        expect(loadedState.npcs[TEST_NPC.id]).toBeDefined();

        const loadedChenState = newManager.getNPCState('chen_barnards');
        const loadedColeState = newManager.getNPCState('cole_sol');
        const loadedTestState = newManager.getNPCState(TEST_NPC.id);

        expect(loadedChenState.rep).toBe(3);
        expect(loadedColeState.rep).toBe(-25);
        expect(loadedTestState.rep).toBe(9);
      } finally {
        global.localStorage = originalLocalStorage;
      }
    });
  });
});
