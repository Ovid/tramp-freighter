/**
 * @fileoverview The one object the UI talks to. It builds the domain managers
 * and passes each call to the one that owns it, so game rules belong in the
 * managers.
 */

import { FACTION_CONFIG } from '@game/constants/danger.js';
import { INTELLIGENCE_CONFIG } from '@game/constants/economy.js';
import {
  DEFAULT_PREFERENCES,
  GAME_MODES,
  UNEXPECTED_ERROR_NOTICE_COOLDOWN_MS,
} from '@game/constants/game.js';
import { ENDGAME_CONFIG } from '@game/constants/narrative.js';
import { DANGER_EVENTS } from '@game/data/danger-events.js';
import { generateEpilogue, generateStats } from '@game/data/epilogue-data.js';
import { NARRATIVE_EVENTS } from '@game/data/narrative-events.js';
import { ALL_QUESTS } from '@game/data/quest-definitions.js';
import { EVENT_NAMES } from '@game/event-names.js';
import { NavigationSystem } from '@game/game-navigation.js';
import { inCooldown, now } from '@game/utils/clock.js';
import { devLog } from '@game/utils/dev-logger.js';
import { requireDevBuild } from '@game/utils/dev-mode.js';
import { refusal } from '@game/utils/refusal.js';
import { setCaptainName } from '@i18n/index.js';

import { EVENT_STATE_MAP } from './event-state-map.js';
import { liveFields } from './live-fields.js';
import { AchievementsManager } from './managers/achievements.js';
import { CombatManager } from './managers/combat.js';
import { DangerManager } from './managers/danger.js';
import { DebtManager } from './managers/debt.js';
import { DialogueManager } from './managers/dialogue.js';
import { DistressManager } from './managers/distress.js';
import { EncounterTriggerManager } from './managers/encounter-trigger.js';
import { EventEngineManager } from './managers/event-engine.js';
import { EventSystemManager } from './managers/event-system.js';
import { EventsManager } from './managers/events.js';
import { InfoBrokerManager } from './managers/info-broker.js';
import { InitializationManager } from './managers/initialization.js';
import { InspectionManager } from './managers/inspection.js';
import { MechanicalFailureManager } from './managers/mechanical-failure.js';
import { MissionManager } from './managers/mission.js';
import { NavigationManager } from './managers/navigation.js';
import { NegotiationManager } from './managers/negotiation.js';
import { NPCManager } from './managers/npc.js';
import { NPCFavorsManager } from './managers/npc-favors.js';
import { OutcomeManager } from './managers/outcome.js';
import { QuestManager } from './managers/quest-manager.js';
import { RefuelManager } from './managers/refuel.js';
import { RepairManager } from './managers/repair.js';
import { SaveLoadManager } from './managers/save-load.js';
import { ShipManager } from './managers/ship.js';
import { ShipLossManager } from './managers/ship-loss.js';
import { StateManager } from './managers/state.js';
import { TanakaManager } from './managers/tanaka.js';
import { TimeManager } from './managers/time.js';
import { TradingManager } from './managers/trading.js';
import { TutorialManager } from './managers/tutorial.js';
import { readOnlyView } from './read-only-view.js';
import { applyMigrations, findUnreadableSave } from './save-migrations.js';
import { addStateDefaults, resetNullNumbers } from './save-repairs.js';
import { checkSave } from './save-structure.js';

/** @typedef {import('@game/state/game-state').GameState} GameState */

/**
 * Each manager receives a capabilities object built here, never the coordinator
 * itself, so it reaches only the state and operations it is given. A method that
 * only passes its call on is documented on its manager.
 *
 * Two checks are made here, not in the managers. While the ship is not docked,
 * station actions and their validators are refused, startDialogue throws, and a
 * few reads, such as getMaxRefuel, come back as 0, null, or []. Other reads, such
 * as price quotes and getNPCsHere, are not checked, nor are quest steps,
 * emergency repairs, and a job board refresh. Methods that write state with no
 * game rule applied, such as setCredits and updateCargo, call requireDevBuild and
 * throw outside a development build. Game code reaches the managers' copies.
 */
export class GameCoordinator {
  /**
   * @param {import('@game/state/game-state').StarSystem[]} starData
   * @param {import('@game/state/game-state').Wormhole[]} wormholeData
   */
  constructor(starData, wormholeData) {
    this.starData = starData;
    this.wormholeData = wormholeData;
    // Built here, not passed in, so jumps use the same lanes as everything else
    this.navigationSystem = new NavigationSystem(starData, wormholeData);

    // Supplied by the star map once its scene exists; a jump with none
    // finishes as soon as its state is committed
    /** @type {import('@game/state/game-state').JumpAnimator|null} */
    this.jumpAnimator = null;
    this.jumping = false;

    /** @type {import('@game/state/game-state').GameState|null} */
    this.state = null;

    // Managers that read the whole state get this view, never the root, so a
    // write must go through the slice's owner, which emits and marks dirty.
    const readState = () => readOnlyView(this.state);
    // For reads made only during a game, where a missing state is a bug
    const requireView = () => readOnlyView(this.requireState());
    // The writable root, only for building a manager's own fields
    const root = () => this.requireState();

    this.lastUnexpectedErrorAt = -Infinity;

    // Capabilities are arrows that look their manager up when called, because
    // many are built later than the manager that uses them
    this.eventSystemManager = new EventSystemManager({
      onSubscriberError: () => this.reportUnexpectedError(),
    });
    // Every way a state is installed emits this, so messages never hold the
    // name of a game that is gone
    this.subscribe(EVENT_NAMES.CAPTAIN_NAME_CHANGED, setCaptainName);
    /** @type {StateManager} */
    this.stateManager = new StateManager({
      setPlayerCredits: (value) => {
        this.requireState().player.credits = value;
      },
      getPlayer: () => requireView().player,
      getShip: () => requireView().ship,
      getOwnState: () =>
        liveFields(root, {
          stats: 'stats',
          captainName: 'player.captainName',
        }),
      getState: readState,
      emit: (...args) => this.emit(...args),
      markDirty: () => this.markDirty(),
    });
    this.initializationManager = new InitializationManager({
      assignShipQuirks: (rng) => this.shipManager.assignShipQuirks(rng),
      starData: this.starData,
    });
    this.saveLoadManager = new SaveLoadManager({
      getState: readState,
      restoreState: (rawState) => this.restoreState(rawState),
      emit: (...args) => this.emit(...args),
    });
    /** @type {TradingManager} */
    this.tradingManager = new TradingManager({
      getOwnState: () =>
        liveFields(root, {
          priceKnowledge: 'world.priceKnowledge',
          marketConditions: 'world.marketConditions',
          currentSystemPrices: 'world.currentSystemPrices',
        }),
      getCredits: () => this.requireState().player.credits,
      getCurrentSystem: () => this.requireState().player.currentSystem,
      getShipCargo: () => this.requireState().ship.cargo,
      getCargoRemaining: () => this.shipManager.getCargoRemaining(),
      getDaysElapsed: () => this.requireState().player.daysElapsed,
      getDangerZone: (systemId) => this.dangerManager.getDangerZone(systemId),
      getFactionRep: (faction) => this.dangerManager.getFactionRep(faction),
      modifyFactionRep: (faction, amount, reason) =>
        this.dangerManager.modifyFactionRep(faction, amount, reason),
      getActiveEvents: () => this.eventsManager.getActiveEvents(),
      updateCredits: (value) => this.stateManager.updateCredits(value),
      updateCargo: (newCargo) => this.shipManager.updateCargo(newCargo),
      applyTradeWithholding: (liened) =>
        this.debtManager.applyWithholding(liened),
      getBestServiceDiscount: (serviceType) =>
        this.getBestServiceDiscount(serviceType),
      checkAchievements: () => this.achievementsManager.checkAchievements(),
      updateStats: (key, delta) => this.stateManager.updateStats(key, delta),
      markDirty: () => this.markDirty(),
      emit: (...args) => this.emit(...args),
      starData: this.starData,
    });
    /** @type {ShipManager} */
    this.shipManager = new ShipManager({
      getOwnState: () => this.requireState().ship,
      getActiveMissions: () => this.missionManager.getActiveMissions(),
      getCredits: () => this.requireState().player.credits,
      updateCredits: (value) => this.stateManager.updateCredits(value),
      markDirty: () => this.markDirty(),
      emit: (...args) => this.emit(...args),
    });
    this.npcManager = new NPCManager({
      getOwnState: () => this.requireState().npcs,
      getDaysElapsed: () => this.requireState().player.daysElapsed,
      getGameSeed: () => this.requireState().meta.seed,
      getShipQuirks: () => this.requireState().ship.quirks,
      getShipUpgrades: () => this.requireState().ship.upgrades,
      getCurrentSystem: () => this.requireState().player.currentSystem,
      getNarrativeFlags: () => this.eventEngineManager.getFlags(),
      checkAchievements: () => this.achievementsManager.checkAchievements(),
      markDirty: () => this.markDirty(),
      emit: (...args) => this.emit(...args),
    });
    this.npcFavorsManager = new NPCFavorsManager({
      getOwnState: () => this.requireState().npcs,
      getDaysElapsed: () => this.requireState().player.daysElapsed,
      getGameSeed: () => this.requireState().meta.seed,
      getCredits: () => this.requireState().player.credits,
      getShipCargo: () => this.requireState().ship.cargo,
      getCargoRemaining: () => this.shipManager.getCargoRemaining(),
      getNPCState: (npcId) => this.npcManager.getNPCState(npcId),
      getNPCRep: (npcId) => this.npcManager.getNPCRep(npcId),
      getRepTier: (rep) => this.npcManager.getRepTier(rep),
      notHereReason: (npcId) => this.npcManager.notHereReason(npcId),
      ensureNPCState: (npcId) => this.npcManager.ensureNPCState(npcId),
      modifyRepRaw: (npcId, amount, reason) =>
        this.npcManager.modifyRepRaw(npcId, amount, reason),
      recordInteraction: (npcId) => this.npcManager.recordInteraction(npcId),
      updateCredits: (value) => this.stateManager.updateCredits(value),
      updateCargo: (newCargo) => this.shipManager.updateCargo(newCargo),
      addToCargoArray: (cargoArray, sourceStack, qty) =>
        this.shipManager.addToCargoArray(cargoArray, sourceStack, qty),
      markDirty: () => this.markDirty(),
      starData: this.starData,
    });
    this.navigationManager = new NavigationManager({
      getOwnState: () =>
        liveFields(root, {
          currentSystem: 'player.currentSystem',
          visitedSystems: 'world.visitedSystems',
          pendingArrival: 'player.pendingArrival',
          docked: 'player.docked',
        }),
      hasOpenEncounter: () => this.dangerManager.getOpenEncounter() !== null,
      getDangerZone: (systemId) => this.dangerManager.getDangerZone(systemId),
      getBestServiceDiscount: (serviceType) =>
        this.getBestServiceDiscount(serviceType),
      chargeStationFee: (fee) => this.debtManager.chargeStationFee(fee),
      giveArrivalGift: (systemId) =>
        this.npcFavorsManager.giveOkonkwoGift(systemId),
      setCurrentSystemPrices: (prices) =>
        this.tradingManager.setCurrentSystemPrices(prices),
      getDaysElapsed: () => this.requireState().player.daysElapsed,
      getActiveEvents: () => this.eventsManager.getActiveEvents(),
      getMarketConditions: () => this.tradingManager.getMarketConditions(),
      updateStats: (key, delta) => this.stateManager.updateStats(key, delta),
      markDocked: (systemId) => this.eventEngineManager.markDocked(systemId),
      completeDock: (systemId) =>
        this.encounterTriggerManager.completeDock(systemId),
      getPriceKnowledge: () => this.tradingManager.getPriceKnowledge(),
      updatePriceKnowledge: (systemId, prices, lastVisit, source) =>
        this.tradingManager.updatePriceKnowledge(
          systemId,
          prices,
          lastVisit,
          source
        ),
      checkAchievements: () => this.achievementsManager.checkAchievements(),
      getShip: () => requireView().ship,
      calculateShipCapabilities: () => this.calculateShipCapabilities(),
      applyQuirkModifiers: (...args) => this.applyQuirkModifiers(...args),
      validateJump: (
        /** @type {Parameters<import('@game/game-navigation.js').NavigationSystem['validateJump']>} */ ...args
      ) => this.navigationSystem.validateJump(...args),
      updateFuel: (value) => this.shipManager.updateFuel(value),
      updateTime: (days) => this.timeManager.updateTime(days),
      updateShipCondition: (...args) =>
        this.shipManager.updateShipCondition(...args),
      withTimeChecksHeld: (work) =>
        this.encounterTriggerManager.withTimeChecksHeld(work),
      completeJump: (systemId) => this.completeJump(systemId),
      isShipLost: () => this.requireState().world.shipLoss !== null,
      beginLossStep: () => this.shipLossManager.beginStep(),
      loseShip: (...args) => this.shipLossManager.loseShip(...args),
      updatePassengerSatisfaction: (event) =>
        this.updatePassengerSatisfaction(event),
      markDirty: () => this.markDirty(),
      emit: (...args) => this.emit(...args),
      starData: this.starData,
    });
    this.refuelManager = new RefuelManager({
      getShipFuel: () => this.requireState().ship.fuel,
      getCredits: () => this.requireState().player.credits,
      getCurrentSystem: () => this.requireState().player.currentSystem,
      getFuelCapacity: () => this.shipManager.getFuelCapacity(),
      updateCredits: (value) => this.stateManager.updateCredits(value),
      updateFuel: (value) => this.shipManager.updateFuel(value),
      getBestServiceDiscount: (serviceType) =>
        this.getBestServiceDiscount(serviceType),
      markDirty: () => this.markDirty(),
      starData: this.starData,
    });
    this.repairManager = new RepairManager({
      getShipCondition: () => ({
        hull: this.requireState().ship.hull,
        engine: this.requireState().ship.engine,
        lifeSupport: this.requireState().ship.lifeSupport,
      }),
      getCredits: () => this.requireState().player.credits,
      getDaysElapsed: () => this.requireState().player.daysElapsed,
      recordFreeRepair: (npcId) => this.npcManager.recordFreeRepair(npcId),
      getNPCRep: (npcId) => this.npcManager.getNPCRep(npcId),
      getStoredNPCState: (npcId) => this.npcManager.getStoredNPCState(npcId),
      validateAndGetNPCData: (npcId) =>
        this.npcManager.validateAndGetNPCData(npcId),
      getRepTier: (rep) => this.npcManager.getRepTier(rep),
      notHereReason: (npcId) => this.npcManager.notHereReason(npcId),
      getBestServiceDiscount: (serviceType) =>
        this.getBestServiceDiscount(serviceType),
      updateCredits: (value) => this.stateManager.updateCredits(value),
      updateShipCondition: (hull, engine, lifeSupport) =>
        this.shipManager.updateShipCondition(hull, engine, lifeSupport),
      advanceTime: (newDays) => this._updateTimeWithChecksHeld(newDays),
      updatePassengerSatisfaction: (event) =>
        this.updatePassengerSatisfaction(event),
      markDirty: () => this.markDirty(),
    });
    // Each call reads the method when it is made, so a method replaced
    // later (a test spy) is the one called
    /** @type {import('./managers/dialogue.js').DialogueApi} */
    const dialogueApi = {
      addNPCFlags: (...args) => this.npcManager.addFlags(...args),
      advanceQuest: (...args) => this.advanceQuest(...args),
      canAdvanceQuest: (...args) => this.canAdvanceQuest(...args),
      canContributeSupply: (...args) => this.canContributeSupply(...args),
      canGetTip: (...args) => this.canGetTip(...args),
      canRequestFavor: (...args) => this.canRequestFavor(...args),
      canStartQuestStage: (...args) => this.canStartQuestStage(...args),
      checkQuestObjectives: (...args) => this.checkQuestObjectives(...args),
      claimNPCRepGain: (...args) => this.claimNPCRepGain(...args),
      claimStageRewards: (...args) => this.claimStageRewards(...args),
      clearDialogueState: (...args) => this.clearDialogueState(...args),
      contributeSupply: (...args) => this.contributeSupply(...args),
      getDialogueState: (...args) => this.getDialogueState(...args),
      getFactionRep: (...args) => this.getFactionRep(...args),
      getGameSeed: (...args) => this.getGameSeed(...args),
      getHeatTier: (...args) => this.getHeatTier(...args),
      getKarma: (...args) => this.getKarma(...args),
      getNarrativeFlags: (...args) => this.getNarrativeFlags(...args),
      getNPCState: (...args) => this.getNPCState(...args),
      getPlayer: (...args) => this.getPlayer(...args),
      getQuestDefinition: (...args) => this.getQuestDefinition(...args),
      getQuestStage: (...args) => this.getQuestStage(...args),
      getQuestState: (...args) => this.getQuestState(...args),
      getRepTier: (...args) => this.getRepTier(...args),
      getShip: (...args) => this.getShip(...args),
      takeTip: (...args) => this.takeTip(...args),
      getUnmetRequirements: (...args) => this.getUnmetRequirements(...args),
      getVisitedSystems: (...args) => this.getVisitedSystems(...args),
      hasClaimedStageRewards: (...args) => this.hasClaimedStageRewards(...args),
      modifyColeRep: (...args) => this.debtManager.modifyColeRep(...args),
      modifyRepRaw: (...args) => this.npcManager.modifyRepRaw(...args),
      recordNPCInteraction: (...args) => this.recordNPCInteraction(...args),
      repayLoan: (...args) => this.repayLoan(...args),
      reportUnexpectedError: (...args) => this.reportUnexpectedError(...args),
      requestLoan: (...args) => this.requestLoan(...args),
      retrieveCargo: (...args) => this.retrieveCargo(...args),
      setDialogueState: (...args) =>
        this.dialogueManager.setDialogueState(...args),
      startPavonisRun: (...args) => this.startPavonisRun(...args),
      storeCargo: (...args) => this.storeCargo(...args),
      updateQuestData: (...args) => this.questManager.updateQuestData(...args),
    };
    this.dialogueManager = new DialogueManager({
      getOwnState: () => this.requireState().dialogue,
      emit: (...args) => this.emit(...args),
      dialogueApi,
    });
    /** @type {EventsManager} */
    this.eventsManager = new EventsManager({
      getOwnState: () =>
        liveFields(root, { activeEvents: 'world.activeEvents' }),
      getPriceKnowledge: () => this.tradingManager.getPriceKnowledge(),
      getMarketConditions: () => this.tradingManager.getMarketConditions(),
      getGameSeed: () => this.requireState().meta.seed,
      markDirty: () => this.markDirty(),
      emit: (...args) => this.emit(...args),
      starData: this.starData,
      wormholeData: this.wormholeData,
    });
    this.timeManager = new TimeManager({
      getOwnState: () =>
        liveFields(root, { daysElapsed: 'player.daysElapsed' }),
      incrementPriceKnowledgeStaleness: (days) =>
        this.tradingManager.incrementPriceKnowledgeStaleness(days),
      cleanupOldIntelligence: () =>
        this.tradingManager.cleanupOldIntelligence(),
      applyMarketRecovery: (daysPassed) =>
        this.tradingManager.applyMarketRecovery(daysPassed),
      rollEconomicEvents: (day) => this.eventsManager.rollEvents(day),
      recalculatePricesForKnownSystems: () =>
        this.tradingManager.recalculatePricesForKnownSystems(),
      checkLoanDefaults: () => this.npcFavorsManager.checkLoanDefaults(),
      checkMissionDeadlines: () => this.missionManager.checkMissionDeadlines(),
      processDebtTick: () => this.debtManager.processTick(),
      announceActiveEvents: () => this.eventsManager.announceActiveEvents(),
      markDirty: () => this.markDirty(),
      emit: (...args) => this.emit(...args),
    });
    this.infoBrokerManager = new InfoBrokerManager({
      getState: requireView,
      getPriceKnowledge: () => this.tradingManager.getPriceKnowledge(),
      getCredits: () => this.requireState().player.credits,
      updateCredits: (value) => this.stateManager.updateCredits(value),
      updateStats: (key, delta) => this.stateManager.updateStats(key, delta),
      updatePriceKnowledge: (systemId, prices, lastVisit, source) =>
        this.tradingManager.updatePriceKnowledge(
          systemId,
          prices,
          lastVisit,
          source
        ),
      getActiveEvents: () => this.eventsManager.getActiveEvents(),
      getCurrentSystem: () => this.requireState().player.currentSystem,
      getShipQuirks: () => this.requireState().ship.quirks,
      getShipUpgrades: () => this.requireState().ship.upgrades,
      getBestServiceDiscount: (serviceType) =>
        this.getBestServiceDiscount(serviceType),
      markDirty: () => this.markDirty(),
      starData: this.starData,
      wormholeData: this.wormholeData,
      getNavigationSystem: () => this.navigationSystem,
    });
    /** @type {DangerManager} */
    this.dangerManager = new DangerManager({
      getKarma: () => this.requireState().player.karma,
      setKarma: (value) => {
        this.requireState().player.karma = value;
      },
      getOwnState: () =>
        liveFields(root, {
          factions: 'player.factions',
          dangerFlags: 'world.dangerFlags',
        }),
      getOpenEncounter: () => this.requireState().world.openEncounter,
      setOpenEncounter: (value) => {
        this.requireState().world.openEncounter = value;
      },
      resolveCombatChoice: (encounter, choice, phase) =>
        this.combatManager.resolveCombatChoice(encounter, choice, phase),
      validateCombatChoice: (choice) =>
        this.combatManager.validateCombatChoice(choice),
      getCombatHullDamage: () => this.combatManager.getCombatHullDamage(),
      resolveNegotiation: (encounter, choice) =>
        this.negotiationManager.resolveNegotiation(encounter, choice),
      resolveInspection: (choice) =>
        this.inspectionManager.resolveInspection(choice),
      resolveDistressCall: (call, choice) =>
        this.distressManager.resolveDistressCallEncounter(call, choice),
      resolveMechanicalFailure: (type, choice) =>
        this.mechanicalFailureManager.resolveMechanicalFailure(type, choice),
      applyEncounterOutcome: (outcome) => this.outcomeManager.apply(outcome),
      undoIfThrows: (work) => this._undoIfThrows(work),
      getShipCondition: () => this.shipManager.getShipCondition(),
      beginLossStep: () => this.shipLossManager.beginStep(),
      loseShip: (...args) => this.shipLossManager.loseShip(...args),
      getCurrentSystem: () => this.requireState().player.currentSystem,
      getShipCargo: () => this.requireState().ship.cargo,
      updateStats: (key, delta) => this.stateManager.updateStats(key, delta),
      updateCargo: (newCargo) => this.shipManager.updateCargo(newCargo),
      checkAchievements: () => this.achievementsManager.checkAchievements(),
      markDirty: () => this.markDirty(),
      emit: (...args) => this.emit(...args),
      starData: this.starData,
    });
    this.combatManager = new CombatManager({
      getDaysElapsed: () => this.requireState().player.daysElapsed,
      getGameSeed: () => this.requireState().meta.seed,
      getCurrentSystem: () => this.requireState().player.currentSystem,
      getShipQuirks: () => this.requireState().ship.quirks,
      getShipUpgrades: () => this.requireState().ship.upgrades,
      getShipEngine: () => this.requireState().ship.engine,
      getKarma: () => this.dangerManager.getKarma(),
      getShipCargo: () => this.requireState().ship.cargo,
      incrementDangerFlag: (flagName) =>
        this.dangerManager.incrementDangerFlag(flagName),
    });
    this.negotiationManager = new NegotiationManager({
      getDaysElapsed: () => this.requireState().player.daysElapsed,
      getGameSeed: () => this.requireState().meta.seed,
      getCurrentSystem: () => this.requireState().player.currentSystem,
      getKarma: () => this.dangerManager.getKarma(),
      getShipCargo: () => this.requireState().ship.cargo,
      getCredits: () => this.requireState().player.credits,
      getActiveMissions: () => this.missionManager.getActiveMissions(),
      incrementDangerFlag: (flagName) =>
        this.dangerManager.incrementDangerFlag(flagName),
    });
    this.inspectionManager = new InspectionManager({
      getDaysElapsed: () => this.requireState().player.daysElapsed,
      getGameSeed: () => this.requireState().meta.seed,
      getCurrentSystem: () => this.requireState().player.currentSystem,
      getShipCargo: () => this.requireState().ship.cargo,
      getShipHiddenCargo: () => this.requireState().ship.hiddenCargo,
      getShipEngine: () => this.requireState().ship.engine,
      getShipQuirks: () => this.requireState().ship.quirks,
      getShipUpgrades: () => this.requireState().ship.upgrades,
      getCredits: () => this.requireState().player.credits,
      getDangerZone: (systemId) => this.dangerManager.getDangerZone(systemId),
      countRestrictedGoods: (cargo, zone, systemId) =>
        this.dangerManager.countRestrictedGoods(cargo, zone, systemId),
      incrementDangerFlag: (flagName) =>
        this.dangerManager.incrementDangerFlag(flagName),
    });
    this.distressManager = new DistressManager({
      getDaysElapsed: () => this.requireState().player.daysElapsed,
      getGameSeed: () => this.requireState().meta.seed,
      getCurrentSystem: () => this.requireState().player.currentSystem,
      getFuel: () => this.requireState().ship.fuel,
      getShipCondition: () => this.shipManager.getShipCondition(),
      incrementDangerFlag: (flagName) =>
        this.dangerManager.incrementDangerFlag(flagName),
    });
    this.mechanicalFailureManager = new MechanicalFailureManager({
      getDaysElapsed: () => this.requireState().player.daysElapsed,
      getGameSeed: () => this.requireState().meta.seed,
      getCurrentSystem: () => this.requireState().player.currentSystem,
      getShipCondition: () => ({
        hull: this.requireState().ship.hull,
        engine: this.requireState().ship.engine,
        lifeSupport: this.requireState().ship.lifeSupport,
      }),
      getCredits: () => this.requireState().player.credits,
      getShipQuirks: () => this.requireState().ship.quirks,
      getShipUpgrades: () => this.requireState().ship.upgrades,
      getKarma: () => this.dangerManager.getKarma(),
    });
    /** @type {MissionManager} */
    this.missionManager = new MissionManager({
      getOwnState: () => this.requireState().missions,
      getDaysElapsed: () => this.requireState().player.daysElapsed,
      getGameSeed: () => this.requireState().meta.seed,
      getCurrentSystem: () => this.requireState().player.currentSystem,
      getCredits: () => this.requireState().player.credits,
      getShipCargo: () => this.requireState().ship.cargo,
      getShipHiddenCargo: () => this.requireState().ship.hiddenCargo,
      updateCargo: (newCargo) => this.shipManager.updateCargo(newCargo),
      updateHiddenCargo: (newHidden) =>
        this.shipManager.updateHiddenCargo(newHidden),
      getCargoRemaining: () => this.shipManager.getCargoRemaining(),
      getDangerZone: (systemId) => this.dangerManager.getDangerZone(systemId),
      getFactionRep: (faction) => this.dangerManager.getFactionRep(faction),
      getFactions: () => this.dangerManager.getFactions(),
      getKarma: () => this.dangerManager.getKarma(),
      previewRepChange: (npcId, amount) =>
        this.npcManager.previewRepChange(npcId, amount),
      updateCredits: (value) => this.stateManager.updateCredits(value),
      applyTradeWithholding: (liened) =>
        this.debtManager.applyWithholding(liened),
      modifyFactionRep: (faction, amount, reason) =>
        this.dangerManager.modifyFactionRep(faction, amount, reason),
      modifyRep: (npcId, amount, reason) =>
        this.npcManager.modifyRep(npcId, amount, reason),
      modifyKarma: (amount, reason) =>
        this.dangerManager.modifyKarma(amount, reason),
      modifyColeRep: (delta) => this.debtManager.modifyColeRep(delta),
      applyColeFavorFailure: (mandatory) =>
        this.debtManager.applyFavorFailure(mandatory),
      previewColeFavorFailure: (mandatory) =>
        this.debtManager.previewFavorFailure(mandatory),
      removeCargoForMission: (goodType, qty) =>
        this.shipManager.removeCargoForMission(goodType, qty),
      updateStats: (key, delta) => this.stateManager.updateStats(key, delta),
      isTanakaQuestActive: () => this.tanakaManager.isTanakaQuestActive(),
      markDirty: () => this.markDirty(),
      emit: (...args) => this.emit(...args),
      starData: this.starData,
      wormholeData: this.wormholeData,
    });
    this.eventEngineManager = new EventEngineManager({
      getOwnState: () => this.requireState().world.narrativeEvents,
      getState: requireView,
      getDaysElapsed: () => this.requireState().player.daysElapsed,
      markDirty: () => this.markDirty(),
      emit: (...args) => this.emit(...args),
      starData: this.starData,
      wormholeData: this.wormholeData,
      applyEncounterOutcome: (outcome) => this.outcomeManager.apply(outcome),
    });
    this.questManager = new QuestManager({
      getOwnState: () => this.requireState().quests,
      getDaysElapsed: () => this.requireState().player.daysElapsed,
      getGameSeed: () => this.requireState().meta.seed,
      getCurrentSystem: () => this.requireState().player.currentSystem,
      getCredits: () => this.requireState().player.credits,
      getShipHull: () => this.requireState().ship.hull,
      getShipEngine: () => this.requireState().ship.engine,
      getNpcs: () => this.npcManager.getNpcs(),
      getDebt: () => this.debtManager.getDebt(),
      updateCredits: (value) => this.stateManager.updateCredits(value),
      modifyRepRaw: (npcId, amount, reason) =>
        this.npcManager.modifyRepRaw(npcId, amount, reason),
      modifyKarma: (amount, reason) =>
        this.dangerManager.modifyKarma(amount, reason),
      setShipEngine: (value) => {
        const { hull, lifeSupport } = this.requireState().ship;
        this.shipManager.updateShipCondition(hull, value, lifeSupport);
      },
      addShipUpgrade: (upgrade) => this.shipManager.addUpgrade(upgrade),
      updateStats: (key, delta) => this.stateManager.updateStats(key, delta),
      markDirty: () => this.markDirty(),
      emit: (...args) => this.emit(...args),
      subscribe: this.subscribe.bind(this),
      starData: this.starData,
    });
    this.tanakaManager = new TanakaManager({
      getQuestState: (questId) => this.questManager.getQuestState(questId),
      getQuestDefinition: (questId) =>
        this.questManager.getQuestDefinition(questId),
      checkObjectivesComplete: (questId) =>
        this.questManager.checkObjectivesComplete(questId),
      hasClaimedStageRewards: (questId) =>
        this.questManager.hasClaimedStageRewards(questId),
      getUnmetRequirements: (questId, stage) =>
        this.questManager.getUnmetRequirements(questId, stage),
      getDaysElapsed: () => this.requireState().player.daysElapsed,
      getCurrentSystem: () => this.requireState().player.currentSystem,
      getShipCargo: () => this.requireState().ship.cargo,
      getNarrativeFlags: () => this.eventEngineManager.getFlags(),
      isVictory: () => Boolean(this.requireState().meta?.victory),
      updateQuestData: (...args) => this.questManager.updateQuestData(...args),
      modifyRepRaw: (npcId, amount, reason) =>
        this.npcManager.modifyRepRaw(npcId, amount, reason),
      removeCargoForMission: (goodType, qty) =>
        this.shipManager.removeCargoForMission(goodType, qty),
      starData: this.starData,
    });
    this.encounterTriggerManager = new EncounterTriggerManager({
      getState: readState,
      reportUnexpectedError: () => this.reportUnexpectedError(),
      checkEvents: (eventType, context, rng) =>
        this.eventEngineManager.checkEvents(eventType, context, rng),
      getEventById: (id) => this.eventEngineManager.getEventById(id),
      queueNarrative: (event) => this.eventEngineManager.queueNarrative(event),
      calculatePirateEncounterChance: (systemId, gameState) =>
        this.dangerManager.calculatePirateEncounterChance(systemId, gameState),
      calculateInspectionChance: (systemId, gameState) =>
        this.dangerManager.calculateInspectionChance(systemId, gameState),
      getDangerZone: (systemId) => this.dangerManager.getDangerZone(systemId),
      checkMechanicalFailure: () =>
        this.mechanicalFailureManager.checkMechanicalFailure(),
      checkDistressCall: () => this.distressManager.checkDistressCall(),
      buildDistressCall: () => this.distressManager.buildDistressCall(),
      retargetColeFavor: () => this.debtManager.retargetPendingFavor(),
      canOfferColeFavor: () => this.canOfferColeFavor(),
      startEncounter: (data) => this.startEncounter(data),
      subscribe: this.subscribe.bind(this),
    });
    // Raw setters go to their managers, because the facade's copies are
    // dev-build only
    this.outcomeManager = new OutcomeManager({
      getPlayer: () => requireView().player,
      getShip: () => requireView().ship,
      updateFuel: (...args) => this.shipManager.updateFuel(...args),
      getFuelCapacity: () => this.getFuelCapacity(),
      updateShipCondition: (...args) =>
        this.shipManager.updateShipCondition(...args),
      updateCredits: (...args) => this.stateManager.updateCredits(...args),
      updateDebt: (...args) => this.debtManager.updateDebt(...args),
      updateCargo: (...args) => this.shipManager.updateCargo(...args),
      getCargoRemaining: () => this.getCargoRemaining(),
      getActiveMissions: () => this.missionManager.getActiveMissions(),
      clearHiddenCargo: () => this.shipManager.clearHiddenCargo(),
      removeRestrictedCargo: () => this.removeRestrictedCargo(),
      failMissionsDueToCargoLoss: () => this.failMissionsDueToCargoLoss(),
      advanceTime: (newDays) => this._updateTimeWithChecksHeld(newDays),
      failKidnappedPassengerJob: (...args) =>
        this.failKidnappedPassengerJob(...args),
      resolveColeFavor: (choice) => this.resolveColeFavor(choice),
      modifyFactionRep: (...args) => this.modifyFactionRep(...args),
      modifyKarma: (...args) => this.modifyKarma(...args),
      modifyAllPassengerSatisfaction: (...args) =>
        this.modifyAllPassengerSatisfaction(...args),
      updatePassengerSatisfaction: (event) =>
        this.updatePassengerSatisfaction(event),
      markDirty: () => this.markDirty(),
    });
    this.shipLossManager = new ShipLossManager({
      getOwnState: () => liveFields(root, { shipLoss: 'world.shipLoss' }),
      getGameMode: () => this.getGameMode(),
      getPlayer: () => requireView().player,
      getShip: () => requireView().ship,
      getMissions: () => requireView().missions,
      getNpcs: () => requireView().npcs,
      failAllForLoss: (noticeIds) =>
        this.missionManager.failAllForLoss(noticeIds),
      updateCargo: (cargo) => this.shipManager.updateCargo(cargo),
      clearHiddenCargo: () => this.shipManager.clearHiddenCargo(),
      advanceTime: (newDays) => this._updateTimeWithChecksHeld(newDays),
      lockPrices: () => this.navigationManager.lockPrices(),
      addTow: () => this.debtManager.addTow(),
      updateShipCondition: (...args) =>
        this.shipManager.updateShipCondition(...args),
      closeEncounter: () => this.dangerManager.closeEncounter(),
      markDirty: () => this.markDirty(),
      emit: (...args) => this.emit(...args),
    });
    /** @type {DebtManager} */
    this.debtManager = new DebtManager({
      getOwnState: () =>
        liveFields(root, { debt: 'player.debt', finance: 'player.finance' }),
      getDaysElapsed: () => this.requireState().player.daysElapsed,
      getGameSeed: () => this.requireState().meta.seed,
      getCredits: () => this.requireState().player.credits,
      getShipCargo: () => this.requireState().ship.cargo,
      getCurrentSystem: () => this.requireState().player.currentSystem,
      getActiveMissions: () => this.missionManager.getActiveMissions(),
      startOfferedJob: (mission) =>
        this.missionManager.startOfferedJob(mission),
      getServiceDiscount: (npcId, serviceType) =>
        this.npcManager.getServiceDiscount(npcId, serviceType),
      updateCredits: (value) => this.stateManager.updateCredits(value),
      modifyRepRaw: (npcId, amount, reason) =>
        this.npcManager.modifyRepRaw(npcId, amount, reason),
      getNPCRep: (npcId) => this.npcManager.getNPCRep(npcId),
      updateStats: (key, delta) => this.stateManager.updateStats(key, delta),
      markDirty: () => this.markDirty(),
      emit: (...args) => this.emit(...args),
      setNarrativeFlag: (flag) => this.eventEngineManager.setFlag(flag),
      starData: this.starData,
      wormholeData: this.wormholeData,
    });
    this.achievementsManager = new AchievementsManager({
      getOwnState: () => this.requireState().achievements,
      getNpcs: () => this.npcManager.getNpcs(),
      getDangerFlags: () => this.requireState().world?.dangerFlags,
      getKarma: () => this.dangerManager.getKarma(),
      getDaysElapsed: () => this.requireState().player.daysElapsed,
      getStats: () => this.requireState().stats,
      getVisitedSystems: () => this.requireState().world?.visitedSystems,
      markDirty: () => this.markDirty(),
      emit: (...args) => this.emit(...args),
    });

    this.tutorialManager = new TutorialManager({
      getStep: () => this.getPreference('tutorialStep'),
      setStep: (step) => this.setPreference('tutorialStep', step),
      isDocked: () => this.isDocked(),
      isPostCredits: () => Boolean(this.getNarrativeFlags().post_credits),
      getCurrentSystem: () => this.requireState().player.currentSystem,
      getConnectedSystems: (systemId) => this.getConnectedSystems(systemId),
      subscribe: this.subscribe.bind(this),
    });

    this.questManager.start();
    this.encounterTriggerManager.start();
    this.tutorialManager.start();
  }

  /**
   * Sets the animation each jump waits for, or null when no star map can play
   * one.
   *
   * @param {import('@game/state/game-state').JumpAnimator|null} animator
   */
  setJumpAnimator(animator) {
    this.jumpAnimator = animator;
  }

  /**
   * Returns whether a jump is still playing out. The player's input waits for
   * it, and a second jump is refused until it ends.
   *
   * @returns {boolean}
   */
  isJumping() {
    return this.jumping;
  }

  /** @type {ShipManager['assignShipQuirks']} */
  assignShipQuirks(rng) {
    return this.shipManager.assignShipQuirks(rng);
  }

  /** @type {ShipManager['applyQuirkModifiers']} */
  applyQuirkModifiers(baseValue, attribute, quirks) {
    return this.shipManager.applyQuirkModifiers(baseValue, attribute, quirks);
  }

  /** @type {ShipManager['getQuirkDefinition']} */
  getQuirkDefinition(quirkId) {
    return this.shipManager.getQuirkDefinition(quirkId);
  }

  /** @type {ShipManager['getUpgradeDefinition']} */
  getUpgradeDefinition(upgradeId) {
    return this.shipManager.getUpgradeDefinition(upgradeId);
  }

  /** @type {ShipManager['addQuirk']} */
  addQuirk(quirkId) {
    requireDevBuild('addQuirk');
    return this.shipManager.addQuirk(quirkId);
  }

  /** @type {ShipManager['removeQuirk']} */
  removeQuirk(quirkId) {
    requireDevBuild('removeQuirk');
    return this.shipManager.removeQuirk(quirkId);
  }

  /** @type {ShipManager['addUpgrade']} */
  addUpgrade(upgradeId) {
    requireDevBuild('addUpgrade');
    return this.shipManager.addUpgrade(upgradeId);
  }

  /** @type {ShipManager['removeUpgrade']} */
  removeUpgrade(upgradeId) {
    requireDevBuild('removeUpgrade');
    return this.shipManager.removeUpgrade(upgradeId);
  }

  /** @type {ShipManager['addToCargoArray']} */
  addToCargoArray(cargoArray, sourceStack, qty) {
    requireDevBuild('addToCargoArray');
    return this.shipManager.addToCargoArray(cargoArray, sourceStack, qty);
  }

  /**
   * Returns a new game's state, having replaced any game in progress with it and
   * emitted every state event.
   *
   * @param {string} [gameSeed] - Defaults to the wall clock, so games differ
   * @returns {GameState}
   */
  initNewGame(gameSeed = now().toString()) {
    this.saveLoadManager.clearLoadRepairs();
    this.saveLoadManager.allowSaves();
    const completeState =
      this.initializationManager.createInitialState(gameSeed);

    this.state = completeState;

    this._registerEventEngine();

    devLog('New game initialized:', completeState);

    this._emitAllStateEvents(completeState);
    // Clears a narrative left on screen by the game this one replaces
    this.eventEngineManager.announce();

    return completeState;
  }

  /**
   * Returns the state restored from a save, with what had to be reset, or why
   * the save was refused, with nothing changed. If installing the state throws,
   * the previous game is put back before the error goes on.
   *
   * @param {import("@game/state/game-state").RawSave} rawState - Migrated in
   *   place
   * @returns {{success: true, state: import('@game/state/game-state').GameState, repairs: import('@game/state/game-state').LoadRepair[]} | {success: false, reason: string}}
   */
  restoreState(rawState) {
    const unreadable = findUnreadableSave(rawState);
    if (unreadable !== null) return { success: false, reason: unreadable };

    // findUnreadableSave confirmed meta.version, which is all the type adds
    const migratedState = this._applyMigrations(
      /** @type {import('@game/state/game-state').VersionedSave} */ (rawState)
    );

    const repairs = resetNullNumbers(migratedState);
    const checked = checkSave(migratedState, this.starData);
    if (!checked.valid) return { success: false, reason: checked.reason };

    const restoredState = addStateDefaults(
      checked.state,
      this.starData,
      repairs
    );

    // Registering and emitting read this.state, so it is installed before them
    const previousState = this.state;
    this.state = restoredState;
    // Emits run gameplay subscribers (the time-based encounter trigger), so
    // they go last: a throw before them leaves nothing to re-emit.
    let emitted = false;

    try {
      this._registerEventEngine();

      // The daily tick would come too late: the player can borrow before a day
      // passes
      this.debtManager.repairStalePeriods();

      emitted = true;
      this._emitAllStateEvents(restoredState);
      // Shows the narrative that was waiting when the game was saved
      this.eventEngineManager.announce();
    } catch (error) {
      this.state = previousState;
      if (emitted && previousState) this._emitAllStateEvents(previousState);
      throw error;
    }

    devLog('State restored successfully');

    return { success: true, state: restoredState, repairs: [...repairs] };
  }

  /**
   * @param {import("@game/state/game-state").VersionedSave} state
   * @returns {import("@game/state/game-state").VersionedSave}
   * @private
   */
  _applyMigrations(state) {
    return applyMigrations(state, this.starData);
  }

  /** @private */
  _registerEventEngine() {
    this.eventEngineManager.clearEvents();
    this.eventEngineManager.registerEvents(NARRATIVE_EVENTS);
    this.eventEngineManager.registerEvents(DANGER_EVENTS);
    ALL_QUESTS.forEach((quest) => this.questManager.registerQuest(quest));
  }

  /**
   * Emits every EVENT_STATE_MAP event with its value in `state`, so the UI
   * matches a newly installed one. Payloads are deep copies, so no subscriber
   * holds live state.
   * @param {GameState} state
   * @private
   */
  _emitAllStateEvents(state) {
    for (const [name, extract] of Object.entries(EVENT_STATE_MAP)) {
      const value = extract(state);
      // JSON, not structuredClone, which can't copy a read-only view's Proxy
      this.emit(
        name,
        value !== null && typeof value === 'object'
          ? JSON.parse(JSON.stringify(value))
          : value
      );
    }
  }

  /**
   * Returns what `work` returns. If it throws, puts the game back as it was and
   * tells the UI before the error goes on, so the save already scheduled can't
   * keep a half-done action. For the actions that advance time, whose daily
   * jobs run after their costs are paid.
   *
   * @template T
   * @param {() => T} work
   * @returns {T}
   * @private
   */
  _undoIfThrows(work) {
    const before = JSON.stringify(this.requireState());
    try {
      return work();
    } catch (error) {
      /** @type {GameState} */
      const restored = JSON.parse(before);
      this.state = restored;
      // The day it goes back to was already checked
      this.encounterTriggerManager.withTimeChecksHeld(() =>
        this._emitAllStateEvents(restored)
      );
      throw error;
    }
  }

  /** @type {EventSystemManager['subscribe']} */
  subscribe(eventType, callback) {
    return this.eventSystemManager.subscribe(eventType, callback);
  }

  /** @type {EventSystemManager['unsubscribe']} */
  unsubscribe(eventType, callback) {
    return this.eventSystemManager.unsubscribe(eventType, callback);
  }

  /** @type {EventSystemManager['emit']} */
  emit(eventType, ...args) {
    return this.eventSystemManager.emit(eventType, ...args);
  }

  get subscribers() {
    return this.eventSystemManager.getSubscribers();
  }

  /**
   * Tells the player something went wrong, at most once per
   * UNEXPECTED_ERROR_NOTICE_COOLDOWN_MS, so a repeating fault
   * cannot flood the screen. The caller logs the error itself.
   */
  reportUnexpectedError() {
    const at = now();
    if (
      inCooldown(
        this.lastUnexpectedErrorAt,
        at,
        UNEXPECTED_ERROR_NOTICE_COOLDOWN_MS
      )
    ) {
      return;
    }
    // Set before emitting: a notice subscriber that throws reports again,
    // and must land inside the cooldown
    this.lastUnexpectedErrorAt = at;
    this.emit(EVENT_NAMES.UNEXPECTED_ERROR);
  }

  /**
   * Returns the whole game state as a read-only view; any write through it
   * throws. Change state through the facade method that owns the slice.
   * @returns {GameState|null} null before a game is started or loaded
   */
  getState() {
    return this.stateManager.getState();
  }

  getPlayer() {
    return this.stateManager.getPlayer();
  }

  getShip() {
    return this.stateManager.getShip();
  }

  getCurrentSystem() {
    return this.navigationManager.getCurrentSystem();
  }

  getCargoUsed() {
    return this.shipManager.getCargoUsed();
  }

  getCargoRemaining() {
    return this.shipManager.getCargoRemaining();
  }

  getFuelCapacity() {
    return this.shipManager.getFuelCapacity();
  }

  getShipCondition() {
    return this.shipManager.getShipCondition();
  }

  getPriceKnowledge() {
    return readOnlyView(this.tradingManager.getPriceKnowledge());
  }

  getCurrentSystemPrices() {
    return readOnlyView(this.tradingManager.getCurrentSystemPrices());
  }

  /** @type {StateManager['updateCredits']} */
  updateCredits(newCredits) {
    requireDevBuild('updateCredits');
    return this.stateManager.updateCredits(newCredits);
  }

  /** @type {DebtManager['updateDebt']} */
  updateDebt(newDebt) {
    requireDevBuild('updateDebt');
    return this.debtManager.updateDebt(newDebt);
  }

  /** @type {ShipManager['updateFuel']} */
  updateFuel(newFuel) {
    requireDevBuild('updateFuel');
    return this.shipManager.updateFuel(newFuel);
  }

  /** @type {ShipManager['updateCargo']} */
  updateCargo(newCargo) {
    requireDevBuild('updateCargo');
    return this.shipManager.updateCargo(newCargo);
  }

  /** @type {NavigationManager['updateLocation']} */
  updateLocation(newSystemId) {
    requireDevBuild('updateLocation');
    return this.navigationManager.updateLocation(newSystemId);
  }

  /**
   * Returns the writable state. Throws until initNewGame or loadGame has run.
   * @returns {import('@game/state/game-state').GameState}
   */
  requireState() {
    if (!this.state) {
      throw new Error(
        'GameCoordinator has no game state: start or load a game first'
      );
    }
    return this.state;
  }

  /** Throws as requireState does, for UI, which must not hold the writable state. */
  assertGameLoaded() {
    this.requireState();
  }

  /**
   * @param {number} fromSystemId
   * @param {number} toSystemId
   */
  getRouteIndicator(fromSystemId, toSystemId) {
    return this.navigationSystem.getRouteIndicator(fromSystemId, toSystemId);
  }

  /** @param {number} systemId */
  getConnectedSystems(systemId) {
    return this.navigationSystem.getConnectedSystems(systemId);
  }

  /** @type {NavigationManager['previewJump']} */
  previewJump(targetSystemId) {
    return this.navigationManager.previewJump(targetSystemId);
  }

  /**
   * Resolves to the jump's result once its animation, if one is set, has ended;
   * state is committed before the animation starts. Refuses while another jump
   * is in progress, marked by the game.nav.alreadyJumping key and by
   * alreadyJumping, so the caller doesn't finish the jump.
   *
   * @param {number} targetSystemId
   * @returns {Promise<{success: boolean, reason?: string|null, reasonKey?: import('@i18n/index.js').MessageKey, reasonParams?: Record<string, unknown>, alreadyJumping?: true, shipLost?: true}>}
   */
  async executeJump(targetSystemId) {
    // A second jump would commit state and share the running animation's
    // camera state and scratch vectors
    if (this.jumping) {
      return {
        success: false,
        ...refusal('game.nav.alreadyJumping'),
        alreadyJumping: true,
      };
    }
    const fromSystemId = this.requireState().player.currentSystem;
    // Set before the commit: an encounter met on the jump opens during it, and
    // is held back while the jump plays out
    const animator = this.jumpAnimator;
    this.jumping = Boolean(animator);
    // The finally also covers a commit that throws or is refused, which
    // starts no animation that would otherwise end the jump
    try {
      const result = this._undoIfThrows(() =>
        this.navigationManager.executeJump(targetSystemId)
      );
      if (result.shipLost) this._commitLoss();
      if (!result.success || !animator) return result;

      this.emit(EVENT_NAMES.JUMPING_CHANGED, true);
      await animator(
        fromSystemId,
        targetSystemId,
        () => this.emit(EVENT_NAMES.JUMP_ANIMATION_NEAR_END),
        Boolean(result.shipLost)
      );
      return result;
    } finally {
      this.jumping = false;
      // Releases an encounter still held back, as when the animation threw
      // before its near-end point
      if (animator) this.emit(EVENT_NAMES.JUMPING_CHANGED, false);
    }
  }

  /** @type {StateManager['setCredits']} */
  setCredits(amount) {
    requireDevBuild('setCredits');
    return this.stateManager.setCredits(amount);
  }

  /** @type {DebtManager['setDebt']} */
  setDebt(amount) {
    requireDevBuild('setDebt');
    return this.debtManager.setDebt(amount);
  }

  /** @type {ShipManager['setFuel']} */
  setFuel(amount) {
    requireDevBuild('setFuel');
    return this.shipManager.setFuel(amount);
  }

  /** @type {TimeManager['updateTime']} */
  updateTime(newDays) {
    requireDevBuild('updateTime');
    return this.timeManager.updateTime(newDays);
  }

  /** @type {StateManager['updateCaptainName']} */
  updateCaptainName(typed) {
    return this.stateManager.updateCaptainName(typed);
  }

  /**
   * Sets what losing the ship does. It can be chosen once per game; a loaded
   * save has chosen already.
   *
   * @param {import('@game/state/game-state').GameMode} mode
   * @returns {{success: boolean}} False for an unknown mode or a second choice
   */
  chooseGameMode(mode) {
    const { meta } = this.requireState();
    if (meta.mode !== null || !GAME_MODES.includes(mode)) {
      return { success: false };
    }
    meta.mode = mode;
    this.markDirty();
    return { success: true };
  }

  /** @returns {import('@game/state/game-state').GameMode} Normal until chosen */
  getGameMode() {
    return this.requireState().meta.mode ?? 'normal';
  }

  /** @type {ShipManager['updateShipName']} */
  updateShipName(newName) {
    return this.shipManager.updateShipName(newName);
  }

  /** @type {ShipManager['updateShipCondition']} */
  updateShipCondition(hull, engine, lifeSupport) {
    requireDevBuild('updateShipCondition');
    this.shipManager.updateShipCondition(hull, engine, lifeSupport);
  }

  /** @type {TradingManager['updateMarketConditions']} */
  updateMarketConditions(systemId, goodType, quantityDelta) {
    requireDevBuild('updateMarketConditions');
    return this.tradingManager.updateMarketConditions(
      systemId,
      goodType,
      quantityDelta
    );
  }

  /** @type {TradingManager['applyMarketRecovery']} */
  applyMarketRecovery(daysPassed) {
    requireDevBuild('applyMarketRecovery');
    return this.tradingManager.applyMarketRecovery(daysPassed);
  }

  /** @type {TradingManager['updatePriceKnowledge']} */
  updatePriceKnowledge(
    systemId,
    prices,
    lastVisit = 0,
    source = INTELLIGENCE_CONFIG.SOURCES.VISITED
  ) {
    requireDevBuild('updatePriceKnowledge');
    return this.tradingManager.updatePriceKnowledge(
      systemId,
      prices,
      lastVisit,
      source
    );
  }

  incrementPriceKnowledgeStaleness(days = 1) {
    requireDevBuild('incrementPriceKnowledgeStaleness');
    return this.tradingManager.incrementPriceKnowledgeStaleness(days);
  }

  recalculatePricesForKnownSystems() {
    requireDevBuild('recalculatePricesForKnownSystems');
    return this.tradingManager.recalculatePricesForKnownSystems();
  }

  getActiveEvents() {
    return readOnlyView(this.eventsManager.getActiveEvents());
  }

  /** @type {EventsManager['updateActiveEvents']} */
  updateActiveEvents(newEvents) {
    requireDevBuild('updateActiveEvents');
    return this.eventsManager.updateActiveEvents(newEvents);
  }

  /** @param {number} systemId */
  getActiveEventForSystem(systemId) {
    return readOnlyView(this.eventsManager.getActiveEventForSystem(systemId));
  }

  /** @type {EventsManager['getEventType']} */
  getEventType(eventTypeKey) {
    return this.eventsManager.getEventType(eventTypeKey);
  }

  /** @type {InfoBrokerManager['getIntelligenceCost']} */
  getIntelligenceCost(systemId) {
    return this.infoBrokerManager.getIntelligenceCost(systemId);
  }

  /** @type {InfoBrokerManager['validateIntelligencePurchase']} */
  validateIntelligencePurchase(systemId) {
    return (
      this.#checkUndocked() ??
      this.infoBrokerManager.validateIntelligencePurchase(systemId)
    );
  }

  /** @type {InfoBrokerManager['purchaseIntelligence']} */
  purchaseIntelligence(systemId) {
    return (
      this.#actionUndocked() ??
      this.infoBrokerManager.purchaseIntelligence(systemId)
    );
  }

  getRumorCost() {
    return this.infoBrokerManager.getRumorCost();
  }

  validateRumorPurchase() {
    return (
      this.#checkUndocked() ?? this.infoBrokerManager.validateRumorPurchase()
    );
  }

  purchaseRumor() {
    return this.#actionUndocked() ?? this.infoBrokerManager.purchaseRumor();
  }

  listAvailableIntelligence() {
    return this.infoBrokerManager.listAvailableIntelligence();
  }

  /** @type {NPCManager['validateAndGetNPCData']} */
  validateAndGetNPCData(npcId) {
    return this.npcManager.validateAndGetNPCData(npcId);
  }

  /** @type {NPCManager['getRepTier']} */
  getRepTier(rep) {
    return this.npcManager.getRepTier(rep);
  }

  /**
   * Returns the NPC's record as a read-only view, or their initial values
   * when the player has not met them. Writes nothing.
   *
   * @param {string} npcId
   * @returns {import('@game/state/game-state').NPCState}
   */
  getNPCState(npcId) {
    return readOnlyView(this.npcManager.getNPCState(npcId));
  }

  /**
   * Returns a read-only view of the NPC records, keyed by NPC id; NPCs the
   * player has not met are absent.
   * @returns {Readonly<Record<string, import('@game/state/game-state').NPCState>>}
   */
  getNPCStates() {
    return readOnlyView(this.requireState().npcs);
  }

  /** @type {NPCManager['getNPCRep']} */
  getNPCRep(npcId) {
    return this.npcManager.getNPCRep(npcId);
  }

  /** @type {NPCManager['resetInteractions']} */
  resetNPCInteractions(npcId) {
    return this.npcManager.resetInteractions(npcId);
  }

  /** @type {NPCManager['addFlags']} */
  addNPCFlags(npcId, flags) {
    requireDevBuild('addNPCFlags');
    return this.npcManager.addFlags(npcId, flags);
  }

  /** @type {NPCManager['claimRepGain']} */
  claimNPCRepGain(npcId, key) {
    return this.npcManager.claimRepGain(npcId, key);
  }

  /** @type {NPCManager['recordInteraction']} */
  recordNPCInteraction(npcId) {
    return this.npcManager.recordInteraction(npcId);
  }

  /** @type {NPCManager['modifyRep']} */
  modifyRep(npcId, amount, reason) {
    this.npcManager.modifyRep(npcId, amount, reason);
  }

  /** @type {NPCManager['modifyRepRaw']} */
  modifyRepRaw(npcId, amount, reason) {
    requireDevBuild('modifyRepRaw');
    this.npcManager.modifyRepRaw(npcId, amount, reason);
  }

  /** @type {NPCManager['setNpcRep']} */
  setNpcRep(npcId, value) {
    requireDevBuild('setNpcRep');
    this.npcManager.setNpcRep(npcId, value);
  }

  /** @type {QuestManager['registerQuest']} */
  registerQuest(questDef) {
    requireDevBuild('registerQuest');
    this.questManager.registerQuest(questDef);
  }

  /** @param {string} questId */
  getQuestState(questId) {
    return readOnlyView(this.questManager.getQuestState(questId));
  }

  /** @type {QuestManager['getQuestDefinition']} */
  getQuestDefinition(questId) {
    return this.questManager.getQuestDefinition(questId);
  }

  /** @type {QuestManager['getQuestStage']} */
  getQuestStage(questId) {
    return this.questManager.getQuestStage(questId);
  }

  /** @type {QuestManager['advanceQuest']} */
  advanceQuest(questId) {
    return this.questManager.advanceQuest(questId);
  }

  /** @type {QuestManager['claimStageRewards']} */
  claimStageRewards(questId) {
    return this.questManager.claimStageRewards(questId);
  }

  /** @type {QuestManager['hasClaimedStageRewards']} */
  hasClaimedStageRewards(questId) {
    return this.questManager.hasClaimedStageRewards(questId);
  }

  /** @type {QuestManager['updateQuestData']} */
  updateQuestData(questId, key, value) {
    requireDevBuild('updateQuestData');
    this.questManager.updateQuestData(questId, key, value);
  }

  /** @type {QuestManager['canStartStage']} */
  canStartQuestStage(questId, stage) {
    return this.questManager.canStartStage(questId, stage);
  }

  /** @type {QuestManager['canAdvanceQuest']} */
  canAdvanceQuest(questId) {
    return this.questManager.canAdvanceQuest(questId);
  }

  /** @type {QuestManager['getUnmetRequirements']} */
  getUnmetRequirements(questId, stage) {
    return this.questManager.getUnmetRequirements(questId, stage);
  }

  /** @type {QuestManager['checkObjectivesComplete']} */
  checkQuestObjectives(questId) {
    return this.questManager.checkObjectivesComplete(questId);
  }

  canContributeSupply() {
    return this.tanakaManager.canContributeSupply();
  }

  contributeSupply() {
    return this.tanakaManager.contributeSupply();
  }

  isTanakaQuestActive() {
    return this.tanakaManager.isTanakaQuestActive();
  }

  /** @type {TanakaManager['getTanakaMissionDisplay']} */
  getTanakaMissionDisplay() {
    return this.tanakaManager.getTanakaMissionDisplay();
  }

  startPavonisRun() {
    // App subscribes directly and ignores the count. A useGameEvent reader would
    // need it, since that hook does not re-render on a repeated value.
    this.pavonisRunTriggerCount = (this.pavonisRunTriggerCount || 0) + 1;
    this.emit(EVENT_NAMES.PAVONIS_RUN_TRIGGERED, this.pavonisRunTriggerCount);
  }

  getDebtInfo() {
    return this.debtManager.getDebtInfo();
  }

  /** @type {DebtManager['borrow']} */
  borrowFromCole(amount) {
    return this.#actionUndocked() ?? this.debtManager.borrow(amount);
  }

  /** @type {DebtManager['makePayment']} */
  makeDebtPayment(amount) {
    return this.#actionUndocked() ?? this.debtManager.makePayment(amount);
  }

  /** @type {DebtManager['validatePayment']} */
  validateDebtPayment(amount) {
    return this.#checkUndocked() ?? this.debtManager.validatePayment(amount);
  }

  /** @type {DebtManager['quotePayment']} */
  quoteDebtPayment(amount) {
    return this.debtManager.quotePayment(amount);
  }

  /** @type {DebtManager['getPaymentFee']} */
  getDebtPaymentFee(amount) {
    return this.debtManager.getPaymentFee(amount);
  }

  /** @type {DebtManager['calculateWithholding']} */
  calculateTradeWithholding(liened) {
    return this.debtManager.calculateWithholding(liened);
  }

  /** @type {DebtManager['applyWithholding']} */
  applyTradeWithholding(liened) {
    return this.debtManager.applyWithholding(liened);
  }

  getHeatTier() {
    return this.debtManager.getHeatTier();
  }

  /** @type {DebtManager['modifyColeRep']} */
  modifyColeRep(delta) {
    requireDevBuild('modifyColeRep');
    this.debtManager.modifyColeRep(delta);
  }

  /**
   * Returns why taking the job was refused, else null.
   * @param {string} choice - 'accept' takes the job; anything else declines it
   * @returns {string|null}
   */
  resolveColeFavor(choice) {
    if (choice === 'accept') {
      const result = this.debtManager.acceptFavor();
      return result.success ? null : result.reason;
    }
    this.debtManager.declineFavor();
    return null;
  }

  checkAchievements() {
    this.achievementsManager.checkAchievements();
  }

  getAchievementProgress() {
    return this.achievementsManager.getProgress();
  }

  /** @type {StateManager['getStatsSnapshot']} */
  getStatsSnapshot() {
    return this.stateManager.getStatsSnapshot();
  }

  /**
   * Returns the default when no game is loaded or the save lacks `key`.
   *
   * @template {keyof import('@game/state/game-state').Preferences} K
   * @param {K} key
   */
  getPreference(key) {
    return this.state?.preferences?.[key] ?? DEFAULT_PREFERENCES[key];
  }

  /**
   * Throws when no game is loaded, though getPreference does not.
   *
   * @template {keyof import('@game/state/game-state').Preferences} K
   * @param {K} key
   * @param {import('@game/state/game-state').Preferences[K]} value
   */
  setPreference(key, value) {
    const state = this.requireState();
    if (!state.preferences) {
      state.preferences = { ...DEFAULT_PREFERENCES };
    }
    state.preferences[key] = value;
    this.emit(EVENT_NAMES.PREFERENCES_CHANGED, { ...state.preferences });
    this.markDirty();
  }

  /** @type {TutorialManager['begin']} */
  startTutorial() {
    return this.tutorialManager.begin();
  }

  /** @type {TutorialManager['skip']} */
  skipTutorial() {
    this.tutorialManager.skip();
  }

  /** @type {TutorialManager['advance']} */
  advanceTutorial() {
    this.tutorialManager.advance();
  }

  /** @type {TutorialManager['reportFinanceOpened']} */
  reportFinanceOpened() {
    this.tutorialManager.reportFinanceOpened();
  }

  /** @type {TutorialManager['reportSystemViewed']} */
  reportSystemViewed(systemId) {
    this.tutorialManager.reportSystemViewed(systemId);
  }

  /** @type {DialogueManager['setDialogueState']} */
  setDialogueState(npcId, nodeId) {
    requireDevBuild('setDialogueState');
    return this.dialogueManager.setDialogueState(npcId, nodeId);
  }

  getDialogueState() {
    return readOnlyView(this.dialogueManager.getDialogueState());
  }

  clearDialogueState() {
    return this.dialogueManager.clearDialogueState();
  }

  /**
   * Also throws when the ship is not docked.
   *
   * @type {DialogueManager['startDialogue']}
   */
  startDialogue(npcId, nodeId = 'greeting') {
    // A conversation shows no refusal; the station view is the only way in
    if (!this.isDocked()) {
      throw new Error(`Cannot talk to ${npcId}: the ship is not docked`);
    }
    return this.dialogueManager.startDialogue(npcId, nodeId);
  }

  /** @type {DialogueManager['retellDialogue']} */
  retellDialogue() {
    this.dialogueManager.retellDialogue();
  }

  /** @type {DialogueManager['selectDialogueChoice']} */
  selectDialogueChoice(npcId, choiceIndex, options) {
    return (
      this.#actionUndocked() ??
      this.dialogueManager.selectDialogueChoice(npcId, choiceIndex, options)
    );
  }

  /** @type {NPCManager['canGetTip']} */
  canGetTip(npcId) {
    return this.#offerUndocked() ?? this.npcManager.canGetTip(npcId);
  }

  /** @type {NPCManager['takeTip']} */
  takeTip(npcId) {
    return this.isDocked() ? this.npcManager.takeTip(npcId) : null;
  }

  /** @type {NPCManager['getNPCsHere']} */
  getNPCsHere() {
    return this.npcManager.getNPCsHere();
  }

  /** @type {NPCManager['getAllNPCs']} */
  getAllNPCs() {
    return this.npcManager.getAllNPCs();
  }

  /** @type {NPCManager['getPostCreditsNPCs']} */
  getPostCreditsNPCs() {
    return this.npcManager.getPostCreditsNPCs();
  }

  /** @type {NPCManager['getServiceDiscount']} */
  getServiceDiscount(npcId, serviceType) {
    return this.npcManager.getServiceDiscount(npcId, serviceType);
  }

  /** @param {string} serviceType */
  getBestServiceDiscount(serviceType) {
    return this.npcManager.getBestServiceDiscount(
      this.requireState().player.currentSystem,
      serviceType,
      this.getNarrativeFlags()
    );
  }

  /** @type {NPCFavorsManager['canRequestFavor']} */
  canRequestFavor(npcId, favorType) {
    return (
      this.#offerUndocked() ??
      this.npcFavorsManager.canRequestFavor(npcId, favorType)
    );
  }

  /** @type {NPCFavorsManager['requestLoan']} */
  requestLoan(npcId) {
    return this.#actionUndocked() ?? this.npcFavorsManager.requestLoan(npcId);
  }

  /** @type {NPCFavorsManager['repayLoan']} */
  repayLoan(npcId) {
    return this.#actionUndocked() ?? this.npcFavorsManager.repayLoan(npcId);
  }

  checkLoanDefaults() {
    this.npcFavorsManager.checkLoanDefaults();
  }

  /** @type {NPCFavorsManager['storeCargo']} */
  storeCargo(npcId, selections) {
    const undocked = this.#actionUndocked();
    if (undocked) return { ...undocked, stored: 0 };
    return this.npcFavorsManager.storeCargo(npcId, selections);
  }

  /** @type {NPCFavorsManager['retrieveCargo']} */
  retrieveCargo(npcId, selections) {
    const undocked = this.#actionUndocked();
    if (undocked) return { ...undocked, retrieved: 0 };
    return this.npcFavorsManager.retrieveCargo(npcId, selections);
  }

  /** @type {RepairManager['canGetFreeRepair']} */
  canGetFreeRepair(npcId) {
    const undocked = this.#offerUndocked();
    if (undocked) return { ...undocked, maxHullPercent: 0, tier: null };
    return this.repairManager.canGetFreeRepair(npcId);
  }

  /** @type {RepairManager['applyFreeRepair']} */
  applyFreeRepair(npcId, hullDamagePercent) {
    const undocked = this.#actionUndocked();
    if (undocked) return { ...undocked, repairedPercent: 0 };
    return this.repairManager.applyFreeRepair(npcId, hullDamagePercent);
  }

  /** @type {TradingManager['validateBuy']} */
  validateBuy(goodType, quantity) {
    return (
      this.#checkUndocked() ??
      this.tradingManager.validateBuy(goodType, quantity)
    );
  }

  /** @type {TradingManager['getMaxBuyQuantity']} */
  getMaxBuyQuantity(goodType) {
    return this.isDocked()
      ? this.tradingManager.getMaxBuyQuantity(goodType)
      : 0;
  }

  /** @type {TradingManager['buyGood']} */
  buyGood(goodType, quantity) {
    return (
      this.#actionUndocked() ?? this.tradingManager.buyGood(goodType, quantity)
    );
  }

  /** @type {TradingManager['validateSell']} */
  validateSell(stackIndex, quantity) {
    return (
      this.#checkUndocked() ??
      this.tradingManager.validateSell(stackIndex, quantity)
    );
  }

  /** @type {TradingManager['sellGood']} */
  sellGood(stackIndex, quantity) {
    return (
      this.#actionUndocked() ??
      this.tradingManager.sellGood(stackIndex, quantity)
    );
  }

  /** @type {TradingManager['getFenceQuote']} */
  getFenceQuote(stackIndex, quantity) {
    return this.isDocked()
      ? this.tradingManager.getFenceQuote(stackIndex, quantity)
      : null;
  }

  /** @type {TradingManager['fenceGood']} */
  fenceGood(stackIndex, quantity) {
    return (
      this.#actionUndocked() ??
      this.tradingManager.fenceGood(stackIndex, quantity)
    );
  }

  /** @type {TradingManager['getStackSalePrice']} */
  getStackSalePrice(stack) {
    return this.tradingManager.getStackSalePrice(stack);
  }

  /** @type {RefuelManager['getFuelPrice']} */
  getFuelPrice(systemId) {
    return this.refuelManager.getFuelPrice(systemId);
  }

  /** @type {RefuelManager['validateRefuel']} */
  validateRefuel(amount) {
    const undocked = this.#checkUndocked();
    if (undocked) return { ...undocked, cost: 0, fullCost: 0 };
    return this.refuelManager.validateRefuel(amount);
  }

  /** @type {RefuelManager['getMaxRefuel']} */
  getMaxRefuel() {
    return this.isDocked() ? this.refuelManager.getMaxRefuel() : 0;
  }

  /** @type {RefuelManager['refuel']} */
  refuel(amount) {
    return this.#actionUndocked() ?? this.refuelManager.refuel(amount);
  }

  /** @type {RepairManager['getRepairCost']} */
  getRepairCost(systemType, amount, currentCondition) {
    return this.repairManager.getRepairCost(
      systemType,
      amount,
      currentCondition
    );
  }

  getRepairAllCost() {
    return this.repairManager.getRepairAllCost();
  }

  repairAll() {
    return this.#actionUndocked() ?? this.repairManager.repairAll();
  }

  /** @type {RepairManager['validateRepair']} */
  validateRepair(systemType, amount) {
    return (
      this.#checkUndocked() ??
      this.repairManager.validateRepair(systemType, amount)
    );
  }

  /** @type {RepairManager['repairShipSystem']} */
  repairShipSystem(systemType, amount) {
    return (
      this.#actionUndocked() ??
      this.repairManager.repairShipSystem(systemType, amount)
    );
  }

  validateRepairAll() {
    return this.#checkUndocked() ?? this.repairManager.validateRepairAll();
  }

  /** @type {RepairManager['validateEmergencyPatch']} */
  validateEmergencyPatch(systemType) {
    return this.repairManager.validateEmergencyPatch(systemType);
  }

  /** @type {RepairManager['applyEmergencyPatch']} */
  applyEmergencyPatch(systemType) {
    return this._undoIfThrows(() =>
      this.repairManager.applyEmergencyPatch(systemType)
    );
  }

  /** @type {RepairManager['getCannibalizePlan']} */
  getCannibalizePlan(targetType) {
    return this.repairManager.getCannibalizePlan(targetType);
  }

  /** @type {RepairManager['validateCannibalize']} */
  validateCannibalize(targetType, donations) {
    return this.repairManager.validateCannibalize(targetType, donations);
  }

  /** @type {RepairManager['cannibalizeSystem']} */
  cannibalizeSystem(targetType, donations) {
    return this.repairManager.cannibalizeSystem(targetType, donations);
  }

  /** @type {ShipManager['validateUpgradePurchase']} */
  validateUpgradePurchase(upgradeId) {
    return (
      this.#checkUndocked() ??
      this.shipManager.validateUpgradePurchase(upgradeId)
    );
  }

  /** @type {ShipManager['purchaseUpgrade']} */
  purchaseUpgrade(upgradeId) {
    return (
      this.#actionUndocked() ?? this.shipManager.purchaseUpgrade(upgradeId)
    );
  }

  calculateShipCapabilities() {
    return this.shipManager.calculateShipCapabilities();
  }

  getHiddenCargoCapacity() {
    return this.shipManager.getHiddenCargoCapacity();
  }

  getHiddenCargoRemaining() {
    return this.shipManager.getHiddenCargoRemaining();
  }

  /** @type {ShipManager['validateMoveToHidden']} */
  validateMoveToHidden(index, qty) {
    return this.shipManager.validateMoveToHidden(index, qty);
  }

  /** @type {ShipManager['jettisonCargo']} */
  jettisonCargo(args) {
    return this.shipManager.jettisonCargo(args);
  }

  /** @type {ShipManager['moveToHiddenCargo']} */
  moveToHiddenCargo(index, qty) {
    return this.shipManager.moveToHiddenCargo(index, qty);
  }

  /** @type {ShipManager['validateMoveToRegular']} */
  validateMoveToRegular(index, qty) {
    return this.shipManager.validateMoveToRegular(index, qty);
  }

  /** @type {ShipManager['moveToRegularCargo']} */
  moveToRegularCargo(index, qty) {
    return this.shipManager.moveToRegularCargo(index, qty);
  }

  getHiddenCargo() {
    return readOnlyView(this.shipManager.getHiddenCargo());
  }

  clearHiddenCargo() {
    requireDevBuild('clearHiddenCargo');
    return this.shipManager.clearHiddenCargo();
  }

  /** @type {ShipManager['updateHiddenCargo']} */
  updateHiddenCargo(newHiddenCargo) {
    requireDevBuild('updateHiddenCargo');
    return this.shipManager.updateHiddenCargo(newHiddenCargo);
  }

  recordVisitedPrices() {
    return this.tradingManager.recordVisitedPrices();
  }

  dock() {
    // The jump's arrival is not over until its animation ends
    if (this.jumping) {
      return {
        success: false,
        ...refusal('game.nav.alreadyJumping'),
        arrival: null,
      };
    }
    return this.navigationManager.dock();
  }

  undock() {
    return this.navigationManager.undock();
  }

  isDocked() {
    return this.navigationManager.isDocked();
  }

  // Station business is gated here, not only by the station view, so no
  // caller can trade, refuel, or talk from orbit

  #actionUndocked() {
    return this.isDocked()
      ? null
      : {
          success: /** @type {const} */ (false),
          ...refusal('game.nav.notDocked'),
        };
  }

  #checkUndocked() {
    return this.isDocked()
      ? null
      : { valid: false, ...refusal('game.nav.notDocked') };
  }

  #offerUndocked() {
    return this.isDocked()
      ? null
      : { available: false, ...refusal('game.nav.notDocked') };
  }

  saveGame() {
    return this.saveLoadManager.saveGame();
  }

  markDirty() {
    this.saveLoadManager.markDirty();
  }

  flushSave() {
    this.saveLoadManager.flushSave();
  }

  suspendSaves() {
    this.saveLoadManager.suspendSaves();
  }

  loadGame() {
    return this.saveLoadManager.loadGame();
  }

  getLoadError() {
    return this.saveLoadManager.getLoadError();
  }

  getLoadErrorKind() {
    return this.saveLoadManager.getLoadErrorKind();
  }

  getRejectedSave() {
    return this.saveLoadManager.getRejectedSave();
  }

  discardRejectedSave() {
    this.saveLoadManager.discardRejectedSave();
  }

  /** @type {SaveLoadManager['getLoadRepairs']} */
  getLoadRepairs() {
    return this.saveLoadManager.getLoadRepairs();
  }

  hasSavedGame() {
    return this.saveLoadManager.hasSavedGame();
  }

  /** @type {DangerManager['getDangerZone']} */
  getDangerZone(systemId) {
    return this.dangerManager.getDangerZone(systemId);
  }

  /**
   * @param {number} systemId
   * @param {import('@game/state/game-state').EncounterOddsState} [gameState]
   */
  calculatePirateEncounterChance(systemId, gameState = this.requireState()) {
    return this.dangerManager.calculatePirateEncounterChance(
      systemId,
      gameState
    );
  }

  /**
   * @param {number} systemId
   * @param {import('@game/state/game-state').EncounterOddsState} [gameState]
   */
  calculateInspectionChance(systemId, gameState = this.requireState()) {
    return this.dangerManager.calculateInspectionChance(systemId, gameState);
  }

  /**
   * Returns the odds a jump to `systemId` would roll, read from the real state
   * so the preview can't miss a field the calculations read. A job whose deadline
   * passes during the jump can still change them.
   *
   * @param {number} systemId
   * @returns {{pirateChance: number, pirateFactors: import('@game/state/game-state').PirateOddsFactor[], inspectionChance: number}}
   */
  previewEncounterChances(systemId) {
    const state = this.requireState();
    // The odds are rolled after the jump's wear. The odds read only the engine,
    // which wears the same however many days the jump takes, so 0 will do.
    const { engine } = NavigationSystem.applyJumpDegradation(state.ship, 0);
    const pirate = this.dangerManager.pirateEncounterOdds(systemId, {
      ...state,
      ship: { ...state.ship, engine },
    });
    return {
      pirateChance: pirate.chance,
      pirateFactors: pirate.factors,
      inspectionChance: this.calculateInspectionChance(systemId),
    };
  }

  getKarma() {
    return this.dangerManager.getKarma();
  }

  /** Returns the seed each of this game's rolls starts from. */
  getGameSeed() {
    return this.requireState().meta.seed;
  }

  /** @type {DangerManager['setKarma']} */
  setKarma(value) {
    requireDevBuild('setKarma');
    this.dangerManager.setKarma(value);
  }

  /** @type {DangerManager['modifyKarma']} */
  modifyKarma(amount, reason) {
    return this.dangerManager.modifyKarma(amount, reason);
  }

  /** @type {DangerManager['getFactionRep']} */
  getFactionRep(faction) {
    return this.dangerManager.getFactionRep(faction);
  }

  /** @type {DangerManager['setFactionRep']} */
  setFactionRep(faction, value) {
    requireDevBuild('setFactionRep');
    this.dangerManager.setFactionRep(faction, value);
  }

  /** @type {DangerManager['modifyFactionRep']} */
  modifyFactionRep(faction, amount, reason) {
    return this.dangerManager.modifyFactionRep(faction, amount, reason);
  }

  hasIllegalMissionCargo() {
    return this.dangerManager.hasIllegalMissionCargo();
  }

  /** @type {DangerManager['countRestrictedGoods']} */
  countRestrictedGoods(cargo, zone, systemId) {
    return this.dangerManager.countRestrictedGoods(cargo, zone, systemId);
  }

  removeRestrictedCargo() {
    return this.dangerManager.removeRestrictedCargo();
  }

  /** @type {DangerManager['incrementDangerFlag']} */
  incrementDangerFlag(flagName) {
    requireDevBuild('incrementDangerFlag');
    return this.dangerManager.incrementDangerFlag(flagName);
  }

  /** @type {DangerManager['getOpenEncounter']} */
  getOpenEncounter() {
    return this.dangerManager.getOpenEncounter();
  }

  /**
   * Opens an encounter and announces it. Throws if one is already open.
   *
   * @param {import('@game/state/game-state').EncounterData} data
   */
  startEncounter(data) {
    this.dangerManager.openEncounter(data);
    this.emit(EVENT_NAMES.ENCOUNTER_TRIGGERED, data);
  }

  /** @type {EncounterTriggerManager['buildEncounter']} */
  buildEncounter(generator, rolls) {
    return this.encounterTriggerManager.buildEncounter(generator, rolls);
  }

  /**
   * Closes the encounter at no cost. Only for a panel that crashed: a saved
   * encounter that crashes would crash on every reload.
   */
  abandonEncounter() {
    this.dangerManager.closeEncounter();
  }

  /** @type {DangerManager['chooseEncounterOption']} */
  chooseEncounterOption(choice) {
    const result = this.dangerManager.chooseEncounterOption(choice);
    if ('kind' in result && result.kind === 'lost') this._commitLoss();
    return result;
  }

  /**
   * Writes a rescue to the save, or deletes a dead captain's, at once, so a
   * reload can't undo the loss. Call only once nothing left to do can throw: a
   * deleted save can't be undone.
   *
   * @private
   */
  _commitLoss() {
    if (this.getShipLoss()?.rescue) this.saveLoadManager.saveGame();
    else this.saveLoadManager.endCareer();
  }

  /**
   * @returns {import('@game/state/game-state').ShipLoss|null} The loss the
   *   player has not continued from
   */
  getShipLoss() {
    return readOnlyView(this.requireState().world.shipLoss);
  }

  /** @type {ShipLossManager['acknowledge']} */
  acknowledgeShipLoss() {
    return this.shipLossManager.acknowledge();
  }

  /** @type {CombatManager['getCombatOdds']} */
  getCombatOdds(encounter) {
    return this.combatManager.getCombatOdds(encounter);
  }

  getCombatHullDamage() {
    return this.combatManager.getCombatHullDamage();
  }

  /** @type {DangerManager['getChoiceRisks']} */
  getChoiceRisks() {
    return this.dangerManager.getChoiceRisks();
  }

  /** @type {OutcomeManager['previewSalvageFit']} */
  previewSalvageFit(qty, days) {
    return this.outcomeManager.previewSalvageFit(qty, days);
  }

  /** @param {Parameters<OutcomeManager['previewTaken']>[0]} costs */
  previewTakenCosts(costs) {
    return this.outcomeManager.previewTaken(costs);
  }

  getNegotiationOdds() {
    return this.negotiationManager.getNegotiationOdds();
  }

  /** @type {DebtManager['previewFavorFailure']} */
  previewColeFavorFailure(mandatory, addedDebt) {
    return this.debtManager.previewFavorFailure(mandatory, addedDebt);
  }

  /** @type {InspectionManager['getInspectionFleeChance']} */
  getInspectionFleeChance() {
    return this.inspectionManager.getInspectionFleeChance();
  }

  /** @type {InspectionManager['getHiddenCargoDiscoveryChance']} */
  getHiddenCargoDiscoveryChance(systemId) {
    return this.inspectionManager.getHiddenCargoDiscoveryChance(systemId);
  }

  /** @type {InspectionManager['validateInspectionChoice']} */
  validateInspectionChoice(choice) {
    return this.inspectionManager.validateInspectionChoice(choice);
  }

  /** @type {CombatManager['validateCombatChoice']} */
  validateCombatChoice(choice) {
    return this.combatManager.validateCombatChoice(choice);
  }

  /** @type {MissionManager['getSatisfactionTier']} */
  getSatisfactionTier(satisfaction) {
    return this.missionManager.getSatisfactionTier(satisfaction);
  }

  /** @type {NegotiationManager['hasMedicineAboard']} */
  hasMedicineAboard() {
    return this.negotiationManager.hasMedicineAboard();
  }

  /** @type {DistressManager['hasRespondFuel']} */
  hasRespondFuel() {
    return this.distressManager.hasRespondFuel();
  }

  /** @type {DistressManager['hasRespondLifeSupport']} */
  hasRespondLifeSupport() {
    return this.distressManager.hasRespondLifeSupport();
  }

  /** @type {DistressManager['validateDistressChoice']} */
  validateDistressChoice(choice) {
    return this.distressManager.validateDistressChoice(choice);
  }

  /** @type {MechanicalFailureManager['validateMechanicalFailureChoice']} */
  validateMechanicalFailureChoice(failureType, choice) {
    return this.mechanicalFailureManager.validateMechanicalFailureChoice(
      failureType,
      choice
    );
  }

  checkDistressCall() {
    return this.distressManager.checkDistressCall();
  }

  /** @type {MissionManager['validateAcceptMission']} */
  validateAcceptMission(missionId) {
    return (
      this.#checkUndocked() ??
      this.missionManager.validateAcceptMission(missionId)
    );
  }

  /** @type {MissionManager['acceptMission']} */
  acceptMission(missionId) {
    return (
      this.#actionUndocked() ?? this.missionManager.acceptMission(missionId)
    );
  }

  /** @type {MissionManager['completeMission']} */
  completeMission(missionId) {
    return (
      this.#actionUndocked() ?? this.missionManager.completeMission(missionId)
    );
  }

  /** Returns whether a favor is pending and acceptFavor would take it. */
  canOfferColeFavor() {
    const pending = this.debtManager.getPendingFavor();
    return (
      pending !== null &&
      this.debtManager.favorRefusal() === null &&
      this.missionManager.fitRefusal(pending.mission) === null
    );
  }

  /** @type {MissionManager['abandonMission']} */
  abandonMission(missionId) {
    return this.missionManager.abandonMission(missionId);
  }

  /** @type {MissionManager['previewAbandonMission']} */
  previewAbandonMission(missionId) {
    return this.missionManager.previewAbandonMission(missionId);
  }

  checkMissionDeadlines() {
    return this.missionManager.checkMissionDeadlines();
  }

  /** @type {ShipManager['removeCargoForMission']} */
  removeCargoForMission(goodType, quantity) {
    requireDevBuild('removeCargoForMission');
    return this.shipManager.removeCargoForMission(goodType, quantity);
  }

  refreshMissionBoard() {
    return this.missionManager.refreshMissionBoard();
  }

  /** @type {MissionManager['getBoardBanDaysRemaining']} */
  getBoardBanDaysRemaining(systemId) {
    return this.missionManager.getBoardBanDaysRemaining(systemId);
  }

  /** @type {MissionManager['getCompletableMissions']} */
  getCompletableMissions() {
    return readOnlyView(
      this.isDocked() ? this.missionManager.getCompletableMissions() : []
    );
  }

  getActiveMissions() {
    return readOnlyView(this.missionManager.getActiveMissions());
  }

  failMissionsDueToCargoLoss() {
    return this.missionManager.failMissionsDueToCargoLoss();
  }

  /** @type {MissionManager['failKidnappedPassengerJob']} */
  failKidnappedPassengerJob(missionId) {
    return this.missionManager.failKidnappedPassengerJob(missionId);
  }

  /** @type {MissionManager['updatePassengerSatisfaction']} */
  updatePassengerSatisfaction(event) {
    return this.missionManager.updatePassengerSatisfaction(event);
  }

  /** @type {MissionManager['modifyAllPassengerSatisfaction']} */
  modifyAllPassengerSatisfaction(delta) {
    return this.missionManager.modifyAllPassengerSatisfaction(delta);
  }

  /** @type {MissionManager['dismissMissionFailureNotice']} */
  dismissMissionFailureNotice(missionId) {
    return this.missionManager.dismissMissionFailureNotice(missionId);
  }

  /** @type {EventEngineManager['registerEvent']} */
  registerEvent(event) {
    return this.eventEngineManager.registerEvent(event);
  }

  /** @type {EventEngineManager['registerEvents']} */
  registerEvents(events) {
    return this.eventEngineManager.registerEvents(events);
  }

  /** @type {OutcomeManager['apply']} */
  applyEncounterOutcome(outcome) {
    return this.outcomeManager.apply(outcome);
  }

  /**
   * Advances time while a panel is still open (an outcome's day cost, an
   * emergency patch), holding the time check back until the next passage of time
   * or jump arrival. A dock runs only the dock and condition checks.
   * @param {number} newDays
   */
  _updateTimeWithChecksHeld(newDays) {
    this.encounterTriggerManager.withTimeChecksHeld(() =>
      this.timeManager.updateTime(newDays)
    );
  }

  /** @type {EncounterTriggerManager['completeJump']} */
  completeJump(systemId) {
    this.encounterTriggerManager.completeJump(systemId);
  }

  /** @type {EventEngineManager['getEventById']} */
  getEventById(id) {
    return this.eventEngineManager.getEventById(id);
  }

  /** @type {EventEngineManager['markFired']} */
  markEventFired(eventId) {
    requireDevBuild('markEventFired');
    return this.eventEngineManager.markFired(eventId);
  }

  /** @type {EventEngineManager['setCooldown']} */
  setEventCooldown(eventId, cooldownDays) {
    requireDevBuild('setEventCooldown');
    return this.eventEngineManager.setCooldown(eventId, cooldownDays);
  }

  /** @type {EventEngineManager['setFlag']} */
  setNarrativeFlag(flagName) {
    requireDevBuild('setNarrativeFlag');
    return this.eventEngineManager.setFlag(flagName);
  }

  /**
   * As EventEngineManager.resolveChoice, except that when a choice throws, what
   * it had changed is undone, and its story closes and is not offered again until
   * a game is next loaded or started. Left open, the story would throw on every
   * try, and on every reload.
   *
   * @type {EventEngineManager['resolveChoice']}
   */
  resolveNarrativeChoice(event, choice) {
    try {
      return this._undoIfThrows(() =>
        this.eventEngineManager.resolveChoice(event, choice)
      );
    } catch (error) {
      if (this.getCurrentNarrative() === event) {
        this.eventEngineManager.dropFailedHead();
      }
      throw error;
    }
  }

  /** @type {EventEngineManager['getCurrentNarrative']} */
  getCurrentNarrative() {
    return this.eventEngineManager.getCurrentNarrative();
  }

  getNarrativeFlags() {
    return readOnlyView(this.eventEngineManager.getFlags());
  }

  getDaysElapsed() {
    return this.state?.player?.daysElapsed ?? 0;
  }

  getVisitedSystems() {
    return readOnlyView(this.state?.world?.visitedSystems ?? []);
  }

  getFactionReps() {
    /** @type {Record<string, number>} */
    const reps = {};
    for (const faction of FACTION_CONFIG.FACTIONS) {
      reps[faction] = this.getFactionRep(faction);
    }
    return reps;
  }

  getDangerFlags() {
    return readOnlyView(this.state?.world?.dangerFlags ?? {});
  }

  getEpilogueData() {
    return generateEpilogue(this.requireState());
  }

  getEpilogueStats() {
    return generateStats(this.requireState());
  }

  /**
   * Puts the game past the credits, docked at the colony's station and with the
   * tutorial skipped. Called when the credits finish and each time a
   * post-credits save is continued, so Yumi's dialogue starts again from its
   * first round.
   */
  enterPostCredits() {
    this.eventEngineManager.setFlag('post_credits');
    // There is nothing left to trade, so no step could complete
    this.skipTutorial();
    this.resetNPCInteractions('yumi_delta_pavonis');
    this.navigationManager.setDocked(true);
  }

  /**
   * Does Continue Game's work on a loaded save. The boot-time load can't do it:
   * nothing can show a toast yet, so an unlock would be saved unseen. The ship
   * resumes in orbit, even if saved while docked, or a won game past the
   * credits.
   */
  resumeGame() {
    this.saveLoadManager.clearLoadRepairs();
    // A save made during the epilogue or credits has won too
    if (
      this.getNarrativeFlags().post_credits ||
      this.requireState().meta?.victory
    ) {
      this.enterPostCredits();
    } else {
      this.navigationManager.setDocked(false);
    }
    // An older save can already meet an achievement added after it
    this.checkAchievements();
  }

  markVictory() {
    if (this.requireState().meta) {
      this.requireState().meta.victory = true;
      this.navigationManager.updateLocation(ENDGAME_CONFIG.DELTA_PAVONIS_ID);
      this.markDirty();
    }
  }

  // A teleport is not a jump, so it rolls no arrival encounters or
  // narratives; the dev panel triggers each encounter type directly.
  /** @type {NavigationManager['updateLocation']} */
  devTeleport(systemId) {
    requireDevBuild('devTeleport');
    this.navigationManager.updateLocation(systemId);
  }
}
