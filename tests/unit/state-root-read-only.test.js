import { describe, it, expect } from 'vitest';
import { createTestGame } from '../test-utils.js';

describe('The whole-state root is read-only to its readers', () => {
  it('a write through game.getState() is refused and changes nothing', () => {
    const game = createTestGame();
    const credits = game.getPlayer().credits;

    expect(() => {
      game.getState().player.credits = credits + 500;
    }).toThrow(TypeError);
    expect(game.getPlayer().credits).toBe(credits);
  });

  it('getPlayer, getShip and getNPCState hand out records that refuse writes', () => {
    const game = createTestGame();

    expect(() => {
      game.getPlayer().credits = 0;
    }).toThrow(TypeError);
    expect(() => {
      game.getShip().fuel = 0;
    }).toThrow(TypeError);
    expect(() => {
      game.getNPCState('whisper_sirius').rep = 0;
    }).toThrow(TypeError);
  });

  it('the other getters that return state objects hand out read-only views', () => {
    const game = createTestGame();
    const questId = Object.keys(game.state.quests)[0];
    const results = {
      getPriceKnowledge: game.getPriceKnowledge(),
      getCurrentSystemPrices: game.getCurrentSystemPrices(),
      getActiveEvents: game.getActiveEvents(),
      getHiddenCargo: game.getHiddenCargo(),
      getActiveMissions: game.getActiveMissions(),
      getNarrativeFlags: game.getNarrativeFlags(),
      getVisitedSystems: game.getVisitedSystems(),
      getDangerFlags: game.getDangerFlags(),
      getQuestState: game.getQuestState(questId),
    };

    Object.entries(results).forEach(([getter, value]) => {
      expect(value, getter).toBeTypeOf('object');
      expect(value, getter).not.toBeNull();
      expect(() => {
        value.planted = true;
      }, getter).toThrow(TypeError);
    });
  });

  it('getters that return records found in state hand out read-only views', () => {
    const game = createTestGame();
    const here = game.state.player.currentSystem;
    game.state.world.activeEvents = [
      { id: 'test_event', type: 'mining_strike', systemId: here, endDay: 99 },
    ];
    game.state.missions.active = [
      {
        id: 'test_delivery',
        type: 'delivery',
        requirements: { destination: here, deadline: 10 },
      },
    ];
    const results = {
      getActiveEventForSystem: game.getActiveEventForSystem(here),
      getCompletableMissions: game.getCompletableMissions()[0],
      getDialogueState: game.getDialogueState(),
    };

    Object.entries(results).forEach(([getter, value]) => {
      expect(value, getter).toBeTypeOf('object');
      expect(() => {
        value.planted = true;
      }, getter).toThrow(TypeError);
    });
  });

  it('no manager capability but getOwnState hands out a writable state object', () => {
    const game = createTestGame();
    const raw = new Map();
    (function collect(obj, path) {
      if (!obj || typeof obj !== 'object' || raw.has(obj)) return;
      raw.set(obj, path);
      Object.entries(obj).forEach(([key, value]) =>
        collect(value, `${path}.${key}`)
      );
    })(game.state, 'state');
    const sampleArgs = [[], ['whisper_sirius'], [0], ['tanaka'], ['food']];
    const leaks = [];

    Object.values(game)
      .filter((member) => member?.capabilities)
      .forEach((manager) => {
        Object.entries(manager.capabilities)
          .filter(
            ([name, fn]) =>
              /^get/.test(name) &&
              name !== 'getOwnState' &&
              typeof fn === 'function'
          )
          .forEach(([name, fn]) => {
            sampleArgs.forEach((args) => {
              let value;
              try {
                value = fn(...args);
              } catch {
                return;
              }
              if (raw.has(value)) {
                leaks.push(
                  `${manager.constructor.name}.${name} -> ${raw.get(value)}`
                );
              }
            });
          });
      });

    expect([...new Set(leaks)]).toEqual([]);
  });

  it("no getter on the dialogue manager's game API hands out a writable state object", () => {
    const game = createTestGame();
    const raw = new Map();
    (function collect(obj, path) {
      if (!obj || typeof obj !== 'object' || raw.has(obj)) return;
      raw.set(obj, path);
      Object.entries(obj).forEach(([key, value]) =>
        collect(value, `${path}.${key}`)
      );
    })(game.state, 'state');
    game.npcManager.ensureNPCState('whisper_sirius');
    game.questManager.ensureQuestState('tanaka');
    const sampleArgs = [[], ['whisper_sirius'], [0], ['tanaka'], ['food']];
    const leaks = [];

    Object.entries(game.dialogueManager.capabilities.dialogueApi)
      .filter(([name]) => /^get/.test(name))
      .forEach(([name, fn]) => {
        sampleArgs.forEach((args) => {
          let value;
          try {
            value = fn(...args);
          } catch {
            return;
          }
          if (raw.has(value))
            leaks.push(`dialogueApi.${name} -> ${raw.get(value)}`);
        });
      });

    expect([...new Set(leaks)]).toEqual([]);
  });

  it('every manager that reads the whole state is given the read-only view', () => {
    const game = createTestGame();
    const readers = Object.values(game).filter(
      (member) => typeof member?.capabilities?.getState === 'function'
    );

    expect(readers.map((manager) => manager.constructor.name).sort()).toEqual([
      'EncounterTriggerManager',
      'EventEngineManager',
      'InfoBrokerManager',
      'OutcomeManager',
      'SaveLoadManager',
      'StateManager',
    ]);
    readers.forEach((manager) => {
      const root = manager.capabilities.getState();
      expect(root).not.toBe(game.state);
      expect(() => {
        root.player.credits = 0;
      }).toThrow(TypeError);
    });
  });
});
