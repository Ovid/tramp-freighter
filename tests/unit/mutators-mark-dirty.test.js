/**
 * A GameCoordinator method that changes saved state marks the save dirty.
 *
 * The methods are found by reflection, so a new one can't slip past: each
 * must be in CALLS, exempted with a reason in EXEMPT, or be a read
 * (READ_PREFIX or READS), or the classification test fails. Methods named
 * with a leading underscore are private and left out. A call must change
 * saved state, or it proves nothing; reads must change nothing.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ALPHA_CENTAURI_SYSTEM_ID } from '@game/constants/game.js';
import { COLE_DEBT_CONFIG } from '@game/constants/npcs.js';
import { GameCoordinator } from '@game/state/game-coordinator.js';
import {
  createRealGame,
  placeAtNPC,
  showNarrative,
  acceptJob,
} from '../test-utils.js';

// The capital keeps cannibalizeSystem from passing as a can* check
const READ_PREFIX =
  /^(get|is|has|can|validate|calculate|find|count|preview|quote|list|require)(?=[A-Z])/;

/** Reads not named like one */
const READS = [
  'assertGameLoaded',
  'buildEncounter',
  'checkDistressCall',
  'checkQuestObjectives',
];

/** Method name -> why it needn't mark the save dirty */
const EXEMPT = {
  setJumpAnimator: 'wires the renderer; not saved state',
  subscribe: 'event bus, not saved state',
  unsubscribe: 'event bus, not saved state',
  emit: 'event bus, not saved state',
  reportUnexpectedError: 'shows a notice; not saved state',
  saveGame: 'writes the save itself',
  markDirty: 'is the mark',
  flushSave: 'writes the save itself',
  suspendSaves: 'stops saving on purpose',
  discardRejectedSave: 'deletes the kept copy of a refused save, not the game',
  loadGame: 'replaces state from the save',
  initNewGame: 'replaces the whole state; new-game flow saves it',
  restoreState: 'replaces state from the save',
  applyQuirkModifiers: 'pure calculation',
  assignShipQuirks: 'returns quirk IDs; the caller stores them',
  registerQuest:
    'creates a stage-0 record as a game starts or loads; it holds no progress',
  registerEvent: 'event definitions live in memory, not the save',
  registerEvents: 'event definitions live in memory, not the save',
  completeJump:
    'only dispatches triggered events; what they change goes through methods tested here',
  startPavonisRun: 'emits a UI trigger; changes no saved state',
  setDialogueState: 'dialogue is reset on load, so it is not saved state',
  clearDialogueState: 'dialogue is reset on load, so it is not saved state',
  startDialogue: 'dialogue is reset on load, so it is not saved state',
  retellDialogue: 'dialogue is reset on load, so it is not saved state',
  selectDialogueChoice:
    "dialogue is reset on load; a choice's effects go through methods tested here",
  addToCargoArray: 'writes only the array it is given',
};

/** Saved-state sections a load throws away, so a change there needn't save */
const TRANSIENT = ['dialogue'];

/** @param {GameCoordinator} game */
function savedState(game) {
  const state = structuredClone(game.state);
  for (const key of TRANSIENT) delete state[key];
  return state;
}

const stack = (good, qty) => ({
  good,
  qty,
  buyPrice: 10,
  buySystem: 0,
  buyDate: 0,
});

/** A quest with nothing to meet, so it advances and pays out at once */
const TEST_QUEST = {
  id: 'mark_dirty_quest',
  name: 'Test',
  stages: [{ stage: 1, name: 'Only', rewards: { credits: 100 } }],
};

/**
 * Method name -> how to call it so it changes saved state. `setup` runs
 * before the snapshot, so only the call's own change is checked.
 *
 * @type {Record<string, {setup?: (game: GameCoordinator) => void, call: (game: GameCoordinator) => unknown}>}
 */
const CALLS = {
  addQuirk: {
    setup: (g) => {
      g.state.ship.quirks = [];
    },
    call: (g) => g.addQuirk('sticky_seal'),
  },
  removeQuirk: {
    setup: (g) => {
      g.state.ship.quirks = ['sticky_seal'];
    },
    call: (g) => g.removeQuirk('sticky_seal'),
  },
  addUpgrade: { call: (g) => g.addUpgrade('extended_tank') },
  removeUpgrade: {
    setup: (g) => g.addUpgrade('extended_tank'),
    call: (g) => g.removeUpgrade('extended_tank'),
  },
  updateCredits: { call: (g) => g.updateCredits(4321) },
  updateDebt: { call: (g) => g.updateDebt(4321) },
  updateFuel: { call: (g) => g.updateFuel(12) },
  updateCargo: { call: (g) => g.updateCargo([stack('grain', 3)]) },
  updateLocation: { call: (g) => g.updateLocation(1) },
  executeJump: {
    call: (g) => g.executeJump(g.navigationSystem.getConnectedSystems(0)[0]),
  },
  chooseGameMode: { call: (g) => g.chooseGameMode('hard') },
  acknowledgeShipLoss: {
    setup: (g) =>
      g.shipLossManager.loseShip(
        { system: 'hull', cause: 'jump' },
        g.shipLossManager.beginStep()
      ),
    call: (g) => g.acknowledgeShipLoss(),
  },
  setCredits: { call: (g) => g.setCredits(4321) },
  setDebt: { call: (g) => g.setDebt(4321) },
  setFuel: { call: (g) => g.setFuel(12) },
  updateTime: { call: (g) => g.updateTime(g.state.player.daysElapsed + 1) },
  updateCaptainName: { call: (g) => g.updateCaptainName('Reyes') },
  updateShipName: { call: (g) => g.updateShipName('Renamed') },
  updateShipCondition: { call: (g) => g.updateShipCondition(50, 60, 70) },
  updateMarketConditions: {
    call: (g) => g.updateMarketConditions(0, 'grain', 5),
  },
  applyMarketRecovery: {
    setup: (g) => g.updateMarketConditions(0, 'grain', 50),
    call: (g) => g.applyMarketRecovery(3),
  },
  incrementPriceKnowledgeStaleness: {
    call: (g) => g.incrementPriceKnowledgeStaleness(2),
  },
  recalculatePricesForKnownSystems: {
    setup: (g) => {
      g.state.player.daysElapsed += 7;
    },
    call: (g) => g.recalculatePricesForKnownSystems(),
  },
  updateActiveEvents: {
    call: (g) =>
      g.updateActiveEvents([
        { id: 'e1', type: 'festival', systemId: 1, startDay: 0, endDay: 9 },
      ]),
  },
  purchaseIntelligence: {
    setup: (g) => g.updateCredits(100000),
    call: (g) => g.purchaseIntelligence(1),
  },
  purchaseRumor: {
    setup: (g) => g.updateCredits(100000),
    call: (g) => g.purchaseRumor(),
  },
  resetNPCInteractions: {
    setup: (g) => g.recordNPCInteraction('cole_sol'),
    call: (g) => g.resetNPCInteractions('cole_sol'),
  },
  addNPCFlags: { call: (g) => g.addNPCFlags('cole_sol', ['test_flag']) },
  claimNPCRepGain: { call: (g) => g.claimNPCRepGain('cole_sol', 'test_key') },
  recordNPCInteraction: { call: (g) => g.recordNPCInteraction('cole_sol') },
  modifyRep: { call: (g) => g.modifyRep('chen_barnards', 5, 'test') },
  modifyRepRaw: { call: (g) => g.modifyRepRaw('chen_barnards', 5, 'test') },
  setNpcRep: { call: (g) => g.setNpcRep('chen_barnards', 42) },
  advanceQuest: {
    setup: (g) => g.registerQuest(TEST_QUEST),
    call: (g) => g.advanceQuest(TEST_QUEST.id),
  },
  claimStageRewards: {
    setup: (g) => {
      g.registerQuest(TEST_QUEST);
      g.advanceQuest(TEST_QUEST.id);
    },
    call: (g) => g.claimStageRewards(TEST_QUEST.id),
  },
  updateQuestData: {
    call: (g) => g.updateQuestData('tanaka', 'testKey', 1),
  },
  updatePriceKnowledge: {
    call: (g) => g.updatePriceKnowledge(1, { grain: 99 }, 0),
  },
  contributeSupply: {
    setup: (g) => {
      placeAtNPC(g, 'tanaka_barnards');
      g.setNarrativeFlag('tanaka_met');
      g.updateCargo([stack('electronics', 5)]);
    },
    call: (g) => g.contributeSupply(),
  },
  borrowFromCole: { call: (g) => g.borrowFromCole(COLE_DEBT_CONFIG.MIN_DRAW) },
  makeDebtPayment: {
    setup: (g) => g.updateCredits(100000),
    call: (g) => g.makeDebtPayment(1000),
  },
  applyTradeWithholding: { call: (g) => g.applyTradeWithholding(10000) },
  modifyColeRep: { call: (g) => g.modifyColeRep(5) },
  resolveColeFavor: {
    setup: (g) => {
      g.state.player.finance.pendingFavor = {
        mission: { id: 'cole_favor', type: 'delivery', title: 'Favor' },
        mandatory: false,
      };
    },
    call: (g) => g.resolveColeFavor('decline'),
  },
  checkAchievements: {
    setup: (g) => {
      g.state.stats.creditsEarned = 1e9;
    },
    call: (g) => g.checkAchievements(),
  },
  setPreference: { call: (g) => g.setPreference('reducedMotion', true) },
  startTutorial: { call: (g) => g.startTutorial() },
  skipTutorial: {
    setup: (g) => g.startTutorial(),
    call: (g) => g.skipTutorial(),
  },
  advanceTutorial: {
    setup: (g) => g.startTutorial(),
    call: (g) => g.advanceTutorial(),
  },
  reportFinanceOpened: {
    setup: (g) => g.setPreference('tutorialStep', 'finance'),
    call: (g) => g.reportFinanceOpened(),
  },
  reportSystemViewed: {
    setup: (g) => g.setPreference('tutorialStep', 'pick'),
    call: (g) => g.reportSystemViewed(ALPHA_CENTAURI_SYSTEM_ID),
  },
  takeTip: {
    setup: (g) => g.setNpcRep('cole_sol', 100),
    call: (g) => g.takeTip('cole_sol'),
  },
  requestLoan: {
    setup: (g) => {
      placeAtNPC(g, 'chen_barnards');
      g.setNpcRep('chen_barnards', 100);
    },
    call: (g) => g.requestLoan('chen_barnards'),
  },
  repayLoan: {
    setup: (g) => {
      placeAtNPC(g, 'chen_barnards');
      g.setNpcRep('chen_barnards', 100);
      g.requestLoan('chen_barnards');
    },
    call: (g) => g.repayLoan('chen_barnards'),
  },
  checkLoanDefaults: {
    setup: (g) => {
      placeAtNPC(g, 'chen_barnards');
      g.setNpcRep('chen_barnards', 100);
      g.requestLoan('chen_barnards');
      g.state.player.daysElapsed += 1000;
    },
    call: (g) => g.checkLoanDefaults(),
  },
  storeCargo: {
    setup: (g) => {
      placeAtNPC(g, 'kowalski_alpha_centauri');
      g.setNpcRep('kowalski_alpha_centauri', 100);
      g.updateCargo([stack('grain', 3)]);
    },
    call: (g) =>
      g.storeCargo('kowalski_alpha_centauri', [{ stackIndex: 0, qty: 3 }]),
  },
  retrieveCargo: {
    setup: (g) => {
      placeAtNPC(g, 'kowalski_alpha_centauri');
      g.setNpcRep('kowalski_alpha_centauri', 100);
      g.updateCargo([stack('grain', 3)]);
      g.storeCargo('kowalski_alpha_centauri', [{ stackIndex: 0, qty: 3 }]);
    },
    call: (g) =>
      g.retrieveCargo('kowalski_alpha_centauri', [{ stackIndex: 0, qty: 3 }]),
  },
  applyFreeRepair: {
    setup: (g) => {
      placeAtNPC(g, 'rodriguez_procyon');
      g.setNpcRep('rodriguez_procyon', 100);
      g.updateShipCondition(50, 100, 100);
    },
    call: (g) => g.applyFreeRepair('rodriguez_procyon', 10),
  },
  buyGood: {
    setup: (g) => g.updateCredits(100000),
    call: (g) => g.buyGood('grain', 1),
  },
  sellGood: {
    setup: (g) => g.updateCargo([stack('grain', 3)]),
    call: (g) => g.sellGood(0, 1),
  },
  fenceGood: {
    setup: (g) => {
      g.setFactionRep('outlaws', 100);
      g.updateCargo([{ ...stack('parts', 3), buySystem: 1 }]);
    },
    call: (g) => g.fenceGood(0, 1),
  },
  refuel: {
    setup: (g) => {
      g.updateCredits(100000);
      g.updateFuel(10);
    },
    call: (g) => g.refuel(5),
  },
  repairAll: {
    setup: (g) => {
      g.updateCredits(100000);
      g.updateShipCondition(50, 50, 50);
    },
    call: (g) => g.repairAll(),
  },
  repairShipSystem: {
    setup: (g) => {
      g.updateCredits(100000);
      g.updateShipCondition(50, 50, 50);
    },
    call: (g) => g.repairShipSystem('hull', 10),
  },
  applyEmergencyPatch: {
    setup: (g) => {
      g.updateCredits(0);
      g.updateShipCondition(5, 100, 100);
    },
    call: (g) => g.applyEmergencyPatch('hull'),
  },
  cannibalizeSystem: {
    setup: (g) => g.updateShipCondition(10, 80, 80),
    call: (g) =>
      g.cannibalizeSystem('hull', [{ system: 'engine', amount: 20 }]),
  },
  purchaseUpgrade: {
    setup: (g) => g.updateCredits(1000000),
    call: (g) => g.purchaseUpgrade('extended_tank'),
  },
  jettisonCargo: {
    setup: (g) => g.updateCargo([stack('grain', 3)]),
    call: (g) => g.jettisonCargo({ stackIndex: 0, qty: 1 }),
  },
  moveToHiddenCargo: {
    setup: (g) => {
      g.addUpgrade('smuggler_panels');
      g.updateCargo([stack('grain', 3)]);
    },
    call: (g) => g.moveToHiddenCargo(0, 1),
  },
  moveToRegularCargo: {
    setup: (g) => {
      g.addUpgrade('smuggler_panels');
      g.updateCargo([stack('grain', 3)]);
      g.moveToHiddenCargo(0, 1);
    },
    call: (g) => g.moveToRegularCargo(0, 1),
  },
  clearHiddenCargo: {
    setup: (g) => g.updateHiddenCargo([stack('grain', 1)]),
    call: (g) => g.clearHiddenCargo(),
  },
  updateHiddenCargo: {
    call: (g) => g.updateHiddenCargo([stack('grain', 1)]),
  },
  recordVisitedPrices: {
    setup: (g) => {
      g.state.world.priceKnowledge = {};
    },
    call: (g) => g.recordVisitedPrices(),
  },
  dock: { call: (g) => g.dock() },
  undock: { call: (g) => g.undock() },
  setKarma: { call: (g) => g.setKarma(42) },
  modifyKarma: { call: (g) => g.modifyKarma(5, 'test') },
  setFactionRep: { call: (g) => g.setFactionRep('civilians', 42) },
  modifyFactionRep: {
    call: (g) => g.modifyFactionRep('civilians', 5, 'test'),
  },
  removeRestrictedCargo: {
    setup: (g) => g.updateCargo([stack('parts', 3)]),
    call: (g) => g.removeRestrictedCargo(),
  },
  incrementDangerFlag: {
    call: (g) => g.incrementDangerFlag('piratesFought'),
  },
  startEncounter: {
    call: (g) =>
      g.startEncounter({
        type: 'distress_call',
        encounter: { id: 'd1', severity: 'moderate' },
      }),
  },
  abandonEncounter: {
    setup: (g) =>
      g.startEncounter({
        type: 'distress_call',
        encounter: { id: 'd1', severity: 'moderate' },
      }),
    call: (g) => g.abandonEncounter(),
  },
  chooseEncounterOption: {
    setup: (g) =>
      g.startEncounter({
        type: 'distress_call',
        encounter: { id: 'd1', severity: 'moderate' },
      }),
    call: (g) => g.chooseEncounterOption('ignore'),
  },
  acceptMission: {
    setup: (g) => g.refreshMissionBoard(),
    call: (g) => acceptJob(g, g.state.missions.board[0]),
  },
  completeMission: {
    setup: (g) => {
      g.state.missions.active = [
        {
          id: 'm1',
          type: 'delivery',
          title: 'Test',
          requirements: { destination: g.state.player.currentSystem },
          rewards: { credits: 100 },
        },
      ];
    },
    call: (g) => g.completeMission('m1'),
  },
  abandonMission: {
    setup: (g) => {
      g.refreshMissionBoard();
      acceptJob(g, g.state.missions.board[0]);
    },
    call: (g) => g.abandonMission(g.state.missions.active[0].id),
  },
  checkMissionDeadlines: {
    setup: (g) => {
      g.refreshMissionBoard();
      acceptJob(g, g.state.missions.board[0]);
      g.state.player.daysElapsed += 1000;
    },
    call: (g) => g.checkMissionDeadlines(),
  },
  removeCargoForMission: {
    setup: (g) => g.updateCargo([stack('grain', 3)]),
    call: (g) => g.removeCargoForMission('grain', 1),
  },
  refreshMissionBoard: { call: (g) => g.refreshMissionBoard() },
  failMissionsDueToCargoLoss: {
    setup: (g) => {
      g.state.missions.active = [
        {
          id: 'm1',
          type: 'delivery',
          title: 'Test',
          requirements: { destination: 1 },
          missionCargo: { good: 'grain', quantity: 3 },
          rewards: { credits: 100 },
          penalties: { failure: {} },
        },
      ];
    },
    call: (g) => g.failMissionsDueToCargoLoss(),
  },
  failKidnappedPassengerJob: {
    setup: (g) => {
      g.refreshMissionBoard();
      acceptJob(g, g.state.missions.board[0]);
    },
    call: (g) => g.failKidnappedPassengerJob(g.state.missions.active[0].id),
  },
  updatePassengerSatisfaction: {
    setup: (g) => {
      g.state.missions.active = [
        {
          id: 'p1',
          type: 'passenger',
          title: 'Test',
          requirements: { destination: 1 },
          passenger: {
            type: 'business',
            satisfaction: 80,
            satisfactionWeights: { speed: 1, comfort: 1, safety: 1 },
          },
          rewards: { credits: 100 },
        },
      ];
    },
    call: (g) => g.updatePassengerSatisfaction('delay'),
  },
  modifyAllPassengerSatisfaction: {
    setup: (g) => {
      g.state.missions.active = [
        {
          id: 'p1',
          type: 'passenger',
          title: 'Test',
          requirements: { destination: 1 },
          passenger: {
            type: 'business',
            satisfaction: 80,
            satisfactionWeights: { speed: 1, comfort: 1, safety: 1 },
          },
          rewards: { credits: 100 },
        },
      ];
    },
    call: (g) => g.modifyAllPassengerSatisfaction(-10),
  },
  dismissMissionFailureNotice: {
    setup: (g) => {
      g.state.missions.pendingFailureNotices = [
        { id: 'm1', title: 'Test', destination: null },
      ];
    },
    call: (g) => g.dismissMissionFailureNotice('m1'),
  },
  applyEncounterOutcome: {
    call: (g) =>
      g.applyEncounterOutcome({ costs: {}, rewards: { credits: 100 } }),
  },
  markEventFired: { call: (g) => g.markEventFired('test_event') },
  setEventCooldown: { call: (g) => g.setEventCooldown('test_event', 5) },
  setNarrativeFlag: { call: (g) => g.setNarrativeFlag('test_flag') },
  resolveNarrativeChoice: {
    // Queued in setup: queueing marks the save dirty too
    setup: (g) =>
      showNarrative(g, {
        id: 'test_event',
        category: 'narrative',
        content: {
          text: [],
          choices: [
            { text: 'OK', effects: { costs: {}, rewards: { credits: 100 } } },
          ],
        },
      }),
    call: (g) => {
      const step = g.getCurrentNarrative();
      return g.resolveNarrativeChoice(step, step.content.choices[0]);
    },
  },
  enterPostCredits: { call: (g) => g.enterPostCredits() },
  resumeGame: {
    setup: (g) => {
      g.state.stats.creditsEarned = 1e9;
    },
    call: (g) => g.resumeGame(),
  },
  markVictory: { call: (g) => g.markVictory() },
  devTeleport: { call: (g) => g.devTeleport(1) },
};

const NPC = 'chen_barnards';
const systemArg = () => [1];
const npcArg = () => [NPC];
const questArg = () => ['tanaka'];

/**
 * Read name -> its arguments: valid, though on a new game some calls stop at a
 * refusal. NPC is one the player has not met: a read must not create their record.
 *
 * @type {Record<string, (game: GameCoordinator) => unknown[]>}
 */
const READ_ARGS = {
  getQuirkDefinition: () => ['sticky_seal'],
  getUpgradeDefinition: () => ['extended_tank'],
  getRouteIndicator: () => [0, 1],
  getConnectedSystems: systemArg,
  previewJump: systemArg,
  getActiveEventForSystem: systemArg,
  getEventType: () => ['festival'],
  getIntelligenceCost: systemArg,
  validateIntelligencePurchase: systemArg,
  validateAndGetNPCData: npcArg,
  getRepTier: () => [50],
  getNPCState: npcArg,
  getNPCRep: npcArg,
  getQuestState: questArg,
  getQuestDefinition: questArg,
  getQuestStage: questArg,
  hasClaimedStageRewards: questArg,
  canStartQuestStage: () => ['tanaka', 1],
  canAdvanceQuest: questArg,
  getUnmetRequirements: () => ['tanaka', 1],
  checkQuestObjectives: questArg,
  validateDebtPayment: () => [100],
  quoteDebtPayment: () => [100],
  getDebtPaymentFee: () => [100],
  calculateTradeWithholding: () => [1000],
  getPreference: () => ['jumpWarningsEnabled'],
  canGetTip: npcArg,
  getServiceDiscount: () => [NPC, 'repair'],
  getBestServiceDiscount: () => ['repair'],
  canRequestFavor: () => [NPC, 'loan'],
  canGetFreeRepair: npcArg,
  validateBuy: () => ['grain', 1],
  getMaxBuyQuantity: () => ['grain'],
  validateSell: () => [0, 1],
  getFenceQuote: () => [0, 1],
  getStackSalePrice: (g) => [g.state.ship.cargo[0]],
  getFuelPrice: systemArg,
  validateRefuel: () => [5],
  getRepairCost: () => ['hull', 5, 50],
  validateRepair: () => ['hull', 5],
  validateEmergencyPatch: () => ['hull'],
  getCannibalizePlan: () => ['hull'],
  validateCannibalize: () => ['hull', [{ system: 'engine', amount: 5 }]],
  validateUpgradePurchase: () => ['extended_tank'],
  validateMoveToHidden: () => [0, 1],
  validateMoveToRegular: () => [0, 1],
  getDangerZone: systemArg,
  previewEncounterChances: systemArg,
  calculatePirateEncounterChance: systemArg,
  calculateInspectionChance: systemArg,
  getFactionRep: () => ['traders'],
  countRestrictedGoods: (g) => [g.state.ship.cargo, 'safe', 0],
  buildEncounter: () => ['pirate'],
  getCombatOdds: (g) => [g.buildEncounter('pirate').encounter],
  previewSalvageFit: () => [5, 1],
  previewTakenCosts: () => [{ credits: 100 }],
  previewColeFavorFailure: () => [false, 0],
  getHiddenCargoDiscoveryChance: systemArg,
  validateInspectionChoice: () => ['bribe'],
  validateCombatChoice: () => ['dump_cargo'],
  getSatisfactionTier: () => [50],
  validateDistressChoice: () => ['respond'],
  validateMechanicalFailureChoice: () => ['engine_failure', 'call_for_help'],
  validateAcceptMission: (g) => [g.refreshMissionBoard()[0].id],
  previewAbandonMission: (g) => {
    // Jobs from the board carry no NPC penalty
    g.state.missions.active = [
      {
        id: 'm1',
        type: 'delivery',
        title: 'Test',
        requirements: { destination: 1 },
        rewards: { credits: 100 },
        penalties: { failure: { rep: { [NPC]: -2 } } },
      },
    ];
    return ['m1'];
  },
  getBoardBanDaysRemaining: systemArg,
  getEventById: () => ['dock_sol_first'],
};

const METHODS = Object.getOwnPropertyNames(GameCoordinator.prototype).filter(
  (name) =>
    name !== 'constructor' &&
    !name.startsWith('_') &&
    typeof Object.getOwnPropertyDescriptor(GameCoordinator.prototype, name)
      ?.value === 'function'
);

/** @param {string} name */
const isRead = (name) => READ_PREFIX.test(name) || READS.includes(name);

function newGame() {
  return createRealGame({ seed: 'mark-dirty-rule' });
}

describe('GameCoordinator methods that change saved state mark the save dirty', () => {
  beforeEach(() => {
    vi.stubGlobal('localStorage', {
      getItem: vi.fn(() => null),
      setItem: vi.fn(),
      removeItem: vi.fn(),
      clear: vi.fn(),
    });
    vi.spyOn(console, 'log').mockImplementation(() => {});
    vi.spyOn(console, 'warn').mockImplementation(() => {});
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('classifies every method', () => {
    const unclassified = METHODS.filter(
      (name) => !isRead(name) && !(name in EXEMPT) && !(name in CALLS)
    );
    const stale = [...Object.keys(CALLS), ...Object.keys(EXEMPT)].filter(
      (name) => !METHODS.includes(name)
    );
    expect({ unclassified, stale }).toEqual({ unclassified: [], stale: [] });
  });

  it.each(Object.keys(CALLS))('%s', async (name) => {
    const game = newGame();
    CALLS[name].setup?.(game);
    const before = savedState(game);
    // Some managers hold a bound copy of game.markDirty, so watch where every
    // route ends
    const markDirty = vi
      .spyOn(game.saveLoadManager, 'markDirty')
      .mockImplementation(() => {});

    await CALLS[name].call(game);

    expect(savedState(game), 'the call changed no saved state').not.toEqual(
      before
    );
    expect(markDirty).toHaveBeenCalled();
  });

  it('gives every read that takes arguments some', () => {
    const without = METHODS.filter(
      (name) =>
        isRead(name) &&
        GameCoordinator.prototype[name].length > 0 &&
        !(name in READ_ARGS)
    );
    const stale = Object.keys(READ_ARGS).filter(
      (name) => !METHODS.includes(name) || !isRead(name)
    );
    expect({ without, stale }).toEqual({ without: [], stale: [] });
  });

  it.each(METHODS.filter(isRead))('%s changes no saved state', (name) => {
    const game = newGame();
    const args = READ_ARGS[name]?.(game) ?? [];
    const before = savedState(game);
    game[name](...args);
    expect(savedState(game)).toEqual(before);
  });
});
