import { describe, it, expect } from 'vitest';
import { REPUTATION_BOUNDS } from '@game/constants.js';
import { createRealGame, placeAtNPC } from '../test-utils.js';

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
    expect(gameAtNpc({ docked: true }).getMaxBuyQuantity('grain')).toBe(
      gameAtNpc({ docked: true }).getMaxBuyQuantity('grain')
    );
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
