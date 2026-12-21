import { describe, it, expect } from 'vitest';
import { REPUTATION_BOUNDS } from '@game/constants/npcs.js';
import { acceptJob, createRealGame, placeAtNPC } from '../test-utils.js';

// The game, not the view, keeps station business to the station: in orbit
// each action and its check refuse, and nothing changes.

const NOT_DOCKED = 'game.nav.notDocked';
const NPC = 'chen_barnards';
const UPGRADE = 'extended_tank';

/** @param {import('@game/state/game-coordinator.js').GameCoordinator} game */
const neighbour = (game) =>
  game.getConnectedSystems(game.getPlayer().currentSystem)[0];

/** Each action or check, called as a station panel or dialogue would */
const STATION_ACTIONS = {
  buyGood: (game) => game.buyGood('grain', 1),
  validateBuy: (game) => game.validateBuy('grain', 1),
  sellGood: (game) => game.sellGood(0, 1),
  validateSell: (game) => game.validateSell(0, 1),
  fenceGood: (game) => game.fenceGood(0, 1),
  refuel: (game) => game.refuel(1),
  validateRefuel: (game) => game.validateRefuel(1),
  repairShipSystem: (game) => game.repairShipSystem('hull', 1),
  validateRepair: (game) => game.validateRepair('hull', 1),
  repairAll: (game) => game.repairAll(),
  validateRepairAll: (game) => game.validateRepairAll(),
  applyFreeRepair: (game) => game.applyFreeRepair(NPC, 1),
  canGetFreeRepair: (game) => game.canGetFreeRepair(NPC),
  purchaseUpgrade: (game) => game.purchaseUpgrade(UPGRADE),
  validateUpgradePurchase: (game) => game.validateUpgradePurchase(UPGRADE),
  purchaseIntelligence: (game) => game.purchaseIntelligence(neighbour(game)),
  validateIntelligencePurchase: (game) =>
    game.validateIntelligencePurchase(neighbour(game)),
  purchaseRumor: (game) => game.purchaseRumor(),
  validateRumorPurchase: (game) => game.validateRumorPurchase(),
  borrowFromCole: (game) => game.borrowFromCole(100),
  makeDebtPayment: (game) => game.makeDebtPayment(100),
  validateDebtPayment: (game) => game.validateDebtPayment(100),
  acceptMission: (game) => game.acceptMission('no-such-job'),
  validateAcceptMission: (game) => game.validateAcceptMission('no-such-job'),
  completeMission: (game) => game.completeMission('no-such-job'),
  canGetTip: (game) => game.canGetTip(NPC),
  canRequestFavor: (game) => game.canRequestFavor(NPC, 'loan'),
  requestLoan: (game) => game.requestLoan(NPC),
  repayLoan: (game) => game.repayLoan(NPC),
  storeCargo: (game) => game.storeCargo(NPC, []),
  retrieveCargo: (game) => game.retrieveCargo(NPC, []),
  selectDialogueChoice: (game) => game.selectDialogueChoice(NPC, 0),
};

const SOL = 0; // electronics are restricted here
const LUYTENS_STAR = 34; // and legal here

/** Docked at Sol with imported restricted cargo and a fence who will buy */
function gameWithFenceableCargo() {
  const game = createRealGame({ seed: 'fence' });
  game.state.player.factions.outlaws = 50;
  game.updateLocation(SOL);
  game.updateCargo([
    { good: 'electronics', qty: 12, buyPrice: 10, buySystem: LUYTENS_STAR },
  ]);
  return game;
}

const DELIVERY_TO_SOL = {
  id: 'delivery_to_sol',
  type: 'delivery',
  title: 'Grain to Sol',
  requirements: {
    cargo: 'grain',
    quantity: 10,
    destination: SOL,
    deadline: 10,
  },
  rewards: { credits: 200 },
  penalties: { failure: {} },
};

/** A game at the NPC's station, in orbit or docked */
function gameAtNpc({ docked }) {
  const game = createRealGame();
  placeAtNPC(game, NPC);
  game.undock();
  if (docked) game.dock();
  return game;
}

describe('station business in orbit', () => {
  it.each(Object.entries(STATION_ACTIONS))('%s refuses', (_, call) => {
    const game = gameAtNpc({ docked: false });
    const before = JSON.stringify(game.getState());

    const result = call(game);

    expect(result.reasonKey).toBe(NOT_DOCKED);
    expect(JSON.stringify(game.getState())).toBe(before);
  });

  it('getMaxBuyQuantity is 0, as validateBuy refuses every quantity', () => {
    expect(gameAtNpc({ docked: false }).getMaxBuyQuantity('grain')).toBe(0);
  });

  it('getMaxRefuel is 0, as validateRefuel refuses every amount', () => {
    const game = gameAtNpc({ docked: true });
    game.setFuel(10);
    expect(game.getMaxRefuel()).toBeGreaterThan(0);

    game.undock();
    expect(game.getMaxRefuel()).toBe(0);
  });

  it('getFenceQuote has no quote, as fenceGood refuses', () => {
    const game = gameWithFenceableCargo();
    expect(game.getFenceQuote(0, 1)).not.toBeNull();

    game.undock();
    expect(game.getFenceQuote(0, 1)).toBeNull();
  });

  it('getCompletableMissions lists none, as completeMission refuses', () => {
    const game = createRealGame();
    acceptJob(game, DELIVERY_TO_SOL);
    expect(game.getCompletableMissions()).toHaveLength(1);

    game.undock();
    expect(game.getCompletableMissions()).toEqual([]);
  });

  it('takeTip gives none from an NPC who would tip, and changes nothing', () => {
    const game = gameAtNpc({ docked: false });
    game.modifyRepRaw(NPC, REPUTATION_BOUNDS.WARM_MIN, 'test');
    const before = JSON.stringify(game.getState());

    expect(game.takeTip(NPC)).toBeNull();
    expect(JSON.stringify(game.getState())).toBe(before);

    game.dock();
    expect(game.takeTip(NPC)).not.toBeNull();
  });

  it('startDialogue throws, and changes nothing', () => {
    const game = gameAtNpc({ docked: false });
    const before = JSON.stringify(game.getState());

    expect(() => game.startDialogue(NPC)).toThrow(/docked/);
    expect(JSON.stringify(game.getState())).toBe(before);
  });
});

describe('station business when docked', () => {
  it.each(Object.entries(STATION_ACTIONS))(
    '%s is not refused for docking',
    (_, call) => {
      expect(call(gameAtNpc({ docked: true }))?.reasonKey).not.toBe(NOT_DOCKED);
    }
  );

  it('getMaxBuyQuantity is above 0', () => {
    expect(
      gameAtNpc({ docked: true }).getMaxBuyQuantity('grain')
    ).toBeGreaterThan(0);
  });

  it('startDialogue opens the conversation', () => {
    const game = gameAtNpc({ docked: true });
    expect(game.startDialogue(NPC).text).toBeTruthy();
  });
});
