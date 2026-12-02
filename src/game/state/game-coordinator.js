import {
  DEFAULT_PREFERENCES,
  ENDGAME_CONFIG,
  EVENT_NAMES,
  FACTION_CONFIG,
  INTELLIGENCE_CONFIG,
} from '@game/constants.js';
import { DANGER_EVENTS } from '@game/data/danger-events.js';
import { generateEpilogue, generateStats } from '@game/data/epilogue-data.js';
import { NARRATIVE_EVENTS } from '@game/data/narrative-events.js';
import { ALL_QUESTS } from '@game/data/quest-definitions.js';
import { now } from '@game/utils/clock.js';
import { devLog } from '@game/utils/dev-logger.js';

import { AchievementsManager } from './managers/achievements.js';
import { CombatManager } from './managers/combat.js';
import { DangerManager } from './managers/danger.js';
import { DebtManager } from './managers/debt.js';
import { DIALOGUE_API, DialogueManager } from './managers/dialogue.js';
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
import { OutcomeManager } from './managers/outcome.js';
import { QuestManager } from './managers/quest-manager.js';
import { RefuelManager } from './managers/refuel.js';
import { RepairManager } from './managers/repair.js';
import { SaveLoadManager } from './managers/save-load.js';
import { ShipManager } from './managers/ship.js';
import { StateManager } from './managers/state.js';
import { TradingManager } from './managers/trading.js';
import { readOnlyKeys, readOnlyView } from './read-only-view.js';
import {
  addStateDefaults,
  applyMigrations,
  isVersionCompatible,
  validateStateStructure,
} from './state-validators.js';

/** HUD text for each requirement key, given the blocked stage's requirements. */
const TANAKA_REQUIREMENT_PROGRESS = {
  engine: (reqs) => `Repair engine to ${reqs.engineCondition}%`,
  hull: (reqs) => `Repair hull to ${reqs.hullCondition}%`,
  debt: () => "Pay off Cole's debt",
  credits: (reqs) => `Earn ₡${reqs.credits.toLocaleString()}`,
  rep: (reqs) => `Raise Tanaka's trust to ${reqs.npcRep[1]}`,
};

/**
 * GameCoordinator - Full game state coordination with event-driven reactivity
 *
 * This class is the composition root that owns all domain managers and provides
 * the unified API for game state management. It has the same shape as
 * GameCoordinator (`.state`, `.starData`, `.emit()`, `.markDirty()`, etc.)
 * so that managers receiving `this` continue to work unchanged.
 *
 * DOCUMENTATION: Method documentation is maintained in the individual manager classes
 * to avoid duplication. See the respective manager files for detailed parameter and
 * return value documentation.
 *
 * Responsibilities:
 * - Initialize new game with default values
 * - Maintain single source of truth for game state
 * - Provide unified API through delegation to specialized managers
 * - Emit events on state mutations for UI reactivity
 * - Support multiple subscribers per event type
 */
export class GameCoordinator {
  constructor(
    starData,
    wormholeData,
    navigationSystem = /** @type {import('@game/game-navigation.js').NavigationSystem|null} */ (
      null
    )
  ) {
    this.starData = starData;
    this.wormholeData = wormholeData;
    this.navigationSystem = navigationSystem;

    // Animation system reference (set by StarMapCanvas after scene initialization)
    // Used by useAnimationLock hook to check animation state
    this.animationSystem = null;

    // Initialize with null state (will be set by initNewGame or loadGame)
    this.state = null;

    // Managers that read the whole state get this view, never the root, so a
    // write must go through the slice's owner, which emits and marks dirty.
    const readState = () => readOnlyView(this.state);

    // Initialize managers
    this.eventSystemManager = new EventSystemManager();
    this.stateManager = new StateManager({
      getPlayerCredits: () => this.state.player.credits,
      setPlayerCredits: (value) => {
        this.state.player.credits = value;
      },
      getPlayerDebt: () => this.state.player.debt,
      setPlayerDebt: (value) => {
        this.state.player.debt = value;
      },
      getShipFuel: () => this.state.ship.fuel,
      setShipFuel: (value) => {
        this.state.ship.fuel = value;
      },
      getShipCargo: () => this.state.ship.cargo,
      setShipCargo: (value) => {
        this.state.ship.cargo = value;
      },
      getShipCargoCapacity: () => this.state.ship.cargoCapacity,
      getPlayer: () => readState().player,
      getShip: () => readState().ship,
      getActiveMissions: () => this.state.missions?.active,
      getOwnState: () => ({ stats: this.state.stats }),
      getState: readState,
      getFuelCapacity: () => this.shipManager.getFuelCapacity(),
      emit: (...args) => this.emit(...args),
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
    this.tradingManager = new TradingManager({
      getOwnState: () => ({
        priceKnowledge: this.state.world.priceKnowledge,
        marketConditions: this.state.world.marketConditions,
        currentSystemPrices: this.state.world.currentSystemPrices,
      }),
      setCurrentSystemPrices: (prices) => {
        this.state.world.currentSystemPrices = prices;
      },
      getCredits: () => this.state.player.credits,
      getCurrentSystem: () => this.state.player.currentSystem,
      getShipCargo: () => this.state.ship.cargo,
      getCargoRemaining: () => this.stateManager.getCargoRemaining(),
      getDaysElapsed: () => this.state.player.daysElapsed,
      getDangerZone: (systemId) => this.dangerManager.getDangerZone(systemId),
      getActiveEvents: () => this.state.world.activeEvents,
      updateCredits: (value) => this.stateManager.updateCredits(value),
      updateCargo: (newCargo) => this.stateManager.updateCargo(newCargo),
      applyTradeWithholding: (totalRevenue) =>
        this.debtManager.applyWithholding(totalRevenue),
      getBestServiceDiscount: (serviceType) =>
        this.getBestServiceDiscount(serviceType),
      checkAchievements: () => this.achievementsManager.checkAchievements(),
      updateStats: (key, delta) => this.stateManager.updateStats(key, delta),
      markDirty: () => this.markDirty(),
      emit: (...args) => this.emit(...args),
      starData: this.starData,
    });
    this.shipManager = new ShipManager({
      // fuel and cargo are StateManager's: ShipManager writes them through it
      getOwnState: () => readOnlyKeys(this.state.ship, ['fuel', 'cargo']),
      updateFuel: (value) => this.stateManager.updateFuel(value),
      getCredits: () => this.state.player.credits,
      getCargoRemaining: () => this.stateManager.getCargoRemaining(),
      updateCredits: (value) => this.stateManager.updateCredits(value),
      updateCargo: (newCargo) => this.stateManager.updateCargo(newCargo),
      markDirty: () => this.markDirty(),
      emit: (...args) => this.emit(...args),
    });
    this.npcManager = new NPCManager({
      getOwnState: () => this.state.npcs,
      getDaysElapsed: () => this.state.player.daysElapsed,
      getCredits: () => this.state.player.credits,
      getShipCargo: () => this.state.ship.cargo,
      getShipQuirks: () => this.state.ship.quirks,
      getCargoRemaining: () => this.stateManager.getCargoRemaining(),
      updateCredits: (value) => this.stateManager.updateCredits(value),
      updateCargo: (newCargo) => this.stateManager.updateCargo(newCargo),
      addToCargoArray: (cargoArray, sourceStack, qty) =>
        this.shipManager.addToCargoArray(cargoArray, sourceStack, qty),
      checkAchievements: () => this.achievementsManager.checkAchievements(),
      markDirty: () => this.markDirty(),
      emit: (...args) => this.emit(...args),
      starData: this.starData,
    });
    this.navigationManager = new NavigationManager({
      getOwnState: () => ({
        currentSystem: this.state.player.currentSystem,
        visitedSystems: this.state.world.visitedSystems,
        pendingArrival: this.state.player.pendingArrival,
      }),
      setCurrentSystem: (systemId) => {
        this.state.player.currentSystem = systemId;
      },
      setPendingArrival: (value) => {
        this.state.player.pendingArrival = value;
      },
      getDangerZone: (systemId) => this.dangerManager.getDangerZone(systemId),
      getBestServiceDiscount: (serviceType) =>
        this.getBestServiceDiscount(serviceType),
      chargeStationFee: (fee) => this.debtManager.chargeStationFee(fee),
      giveArrivalGift: (systemId) => this.npcManager.giveOkonkwoGift(systemId),
      setCurrentSystemPrices: (prices) =>
        this.tradingManager.setCurrentSystemPrices(prices),
      getDaysElapsed: () => this.state.player.daysElapsed,
      getActiveEvents: () => this.state.world.activeEvents,
      getMarketConditions: () => this.state.world.marketConditions,
      updateStats: (key, delta) => this.stateManager.updateStats(key, delta),
      markDocked: (systemId) => this.eventEngineManager.markDocked(systemId),
      getPriceKnowledge: () => this.state.world.priceKnowledge,
      updatePriceKnowledge: (systemId, prices, lastVisit, source) =>
        this.tradingManager.updatePriceKnowledge(
          systemId,
          prices,
          lastVisit,
          source
        ),
      checkAchievements: () => this.achievementsManager.checkAchievements(),
      getShip: () => readState().ship,
      calculateShipCapabilities: () => this.calculateShipCapabilities(),
      applyQuirkModifiers: (...args) => this.applyQuirkModifiers(...args),
      // Read at call time: some callers attach navigationSystem after construction
      validateJump: (
        /** @type {Parameters<import('@game/game-navigation.js').NavigationSystem['validateJump']>} */ ...args
      ) => this.requireNavigationSystem().validateJump(...args),
      updateFuel: (value) => this.updateFuel(value),
      updateTime: (days) => this.updateTime(days),
      updateShipCondition: (...args) => this.updateShipCondition(...args),
      beginJump: () => this.beginJump(),
      endJump: () => this.endJump(),
      completeJump: (systemId) => this.completeJump(systemId),
      updatePassengerSatisfaction: (event) =>
        this.updatePassengerSatisfaction(event),
      markDirty: () => this.markDirty(),
      emit: (...args) => this.emit(...args),
      starData: this.starData,
    });
    this.refuelManager = new RefuelManager({
      getShipFuel: () => this.state.ship.fuel,
      getCredits: () => this.state.player.credits,
      getCurrentSystem: () => this.state.player.currentSystem,
      getFuelCapacity: () => this.shipManager.getFuelCapacity(),
      updateCredits: (value) => this.stateManager.updateCredits(value),
      updateFuel: (value) => this.stateManager.updateFuel(value),
      markDirty: () => this.markDirty(),
      emit: (...args) => this.emit(...args),
      starData: this.starData,
    });
    this.repairManager = new RepairManager({
      getShipCondition: () => ({
        hull: this.state.ship.hull,
        engine: this.state.ship.engine,
        lifeSupport: this.state.ship.lifeSupport,
      }),
      getCredits: () => this.state.player.credits,
      getDaysElapsed: () => this.state.player.daysElapsed,
      recordFreeRepair: (npcId) => this.npcManager.recordFreeRepair(npcId),
      getNPCRep: (npcId) => this.npcManager.getNPCRep(npcId),
      getStoredNPCState: (npcId) => this.npcManager.getStoredNPCState(npcId),
      validateAndGetNPCData: (npcId) =>
        this.npcManager.validateAndGetNPCData(npcId),
      getRepTier: (rep) => this.npcManager.getRepTier(rep),
      updateCredits: (value) => this.stateManager.updateCredits(value),
      updateShipCondition: (hull, engine, lifeSupport) =>
        this.shipManager.updateShipCondition(hull, engine, lifeSupport),
      advanceTime: (newDays) => this.eventsManager.updateTime(newDays),
      updatePassengerSatisfaction: (event) =>
        this.updatePassengerSatisfaction(event),
      markDirty: () => this.markDirty(),
    });
    this.dialogueManager = new DialogueManager({
      getOwnState: () => this.state.dialogue,
      emit: this.emit.bind(this),
      // Looked up at call time, so a method replaced later (a test spy) is
      // the one called; a name the game lacks still fails here, at startup
      dialogueApi: Object.fromEntries(
        DIALOGUE_API.map((name) => {
          if (typeof this[name] !== 'function') {
            throw new Error(`DIALOGUE_API names ${name}, which the game lacks`);
          }
          return [name, (...args) => this[name](...args)];
        })
      ),
    });
    this.eventsManager = new EventsManager({
      getOwnState: () => ({
        activeEvents: this.state.world.activeEvents,
        daysElapsed: this.state.player.daysElapsed,
      }),
      setDaysElapsed: (newDays) => {
        this.state.player.daysElapsed = newDays;
      },
      setActiveEvents: (events) => {
        this.state.world.activeEvents = events;
      },
      getPriceKnowledge: () => this.state.world.priceKnowledge,
      getMarketConditions: () => this.state.world.marketConditions,
      incrementPriceKnowledgeStaleness: (days) =>
        this.tradingManager.incrementPriceKnowledgeStaleness(days),
      applyMarketRecovery: (daysPassed) =>
        this.tradingManager.applyMarketRecovery(daysPassed),
      recalculatePricesForKnownSystems: () =>
        this.tradingManager.recalculatePricesForKnownSystems(),
      checkLoanDefaults: () => this.npcManager.checkLoanDefaults(),
      processDebtTick: () => {
        this.debtManager.applyInterest();
        return this.debtManager.checkCheckpoint();
      },
      checkMissionDeadlines: () => this.missionManager.checkMissionDeadlines(),
      cleanupOldIntelligence: () =>
        this.tradingManager.cleanupOldIntelligence(),
      markDirty: () => this.markDirty(),
      emit: (...args) => this.emit(...args),
      starData: this.starData,
    });
    this.infoBrokerManager = new InfoBrokerManager({
      getState: readState,
      getPriceKnowledge: () => this.state.world.priceKnowledge,
      getCredits: () => this.state.player.credits,
      updateCredits: (value) => this.stateManager.updateCredits(value),
      updateStats: (key, delta) => this.stateManager.updateStats(key, delta),
      updatePriceKnowledge: (systemId, prices, lastVisit, source) =>
        this.tradingManager.updatePriceKnowledge(
          systemId,
          prices,
          lastVisit,
          source
        ),
      getActiveEvents: () => this.state.world.activeEvents,
      getCurrentSystem: () => this.state.player.currentSystem,
      getShipUpgrades: () => this.state.ship.upgrades,
      markDirty: () => this.markDirty(),
      emit: (...args) => this.emit(...args),
      starData: this.starData,
      navigationSystem: this.navigationSystem,
    });
    this.dangerManager = new DangerManager({
      getKarma: () => this.state.player.karma,
      setKarma: (value) => {
        this.state.player.karma = value;
      },
      getOwnState: () => ({
        factions: this.state.player.factions,
        dangerFlags: this.state.world.dangerFlags,
      }),
      getCurrentSystem: () => this.state.player.currentSystem,
      getShipCargo: () => this.state.ship.cargo,
      getShipUpgrades: () => this.state.ship.upgrades,
      updateStats: (key, delta) => this.stateManager.updateStats(key, delta),
      updateCargo: (newCargo) => this.stateManager.updateCargo(newCargo),
      checkAchievements: () => this.achievementsManager.checkAchievements(),
      markDirty: () => this.markDirty(),
      emit: (...args) => this.emit(...args),
      starData: this.starData,
    });
    this.combatManager = new CombatManager({
      getDaysElapsed: () => this.state.player.daysElapsed,
      getCurrentSystem: () => this.state.player.currentSystem,
      getShipQuirks: () => this.state.ship.quirks,
      getShipUpgrades: () => this.state.ship.upgrades,
      getShipEngine: () => this.state.ship.engine,
      getKarma: () => this.state.player.karma,
      incrementDangerFlag: (flagName) =>
        this.dangerManager.incrementDangerFlag(flagName),
      emit: this.emit.bind(this),
      markDirty: this.markDirty.bind(this),
    });
    this.negotiationManager = new NegotiationManager({
      getDaysElapsed: () => this.state.player.daysElapsed,
      getCurrentSystem: () => this.state.player.currentSystem,
      getKarma: () => this.state.player.karma,
      getShipCargo: () => this.state.ship.cargo,
      getCredits: () => this.state.player.credits,
      getActiveMissions: () => this.state.missions?.active,
      getHasPriorIntel: () => this.state.world?.flags?.hasPriorIntel || false,
      incrementDangerFlag: (flagName) =>
        this.dangerManager.incrementDangerFlag(flagName),
      emit: this.emit.bind(this),
      markDirty: this.markDirty.bind(this),
    });
    this.inspectionManager = new InspectionManager({
      getDaysElapsed: () => this.state.player.daysElapsed,
      getCurrentSystem: () => this.state.player.currentSystem,
      getShipCargo: () => this.state.ship.cargo,
      getShipHiddenCargo: () => this.state.ship.hiddenCargo,
      getShipQuirks: () => this.state.ship.quirks,
      getShipUpgrades: () => this.state.ship.upgrades,
      getCredits: () => this.state.player.credits,
      getDangerZone: (systemId) => this.dangerManager.getDangerZone(systemId),
      countRestrictedGoods: (cargo, zone, systemId) =>
        this.dangerManager.countRestrictedGoods(cargo, zone, systemId),
      incrementDangerFlag: (flagName) =>
        this.dangerManager.incrementDangerFlag(flagName),
      emit: this.emit.bind(this),
      markDirty: this.markDirty.bind(this),
    });
    this.distressManager = new DistressManager({
      getDaysElapsed: () => this.state.player.daysElapsed,
      getCurrentSystem: () => this.state.player.currentSystem,
      getFuel: () => this.state.ship.fuel,
      getLifeSupport: () => this.state.ship.lifeSupport,
      incrementDangerFlag: (flagName) =>
        this.dangerManager.incrementDangerFlag(flagName),
      emit: this.emit.bind(this),
      markDirty: this.markDirty.bind(this),
    });
    this.mechanicalFailureManager = new MechanicalFailureManager({
      getDaysElapsed: () => this.state.player.daysElapsed,
      getCurrentSystem: () => this.state.player.currentSystem,
      getShipCondition: () => ({
        hull: this.state.ship.hull,
        engine: this.state.ship.engine,
        lifeSupport: this.state.ship.lifeSupport,
      }),
      getCredits: () => this.state.player.credits,
      getShipQuirks: () => this.state.ship.quirks,
      getShipUpgrades: () => this.state.ship.upgrades,
      getKarma: () => this.state.player.karma,
      emit: this.emit.bind(this),
      markDirty: this.markDirty.bind(this),
    });
    this.missionManager = new MissionManager({
      getOwnState: () => this.state.missions,
      getDaysElapsed: () => this.state.player.daysElapsed,
      getCurrentSystem: () => this.state.player.currentSystem,
      getCredits: () => this.state.player.credits,
      getShipCargo: () => this.state.ship.cargo,
      getShipHiddenCargo: () => this.state.ship.hiddenCargo,
      updateCargo: (newCargo) => this.stateManager.updateCargo(newCargo),
      updateHiddenCargo: (newHidden) =>
        this.shipManager.updateHiddenCargo(newHidden),
      getCargoRemaining: () => this.stateManager.getCargoRemaining(),
      getDangerZone: (systemId) => this.dangerManager.getDangerZone(systemId),
      getFactionRep: (faction) => this.dangerManager.getFactionRep(faction),
      updateCredits: (value) => this.stateManager.updateCredits(value),
      applyTradeWithholding: (totalRevenue) =>
        this.debtManager.applyWithholding(totalRevenue),
      modifyFactionRep: (faction, amount, reason) =>
        this.dangerManager.modifyFactionRep(faction, amount, reason),
      modifyRep: (npcId, amount, reason) =>
        this.npcManager.modifyRep(npcId, amount, reason),
      modifyKarma: (amount, reason) =>
        this.dangerManager.modifyKarma(amount, reason),
      modifyColeRep: (delta) => this.debtManager.modifyColeRep(delta),
      applyColeFavorFailure: (mandatory) =>
        this.debtManager.applyFavorFailure(mandatory),
      removeCargoForMission: (goodType, qty) =>
        this.shipManager.removeCargoForMission(goodType, qty),
      updateStats: (key, delta) => this.stateManager.updateStats(key, delta),
      isTanakaQuestActive: () => this.questManager.isTanakaQuestActive(),
      markDirty: () => this.markDirty(),
      emit: (...args) => this.emit(...args),
      starData: this.starData,
      wormholeData: this.wormholeData,
    });
    this.eventEngineManager = new EventEngineManager({
      getOwnState: () => this.state.world.narrativeEvents,
      getState: readState,
      getDaysElapsed: () => this.state.player.daysElapsed,
    });
    this.questManager = new QuestManager({
      getOwnState: () => this.state.quests,
      getDaysElapsed: () => this.state.player.daysElapsed,
      getCurrentSystem: () => this.state.player.currentSystem,
      getCredits: () => this.state.player.credits,
      getShipCargo: () => this.state.ship.cargo,
      getShipHull: () => this.state.ship.hull,
      getShipEngine: () => this.state.ship.engine,
      getShipUpgrades: () => this.state.ship.upgrades,
      getNpcs: () => this.state.npcs,
      getDebt: () => this.state.player.debt,
      getNarrativeFlags: () => this.state.world?.narrativeEvents?.flags,
      updateCredits: (value) => this.stateManager.updateCredits(value),
      modifyRepRaw: (npcId, amount, reason) =>
        this.npcManager.modifyRepRaw(npcId, amount, reason),
      modifyKarma: (amount, reason) =>
        this.dangerManager.modifyKarma(amount, reason),
      removeCargoForMission: (goodType, qty) =>
        this.shipManager.removeCargoForMission(goodType, qty),
      setShipEngine: (value) => {
        const { hull, lifeSupport } = this.state.ship;
        this.shipManager.updateShipCondition(hull, value, lifeSupport);
      },
      addShipUpgrade: (upgrade) => this.shipManager.addUpgrade(upgrade),
      updateStats: (key, delta) => this.stateManager.updateStats(key, delta),
      markDirty: this.markDirty.bind(this),
      emit: this.emit.bind(this),
      subscribe: this.subscribe.bind(this),
      starData: this.starData,
    });
    // Built after QuestManager so quest docking logic runs before dock events.
    this.encounterTriggerManager = new EncounterTriggerManager({
      getState: readState,
      checkEvents: (eventType, context, rng) =>
        this.eventEngineManager.checkEvents(eventType, context, rng),
      getEventById: (id) => this.eventEngineManager.getEventById(id),
      calculatePirateEncounterChance: (systemId, gameState) =>
        this.dangerManager.calculatePirateEncounterChance(systemId, gameState),
      calculateInspectionChance: (systemId, gameState) =>
        this.dangerManager.calculateInspectionChance(systemId, gameState),
      checkMechanicalFailure: () =>
        this.mechanicalFailureManager.checkMechanicalFailure(),
      checkDistressCall: () => this.distressManager.checkDistressCall(),
      canOfferColeFavor: () => this.canOfferColeFavor(),
      emit: (...args) => this.emit(...args),
      subscribe: this.subscribe.bind(this),
      starData: this.starData,
    });
    // Routed through the facade, not the managers, so an outcome goes through
    // the same entry points as every other caller.
    this.outcomeManager = new OutcomeManager({
      getState: readState,
      updateFuel: (...args) => this.updateFuel(...args),
      updateShipCondition: (...args) => this.updateShipCondition(...args),
      updateCredits: (...args) => this.updateCredits(...args),
      updateDebt: (...args) => this.updateDebt(...args),
      updateCargo: (...args) => this.updateCargo(...args),
      getCargoRemaining: () => this.getCargoRemaining(),
      clearHiddenCargo: () => this.clearHiddenCargo(),
      removeRestrictedCargo: () => this.removeRestrictedCargo(),
      failMissionsDueToCargoLoss: () => this.failMissionsDueToCargoLoss(),
      // An outcome's day cost lands while its panel is still open, so the
      // time check is held back like a jump's; the next tick or dock runs it.
      updateTime: (...args) => {
        this.beginJump();
        try {
          this.updateTime(...args);
        } finally {
          this.endJump();
        }
      },
      failMissionById: (...args) => this.failMissionById(...args),
      resolveColeFavor: (choice) => this.resolveColeFavor(choice),
      modifyFactionRep: (...args) => this.modifyFactionRep(...args),
      modifyKarma: (...args) => this.modifyKarma(...args),
      modifyAllPassengerSatisfaction: (...args) =>
        this.modifyAllPassengerSatisfaction(...args),
      updatePassengerSatisfaction: (event) =>
        this.updatePassengerSatisfaction(event),
      markDirty: () => this.markDirty(),
    });
    this.debtManager = new DebtManager({
      getOwnState: () => ({
        debt: this.state.player.debt,
        finance: this.state.player.finance,
      }),
      initFinance: (financeObj) => {
        this.state.player.finance = financeObj;
      },
      getDaysElapsed: () => this.state.player.daysElapsed,
      getCredits: () => this.state.player.credits,
      getShipCargo: () => this.state.ship.cargo,
      getCurrentSystem: () => this.state.player.currentSystem,
      getActiveMissions: () => this.state.missions?.active ?? [],
      acceptMission: (mission) => this.missionManager.acceptMission(mission),
      updateDebt: (amount) => this.stateManager.updateDebt(amount),
      getServiceDiscount: (npcId, serviceType) =>
        this.npcManager.getServiceDiscount(npcId, serviceType),
      updateCredits: (value) => this.stateManager.updateCredits(value),
      modifyRepRaw: (npcId, amount, reason) =>
        this.npcManager.modifyRepRaw(npcId, amount, reason),
      markDirty: () => this.markDirty(),
      emit: (...args) => this.emit(...args),
      setNarrativeFlag: (flag) => this.setNarrativeFlag(flag),
      starData: this.starData,
    });
    this.achievementsManager = new AchievementsManager({
      getOwnState: () => this.state.achievements,
      getNpcs: () => this.state.npcs,
      getDangerFlags: () => this.state.world?.dangerFlags,
      getKarma: () => this.state.player?.karma,
      getDaysElapsed: () => this.state.player.daysElapsed,
      getStats: () => this.state.stats,
      getVisitedSystems: () => this.state.world?.visitedSystems,
      markDirty: this.markDirty.bind(this),
      emit: this.emit.bind(this),
    });
  }

  /**
   * Set the animation system reference
   *
   * Called by StarMapCanvas after scene initialization to make the animation
   * system accessible to React components via useAnimationLock hook.
   *
   * React Migration Spec: Requirements 43.2, 43.5
   *
   * @param {import('@game/engine/game-animation.js').JumpAnimationSystem|null} animationSystem - The animation system instance, or null on unmount
   */
  setAnimationSystem(animationSystem) {
    this.animationSystem = animationSystem;
  }

  // ========================================================================
  // SHIP CONFIGURATION
  // ========================================================================

  assignShipQuirks(rng) {
    return this.shipManager.assignShipQuirks(rng);
  }

  applyQuirkModifiers(baseValue, attribute, quirks) {
    return this.shipManager.applyQuirkModifiers(baseValue, attribute, quirks);
  }

  getQuirkDefinition(quirkId) {
    return this.shipManager.getQuirkDefinition(quirkId);
  }

  getUpgradeDefinition(upgradeId) {
    return this.shipManager.getUpgradeDefinition(upgradeId);
  }

  addQuirk(quirkId) {
    return this.shipManager.addQuirk(quirkId);
  }

  removeQuirk(quirkId) {
    return this.shipManager.removeQuirk(quirkId);
  }

  addUpgrade(upgradeId) {
    return this.shipManager.addUpgrade(upgradeId);
  }

  removeUpgrade(upgradeId) {
    return this.shipManager.removeUpgrade(upgradeId);
  }

  addToCargoArray(cargoArray, sourceStack, qty) {
    return this.shipManager.addToCargoArray(cargoArray, sourceStack, qty);
  }

  // ========================================================================
  // GAME LIFECYCLE
  // ========================================================================

  /**
   * Initialize a new game with default values
   * Uses InitializationManager for state creation but maintains control over state assignment
   *
   * @returns {Object} Complete initial game state
   */
  initNewGame(gameSeed = now().toString()) {
    const completeState =
      this.initializationManager.createInitialState(gameSeed);

    this.state = completeState;

    this._registerEventEngine();

    devLog('New game initialized:', completeState);

    this._emitAllStateEvents(completeState);

    return completeState;
  }

  /**
   * Restore game state from raw save data
   *
   * Single canonical path for state restoration. Validates, migrates,
   * adds defaults, assigns state, registers event engine, and emits
   * UI events.
   *
   * @param {import("@game/state/game-state").RawSave} rawState - Raw state data (e.g., from localStorage parse)
   * @returns {{success: true, state: import('@game/state/game-state').GameState} | {success: false, reason: string}}
   */
  restoreState(rawState) {
    if (!rawState) {
      return { success: false, reason: 'No state data provided' };
    }

    // No version at all means the data isn't a save, not an old one
    if (!rawState.meta?.version) {
      return {
        success: false,
        reason: 'Save data is corrupted and could not be read',
      };
    }

    if (!isVersionCompatible(rawState.meta.version)) {
      return {
        success: false,
        reason: `Incompatible save version: ${rawState.meta.version}`,
      };
    }

    // The checks above confirmed meta.version, which is all migration reads
    const migratedState = this._applyMigrations(
      /** @type {import('@game/state/game-state').VersionedSave} */ (rawState)
    );

    // NaN credits persist as null (issue #57). The true balance is
    // unrecoverable, but resetting it beats rejecting the whole save.
    if (migratedState.player && migratedState.player.credits === null) {
      console.warn('Save had corrupted credits (NaN), resetting to 0');
      migratedState.player.credits = 0;
    }

    // The same NaN sale added NaN to the lifetime counters, persisted as null
    const stats = migratedState.stats;
    if (stats && typeof stats === 'object') {
      for (const key of Object.keys(stats)) {
        if (stats[key] === null) {
          console.warn(`Save had corrupted stat ${key} (NaN), resetting to 0`);
          stats[key] = 0;
        }
      }
    }

    if (
      !validateStateStructure(migratedState) ||
      !this.starData.some((s) => s.id === migratedState.player.currentSystem)
    ) {
      return {
        success: false,
        reason: 'Save data failed structure validation',
      };
    }

    const restoredState = addStateDefaults(migratedState, this.starData);

    // The steps below need this.state installed, so a throw must put the
    // previous state back rather than leave a half-restored coordinator.
    const previousState = this.state;
    this.state = restoredState;
    // Emits run gameplay subscribers (the time-based encounter trigger), so
    // they go last: a throw before them leaves nothing to undo or re-emit.
    let emitted = false;

    try {
      this._registerEventEngine();

      // Catch up achievements that already meet thresholds (e.g. saves from
      // before the achievements system, or new achievements added in updates).
      this.achievementsManager.checkAchievements();

      emitted = true;
      this._emitAllStateEvents(restoredState);
    } catch (error) {
      this.state = previousState;
      if (emitted && previousState) this._emitAllStateEvents(previousState);
      throw error;
    }

    devLog('State restored successfully');

    return { success: true, state: restoredState };
  }

  /**
   * Apply version migration chain to raw state
   * @param {import("@game/state/game-state").VersionedSave} state - State to migrate
   * @returns {import("@game/state/game-state").VersionedSave} Migrated state
   * @private
   */
  _applyMigrations(state) {
    return applyMigrations(state);
  }

  /**
   * Register narrative events, danger events, and quests with the event engine.
   * Shared by initNewGame() and restoreState().
   * @private
   */
  _registerEventEngine() {
    this.eventEngineManager.clearEvents();
    this.eventEngineManager.registerEvents(NARRATIVE_EVENTS);
    this.eventEngineManager.registerEvents(DANGER_EVENTS);
    ALL_QUESTS.forEach((quest) => this.questManager.registerQuest(quest));
  }

  /**
   * Emit all state events for UI synchronization.
   * Shared by initNewGame() and restoreState().
   * @param {Object} state - Complete game state
   * @private
   */
  _emitAllStateEvents(state) {
    const { player, ship, world } = state;

    this.emit(EVENT_NAMES.CREDITS_CHANGED, player.credits);
    this.emit(EVENT_NAMES.DEBT_CHANGED, player.debt);
    this.emit(EVENT_NAMES.FUEL_CHANGED, ship.fuel);
    this.emit(EVENT_NAMES.CARGO_CHANGED, ship.cargo);
    this.emit(EVENT_NAMES.HIDDEN_CARGO_CHANGED, ship.hiddenCargo);
    this.emit(EVENT_NAMES.LOCATION_CHANGED, player.currentSystem);
    this.emit(EVENT_NAMES.TIME_CHANGED, player.daysElapsed);
    this.emit(EVENT_NAMES.PRICE_KNOWLEDGE_CHANGED, world.priceKnowledge);
    this.emit(EVENT_NAMES.ACTIVE_EVENTS_CHANGED, world.activeEvents);
    this.emit(EVENT_NAMES.SHIP_CONDITION_CHANGED, {
      hull: ship.hull,
      engine: ship.engine,
      lifeSupport: ship.lifeSupport,
    });
    this.emit(EVENT_NAMES.UPGRADES_CHANGED, ship.upgrades);
    this.emit(EVENT_NAMES.CARGO_CAPACITY_CHANGED, ship.cargoCapacity);
    this.emit(
      EVENT_NAMES.FUEL_CAPACITY_CHANGED,
      this.shipManager.getFuelCapacity()
    );
    this.emit(EVENT_NAMES.QUIRKS_CHANGED, ship.quirks);
    this.emit(EVENT_NAMES.SHIP_NAME_CHANGED, ship.name);
    this.emit(EVENT_NAMES.DIALOGUE_CHANGED, { ...state.dialogue });
    this.emit(EVENT_NAMES.NPCS_CHANGED, { ...(state.npcs || {}) });
    this.emit(EVENT_NAMES.KARMA_CHANGED, player.karma || 0);
    this.emit(EVENT_NAMES.FACTION_REP_CHANGED, player.factions || {});
    if (player.finance) {
      this.emit(EVENT_NAMES.FINANCE_CHANGED, player.finance);
    }
    if (state.missions) {
      this.emit(EVENT_NAMES.MISSIONS_CHANGED, { ...state.missions });
    }
    if (state.quests) {
      this.emit(EVENT_NAMES.QUEST_CHANGED, { ...state.quests });
    }
    if (state.achievements) {
      this.emit(EVENT_NAMES.ACHIEVEMENTS_CHANGED, { ...state.achievements });
    }
    if (state.preferences) {
      this.emit(EVENT_NAMES.PREFERENCES_CHANGED, { ...state.preferences });
    }
  }

  // ========================================================================
  // EVENT SYSTEM
  // ========================================================================

  subscribe(eventType, callback) {
    return this.eventSystemManager.subscribe(eventType, callback);
  }

  unsubscribe(eventType, callback) {
    return this.eventSystemManager.unsubscribe(eventType, callback);
  }

  emit(eventType, data) {
    return this.eventSystemManager.emit(eventType, data);
  }

  get subscribers() {
    return this.eventSystemManager.getSubscribers();
  }

  // ========================================================================
  // STATE QUERIES
  // ========================================================================

  /**
   * Returns the whole game state as a read-only view; any write through it
   * throws. Change state through the facade method that owns the slice.
   * @returns {Object|null} null before a game is started or loaded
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
    return this.stateManager.getCargoUsed();
  }

  getCargoRemaining() {
    return this.stateManager.getCargoRemaining();
  }

  getFuelCapacity() {
    return this.shipManager.getFuelCapacity();
  }

  isSystemVisited(systemId) {
    return this.navigationManager.isSystemVisited(systemId);
  }

  getShipCondition() {
    return this.shipManager.getShipCondition();
  }

  checkConditionWarnings() {
    return this.shipManager.checkConditionWarnings();
  }

  getPriceKnowledge() {
    return readOnlyView(this.tradingManager.getPriceKnowledge());
  }

  getCurrentSystemPrices() {
    return readOnlyView(this.tradingManager.getCurrentSystemPrices());
  }

  getKnownPrices(systemId) {
    return readOnlyView(this.tradingManager.getKnownPrices(systemId));
  }

  hasVisitedSystem(systemId) {
    return this.tradingManager.hasVisitedSystem(systemId);
  }

  // ========================================================================
  // STATE MUTATIONS
  // ========================================================================

  updateCredits(newCredits) {
    return this.stateManager.updateCredits(newCredits);
  }

  updateDebt(newDebt) {
    return this.stateManager.updateDebt(newDebt);
  }

  updateFuel(newFuel) {
    return this.stateManager.updateFuel(newFuel);
  }

  updateCargo(newCargo) {
    return this.stateManager.updateCargo(newCargo);
  }

  updateLocation(newSystemId) {
    return this.navigationManager.updateLocation(newSystemId);
  }

  // Many tests build a coordinator without one, and the game attaches it at
  // startup, so a missing one is a wiring bug worth naming
  requireNavigationSystem() {
    if (!this.navigationSystem) {
      throw new Error('GameCoordinator has no NavigationSystem attached');
    }
    return this.navigationSystem;
  }

  getRouteIndicator(fromSystemId, toSystemId) {
    return this.requireNavigationSystem().getRouteIndicator(
      fromSystemId,
      toSystemId
    );
  }

  getConnectedSystems(systemId) {
    return this.requireNavigationSystem().getConnectedSystems(systemId);
  }

  previewJump(targetSystemId) {
    return this.navigationManager.previewJump(targetSystemId);
  }

  /**
   * Jump to a connected system, then play the jump animation if one is
   * attached. State is committed before the animation starts.
   *
   * @param {number} targetSystemId - Destination system ID
   * @returns {Promise<{success: boolean, reason?: string|null}>}
   */
  async executeJump(targetSystemId) {
    const fromSystemId = this.state.player.currentSystem;
    const result = this.navigationManager.executeJump(targetSystemId);
    if (!result.success || !this.animationSystem) {
      return result;
    }

    await this.animationSystem.playJumpAnimation(
      fromSystemId,
      targetSystemId,
      () => this.emit(EVENT_NAMES.JUMP_ANIMATION_NEAR_END)
    );
    return result;
  }

  setCredits(amount) {
    return this.stateManager.setCredits(amount);
  }

  setDebt(amount) {
    return this.stateManager.setDebt(amount);
  }

  setFuel(amount) {
    return this.stateManager.setFuel(amount);
  }

  updateTime(newDays) {
    return this.eventsManager.updateTime(newDays);
  }

  updateShipName(newName) {
    this.shipManager.updateShipName(newName);
  }

  updateShipCondition(hull, engine, lifeSupport) {
    this.shipManager.updateShipCondition(hull, engine, lifeSupport);
  }

  updateMarketConditions(systemId, goodType, quantityDelta) {
    return this.tradingManager.updateMarketConditions(
      systemId,
      goodType,
      quantityDelta
    );
  }

  applyMarketRecovery(daysPassed) {
    return this.tradingManager.applyMarketRecovery(daysPassed);
  }

  updatePriceKnowledge(
    systemId,
    prices,
    lastVisit = 0,
    source = INTELLIGENCE_CONFIG.SOURCES.VISITED
  ) {
    return this.tradingManager.updatePriceKnowledge(
      systemId,
      prices,
      lastVisit,
      source
    );
  }

  incrementPriceKnowledgeStaleness(days = 1) {
    return this.tradingManager.incrementPriceKnowledgeStaleness(days);
  }

  recalculatePricesForKnownSystems() {
    return this.tradingManager.recalculatePricesForKnownSystems();
  }

  // ========================================================================
  // ECONOMIC EVENTS SYSTEM
  // ========================================================================

  getActiveEvents() {
    return readOnlyView(this.eventsManager.getActiveEvents());
  }

  updateActiveEvents(newEvents) {
    return this.eventsManager.updateActiveEvents(newEvents);
  }

  getActiveEventForSystem(systemId) {
    return readOnlyView(this.eventsManager.getActiveEventForSystem(systemId));
  }

  getEventType(eventTypeKey) {
    return this.eventsManager.getEventType(eventTypeKey);
  }

  // ========================================================================
  // INFORMATION BROKER SYSTEM
  // ========================================================================

  getIntelligenceCost(systemId, discount = 0) {
    return this.infoBrokerManager.getIntelligenceCost(systemId, discount);
  }

  validateIntelligencePurchase(systemId, discount = 0) {
    return this.infoBrokerManager.validateIntelligencePurchase(
      systemId,
      discount
    );
  }

  purchaseIntelligence(systemId, discount = 0) {
    return this.infoBrokerManager.purchaseIntelligence(systemId, discount);
  }

  getRumorCost(discount = 0) {
    return this.infoBrokerManager.getRumorCost(discount);
  }

  validateRumorPurchase(discount = 0) {
    return this.infoBrokerManager.validateRumorPurchase(discount);
  }

  purchaseRumor(discount = 0) {
    return this.infoBrokerManager.purchaseRumor(discount);
  }

  listAvailableIntelligence() {
    return this.infoBrokerManager.listAvailableIntelligence();
  }

  // ========================================================================
  // NPC REPUTATION SYSTEM
  // ========================================================================

  validateAndGetNPCData(npcId) {
    return this.npcManager.validateAndGetNPCData(npcId);
  }

  getRepTier(rep) {
    return this.npcManager.getRepTier(rep);
  }

  /**
   * Returns the NPC's record as a read-only view, creating and saving a
   * default record first if the NPC has none. Not for use during render.
   *
   * @param {string} npcId - NPC identifier
   * @returns {Object}
   */
  getNPCState(npcId) {
    return readOnlyView(this.npcManager.getNPCState(npcId));
  }

  /**
   * Every NPC record that exists so far, keyed by NPC id. Unlike
   * getNPCState, this never creates a record or stamps lastInteraction.
   * @returns {Object<string, Object>} Read-only view
   */
  getNPCStates() {
    return readOnlyView(this.state.npcs);
  }

  getNPCRep(npcId) {
    return this.npcManager.getNPCRep(npcId);
  }

  resetNPCInteractions(npcId) {
    return this.npcManager.resetInteractions(npcId);
  }

  addNPCFlags(npcId, flags) {
    return this.npcManager.addFlags(npcId, flags);
  }

  claimNPCRepGain(npcId, key) {
    return this.npcManager.claimRepGain(npcId, key);
  }

  recordNPCInteraction(npcId) {
    return this.npcManager.recordInteraction(npcId);
  }

  modifyRep(npcId, amount, reason) {
    this.npcManager.modifyRep(npcId, amount, reason);
  }

  modifyRepRaw(npcId, amount, reason) {
    this.npcManager.modifyRepRaw(npcId, amount, reason);
  }

  setNpcRep(npcId, value) {
    this.npcManager.setNpcRep(npcId, value);
  }

  // ========================================================================
  // QUEST MANAGEMENT
  // ========================================================================

  registerQuest(questDef) {
    this.questManager.registerQuest(questDef);
  }

  getQuestState(questId) {
    return readOnlyView(this.questManager.getQuestState(questId));
  }

  getQuestDefinition(questId) {
    return this.questManager.getQuestDefinition(questId);
  }

  getQuestStage(questId) {
    return this.questManager.getQuestStage(questId);
  }

  advanceQuest(questId) {
    return this.questManager.advanceQuest(questId);
  }

  claimStageRewards(questId) {
    return this.questManager.claimStageRewards(questId);
  }

  hasClaimedStageRewards(questId) {
    return this.questManager.hasClaimedStageRewards(questId);
  }

  updateQuestData(questId, key, value) {
    this.questManager.updateQuestData(questId, key, value);
  }

  isQuestComplete(questId) {
    return this.questManager.isQuestComplete(questId);
  }

  getActiveQuests() {
    return this.questManager.getActiveQuests();
  }

  canStartQuestStage(questId, stage) {
    return this.questManager.canStartStage(questId, stage);
  }

  getUnmetRequirements(questId, stage) {
    return this.questManager.getUnmetRequirements(questId, stage);
  }

  checkQuestObjectives(questId) {
    return this.questManager.checkObjectivesComplete(questId);
  }

  canContributeSupply() {
    return this.questManager.canContributeSupply();
  }

  contributeSupply() {
    return this.questManager.contributeSupply();
  }

  isTanakaQuestActive() {
    return this.questManager.isTanakaQuestActive();
  }

  getTanakaMissionDisplay() {
    if (!this.isTanakaQuestActive()) return null;
    const questState = this.questManager.getQuestState('tanaka');
    const questDef = this.questManager.getQuestDefinition('tanaka');
    if (!questState || !questDef) return null;

    const stageDef = questDef.stages.find((s) => s.stage === questState.stage);
    const stageName = stageDef ? stageDef.name : 'Unknown';

    // Once a stage's objectives are met, the next step is Tanaka: to claim
    // the reward, or to hear what she needs next. After the claim, a blocked
    // next stage names what she would ask for, since visiting her won't help.
    let progress = null;
    if (this.questManager.checkObjectivesComplete('tanaka')) {
      const nextStage = questState.stage + 1;
      const [blocker] = this.questManager.hasClaimedStageRewards('tanaka')
        ? this.questManager.getUnmetRequirements('tanaka', nextStage)
        : [];
      const tanakaSystem = this.starData?.find(
        (s) => s.id === ENDGAME_CONFIG.TANAKA_SYSTEM
      );
      if (blocker) {
        // getUnmetRequirements names blockers only for a stage that exists
        const nextStageDef = questDef.stages.find((s) => s.stage === nextStage);
        if (!nextStageDef) throw new Error(`No Tanaka stage ${nextStage}`);
        const reqs = nextStageDef.requirements;
        progress = TANAKA_REQUIREMENT_PROGRESS[blocker](reqs);
      } else if (tanakaSystem) {
        progress = `Return to Tanaka at ${tanakaSystem.name}`;
      }
    } else if (questState.stage === 1) {
      progress = `${questState.data.jumpsCompleted || 0}/${ENDGAME_CONFIG.STAGE_1_JUMPS} jumps`;
    } else if (questState.stage === 2) {
      progress = `${questState.data.exoticMaterials || 0}/${ENDGAME_CONFIG.STAGE_2_EXOTIC_NEEDED} samples`;
    } else if (questState.stage === ENDGAME_CONFIG.PERSONAL_REQUEST_STAGE) {
      const deliverySystem = this.starData?.find(
        (s) => s.id === ENDGAME_CONFIG.STAGE_4_DELIVERY_SYSTEM
      );
      progress = deliverySystem ? `Deliver to ${deliverySystem.name}` : null;
    }

    return {
      title: `Tanaka: ${stageName}`,
      progress,
      stage: questState.stage,
    };
  }

  startPavonisRun() {
    // React's useGameEvent ignores a repeated identical value, so a constant
    // payload would stop "Let's fly." from reopening the run after "NOT YET".
    this.pavonisRunTriggerCount = (this.pavonisRunTriggerCount || 0) + 1;
    this.emit(EVENT_NAMES.PAVONIS_RUN_TRIGGERED, this.pavonisRunTriggerCount);
  }

  // ========================================================================
  // COLE DEBT SYSTEM
  // ========================================================================

  getDebtInfo() {
    return this.debtManager.getDebtInfo();
  }

  borrowFromCole(amount) {
    return this.debtManager.borrow(amount);
  }

  makeDebtPayment(amount) {
    return this.debtManager.makePayment(amount);
  }

  validateDebtPayment(amount) {
    return this.debtManager.validatePayment(amount);
  }

  quoteDebtPayment(amount) {
    return this.debtManager.quotePayment(amount);
  }

  getDebtPaymentFee(amount) {
    return this.debtManager.getPaymentFee(amount);
  }

  calculateTradeWithholding(totalRevenue) {
    return this.debtManager.calculateWithholding(totalRevenue);
  }

  applyTradeWithholding(totalRevenue) {
    return this.debtManager.applyWithholding(totalRevenue);
  }

  getHeatTier() {
    return this.debtManager.getHeatTier();
  }

  modifyColeRep(delta) {
    this.debtManager.modifyColeRep(delta);
  }

  /** @returns {string|null} why taking the job was refused, else null */
  resolveColeFavor(choice) {
    if (choice === 'accept') {
      const result = this.debtManager.acceptFavor();
      return result.success ? null : result.reason;
    }
    this.debtManager.declineFavor();
    return null;
  }

  processDebtTick() {
    this.debtManager.applyInterest();
    return this.debtManager.checkCheckpoint();
  }

  // ========================================================================
  // ACHIEVEMENTS SYSTEM
  // ========================================================================

  checkAchievements() {
    this.achievementsManager.checkAchievements();
  }

  getAchievementProgress() {
    return this.achievementsManager.getProgress();
  }

  getStatsSnapshot() {
    const state = this.stateManager.getState();
    const stats = state?.stats ?? {};
    const player = state?.player ?? {};
    const world = state?.world ?? {};
    return {
      jumpsCompleted: stats.jumpsCompleted ?? 0,
      creditsEarned: stats.creditsEarned ?? 0,
      cargoHauled: stats.cargoHauled ?? 0,
      charitableActs: stats.charitableActs ?? 0,
      daysElapsed: Math.round(player.daysElapsed ?? 0),
      visitedCount: (world.visitedSystems ?? []).length,
      dangerFlags: world.dangerFlags ?? {},
    };
  }

  // ========================================================================
  // PREFERENCES
  // ========================================================================

  getPreference(key) {
    return this.state?.preferences?.[key] ?? DEFAULT_PREFERENCES[key];
  }

  setPreference(key, value) {
    if (!this.state.preferences) {
      this.state.preferences = { ...DEFAULT_PREFERENCES };
    }
    this.state.preferences[key] = value;
    this.emit(EVENT_NAMES.PREFERENCES_CHANGED, { ...this.state.preferences });
    this.markDirty();
  }

  // ========================================================================
  // DIALOGUE STATE MANAGEMENT
  // ========================================================================

  setDialogueState(npcId, nodeId) {
    return this.dialogueManager.setDialogueState(npcId, nodeId);
  }

  getDialogueState() {
    return readOnlyView(this.dialogueManager.getDialogueState());
  }

  clearDialogueState() {
    return this.dialogueManager.clearDialogueState();
  }

  startDialogue(npcId, nodeId = 'greeting') {
    return this.dialogueManager.startDialogue(npcId, nodeId);
  }

  selectDialogueChoice(npcId, choiceIndex, options) {
    return this.dialogueManager.selectDialogueChoice(
      npcId,
      choiceIndex,
      options
    );
  }

  // ========================================================================
  // NPC BENEFITS SYSTEM - TIP SYSTEM
  // ========================================================================

  canGetTip(npcId) {
    return this.npcManager.canGetTip(npcId);
  }

  getTip(npcId) {
    return this.npcManager.getTip(npcId);
  }

  // ========================================================================
  // NPC BENEFITS SYSTEM - DISCOUNT SYSTEM
  // ========================================================================

  getServiceDiscount(npcId, serviceType) {
    return this.npcManager.getServiceDiscount(npcId, serviceType);
  }

  getBestServiceDiscount(serviceType) {
    return this.npcManager.getBestServiceDiscount(
      this.state.player.currentSystem,
      serviceType,
      this.getNarrativeFlags()
    );
  }

  // ========================================================================
  // NPC BENEFITS SYSTEM - FAVOR SYSTEM
  // ========================================================================

  canRequestFavor(npcId, favorType) {
    return this.npcManager.canRequestFavor(npcId, favorType);
  }

  requestLoan(npcId) {
    return this.npcManager.requestLoan(npcId);
  }

  repayLoan(npcId) {
    return this.npcManager.repayLoan(npcId);
  }

  checkLoanDefaults() {
    this.npcManager.checkLoanDefaults();
  }

  storeCargo(npcId, selections) {
    return this.npcManager.storeCargo(npcId, selections);
  }

  retrieveCargo(npcId, selections) {
    return this.npcManager.retrieveCargo(npcId, selections);
  }

  // ========================================================================
  // NPC BENEFITS SYSTEM - FREE REPAIR SYSTEM
  // ========================================================================

  canGetFreeRepair(npcId) {
    return this.repairManager.canGetFreeRepair(npcId);
  }

  getFreeRepair(npcId, hullDamagePercent) {
    return this.repairManager.applyFreeRepair(npcId, hullDamagePercent);
  }

  // ========================================================================
  // TRADING OPERATIONS
  // ========================================================================

  validateBuy(goodType, quantity) {
    return this.tradingManager.validateBuy(goodType, quantity);
  }

  getMaxBuyQuantity(goodType) {
    return this.tradingManager.getMaxBuyQuantity(goodType);
  }

  buyGood(goodType, quantity) {
    return this.tradingManager.buyGood(goodType, quantity);
  }

  validateSell(stackIndex, quantity) {
    return this.tradingManager.validateSell(stackIndex, quantity);
  }

  sellGood(stackIndex, quantity) {
    return this.tradingManager.sellGood(stackIndex, quantity);
  }

  getSalePrice(stackIndex) {
    return this.tradingManager.getSalePrice(stackIndex);
  }

  getStackSalePrice(stack) {
    return this.tradingManager.getStackSalePrice(stack);
  }

  // ========================================================================
  // REFUEL SYSTEM
  // ========================================================================

  getFuelPrice(systemId) {
    return this.refuelManager.getFuelPrice(systemId);
  }

  validateRefuel(currentFuel, amount, credits, pricePerPercent) {
    return this.refuelManager.validateRefuel(
      currentFuel,
      amount,
      credits,
      pricePerPercent
    );
  }

  refuel(amount, discount = 0) {
    return this.refuelManager.refuel(amount, discount);
  }

  // ========================================================================
  // SHIP REPAIR SYSTEM
  // ========================================================================

  getRepairCost(systemType, amount, currentCondition, discount = 0) {
    return this.repairManager.getRepairCost(
      systemType,
      amount,
      currentCondition,
      discount
    );
  }

  getRepairAllCost(discount = 0) {
    return this.repairManager.getRepairAllCost(discount);
  }

  repairAll(discount = 0) {
    return this.repairManager.repairAll(discount);
  }

  validateRepair(systemType, amount, discount = 0) {
    return this.repairManager.validateRepair(systemType, amount, discount);
  }

  repairShipSystem(systemType, amount, discount = 0) {
    return this.repairManager.repairShipSystem(systemType, amount, discount);
  }

  validateRepairAll(discount = 0) {
    return this.repairManager.validateRepairAll(discount);
  }

  validateEmergencyPatch(systemType, discount = 0) {
    return this.repairManager.validateEmergencyPatch(systemType, discount);
  }

  applyEmergencyPatch(systemType, discount = 0) {
    return this.repairManager.applyEmergencyPatch(systemType, discount);
  }

  getCannibalizePlan(targetType) {
    return this.repairManager.getCannibalizePlan(targetType);
  }

  validateCannibalize(targetType, donations) {
    return this.repairManager.validateCannibalize(targetType, donations);
  }

  cannibalizeSystem(targetType, donations) {
    return this.repairManager.cannibalizeSystem(targetType, donations);
  }

  // ========================================================================
  // UPGRADE SYSTEM
  // ========================================================================

  validateUpgradePurchase(upgradeId) {
    return this.shipManager.validateUpgradePurchase(upgradeId);
  }

  purchaseUpgrade(upgradeId) {
    return this.shipManager.purchaseUpgrade(upgradeId);
  }

  calculateShipCapabilities() {
    return this.shipManager.calculateShipCapabilities();
  }

  // ========================================================================
  // HIDDEN CARGO SYSTEM
  // ========================================================================

  getHiddenCargoCapacity() {
    return this.shipManager.getHiddenCargoCapacity();
  }

  getHiddenCargoRemaining() {
    return this.shipManager.getHiddenCargoRemaining();
  }

  validateMoveToHidden(index, qty) {
    return this.shipManager.validateMoveToHidden(index, qty);
  }

  jettisonCargo(args) {
    return this.shipManager.jettisonCargo(args);
  }

  moveToHiddenCargo(index, qty) {
    return this.shipManager.moveToHiddenCargo(index, qty);
  }

  validateMoveToRegular(index, qty) {
    return this.shipManager.validateMoveToRegular(index, qty);
  }

  moveToRegularCargo(index, qty) {
    return this.shipManager.moveToRegularCargo(index, qty);
  }

  getHiddenCargo() {
    return readOnlyView(this.shipManager.getHiddenCargo());
  }

  clearHiddenCargo() {
    return this.shipManager.clearHiddenCargo();
  }

  updateHiddenCargo(newHiddenCargo) {
    return this.shipManager.updateHiddenCargo(newHiddenCargo);
  }

  // ========================================================================
  // DOCK/UNDOCK OPERATIONS
  // ========================================================================

  recordVisitedPrices() {
    return this.tradingManager.recordVisitedPrices();
  }

  dock() {
    return this.navigationManager.dock();
  }

  undock() {
    return this.navigationManager.undock();
  }

  // ========================================================================
  // SAVE/LOAD SYSTEM
  // ========================================================================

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

  hasSavedGame() {
    return this.saveLoadManager.hasSavedGame();
  }

  clearSave() {
    return this.saveLoadManager.clearSave();
  }

  get lastSaveTime() {
    return this.saveLoadManager.getLastSaveTime();
  }

  set lastSaveTime(timestamp) {
    this.saveLoadManager.setLastSaveTime(timestamp);
  }

  // ========================================================================
  // DANGER SYSTEM
  // ========================================================================

  getDangerZone(systemId) {
    return this.dangerManager.getDangerZone(systemId);
  }

  calculatePirateEncounterChance(systemId, gameState = this.state) {
    return this.dangerManager.calculatePirateEncounterChance(
      systemId,
      gameState
    );
  }

  calculateInspectionChance(systemId, gameState = this.state) {
    return this.dangerManager.calculateInspectionChance(systemId, gameState);
  }

  getKarma() {
    return this.dangerManager.getKarma();
  }

  setKarma(value) {
    this.dangerManager.setKarma(value);
  }

  modifyKarma(amount, reason) {
    this.dangerManager.modifyKarma(amount, reason);
  }

  getFactionRep(faction) {
    return this.dangerManager.getFactionRep(faction);
  }

  setFactionRep(faction, value) {
    this.dangerManager.setFactionRep(faction, value);
  }

  modifyFactionRep(faction, amount, reason) {
    this.dangerManager.modifyFactionRep(faction, amount, reason);
  }

  hasIllegalMissionCargo() {
    return this.dangerManager.hasIllegalMissionCargo();
  }

  countRestrictedGoods(cargo, zone, systemId) {
    return this.dangerManager.countRestrictedGoods(cargo, zone, systemId);
  }

  removeRestrictedCargo() {
    return this.dangerManager.removeRestrictedCargo();
  }

  incrementDangerFlag(flagName) {
    return this.dangerManager.incrementDangerFlag(flagName);
  }

  resolveCombatChoice(encounter, choice) {
    return this.combatManager.resolveCombatChoice(encounter, choice);
  }

  getCombatOdds(encounter) {
    return this.combatManager.getCombatOdds(encounter);
  }

  getCombatHullDamage() {
    return this.combatManager.getCombatHullDamage();
  }

  getNegotiationOdds() {
    return this.negotiationManager.getNegotiationOdds();
  }

  resolveNegotiation(encounter, choice) {
    return this.negotiationManager.resolveNegotiation(encounter, choice);
  }

  validateInspectionChoice(choice) {
    return this.inspectionManager.validateInspectionChoice(choice);
  }

  validateDistressChoice(choice) {
    return this.distressManager.validateDistressChoice(choice);
  }

  validateMechanicalFailureChoice(failureType, choice) {
    return this.mechanicalFailureManager.validateMechanicalFailureChoice(
      failureType,
      choice
    );
  }

  resolveInspection(choice, _gameState) {
    return this.inspectionManager.resolveInspection(choice);
  }

  checkDistressCall() {
    return this.distressManager.checkDistressCall();
  }

  resolveDistressCall(distressCall, choice) {
    return this.distressManager.resolveDistressCallEncounter(
      distressCall,
      choice
    );
  }

  /**
   * Resolve encounter based on type and choice
   * Routes to appropriate specific resolution method
   *
   * @param {Object} encounterData - Full encounter data from event
   * @param {string} choice - Player's choice
   * @returns {Object} Resolution outcome
   */
  resolveEncounter(encounterData, choice) {
    const { type, encounter } = encounterData;

    switch (type) {
      case 'pirate':
        return this.resolvePirateEncounter(encounter, choice);
      case 'inspection':
        return this.resolveInspection(choice, this.getState());
      case 'mechanical_failure':
        return this.resolveMechanicalFailure(
          encounter.type,
          choice,
          this.getState()
        );
      case 'distress_call':
        return this.resolveDistressCall(encounter, choice);
      default:
        throw new Error(`Unknown encounter type: ${type}`);
    }
  }

  /**
   * Resolve pirate encounter based on choice
   * Maps UI choices to appropriate resolution methods
   *
   * @param {Object} encounter - Pirate encounter data
   * @param {string} choice - Player's choice (fight, flee, negotiate, surrender)
   * @returns {Object} Resolution outcome
   */
  resolvePirateEncounter(encounter, choice) {
    switch (choice) {
      case 'fight':
        // Fighting maps to return_fire combat choice
        return this.resolveCombatChoice(encounter, 'return_fire');
      case 'flee':
        // Fleeing maps to evasive combat choice
        return this.resolveCombatChoice(encounter, 'evasive');
      case 'negotiate':
        // Negotiating maps to counter_proposal negotiation choice
        return this.resolveNegotiation(encounter, 'counter_proposal');
      case 'surrender':
        // Surrendering maps to accept_demand negotiation choice
        return this.resolveNegotiation(encounter, 'accept_demand');
      default:
        throw new Error(`Unknown pirate encounter choice: ${choice}`);
    }
  }

  checkMechanicalFailure(_gameState) {
    return this.mechanicalFailureManager.checkMechanicalFailure();
  }

  resolveMechanicalFailure(failureType, choice, _gameState) {
    return this.mechanicalFailureManager.resolveMechanicalFailure(
      failureType,
      choice
    );
  }

  // ========================================================================
  // MISSION SYSTEM
  // ========================================================================

  validateAcceptMission(mission) {
    return this.missionManager.validateAcceptMission(mission);
  }

  acceptMission(mission) {
    return this.missionManager.acceptMission(mission);
  }

  completeMission(missionId) {
    return this.missionManager.completeMission(missionId);
  }

  // A favor is offered only when taking it would succeed. Its destination was
  // picked at the checkpoint, before the jump that brought us here, so an
  // offer made at the destination would be a job done on the spot.
  canOfferColeFavor() {
    const pending = this.debtManager.getPendingFavor();
    return (
      pending !== null &&
      this.getCurrentSystem().id !== pending.mission.requirements.destination &&
      this.missionManager.validateAcceptMission(pending.mission).valid
    );
  }

  abandonMission(missionId) {
    return this.missionManager.abandonMission(missionId);
  }

  checkMissionDeadlines() {
    return this.missionManager.checkMissionDeadlines();
  }

  removeCargoForMission(goodType, quantity) {
    return this.shipManager.removeCargoForMission(goodType, quantity);
  }

  refreshMissionBoard() {
    return this.missionManager.refreshMissionBoard();
  }

  getCompletableMissions() {
    return readOnlyView(this.missionManager.getCompletableMissions());
  }

  getActiveMissions() {
    return readOnlyView(this.missionManager.getActiveMissions());
  }

  failMissionsDueToCargoLoss() {
    return this.missionManager.failMissionsDueToCargoLoss();
  }

  failMissionById(missionId, reason) {
    return this.missionManager.failMissionById(missionId, reason);
  }

  updatePassengerSatisfaction(event) {
    return this.missionManager.updatePassengerSatisfaction(event);
  }

  modifyAllPassengerSatisfaction(delta) {
    return this.missionManager.modifyAllPassengerSatisfaction(delta);
  }

  dismissMissionFailureNotice(missionId) {
    return this.missionManager.dismissMissionFailureNotice(missionId);
  }

  // ========================================================================
  // EVENT ENGINE
  // ========================================================================

  registerEvent(event) {
    return this.eventEngineManager.registerEvent(event);
  }

  registerEvents(events) {
    return this.eventEngineManager.registerEvents(events);
  }

  applyEncounterOutcome(outcome) {
    return this.outcomeManager.apply(outcome);
  }

  beginJump() {
    this.encounterTriggerManager.beginJump();
  }

  endJump() {
    this.encounterTriggerManager.endJump();
  }

  completeJump(systemId) {
    this.encounterTriggerManager.completeJump(systemId);
  }

  checkEvents(eventType, context, rng) {
    return this.eventEngineManager.checkEvents(eventType, context, rng);
  }

  getEventById(id) {
    return this.eventEngineManager.getEventById(id);
  }

  markEventFired(eventId) {
    return this.eventEngineManager.markFired(eventId);
  }

  setEventCooldown(eventId, cooldownDays) {
    return this.eventEngineManager.setCooldown(eventId, cooldownDays);
  }

  setNarrativeFlag(flagName) {
    return this.eventEngineManager.setFlag(flagName);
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
    return generateEpilogue(this.state);
  }

  getEpilogueStats() {
    return generateStats(this.state);
  }

  markVictory() {
    if (this.state.meta) {
      this.state.meta.victory = true;
      this.navigationManager.updateLocation(ENDGAME_CONFIG.DELTA_PAVONIS_ID);
      this.markDirty();
    }
  }

  // A teleport is not a jump, so it rolls no arrival encounters or
  // narratives; the dev panel triggers each encounter type directly.
  devTeleport(systemId) {
    this.navigationManager.updateLocation(systemId);
  }
}
