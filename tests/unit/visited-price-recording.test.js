import { describe, it, expect, beforeEach } from 'vitest';
import { GameCoordinator } from '@game/state/game-coordinator.js';
import { STAR_DATA } from '../../src/game/data/star-data.js';
import { WORMHOLE_DATA } from '../../src/game/data/wormhole-data.js';
import { SOL_SYSTEM_ID } from '../../src/game/constants/game.js';
import { createRealGame } from '../test-utils.js';

describe('Visited price recording', () => {
  let game;
  let navigationSystem;

  beforeEach(() => {
    game = createRealGame();
    navigationSystem = game.navigationSystem;
  });

  it('should record visited prices when recordVisitedPrices is called', () => {
    const state = game.getState();
    const currentSystemId = state.player.currentSystem;

    const currentPrices = game.getCurrentSystemPrices();

    game.recordVisitedPrices();

    const priceKnowledge = game.getPriceKnowledge();
    expect(priceKnowledge[currentSystemId]).toBeDefined();
    expect(priceKnowledge[currentSystemId].lastVisit).toBe(0);
    expect(priceKnowledge[currentSystemId].prices).toEqual(currentPrices);
    expect(priceKnowledge[currentSystemId].source).toBe('visited');
  });

  it('should mark visited data as current (lastVisit = 0)', () => {
    game.recordVisitedPrices();

    const state = game.getState();
    const currentSystemId = state.player.currentSystem;
    const priceKnowledge = game.getPriceKnowledge();

    expect(priceKnowledge[currentSystemId].lastVisit).toBe(0);
  });

  it('should overwrite information broker data with visited data', () => {
    const state = game.getState();
    const currentSystemId = state.player.currentSystem;

    const fakeBrokerPrices = {
      grain: 999,
      ore: 999,
      tritium: 999,
      parts: 999,
      medicine: 999,
      electronics: 999,
    };

    game.updatePriceKnowledge(
      currentSystemId,
      fakeBrokerPrices,
      10,
      'intelligence_broker'
    );

    let priceKnowledge = game.getPriceKnowledge();
    expect(priceKnowledge[currentSystemId].lastVisit).toBe(10);
    expect(priceKnowledge[currentSystemId].prices.grain).toBe(999);
    expect(priceKnowledge[currentSystemId].source).toBe('intelligence_broker');

    game.recordVisitedPrices();

    priceKnowledge = game.getPriceKnowledge();
    expect(priceKnowledge[currentSystemId].lastVisit).toBe(0);
    expect(priceKnowledge[currentSystemId].prices.grain).not.toBe(999);
    expect(priceKnowledge[currentSystemId].source).toBe('visited');

    const currentPrices = game.getCurrentSystemPrices();
    expect(priceKnowledge[currentSystemId].prices).toEqual(currentPrices);
  });

  it('should record accurate current prices, not manipulated broker prices', () => {
    const state = game.getState();
    const currentSystemId = state.player.currentSystem;

    const actualPrices = game.getCurrentSystemPrices();

    const manipulatedPrices = {
      grain: actualPrices.grain * 1.5,
      ore: actualPrices.ore * 0.7,
      tritium: actualPrices.tritium * 1.3,
      parts: actualPrices.parts * 0.8,
      medicine: actualPrices.medicine * 1.2,
      electronics: actualPrices.electronics * 0.9,
    };

    game.updatePriceKnowledge(currentSystemId, manipulatedPrices, 5);

    game.recordVisitedPrices();

    const priceKnowledge = game.getPriceKnowledge();
    expect(priceKnowledge[currentSystemId].prices).toEqual(actualPrices);
    expect(priceKnowledge[currentSystemId].prices.grain).toBe(
      actualPrices.grain
    );
    expect(priceKnowledge[currentSystemId].prices.grain).not.toBe(
      manipulatedPrices.grain
    );
  });

  it('should age visited data as time passes', () => {
    const state = game.getState();
    const currentSystemId = state.player.currentSystem;

    game.recordVisitedPrices();

    let priceKnowledge = game.getPriceKnowledge();
    expect(priceKnowledge[currentSystemId].lastVisit).toBe(0);

    game.updateTime(state.player.daysElapsed + 5);

    priceKnowledge = game.getPriceKnowledge();
    expect(priceKnowledge[currentSystemId].lastVisit).toBe(5);

    game.updateTime(state.player.daysElapsed + 10);

    priceKnowledge = game.getPriceKnowledge();
    expect(priceKnowledge[currentSystemId].lastVisit).toBe(15);
  });

  it('should show aged visited data when viewing from another system', () => {
    const state = game.getState();
    const initialSystemId = state.player.currentSystem;

    game.recordVisitedPrices();

    const connectedSystems =
      navigationSystem.getConnectedSystems(initialSystemId);
    expect(connectedSystems.length).toBeGreaterThan(0);
    const targetSystemId = connectedSystems[0];

    game.updateTime(state.player.daysElapsed + 3);
    game.updateLocation(targetSystemId);

    game.updateTime(state.player.daysElapsed + 7);

    const priceKnowledge = game.getPriceKnowledge();
    expect(priceKnowledge[initialSystemId]).toBeDefined();
    expect(priceKnowledge[initialSystemId].lastVisit).toBe(10);
  });

  it('should update visited data when returning to a system', () => {
    const state = game.getState();
    const initialSystemId = state.player.currentSystem;

    game.recordVisitedPrices();

    const connectedSystems =
      navigationSystem.getConnectedSystems(initialSystemId);
    const targetSystemId = connectedSystems[0];

    game.updateTime(state.player.daysElapsed + 5);
    game.updateLocation(targetSystemId);

    let priceKnowledge = game.getPriceKnowledge();
    expect(priceKnowledge[initialSystemId].lastVisit).toBe(5);

    game.updateTime(state.player.daysElapsed + 3);
    game.updateLocation(initialSystemId);

    game.recordVisitedPrices();

    priceKnowledge = game.getPriceKnowledge();
    expect(priceKnowledge[initialSystemId].lastVisit).toBe(0);

    const newPrices = game.getCurrentSystemPrices();
    expect(priceKnowledge[initialSystemId].prices).toEqual(newPrices);
  });

  it('should preserve visited data for multiple systems', () => {
    const state = game.getState();
    const system1Id = state.player.currentSystem;

    game.recordVisitedPrices();

    const connectedSystems = navigationSystem.getConnectedSystems(system1Id);
    const system2Id = connectedSystems[0];

    game.updateTime(state.player.daysElapsed + 2);
    game.updateLocation(system2Id);

    game.recordVisitedPrices();
    const system2Prices = { ...game.getCurrentSystemPrices() };

    const priceKnowledge = game.getPriceKnowledge();
    expect(priceKnowledge[system1Id]).toBeDefined();
    expect(priceKnowledge[system2Id]).toBeDefined();

    expect(priceKnowledge[system1Id].lastVisit).toBe(2);

    expect(priceKnowledge[system2Id].lastVisit).toBe(0);

    // A day change recalculates known prices, so only their sign is pinned
    expect(priceKnowledge[system1Id].prices.grain).toBeGreaterThan(0);
    expect(priceKnowledge[system1Id].prices.ore).toBeGreaterThan(0);

    expect(priceKnowledge[system2Id].prices).toEqual(system2Prices);
  });

  it('should use locked prices from arrival, not recalculated prices', () => {
    const state = game.getState();
    const currentSystemId = state.player.currentSystem;

    const lockedPrices = game.getCurrentSystemPrices();

    game.buyGood('grain', 10);
    game.sellGood(0, 5);

    const marketConditions = state.world.marketConditions;
    expect(marketConditions[currentSystemId]).toBeDefined();

    game.recordVisitedPrices();

    const priceKnowledge = game.getPriceKnowledge();
    expect(priceKnowledge[currentSystemId].prices).toEqual(lockedPrices);
  });

  it('should work correctly when called multiple times in same system', () => {
    const state = game.getState();
    const currentSystemId = state.player.currentSystem;

    game.recordVisitedPrices();

    const firstPrices = {
      ...game.getPriceKnowledge()[currentSystemId].prices,
    };

    // As closing and reopening the Trade panel does
    game.recordVisitedPrices();

    const secondPrices = {
      ...game.getPriceKnowledge()[currentSystemId].prices,
    };

    expect(secondPrices).toEqual(firstPrices);

    const priceKnowledge = game.getPriceKnowledge();
    expect(priceKnowledge[currentSystemId].lastVisit).toBe(0);
  });

  it('should handle initial game state correctly', () => {
    const priceKnowledge = game.getPriceKnowledge();
    expect(priceKnowledge[SOL_SYSTEM_ID]).toBeDefined();
    expect(priceKnowledge[SOL_SYSTEM_ID].lastVisit).toBe(0);

    game.recordVisitedPrices();

    const updatedKnowledge = game.getPriceKnowledge();
    expect(updatedKnowledge[SOL_SYSTEM_ID].lastVisit).toBe(0);

    const currentPrices = game.getCurrentSystemPrices();
    expect(updatedKnowledge[SOL_SYSTEM_ID].prices).toEqual(currentPrices);
  });

  it('should emit priceKnowledgeChanged event when recording visited prices', () => {
    let eventEmitted = false;
    let emittedData = null;

    game.subscribe('priceKnowledgeChanged', (data) => {
      eventEmitted = true;
      emittedData = data;
    });

    game.recordVisitedPrices();

    expect(eventEmitted).toBe(true);
    expect(emittedData).toBeDefined();
    expect(typeof emittedData).toBe('object');
  });

  it('should persist visited prices to save game', () => {
    const state = game.getState();
    const currentSystemId = state.player.currentSystem;

    game.recordVisitedPrices();
    game.flushSave();

    const newGameCoordinator = new GameCoordinator(STAR_DATA, WORMHOLE_DATA);
    const loadedState = newGameCoordinator.loadGame();

    expect(loadedState).not.toBeNull();

    const loadedKnowledge = newGameCoordinator.getPriceKnowledge();
    expect(loadedKnowledge[currentSystemId]).toBeDefined();
    expect(loadedKnowledge[currentSystemId].lastVisit).toBe(0);
  });
});
