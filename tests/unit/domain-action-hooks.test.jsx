/**
 * @vitest-environment jsdom
 */
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook } from '@testing-library/react';
import { GameProvider } from '../../src/context/GameContext.jsx';
import { useTradeActions } from '../../src/hooks/useTradeActions.js';
import { useNavigationActions } from '../../src/hooks/useNavigationActions.js';
import { useShipActions } from '../../src/hooks/useShipActions.js';
import { useNPCActions } from '../../src/hooks/useNPCActions.js';
import { useMissionActions } from '../../src/hooks/useMissionActions.js';
import { useQuestActions } from '../../src/hooks/useQuestActions.js';
import { useDebtActions } from '../../src/hooks/useDebtActions.js';
import { useGameAction } from '../../src/hooks/useGameAction.js';

function createMockGame() {
  return {
    getHiddenCargoRemaining: vi.fn(),
    getHiddenCargoCapacity: vi.fn(),
    validateMoveToRegular: vi.fn(),
    validateMoveToHidden: vi.fn(),
    getCargoRemaining: vi.fn(),
    getCargoUsed: vi.fn(),
    validateSell: vi.fn(),
    getMaxBuyQuantity: vi.fn(),
    getStackSalePrice: vi.fn(),
    validateBuy: vi.fn(),
    validateCannibalize: vi.fn(),
    getCannibalizePlan: vi.fn(),
    validateEmergencyPatch: vi.fn(),
    validateRepairAll: vi.fn(),
    validateRepair: vi.fn(),
    validateIntelligencePurchase: vi.fn(),
    getIntelligenceCost: vi.fn(),
    purchaseRumor: vi.fn(),
    validateRumorPurchase: vi.fn(),
    getRumorCost: vi.fn(),
    buyGood: vi.fn(),
    sellGood: vi.fn(),
    fenceGood: vi.fn(),
    getFenceQuote: vi.fn(),
    getCurrentSystemPrices: vi.fn(),
    recordVisitedPrices: vi.fn(),
    calculateTradeWithholding: vi.fn(),
    setPreference: vi.fn(),
    executeJump: vi.fn().mockResolvedValue({ success: true }),
    refuel: vi.fn(),
    repairShipSystem: vi.fn(),
    applyEmergencyPatch: vi.fn(),
    cannibalizeSystem: vi.fn(),
    purchaseUpgrade: vi.fn(),
    jettisonCargo: vi.fn(),
    moveToHiddenCargo: vi.fn(),
    moveToRegularCargo: vi.fn(),
    validateRefuel: vi.fn(),
    getFuelPrice: vi.fn(),
    canGetFreeRepair: vi.fn(),
    applyFreeRepair: vi.fn(),
    getBestServiceDiscount: vi.fn(),
    getNPCsHere: vi.fn(),
    getPostCreditsNPCs: vi.fn(),
    purchaseIntelligence: vi.fn(),
    acceptMission: vi.fn(),
    completeMission: vi.fn(),
    abandonMission: vi.fn(),
    refreshMissionBoard: vi.fn(),
    getActiveMissions: vi.fn(),
    getCompletableMissions: vi.fn(),
    dismissMissionFailureNotice: vi.fn(),
    getQuestStage: vi.fn(),
    advanceQuest: vi.fn(),
    isQuestComplete: vi.fn(),
    getQuestState: vi.fn(),
    canStartQuestStage: vi.fn(),
    checkQuestObjectives: vi.fn(),
    getNarrativeFlags: vi.fn(),
    getEpilogueData: vi.fn(),
    getEpilogueStats: vi.fn(),
    getDebtInfo: vi.fn(),
    borrowFromCole: vi.fn(),
    makeDebtPayment: vi.fn(),
    quoteDebtPayment: vi.fn(),
    getDebtPaymentFee: vi.fn(),
    dock: vi.fn(),
    undock: vi.fn(),
    updateCredits: vi.fn(),
  };
}

function createWrapper(game) {
  return function Wrapper({ children }) {
    return <GameProvider game={game}>{children}</GameProvider>;
  };
}

describe('Domain Action Hooks', () => {
  let mockGame;
  let wrapper;

  beforeEach(() => {
    mockGame = createMockGame();
    wrapper = createWrapper(mockGame);
  });

  describe('useTradeActions', () => {
    const EXPECTED_METHODS = [
      'buyGood',
      'calculateTradeWithholding',
      'dismissRestrictedHint',
      'fenceGood',
      'getCargoRemaining',
      'getCargoUsed',
      'getCurrentSystemPrices',
      'getFenceQuote',
      'getMaxBuyQuantity',
      'getStackSalePrice',
      'recordVisitedPrices',
      'sellGood',
      'validateBuy',
      'validateSell',
    ];

    it('returns exactly the expected methods', () => {
      const { result } = renderHook(() => useTradeActions(), { wrapper });
      expect(Object.keys(result.current).sort()).toEqual(EXPECTED_METHODS);
    });

    it('delegates buyGood to game.buyGood', () => {
      const { result } = renderHook(() => useTradeActions(), { wrapper });
      result.current.buyGood('electronics', 5);
      expect(mockGame.buyGood).toHaveBeenCalledWith('electronics', 5);
    });

    it('delegates the trade checks and cargo getters to game', () => {
      const { result } = renderHook(() => useTradeActions(), { wrapper });
      result.current.validateBuy('ore', 3);
      result.current.getMaxBuyQuantity('ore');
      result.current.validateSell(1, 2);
      result.current.getCargoUsed();
      result.current.getCargoRemaining();
      expect(mockGame.validateBuy).toHaveBeenCalledWith('ore', 3);
      expect(mockGame.getMaxBuyQuantity).toHaveBeenCalledWith('ore');
      expect(mockGame.validateSell).toHaveBeenCalledWith(1, 2);
      expect(mockGame.getCargoUsed).toHaveBeenCalled();
      expect(mockGame.getCargoRemaining).toHaveBeenCalled();
    });

    it('delegates sellGood to game.sellGood', () => {
      const { result } = renderHook(() => useTradeActions(), { wrapper });
      result.current.sellGood(0, 3);
      expect(mockGame.sellGood).toHaveBeenCalledWith(0, 3);
    });

    it('delegates fenceGood to game.fenceGood', () => {
      const { result } = renderHook(() => useTradeActions(), { wrapper });
      result.current.fenceGood(0, 5);
      expect(mockGame.fenceGood).toHaveBeenCalledWith(0, 5);
    });

    it('delegates getFenceQuote to game.getFenceQuote', () => {
      const { result } = renderHook(() => useTradeActions(), { wrapper });
      result.current.getFenceQuote(1, 4);
      expect(mockGame.getFenceQuote).toHaveBeenCalledWith(1, 4);
    });

    it('delegates getCurrentSystemPrices to game', () => {
      const { result } = renderHook(() => useTradeActions(), { wrapper });
      result.current.getCurrentSystemPrices();
      expect(mockGame.getCurrentSystemPrices).toHaveBeenCalled();
    });

    it('delegates recordVisitedPrices to game', () => {
      const { result } = renderHook(() => useTradeActions(), { wrapper });
      result.current.recordVisitedPrices();
      expect(mockGame.recordVisitedPrices).toHaveBeenCalled();
    });

    it('delegates calculateTradeWithholding to game', () => {
      const { result } = renderHook(() => useTradeActions(), { wrapper });
      result.current.calculateTradeWithholding(500);
      expect(mockGame.calculateTradeWithholding).toHaveBeenCalledWith(500);
    });

    it('delegates dismissRestrictedHint to game.setPreference', () => {
      const { result } = renderHook(() => useTradeActions(), { wrapper });
      result.current.dismissRestrictedHint();
      expect(mockGame.setPreference).toHaveBeenCalledWith(
        'restrictedExplained',
        true
      );
    });
  });

  describe('useNavigationActions', () => {
    const EXPECTED_METHODS = ['executeJump'];

    it('returns exactly the expected methods', () => {
      const { result } = renderHook(() => useNavigationActions(), { wrapper });
      expect(Object.keys(result.current).sort()).toEqual(EXPECTED_METHODS);
    });

    it('delegates executeJump to game.executeJump', async () => {
      const { result } = renderHook(() => useNavigationActions(), { wrapper });
      await result.current.executeJump(42);
      expect(mockGame.executeJump).toHaveBeenCalledWith(42);
    });
  });

  describe('useShipActions', () => {
    const EXPECTED_METHODS = [
      'applyEmergencyPatch',
      'cannibalizeSystem',
      'getCannibalizePlan',
      'getFuelPrice',
      'getHiddenCargoCapacity',
      'getHiddenCargoRemaining',
      'getRepairAllCost',
      'getRepairCost',
      'jettisonCargo',
      'moveToHiddenCargo',
      'moveToRegularCargo',
      'purchaseUpgrade',
      'refuel',
      'repair',
      'repairAll',
      'validateCannibalize',
      'validateEmergencyPatch',
      'validateMoveToHidden',
      'validateMoveToRegular',
      'validateRefuel',
      'validateRepair',
      'validateRepairAll',
      'validateUpgradePurchase',
    ];

    it('returns exactly the expected methods', () => {
      const { result } = renderHook(() => useShipActions(), { wrapper });
      expect(Object.keys(result.current).sort()).toEqual(EXPECTED_METHODS);
    });

    it('delegates refuel to game.refuel', () => {
      const { result } = renderHook(() => useShipActions(), { wrapper });
      result.current.refuel(20, 0.1);
      expect(mockGame.refuel).toHaveBeenCalledWith(20, 0.1);
    });

    it('delegates the repair checks to game', () => {
      const { result } = renderHook(() => useShipActions(), { wrapper });
      result.current.validateRepair('hull', 30, 0.05);
      result.current.validateRepairAll(0.05);
      result.current.validateEmergencyPatch('engine', 0.05);
      expect(mockGame.validateRepair).toHaveBeenCalledWith('hull', 30, 0.05);
      expect(mockGame.validateRepairAll).toHaveBeenCalledWith(0.05);
      expect(mockGame.validateEmergencyPatch).toHaveBeenCalledWith(
        'engine',
        0.05
      );
    });

    it('delegates the hidden cargo checks and getters to game', () => {
      const { result } = renderHook(() => useShipActions(), { wrapper });
      result.current.validateMoveToHidden(0, 4);
      result.current.validateMoveToRegular(1, 2);
      result.current.getHiddenCargoCapacity();
      result.current.getHiddenCargoRemaining();
      expect(mockGame.validateMoveToHidden).toHaveBeenCalledWith(0, 4);
      expect(mockGame.validateMoveToRegular).toHaveBeenCalledWith(1, 2);
      expect(mockGame.getHiddenCargoCapacity).toHaveBeenCalled();
      expect(mockGame.getHiddenCargoRemaining).toHaveBeenCalled();
    });

    it('delegates the cannibalize plan and check to game', () => {
      const { result } = renderHook(() => useShipActions(), { wrapper });
      const donations = [{ system: 'engine', amount: 5 }];
      result.current.getCannibalizePlan('hull');
      result.current.validateCannibalize('hull', donations);
      expect(mockGame.getCannibalizePlan).toHaveBeenCalledWith('hull');
      expect(mockGame.validateCannibalize).toHaveBeenCalledWith(
        'hull',
        donations
      );
    });

    it('delegates repair to game.repairShipSystem', () => {
      const { result } = renderHook(() => useShipActions(), { wrapper });
      result.current.repair('hull', 30, 0.05);
      expect(mockGame.repairShipSystem).toHaveBeenCalledWith('hull', 30, 0.05);
    });

    it('delegates applyEmergencyPatch to game', () => {
      const { result } = renderHook(() => useShipActions(), { wrapper });
      result.current.applyEmergencyPatch('engine', 0.1);
      expect(mockGame.applyEmergencyPatch).toHaveBeenCalledWith('engine', 0.1);
    });

    it('delegates cannibalizeSystem to game', () => {
      const { result } = renderHook(() => useShipActions(), { wrapper });
      const donations = [{ system: 'engine', amount: 10 }];
      result.current.cannibalizeSystem('hull', donations);
      expect(mockGame.cannibalizeSystem).toHaveBeenCalledWith(
        'hull',
        donations
      );
    });

    it('delegates purchaseUpgrade to game', () => {
      const { result } = renderHook(() => useShipActions(), { wrapper });
      result.current.purchaseUpgrade('cargo_expansion');
      expect(mockGame.purchaseUpgrade).toHaveBeenCalledWith('cargo_expansion');
    });

    it('delegates moveToHiddenCargo to game', () => {
      const { result } = renderHook(() => useShipActions(), { wrapper });
      result.current.moveToHiddenCargo('contraband', 5);
      expect(mockGame.moveToHiddenCargo).toHaveBeenCalledWith('contraband', 5);
    });

    it('delegates moveToRegularCargo to game', () => {
      const { result } = renderHook(() => useShipActions(), { wrapper });
      result.current.moveToRegularCargo('contraband', 3);
      expect(mockGame.moveToRegularCargo).toHaveBeenCalledWith('contraband', 3);
    });

    it('delegates validateRefuel to game', () => {
      const { result } = renderHook(() => useShipActions(), { wrapper });
      result.current.validateRefuel(50, 20, 1000, 10);
      expect(mockGame.validateRefuel).toHaveBeenCalledWith(50, 20, 1000, 10);
    });

    it('delegates getFuelPrice to game', () => {
      const { result } = renderHook(() => useShipActions(), { wrapper });
      result.current.getFuelPrice(7);
      expect(mockGame.getFuelPrice).toHaveBeenCalledWith(7);
    });
  });

  describe('useNPCActions', () => {
    const EXPECTED_METHODS = [
      'applyFreeRepair',
      'canGetFreeRepair',
      'getBestServiceDiscount',
      'getIntelligenceCost',
      'getNPCsHere',
      'getPostCreditsNPCs',
      'getRumorCost',
      'purchaseIntelligence',
      'purchaseRumor',
      'validateIntelligencePurchase',
      'validateRumorPurchase',
    ];

    it('returns exactly the expected methods', () => {
      const { result } = renderHook(() => useNPCActions(), { wrapper });
      expect(Object.keys(result.current).sort()).toEqual(EXPECTED_METHODS);
    });

    it('delegates canGetFreeRepair to game', () => {
      const { result } = renderHook(() => useNPCActions(), { wrapper });
      result.current.canGetFreeRepair('npc_01');
      expect(mockGame.canGetFreeRepair).toHaveBeenCalledWith('npc_01');
    });

    it('delegates applyFreeRepair to game', () => {
      const { result } = renderHook(() => useNPCActions(), { wrapper });
      result.current.applyFreeRepair('npc_01', 25);
      expect(mockGame.applyFreeRepair).toHaveBeenCalledWith('npc_01', 25);
    });

    it('delegates getBestServiceDiscount to game', () => {
      const { result } = renderHook(() => useNPCActions(), { wrapper });
      result.current.getBestServiceDiscount('repair');
      expect(mockGame.getBestServiceDiscount).toHaveBeenCalledWith('repair');
    });

    it('delegates getNPCsHere to game', () => {
      const { result } = renderHook(() => useNPCActions(), { wrapper });
      result.current.getNPCsHere();
      expect(mockGame.getNPCsHere).toHaveBeenCalledWith();
    });

    it('delegates getPostCreditsNPCs to game', () => {
      const { result } = renderHook(() => useNPCActions(), { wrapper });
      result.current.getPostCreditsNPCs();
      expect(mockGame.getPostCreditsNPCs).toHaveBeenCalledWith();
    });

    it('delegates purchaseIntelligence to game', () => {
      const { result } = renderHook(() => useNPCActions(), { wrapper });
      result.current.purchaseIntelligence(5, 0.1);
      expect(mockGame.purchaseIntelligence).toHaveBeenCalledWith(5, 0.1);
    });

    it('delegates the intelligence price and check to game', () => {
      const { result } = renderHook(() => useNPCActions(), { wrapper });
      result.current.getIntelligenceCost(5, 0.1);
      result.current.validateIntelligencePurchase(5, 0.1);
      expect(mockGame.getIntelligenceCost).toHaveBeenCalledWith(5, 0.1);
      expect(mockGame.validateIntelligencePurchase).toHaveBeenCalledWith(
        5,
        0.1
      );
    });

    it('delegates the rumor purchase and its check to game', () => {
      const { result } = renderHook(() => useNPCActions(), { wrapper });
      result.current.getRumorCost(0.1);
      result.current.validateRumorPurchase(0.1);
      result.current.purchaseRumor(0.1);
      expect(mockGame.getRumorCost).toHaveBeenCalledWith(0.1);
      expect(mockGame.validateRumorPurchase).toHaveBeenCalledWith(0.1);
      expect(mockGame.purchaseRumor).toHaveBeenCalledWith(0.1);
    });
  });

  describe('useMissionActions', () => {
    const EXPECTED_METHODS = [
      'abandonMission',
      'acceptMission',
      'completeMission',
      'dismissMissionFailureNotice',
      'getActiveMissions',
      'getCompletableMissions',
      'refreshMissionBoard',
      'validateAcceptMission',
    ];

    it('returns exactly the expected methods', () => {
      const { result } = renderHook(() => useMissionActions(), { wrapper });
      expect(Object.keys(result.current).sort()).toEqual(EXPECTED_METHODS);
    });

    it('delegates acceptMission to game', () => {
      const { result } = renderHook(() => useMissionActions(), { wrapper });
      const mission = { id: 'm1', type: 'delivery' };
      result.current.acceptMission(mission);
      expect(mockGame.acceptMission).toHaveBeenCalledWith(mission);
    });

    it('delegates completeMission to game', () => {
      const { result } = renderHook(() => useMissionActions(), { wrapper });
      result.current.completeMission('m1');
      expect(mockGame.completeMission).toHaveBeenCalledWith('m1');
    });

    it('delegates abandonMission to game', () => {
      const { result } = renderHook(() => useMissionActions(), { wrapper });
      result.current.abandonMission('m1');
      expect(mockGame.abandonMission).toHaveBeenCalledWith('m1');
    });

    it('delegates refreshMissionBoard to game', () => {
      const { result } = renderHook(() => useMissionActions(), { wrapper });
      result.current.refreshMissionBoard();
      expect(mockGame.refreshMissionBoard).toHaveBeenCalled();
    });

    it('delegates getActiveMissions to game', () => {
      const { result } = renderHook(() => useMissionActions(), { wrapper });
      result.current.getActiveMissions();
      expect(mockGame.getActiveMissions).toHaveBeenCalled();
    });

    it('delegates getCompletableMissions to game', () => {
      const { result } = renderHook(() => useMissionActions(), { wrapper });
      result.current.getCompletableMissions();
      expect(mockGame.getCompletableMissions).toHaveBeenCalled();
    });

    it('delegates dismissMissionFailureNotice to game', () => {
      const { result } = renderHook(() => useMissionActions(), { wrapper });
      result.current.dismissMissionFailureNotice('m1');
      expect(mockGame.dismissMissionFailureNotice).toHaveBeenCalledWith('m1');
    });
  });

  describe('useQuestActions', () => {
    const EXPECTED_METHODS = [
      'advanceQuest',
      'canStartQuestStage',
      'checkQuestObjectives',
      'getEpilogueData',
      'getEpilogueStats',
      'getNarrativeFlags',
      'getQuestStage',
      'getQuestState',
      'isQuestComplete',
    ];

    it('returns exactly the expected methods', () => {
      const { result } = renderHook(() => useQuestActions(), { wrapper });
      expect(Object.keys(result.current).sort()).toEqual(EXPECTED_METHODS);
    });

    it('delegates getQuestStage to game', () => {
      const { result } = renderHook(() => useQuestActions(), { wrapper });
      result.current.getQuestStage('q1');
      expect(mockGame.getQuestStage).toHaveBeenCalledWith('q1');
    });

    it('delegates advanceQuest to game', () => {
      const { result } = renderHook(() => useQuestActions(), { wrapper });
      result.current.advanceQuest('q1');
      expect(mockGame.advanceQuest).toHaveBeenCalledWith('q1');
    });

    it('delegates isQuestComplete to game', () => {
      const { result } = renderHook(() => useQuestActions(), { wrapper });
      result.current.isQuestComplete('q1');
      expect(mockGame.isQuestComplete).toHaveBeenCalledWith('q1');
    });

    it('delegates getQuestState to game', () => {
      const { result } = renderHook(() => useQuestActions(), { wrapper });
      result.current.getQuestState('q1');
      expect(mockGame.getQuestState).toHaveBeenCalledWith('q1');
    });

    it('delegates canStartQuestStage to game', () => {
      const { result } = renderHook(() => useQuestActions(), { wrapper });
      result.current.canStartQuestStage('q1', 2);
      expect(mockGame.canStartQuestStage).toHaveBeenCalledWith('q1', 2);
    });

    it('delegates checkQuestObjectives to game', () => {
      const { result } = renderHook(() => useQuestActions(), { wrapper });
      result.current.checkQuestObjectives('q1');
      expect(mockGame.checkQuestObjectives).toHaveBeenCalledWith('q1');
    });

    it('delegates getNarrativeFlags to game', () => {
      const { result } = renderHook(() => useQuestActions(), { wrapper });
      result.current.getNarrativeFlags();
      expect(mockGame.getNarrativeFlags).toHaveBeenCalled();
    });

    it('delegates getEpilogueData to game', () => {
      const { result } = renderHook(() => useQuestActions(), { wrapper });
      result.current.getEpilogueData();
      expect(mockGame.getEpilogueData).toHaveBeenCalled();
    });

    it('delegates getEpilogueStats to game', () => {
      const { result } = renderHook(() => useQuestActions(), { wrapper });
      result.current.getEpilogueStats();
      expect(mockGame.getEpilogueStats).toHaveBeenCalled();
    });
  });

  describe('useDebtActions', () => {
    const EXPECTED_METHODS = [
      'borrowFromCole',
      'getDebtInfo',
      'getDebtPaymentFee',
      'makeDebtPayment',
      'quoteDebtPayment',
      'validateDebtPayment',
    ];

    it('returns exactly the expected methods', () => {
      const { result } = renderHook(() => useDebtActions(), { wrapper });
      expect(Object.keys(result.current).sort()).toEqual(EXPECTED_METHODS);
    });

    it('delegates getDebtInfo to game', () => {
      const { result } = renderHook(() => useDebtActions(), { wrapper });
      result.current.getDebtInfo();
      expect(mockGame.getDebtInfo).toHaveBeenCalled();
    });

    it('delegates borrowFromCole to game', () => {
      const { result } = renderHook(() => useDebtActions(), { wrapper });
      result.current.borrowFromCole(1000);
      expect(mockGame.borrowFromCole).toHaveBeenCalledWith(1000);
    });

    it('delegates makeDebtPayment to game', () => {
      const { result } = renderHook(() => useDebtActions(), { wrapper });
      result.current.makeDebtPayment(500);
      expect(mockGame.makeDebtPayment).toHaveBeenCalledWith(500);
    });
  });

  describe('useGameAction backward compatibility', () => {
    it('returns all methods from domain hooks plus remaining actions', () => {
      const { result } = renderHook(() => useGameAction(), { wrapper });
      const keys = Object.keys(result.current).sort();

      const ALL_EXPECTED = [
        'abandonMission',
        'acceptMission',
        'advanceQuest',
        'applyEmergencyPatch',
        'applyFreeRepair',
        'borrowFromCole',
        'buyGood',
        'calculateTradeWithholding',
        'canGetFreeRepair',
        'canStartQuestStage',
        'cannibalizeSystem',
        'checkQuestObjectives',
        'completeMission',
        'dismissMissionFailureNotice',
        'dismissRestrictedHint',
        'dock',
        'executeJump',
        'fenceGood',
        'getActiveMissions',
        'getBestServiceDiscount',
        'getCannibalizePlan',
        'getCargoRemaining',
        'getCargoUsed',
        'getCompletableMissions',
        'getCurrentSystemPrices',
        'getDebtInfo',
        'getDebtPaymentFee',
        'getEpilogueData',
        'getEpilogueStats',
        'getFenceQuote',
        'getFuelPrice',
        'getHiddenCargoCapacity',
        'getHiddenCargoRemaining',
        'getIntelligenceCost',
        'getMaxBuyQuantity',
        'getNPCsHere',
        'getNarrativeFlags',
        'getPostCreditsNPCs',
        'getQuestStage',
        'getQuestState',
        'getRepairAllCost',
        'getRepairCost',
        'getRumorCost',
        'getStackSalePrice',
        'isQuestComplete',
        'jettisonCargo',
        'makeDebtPayment',
        'moveToHiddenCargo',
        'moveToRegularCargo',
        'purchaseIntelligence',
        'purchaseRumor',
        'purchaseUpgrade',
        'quoteDebtPayment',
        'recordVisitedPrices',
        'refreshMissionBoard',
        'refuel',
        'repair',
        'repairAll',
        'sellGood',
        'undock',
        'updateCredits',
        'validateAcceptMission',
        'validateBuy',
        'validateCannibalize',
        'validateDebtPayment',
        'validateEmergencyPatch',
        'validateIntelligencePurchase',
        'validateMoveToHidden',
        'validateMoveToRegular',
        'validateRefuel',
        'validateRepair',
        'validateRepairAll',
        'validateRumorPurchase',
        'validateSell',
        'validateUpgradePurchase',
      ];

      expect(keys).toEqual(ALL_EXPECTED);
    });

    it('delegates remaining actions correctly', () => {
      const { result } = renderHook(() => useGameAction(), { wrapper });

      result.current.dock();
      expect(mockGame.dock).toHaveBeenCalled();

      result.current.undock();
      expect(mockGame.undock).toHaveBeenCalled();

      result.current.updateCredits(5000);
      expect(mockGame.updateCredits).toHaveBeenCalledWith(5000);
    });
  });
});
