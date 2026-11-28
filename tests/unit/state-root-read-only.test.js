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
    const here = game.state.player.currentSystem;
    const questId = Object.keys(game.state.quests)[0];
    const results = {
      getPriceKnowledge: game.getPriceKnowledge(),
      getCurrentSystemPrices: game.getCurrentSystemPrices(),
      getKnownPrices: game.getKnownPrices(here),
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
