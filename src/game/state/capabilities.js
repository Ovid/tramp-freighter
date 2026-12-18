// src/game/state/capabilities.js
/**
 * Capability Interface Definitions for Manager Injection
 *
 * This file defines the JSDoc typedefs for the capability object that each
 * manager receives from GameCoordinator. Each typedef specifies exactly which
 * cross-domain reads, writes, and infrastructure a manager needs.
 *
 * STATE OWNERSHIP MODEL:
 * The coordinator owns the single `this.state` object. A manager's getOwnState
 * returns live references into the slice it owns, and the manager mutates
 * through them. Every other capability, whatever its name and including the
 * functions of an API object such as dialogueApi, returns a read-only view
 * (BaseManager, read-only-view.js), so a write to another manager's slice goes
 * through that manager's setter capability (updateCredits, updateFuel,
 * updateStats, ...). A record built from a view and kept in state must be a
 * plain copy, or later writes to it throw (DangerManager._writeOpenEncounter).
 *
 * Exception: cargo holds are announced to subscribers, who keep the array they
 * were given. So ship.cargo and ship.hiddenCargo, and their stacks, are never
 * edited through a reference: writers build a new hold and pass it to
 * ShipManager's updateCargo or updateHiddenCargo.
 *
 * STATE SLICE OWNERSHIP:
 *
 * | Manager            | Owned State Paths                                                    |
 * |--------------------|----------------------------------------------------------------------|
 * | ShipManager        | ship.* (hull, engine, lifeSupport, fuel, cargo, hiddenCargo, ...)    |
 * | StateManager       | player.credits, stats.*                                              |
 * | NPCManager         | npcs.*                                                               |
 * | TradingManager     | world.priceKnowledge, world.marketConditions,                        |
 * |                    | world.currentSystemPrices                                            |
 * | DangerManager      | player.karma, player.factions, world.dangerFlags,                    |
 * |                    | world.openEncounter                                                  |
 * | NavigationManager  | player.currentSystem, world.visitedSystems                           |
 * | MissionManager     | missions.*                                                           |
 * | QuestManager       | quests.*                                                             |
 * | DebtManager        | player.debt, player.finance                                          |
 * | AchievementsManager| achievements.*                                                       |
 * | EventsManager      | world.activeEvents                                                   |
 * | TimeManager        | player.daysElapsed (and runs each new day's work)                    |
 * | EventEngineManager | world.narrativeEvents.* (flags, fired, cooldowns)                    |
 * | DialogueManager    | dialogue.*                                                           |
 * | Coordinator        | meta.*, preferences.*                                                |
 *
 * SHARED TOP-LEVEL KEYS:
 * - state.player is fragmented: credits (StateManager), karma/factions
 *   (DangerManager), currentSystem (NavigationManager), daysElapsed
 *   (TimeManager), debt and finance (DebtManager)
 * - state.world is fragmented: priceKnowledge/marketConditions/currentSystemPrices
 *   (TradingManager), activeEvents (EventsManager), narrativeEvents
 *   (EventEngineManager), visitedSystems (NavigationManager), dangerFlags
 *   and openEncounter (DangerManager)
 */

// ========================================================================
// BATCH 1: Pure Calculation Managers
// ========================================================================

/**
 * @typedef {Object} CombatCapabilities
 *
 * @property {function(): number} getDaysElapsed
 * @property {function(): string} getGameSeed
 * @property {function(): number} getCurrentSystem
 * @property {() => string[]} getShipQuirks
 * @property {() => string[]} getShipUpgrades
 * @property {function(): number} getShipEngine
 * @property {function(): number} getKarma
 * @property {() => import('@game/state/game-state').CargoStack[]} getShipCargo
 *
 * @property {(flagName: keyof import('@game/state/game-state').DangerFlags) => void} incrementDangerFlag
 *
 * @property {import('@game/state/managers/event-system.js').EmitFn} emit
 * @property {function(): void} markDirty
 */

/**
 * @typedef {Object} NegotiationCapabilities
 *
 * @property {function(): number} getDaysElapsed
 * @property {function(): string} getGameSeed
 * @property {function(): number} getCurrentSystem
 * @property {function(): number} getKarma
 * @property {() => import('@game/state/game-state').CargoStack[]} getShipCargo
 * @property {function(): number} getCredits
 * @property {() => import('@game/state/game-state').Mission[]|undefined} getActiveMissions
 *
 * @property {(flagName: keyof import('@game/state/game-state').DangerFlags) => void} incrementDangerFlag
 *
 * @property {import('@game/state/managers/event-system.js').EmitFn} emit
 * @property {function(): void} markDirty
 */

/**
 * @typedef {Object} InspectionCapabilities
 *
 * @property {function(): number} getDaysElapsed
 * @property {function(): string} getGameSeed
 * @property {function(): number} getCurrentSystem
 * @property {() => import('@game/state/game-state').CargoStack[]} getShipCargo
 * @property {() => import('@game/state/game-state').CargoStack[]} getShipHiddenCargo
 * @property {function(): number} getShipEngine
 * @property {() => string[]} getShipQuirks
 * @property {() => string[]} getShipUpgrades
 * @property {function(): number} getCredits
 * @property {(systemId: number) => import('@game/state/game-state').DangerZone} getDangerZone
 * @property {(cargo: import('@game/state/game-state').CargoStack[], zone: import('@game/state/game-state').DangerZone, systemId?: number) => number} countRestrictedGoods
 *
 * @property {(flagName: keyof import('@game/state/game-state').DangerFlags) => void} incrementDangerFlag
 *
 * @property {import('@game/state/managers/event-system.js').EmitFn} emit
 * @property {function(): void} markDirty
 */

/**
 * @typedef {Object} DistressCapabilities
 *
 * @property {function(): number} getDaysElapsed
 * @property {function(): string} getGameSeed
 * @property {function(): number} getCurrentSystem
 * @property {function(): number} getFuel
 * @property {function(): number} getLifeSupport
 *
 * @property {(flagName: keyof import('@game/state/game-state').DangerFlags) => void} incrementDangerFlag
 *
 * @property {import('@game/state/managers/event-system.js').EmitFn} emit
 * @property {function(): void} markDirty
 */

/**
 * @typedef {Object} MechanicalFailureCapabilities
 *
 * @property {function(): number} getDaysElapsed
 * @property {function(): string} getGameSeed
 * @property {function(): number} getCurrentSystem
 * @property {() => import('@game/state/game-state').ShipCondition} getShipCondition
 *   Returns: { hull: number, engine: number, lifeSupport: number }
 * @property {function(): number} getCredits
 * @property {() => string[]} getShipQuirks
 * @property {() => string[]} getShipUpgrades
 * @property {function(): number} getKarma
 *
 * @property {import('@game/state/managers/event-system.js').EmitFn} emit
 * @property {function(): void} markDirty
 */

// ========================================================================
// BATCH 2: Clean Slice Owners
// ========================================================================

/**
 * @typedef {Object} AchievementsCapabilities
 *
 * @property {() => Record<string, import('@game/state/game-state').AchievementRecord>} getOwnState
 *   Returns: state.achievements
 *
 * @property {() => Record<string, import('@game/state/game-state').NPCState>} getNpcs
 *   Returns: state.npcs (read-only, for counting trusted NPCs)
 * @property {() => import('@game/state/game-state').DangerFlags|undefined} getDangerFlags
 *   Returns: state.world.dangerFlags
 * @property {function(): number|undefined} getKarma
 *   Returns: state.player.karma
 * @property {function(): number} getDaysElapsed
 * @property {() => import('@game/state/game-state').Stats|undefined} getStats
 *   Returns: state.stats
 * @property {() => number[]|undefined} getVisitedSystems
 *   Returns: state.world.visitedSystems
 *
 * @property {function(): void} markDirty
 * @property {import('@game/state/managers/event-system.js').EmitFn} emit
 */

/**
 * @typedef {Object} QuestCapabilities
 *
 * @property {() => Record<string, import('@game/state/game-state').QuestState>} getOwnState
 *   Returns: state.quests
 *
 * @property {function(): number} getDaysElapsed
 * @property {function(): string} getGameSeed
 * @property {function(): number} getCurrentSystem
 * @property {function(): number} getCredits
 * @property {() => import('@game/state/game-state').CargoStack[]} getShipCargo
 * @property {function(): number} getShipHull
 * @property {function(): number} getShipEngine
 * @property {() => string[]} getShipUpgrades
 * @property {() => Record<string, import('@game/state/game-state').NPCState>} getNpcs
 *   Returns: state.npcs (read-only, for quest stage requirement checks)
 * @property {function(): number|undefined} getDebt
 *   Returns: state.player.debt
 * @property {() => Record<string, boolean>|undefined} getNarrativeFlags
 *   Returns: state.world.narrativeEvents.flags
 * @property {function(): boolean} isVictory
 *   Returns: whether the Pavonis Run has been won (state.meta.victory)
 *
 * @property {function(number): void} updateCredits
 *   Sets player credits to exact value
 * @property {function(string, number, string): void} modifyRepRaw
 *   Modifies NPC reputation (bypasses trust modifier)
 * @property {function(number, string): number} modifyKarma
 * @property {function(string, number): void} removeCargoForMission
 * @property {function(number): void} setShipEngine
 *   Sets ship engine condition to exact value (for engine restore rewards)
 * @property {function(string): void} addShipUpgrade
 *   Adds upgrade to ship if not already present
 * @property {(key: keyof import('@game/state/game-state').Stats, delta: number) => void} updateStats
 *   Increments a stats key by delta
 * @property {function(): void} markDirty
 * @property {import('@game/state/managers/event-system.js').EmitFn} emit
 * @property {import('@game/state/managers/event-system.js').SubscribeFn} subscribe
 *   Subscribe to game events (for JUMP_COMPLETED, DOCKED)
 * @property {import('@game/state/game-state').StarSystem[]} starData
 */

/**
 * @typedef {Object} DialogueCapabilities
 *
 * @property {() => import('@game/state/game-state').DialogueState} getOwnState
 *   Returns: state.dialogue
 *
 * @property {import('@game/state/managers/event-system.js').EmitFn} emit
 *
 * @property {import('./managers/dialogue.js').DialogueApi} dialogueApi
 *   The coordinator methods named in DIALOGUE_API (managers/dialogue.js),
 *   each looked up on the coordinator when called, passed to the dialogue engine
 *   (showDialogue, selectChoice) in place of the coordinator itself.
 */

// ========================================================================
// BATCH 3: Moderate Complexity
// ========================================================================

/**
 * @typedef {Object} ShipCapabilities
 *
 * @property {() => import('@game/state/game-state').ShipState} getOwnState
 *   Returns: state.ship; ShipManager owns all of it
 * @property {() => import('@game/state/game-state').Mission[]|undefined} getActiveMissions
 *   For the cargo space passengers take
 *
 * @property {function(): number} getCredits
 * @property {function(number): void} updateCredits
 * @property {function(): void} markDirty
 * @property {import('@game/state/managers/event-system.js').EmitFn} emit
 */

/**
 * @typedef {Object} NPCCapabilities
 *
 * @property {() => Record<string, import('@game/state/game-state').NPCState>} getOwnState
 *   Returns: state.npcs (mutable reference)
 *
 * @property {function(): number} getDaysElapsed
 * @property {function(): string} getGameSeed
 * @property {function(): number} getCredits
 * @property {() => import('@game/state/game-state').CargoStack[]} getShipCargo
 * @property {() => string[]} getShipQuirks
 *   Needed for smooth_talker quirk check in modifyRep
 * @property {function(): number} getCargoRemaining
 * @property {function(): number} getCurrentSystem
 * @property {() => Record<string, boolean>} getNarrativeFlags
 *   With getCurrentSystem, says which NPCs are at the player's station
 *
 * @property {function(number): void} updateCredits
 * @property {(cargo: import('@game/state/game-state').CargoStack[]) => void} updateCargo
 * @property {(cargoArray: import('@game/state/game-state').CargoStack[], sourceStack: Omit<import('@game/state/game-state').CargoStack, 'qty'>, qty: number) => void} addToCargoArray
 * @property {function(): void} checkAchievements
 * @property {function(): void} markDirty
 * @property {import('@game/state/managers/event-system.js').EmitFn} emit
 * @property {import('@game/state/game-state').StarSystem[]} starData
 */

/**
 * @typedef {Object} DangerCapabilities
 *
 * @property {function(): number} getKarma
 *   Returns: state.player.karma (read only — use setKarma to write)
 * @property {function(number): void} setKarma
 *   Sets state.player.karma to exact value
 * @property {() => {factions: import('@game/state/game-state').Factions, dangerFlags: import('@game/state/game-state').DangerFlags}} getOwnState
 *   Returns: { factions: state.player.factions, dangerFlags: state.world.dangerFlags }
 * @property {() => import('@game/state/game-state').OpenEncounter|null} getOpenEncounter
 *   Returns: state.world.openEncounter
 * @property {(value: import('@game/state/game-state').OpenEncounter|null) => void} setOpenEncounter
 *   Sets state.world.openEncounter
 * @property {import('@game/state/managers/combat.js').CombatManager['resolveCombatChoice']} resolveCombatChoice
 *   Delegates to CombatManager
 * @property {import('@game/state/managers/negotiation.js').NegotiationManager['resolveNegotiation']} resolveNegotiation
 *   Delegates to NegotiationManager
 * @property {import('@game/state/managers/inspection.js').InspectionManager['resolveInspection']} resolveInspection
 *   Delegates to InspectionManager
 * @property {import('@game/state/managers/distress.js').DistressManager['resolveDistressCallEncounter']} resolveDistressCall
 *   Delegates to DistressManager
 * @property {import('@game/state/managers/mechanical-failure.js').MechanicalFailureManager['resolveMechanicalFailure']} resolveMechanicalFailure
 *   Delegates to MechanicalFailureManager
 * @property {import('@game/state/managers/outcome.js').OutcomeManager['apply']} applyEncounterOutcome
 *   Delegates to OutcomeManager
 *
 * @property {function(): number} getCurrentSystem
 * @property {() => import('@game/state/game-state').CargoStack[]} getShipCargo
 * @property {() => string[]} getShipUpgrades
 * @property {(key: keyof import('@game/state/game-state').Stats, delta: number) => void} updateStats
 *
 * @property {(cargo: import('@game/state/game-state').CargoStack[]) => void} updateCargo
 *   For removeRestrictedCargo
 * @property {function(): void} checkAchievements
 * @property {function(): void} markDirty
 * @property {import('@game/state/managers/event-system.js').EmitFn} emit
 * @property {import('@game/state/game-state').StarSystem[]} starData
 */

/**
 * @typedef {Object} RefuelCapabilities
 *
 * @property {function(): number} getShipFuel
 * @property {function(): number} getCredits
 * @property {function(): number} getCurrentSystem
 * @property {function(): number} getFuelCapacity
 * @property {function(string): {discount: number, npcName: string|null}} getBestServiceDiscount
 *   Best discount from an NPC at the current system
 *
 * @property {function(number): void} updateCredits
 * @property {function(number): void} updateFuel
 * @property {function(): void} markDirty
 * @property {import('@game/state/managers/event-system.js').EmitFn} emit
 * @property {import('@game/state/game-state').StarSystem[]} starData
 */

/**
 * @typedef {Object} RepairCapabilities
 *
 * @property {() => import('@game/state/game-state').ShipCondition} getShipCondition
 *   Returns: { hull, engine, lifeSupport }
 * @property {function(): number} getCredits
 * @property {function(): number} getDaysElapsed
 * @property {function(string): void} recordFreeRepair
 *   Dates the NPC's free repair and interaction today (NPCManager).
 * @property {function(string): number} getNPCRep
 *   Returns stored rep, or the NPC's initialRep, without creating a record.
 *   Safe during render (canGetFreeRepair).
 * @property {(npcId: string) => import('@game/state/game-state').NPCState|null} getStoredNPCState
 *   Returns state.npcs[npcId], or null, without creating a record.
 * @property {(npcId: string) => import('@game/state/game-state').NPCDefinition} validateAndGetNPCData
 *   Returns NPC static data (from ALL_NPCS)
 * @property {(rep: number) => import('@game/state/game-state').ReputationTier} getRepTier
 *   Returns reputation tier object for given rep value
 * @property {(npcId: string) => string|null} notHereReason
 *   Why the NPC can't help because they are elsewhere, or null when present
 * @property {function(string): {discount: number, npcName: string|null}} getBestServiceDiscount
 *   Best discount from an NPC at the current system
 *
 * @property {function(number): void} updateCredits
 * @property {function(number, number, number): void} updateShipCondition
 * @property {function(number): void} advanceTime
 *   For emergency patch time penalty
 * @property {(event: import('@game/state/game-state').PassengerSatisfactionEvent) => void} updatePassengerSatisfaction
 *   The patch moves time outside the outcome path, so it drops for delay itself
 * @property {function(): void} markDirty
 */

/**
 * @typedef {Object} InfoBrokerCapabilities
 *
 * @property {() => import('@game/state/game-state').GameState} getState
 *   Returns: readOnlyView of the whole state (read-only-view.js)
 * @property {() => Record<number, import('@game/state/game-state').PriceKnowledgeEntry>} getPriceKnowledge
 *   Returns: state.world.priceKnowledge
 * @property {function(): number} getCredits
 * @property {() => import('@game/state/game-state').EconomicEvent[]} getActiveEvents
 *   Returns: state.world.activeEvents
 * @property {function(): number} getCurrentSystem
 * @property {() => string[]} getShipQuirks
 * @property {() => string[]} getShipUpgrades
 * @property {function(string): {discount: number, npcName: string|null}} getBestServiceDiscount
 *   Best discount from an NPC at the current system
 *
 * @property {function(): void} markDirty
 * @property {import('@game/state/managers/event-system.js').EmitFn} emit
 * @property {import('@game/state/game-state').StarSystem[]} starData
 * @property {import('@game/state/game-state').Wormhole[]} wormholeData
 * @property {() => import('@game/game-navigation.js').NavigationSystem} getNavigationSystem
 *   Looked up at call time because navigationSystem may be attached after
 *   construction; throws when none is attached
 * @property {function(number): void} updateCredits
 * @property {(systemId: number, prices: Record<string, number>|null, lastVisit: number, source: string) => void} updatePriceKnowledge
 *   Delegates to TradingManager
 * @property {(key: keyof import('@game/state/game-state').Stats, delta: number) => void} updateStats
 */

// ========================================================================
// BATCH 4: Heavy Cross-Domain
// ========================================================================

/**
 * @typedef {Object} TradingCapabilities
 *
 * @property {() => Pick<import('@game/state/game-state').WorldState, 'priceKnowledge'|'marketConditions'|'currentSystemPrices'>} getOwnState
 *   Returns: { priceKnowledge: state.world.priceKnowledge,
 *              marketConditions: state.world.marketConditions,
 *              currentSystemPrices: state.world.currentSystemPrices }
 * @property {(prices: Record<string, number>) => void} setCurrentSystemPrices
 *   Sets state.world.currentSystemPrices
 *
 * @property {function(): number} getCredits
 * @property {function(): number} getCurrentSystem
 * @property {() => import('@game/state/game-state').CargoStack[]} getShipCargo
 * @property {function(): number} getCargoRemaining
 * @property {function(string): {discount: number, npcName: string|null}} getBestServiceDiscount
 *   Best discount from an NPC at the current system
 * @property {function(): number} getDaysElapsed
 * @property {(systemId: number) => import('@game/state/game-state').DangerZone} getDangerZone
 * @property {function(string): number} getFactionRep
 * @property {function(string, number, string): number} modifyFactionRep
 * @property {() => import('@game/state/game-state').EconomicEvent[]} getActiveEvents
 *
 * @property {function(number): void} updateCredits
 * @property {(cargo: import('@game/state/game-state').CargoStack[]) => void} updateCargo
 * @property {(totalRevenue: number) => {withheld: number}} applyTradeWithholding
 * @property {function(): void} checkAchievements
 * @property {(key: keyof import('@game/state/game-state').Stats, delta: number) => void} updateStats
 * @property {function(): void} markDirty
 * @property {import('@game/state/managers/event-system.js').EmitFn} emit
 * @property {import('@game/state/game-state').StarSystem[]} starData
 */

/**
 * @typedef {Object} MissionCapabilities
 *
 * @property {() => import('@game/state/game-state').MissionState} getOwnState
 *   Returns: state.missions
 *
 * @property {function(): number} getDaysElapsed
 * @property {function(): string} getGameSeed
 * @property {function(): number} getCurrentSystem
 * @property {function(): number} getCredits
 * @property {() => import('@game/state/game-state').CargoStack[]} getShipCargo
 * @property {() => import('@game/state/game-state').CargoStack[]} getShipHiddenCargo
 * @property {function(): number} getCargoRemaining
 * @property {(systemId: number) => import('@game/state/game-state').DangerZone} getDangerZone
 * @property {function(string): number} getFactionRep
 * @property {() => Record<string, number>} getFactions
 * @property {function(): number} getKarma
 * @property {(npcId: string, amount: number) => number} previewRepChange
 *   The change modifyRep would make now, trust and bounds included
 *
 * @property {function(number): void} updateCredits
 * @property {(totalRevenue: number) => {withheld: number}} applyTradeWithholding
 * @property {function(string, number, string): number} modifyFactionRep
 * @property {function(string, number, string): void} modifyRep
 *   NPC reputation (trust-modified)
 * @property {function(number, string): number} modifyKarma
 * @property {function(number): void} modifyColeRep
 *   Direct Cole reputation delta (bypasses trust modifier)
 * @property {function(boolean): void} applyColeFavorFailure
 *   Cole's penalties for a failed favor; heat only when it was mandatory
 * @property {(mandatory: boolean) => import('@game/state/game-state').ColeFavorFailureCost} previewColeFavorFailure
 * @property {function(string, number): void} removeCargoForMission
 * @property {(cargo: import('@game/state/game-state').CargoStack[]) => void} updateCargo
 *   Replaces the regular hold; pass a new array (see STATE OWNERSHIP MODEL)
 * @property {(cargo: import('@game/state/game-state').CargoStack[]) => void} updateHiddenCargo
 *   Replaces the hidden hold; pass a new array (see STATE OWNERSHIP MODEL)
 * @property {(key: keyof import('@game/state/game-state').Stats, delta: number) => void} updateStats
 * @property {function(): void} markDirty
 * @property {import('@game/state/managers/event-system.js').EmitFn} emit
 * @property {import('@game/state/game-state').StarSystem[]} starData
 * @property {import('@game/state/game-state').Wormhole[]} wormholeData
 * @property {function(): boolean} isTanakaQuestActive
 */

/**
 * @typedef {Object} EventsCapabilities
 *
 * @property {() => {activeEvents: import('@game/state/game-state').EconomicEvent[]}} getOwnState
 *   Returns: { activeEvents: state.world.activeEvents }
 * @property {(events: import('@game/state/game-state').EconomicEvent[]) => void} setActiveEvents
 *   Replaces state.world.activeEvents with a new array
 * @property {() => Record<number, import('@game/state/game-state').PriceKnowledgeEntry>} getPriceKnowledge
 *   Returns: state.world.priceKnowledge (read-only for event processing)
 * @property {() => import('@game/state/game-state').WorldState['marketConditions']} getMarketConditions
 *   Returns: state.world.marketConditions (read-only for event processing)
 * @property {function(): string} getGameSeed
 * @property {function(): void} markDirty
 * @property {import('@game/state/managers/event-system.js').EmitFn} emit
 * @property {import('@game/state/game-state').StarSystem[]} starData
 * @property {import('@game/state/game-state').Wormhole[]} wormholeData
 */

/**
 * @typedef {Object} TimeCapabilities
 *
 * @property {() => {daysElapsed: number}} getOwnState
 *   Returns: { daysElapsed: state.player.daysElapsed }
 * @property {function(number): void} setDaysElapsed
 *   Sets state.player.daysElapsed to a new value
 *
 * @property {function(number): void} incrementPriceKnowledgeStaleness
 *   Delegates to TradingManager
 * @property {function(): void} cleanupOldIntelligence
 *   Delegates to TradingManager
 * @property {function(number): void} applyMarketRecovery
 *   Delegates to TradingManager
 * @property {function(number): void} rollEconomicEvents
 *   Delegates to EventsManager (stores, does not announce)
 * @property {function(): void} recalculatePricesForKnownSystems
 *   Delegates to TradingManager
 * @property {function(): void} checkLoanDefaults
 *   Delegates to NPCManager
 * @property {function(): void} checkMissionDeadlines
 *   Delegates to MissionManager
 * @property {function(): void} processDebtTick
 *   Delegates to DebtManager (applies interest + checks checkpoint)
 * @property {function(): void} announceActiveEvents
 *   Delegates to EventsManager
 * @property {function(): void} markDirty
 * @property {import('@game/state/managers/event-system.js').EmitFn} emit
 */

/**
 * @typedef {Object} DebtCapabilities
 *
 * @property {() => {debt: number, finance: import('@game/state/game-state').Finance}} getOwnState
 *   Returns: { debt: state.player.debt, finance: state.player.finance }
 *
 * @property {function(): number} getDaysElapsed
 * @property {function(): string} getGameSeed
 * @property {function(): number} getCredits
 * @property {() => import('@game/state/game-state').CargoStack[]} getShipCargo
 * @property {function(): number} getCurrentSystem
 * @property {() => import('@game/state/game-state').Mission[]} getActiveMissions
 * @property {(mission: import('@game/state/game-state').Mission) => {success: false, reason: string|null} | {success: true}} acceptMission
 * @property {function(string, string): {discount: number, npcName: string|null}} getServiceDiscount
 *   Delegates to NPCManager
 *
 * @property {function(number): void} setDebt
 *   Stores state.player.debt; updateDebt announces it
 * @property {function(number): void} updateCredits
 * @property {function(string, number, string): void} modifyRepRaw
 *   For Cole reputation changes
 * @property {function(string): number} getNPCRep
 * @property {(key: keyof import('@game/state/game-state').Stats, delta: number) => void} updateStats
 * @property {function(): void} markDirty
 * @property {import('@game/state/managers/event-system.js').EmitFn} emit
 * @property {function(string): void} setNarrativeFlag
 * @property {import('@game/state/game-state').StarSystem[]} starData
 * @property {import('@game/state/game-state').Wormhole[]} wormholeData
 */

// ========================================================================
// REMAINING DOMAIN MANAGERS
// ========================================================================

/**
 * @typedef {Object} NavigationCapabilities
 *
 * @property {() => {currentSystem: number, visitedSystems: number[], pendingArrival: boolean}} getOwnState
 *   Returns: { currentSystem: state.player.currentSystem,
 *              visitedSystems: state.world.visitedSystems,
 *              pendingArrival: state.player.pendingArrival }
 *
 * @property {function(number): void} setCurrentSystem
 *   Sets state.player.currentSystem
 * @property {function(boolean): void} setPendingArrival
 *   Sets state.player.pendingArrival
 * @property {() => boolean} hasOpenEncounter
 *   Delegates to DangerManager
 * @property {(systemId: number) => import('@game/state/game-state').DangerZone} getDangerZone
 *   Delegates to DangerManager
 * @property {function(string): {discount: number, npcName: string|null}} getBestServiceDiscount
 *   Best discount from an NPC at the current system
 * @property {function(number): {paid: number, addedToDebt: number}} chargeStationFee
 *   Delegates to DebtManager; a shortfall goes to debt
 * @property {function(number): ({qty: number, line: string}|null)} giveArrivalGift
 *   Delegates to NPCManager: Father Okonkwo's medicine at Ross 154
 * @property {(prices: Record<string, number>) => void} setCurrentSystemPrices
 *   Delegates to TradingManager
 * @property {function(): number} getDaysElapsed
 * @property {() => import('@game/state/game-state').EconomicEvent[]} getActiveEvents
 * @property {() => import('@game/state/game-state').WorldState['marketConditions']} getMarketConditions
 * @property {(key: keyof import('@game/state/game-state').Stats, delta: number) => void} updateStats
 *   Delegates to StateManager
 * @property {function(number): void} markDocked
 *   Delegates to EventEngineManager
 * @property {() => Record<number, import('@game/state/game-state').PriceKnowledgeEntry>} getPriceKnowledge
 *   Returns: state.world.priceKnowledge
 * @property {(systemId: number, prices: Record<string, number>|null, lastVisit: number, source: string) => void} updatePriceKnowledge
 *   Delegates to TradingManager
 *
 * @property {() => import('@game/state/game-state').ShipState} getShip
 *   Returns: readOnlyView of state.ship (read-only-view.js)
 * @property {() => ReturnType<typeof import('@game/utils/ship-capabilities.js').computeShipCapabilities>} calculateShipCapabilities
 * @property {function(number, string, string[]): number} applyQuirkModifiers
 * @property {import('@game/game-navigation.js').NavigationSystem['validateJump']} validateJump
 *   Delegates to NavigationSystem.validateJump; looked up at call time
 *   because navigationSystem may be attached after construction
 * @property {function(number): void} updateFuel
 * @property {function(number): void} updateTime
 * @property {function(number, number, number): void} updateShipCondition
 * @property {<T>(work: () => T) => T} withTimeChecksHeld
 *   Runs `work` with time-triggered encounter checks skipped, so a jump's
 *   time is checked once, at the destination
 * @property {function(number): void} completeJump
 *   Call once location and wear are applied; runs the arrival checks
 * @property {function(number): void} completeDock
 *   Call once DOCKED has been emitted and before markDocked; runs the dock
 *   checks
 * @property {(event: import('@game/state/game-state').PassengerSatisfactionEvent) => void} updatePassengerSatisfaction
 *
 * @property {function(): void} checkAchievements
 * @property {function(): void} markDirty
 * @property {import('@game/state/managers/event-system.js').EmitFn} emit
 * @property {import('@game/state/game-state').StarSystem[]} starData
 */

/**
 * @typedef {Object} EventEngineCapabilities
 *
 * @property {() => import('@game/state/game-state').NarrativeEventsState} getOwnState
 *   Returns: state.world.narrativeEvents (flags, fired, cooldowns, the
 *   pending queue)
 *
 * @property {() => import('@game/state/game-state').GameState} getState
 *   Returns: readOnlyView of the whole state (read-only-view.js)
 *
 * @property {function(): number} getDaysElapsed
 *
 * @property {function(): void} markDirty
 * @property {import('@game/state/managers/event-system.js').EmitFn} emit
 * @property {import('@game/state/game-state').StarSystem[]} starData
 *   For narrative content built from the map
 * @property {import('@game/state/game-state').Wormhole[]} wormholeData
 *   For narrative content built from the map
 *
 * @property {import('@game/state/managers/outcome.js').OutcomeManager['apply']} applyEncounterOutcome
 *   Delegates to OutcomeManager; applies a narrative choice's effects
 */

/**
 * @typedef {Object} EncounterTriggerCapabilities
 *
 * @property {() => import('@game/state/game-state').GameState | null} getState
 *   Returns: readOnlyView of the whole state (read-only-view.js)
 * @property {function(): void} reportUnexpectedError
 *   Tells the player a contained fault happened (GameCoordinator)
 * @property {(eventType: string, context: import('@game/state/game-state').EventContext, rng: () => number) => import('@game/state/game-state').EventDefinition|null} checkEvents
 *   Delegates to EventEngineManager
 * @property {(id: string) => import('@game/state/game-state').EventDefinition|null} getEventById
 *   Delegates to EventEngineManager
 * @property {(event: import('@game/state/game-state').NarrativeEventDefinition) => void} queueNarrative
 *   Delegates to EventEngineManager
 * @property {(systemId: number, gameState: import('@game/state/game-state').EncounterOddsState) => number} calculatePirateEncounterChance
 *   Delegates to DangerManager
 * @property {(systemId: number, gameState: import('@game/state/game-state').EncounterOddsState) => number} calculateInspectionChance
 *   Delegates to DangerManager
 * @property {(systemId: number) => import('@game/state/game-state').DangerZone} getDangerZone
 *   Delegates to DangerManager
 * @property {() => import('@game/state/managers/mechanical-failure.js').MechanicalFailure|null} checkMechanicalFailure
 *   Delegates to MechanicalFailureManager (seeded roll)
 * @property {() => ReturnType<import('@game/state/managers/distress.js').DistressManager['checkDistressCall']>} checkDistressCall
 *   Delegates to DistressManager (seeded roll)
 * @property {() => import('@game/state/game-state').DistressCall} buildDistressCall
 *   Delegates to DistressManager (no roll)
 * @property {function(): void} retargetColeFavor
 *   Delegates to DebtManager
 * @property {function(): boolean} canOfferColeFavor
 *   Whether a pending Cole favor would be accepted now
 * @property {(data: import('@game/state/game-state').EncounterData) => void} startEncounter
 *   Opens the encounter in DangerManager and announces it
 *
 * @property {import('@game/state/managers/event-system.js').SubscribeFn} subscribe
 */

/**
 * @typedef {Object} OutcomeCapabilities
 *
 * Every mutator routes through the GameCoordinator facade, so an outcome
 * uses the same entry points as every other caller.
 *
 * @property {() => import('@game/state/game-state').GameState} getState
 *   Returns: readOnlyView of the whole state (read-only-view.js)
 * @property {function(number): void} updateFuel
 * @property {function(): number} getFuelCapacity
 * @property {function(number, number, number): void} updateShipCondition
 * @property {function(number): void} updateCredits
 * @property {function(number): void} updateDebt
 * @property {(cargo: import('@game/state/game-state').CargoStack[]) => void} updateCargo
 * @property {function(): number} getCargoRemaining
 * @property {function(): void} clearHiddenCargo
 * @property {function(): void} removeRestrictedCargo
 * @property {function(): import('@game/state/game-state').FailedJob[]} failMissionsDueToCargoLoss
 * @property {function(number): void} updateTime
 * @property {function(string, string): void} failMissionById
 * @property {function('accept'|'decline'): (string|null)} resolveColeFavor
 * @property {function(string, number, string): number} modifyFactionRep
 * @property {function(number, string): number} modifyKarma
 * @property {function(number): void} modifyAllPassengerSatisfaction
 * @property {(event: import('@game/state/game-state').PassengerSatisfactionEvent) => void} updatePassengerSatisfaction
 * @property {function(): void} markDirty
 */

// ========================================================================
// BATCH 5: Infrastructure Managers
// ========================================================================

/**
 * @typedef {Object} StateManagerCapabilities
 *
 * @property {function(): number} getPlayerCredits
 * @property {function(number): void} setPlayerCredits
 * @property {() => import('@game/state/game-state').PlayerState} getPlayer
 *   Returns: readOnlyView of state.player
 * @property {() => import('@game/state/game-state').ShipState} getShip
 *   Returns: readOnlyView of state.ship
 * @property {() => {stats: import('@game/state/game-state').Stats}} getOwnState
 *   Returns: { stats: state.stats }, which updateStats writes through
 * @property {() => import('@game/state/game-state').GameState | null} getState
 *   Returns: readOnlyView of the whole state (read-only-view.js)
 *
 * @property {import('@game/state/managers/event-system.js').EmitFn} emit
 * @property {function(): void} markDirty
 */

/**
 * @typedef {Object} SaveLoadManagerCapabilities
 *
 * @property {() => import('@game/state/game-state').GameState | null} getState
 *   Returns: readOnlyView of the whole state (read-only-view.js)
 * @property {(rawState: import('@game/state/game-state').RawSave) => {success: true, state: import('@game/state/game-state').GameState, repairs: import('@game/state/game-state').LoadRepair[]} | {success: false, reason: string}} restoreState
 *   Delegates to coordinator
 *
 * @property {import('@game/state/managers/event-system.js').EmitFn} emit
 */

/**
 * @typedef {Object} InitializationCapabilities
 *
 * @property {(rng?: () => number) => string[]} assignShipQuirks
 *   Delegates to ShipManager
 * @property {import('@game/state/game-state').StarSystem[]} starData
 */

// A module, so managers can import these typedefs with import('...').
export {};
