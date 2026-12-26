/**
 * @fileoverview Turns jumps, docks, and passing days into encounters and story
 * events.
 */

import { PIRATE_CREDIT_DEMAND_CONFIG } from '@game/constants/danger.js';
import { NARRATIVE_EVENT_CONFIG } from '@game/constants/narrative.js';
import { EVENT_NAMES } from '@game/event-names.js';
import { determineInspectionSeverity } from '@game/utils/inspection-rules.js';
import {
  determineThreatLevel,
  hullDrawsCrew,
} from '@game/utils/pirate-rules.js';
import { SeededRandom, withGameSeed } from '@game/utils/seeded-random.js';
import { getShipEffect } from '@game/utils/ship-effects.js';

import { BaseManager } from './base-manager.js';

/**
 * @typedef {Object} EncounterTriggerCapabilities
 *
 * @property {() => import('@game/state/game-state').GameState | null} getState
 *   Returns: readOnlyView of the whole state (read-only-view.js); the threat
 *   and hull calculators it passes the state to read across slices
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
 *   Whether a pending Cole favor would be accepted
 * @property {(data: import('@game/state/game-state').EncounterData) => void} startEncounter
 *   Opens the encounter in DangerManager and announces it
 *
 * @property {import('@game/state/managers/event-system.js').SubscribeFn} subscribe
 */

/**
 * @typedef {import('@game/state/game-state').EventDefinition} EventDefinition
 * @typedef {import('@game/state/game-state').GameState} GameState
 *
 * A jump's context also carries the rolls behind its certain-or-impossible
 * mechanical and distress chances, for the encounter payload.
 * @typedef {import('@game/state/game-state').EventContext & {
 *   system: number,
 *   mechanicalResult?: import('@game/state/managers/mechanical-failure.js').MechanicalFailure|null,
 *   distressResult?: ReturnType<import('@game/state/managers/distress.js').DistressManager['checkDistressCall']>,
 * }} TriggerContext
 */

/**
 * Decides when danger encounters and narrative events fire. Passing time and
 * clearing debt are picked up from the event bus. Jumps and docks are not:
 * NavigationManager calls completeJump and completeDock, so each check runs at
 * a point the caller states rather than in subscription order.
 *
 * @extends {BaseManager<EncounterTriggerCapabilities>}
 */
export class EncounterTriggerManager extends BaseManager {
  /** @param {EncounterTriggerCapabilities} capabilities */
  constructor(capabilities) {
    super(capabilities);
    this.timeChecksHeld = false;
  }

  /**
   * Subscribes to the events this manager reacts to. Called by the coordinator
   * once every manager exists, so no capability runs during construction.
   */
  start() {
    this.capabilities.subscribe(EVENT_NAMES.TIME_CHANGED, () => {
      if (this.timeChecksHeld) return;
      const state = this.capabilities.getState();
      if (!state) return;
      this.trigger('time', { system: state.player.currentSystem });
    });
    this.capabilities.subscribe(EVENT_NAMES.DEBT_CLEARED, () =>
      this.showDebtFree()
    );
  }

  /**
   * Returns the state, for steps reached only through an entry point that has
   * already returned when no game is loaded. Throws if none is.
   *
   * @returns {import('@game/state/game-state').GameState}
   */
  requireState() {
    const state = this.capabilities.getState();
    if (!state) throw new Error('Encounter check with no game loaded');
    return state;
  }

  /**
   * Returns what `work` returns. Time-triggered checks are skipped while it
   * runs and the hold before it is restored after, even if it throws, so a
   * hold inside a hold releases only when the outer one ends.
   *
   * @template T
   * @param {() => T} work
   * @returns {T}
   */
  withTimeChecksHeld(work) {
    const wasHeld = this.timeChecksHeld;
    this.timeChecksHeld = true;
    try {
      return work();
    } finally {
      this.timeChecksHeld = wasHeld;
    }
  }

  /**
   * Runs the dock check for a dock at `systemId`, first giving a pending Cole
   * favor a new destination if it needs one. Errors are logged, never
   * thrown, so a trigger fault cannot fail the dock.
   *
   * @param {number} systemId - Station docked at
   */
  completeDock(systemId) {
    this.guarded('Cole favor retarget failed:', () =>
      this.capabilities.retargetColeFavor()
    );
    this.guarded('Dock event check failed:', () =>
      this.trigger('dock', {
        system: systemId,
        coleFavorOfferable: this.capabilities.canOfferColeFavor(),
      })
    );
  }

  /**
   * Runs the time and jump checks for a completed jump to `systemId`.
   * Errors are logged, never thrown, so a trigger fault cannot fail the jump.
   * Does nothing once the game is won.
   *
   * @param {number} systemId - Destination system
   */
  completeJump(systemId) {
    const state = this.capabilities.getState();
    if (!state || state.meta?.victory) return;

    // Each step is guarded alone, so a fault in the time narrative cannot
    // drop the jump's encounter, and the reverse.
    const timeEvent = this.guarded('Time event check failed:', () =>
      this.check('time', { system: systemId })
    );
    /** @type {TriggerContext|null} */
    let jumpContext = null;
    const jumpEvent = this.guarded('Jump event check failed:', () => {
      jumpContext = this.buildJumpContext(systemId, state);
      return this.check('jump', jumpContext);
    });

    // A condition warning is a fallback: it waits out a time narrative, and
    // beside an encounter it would cover it. A skipped warning starts
    // no cooldown, so the next dock or tick can show it.
    if (!timeEvent && !jumpEvent) {
      this.guarded('Condition event check failed:', () =>
        this.dispatch(this.check('condition', { system: systemId }), null)
      );
      return;
    }
    // The jump's event wins, because a time narrative would be drawn over an
    // encounter. Time events are recorded only when resolved, so one held back
    // here can fire on a later check.
    if (!jumpEvent) {
      this.guarded('Time event failed:', () => this.dispatch(timeEvent, null));
      return;
    }
    this.guarded('Jump event failed:', () =>
      this.dispatch(jumpEvent, jumpContext)
    );
  }

  /**
   * Runs `fn` and returns its result, or null when it throws; the error is
   * logged and the player told, and nothing is rethrown.
   *
   * @template T
   * @param {string} label
   * @param {() => T} fn
   * @returns {T|null}
   */
  guarded(label, fn) {
    try {
      return fn();
    } catch (error) {
      this.error(label, error);
      this.capabilities.reportUnexpectedError();
      return null;
    }
  }

  /**
   * Checks `eventType` events, falling back to condition events when none
   * fires, and dispatches the winner. Does nothing once the game is won, or
   * while an encounter is open.
   *
   * @param {string} eventType - 'dock' | 'time' | 'condition'
   * @param {TriggerContext} context
   */
  trigger(eventType, context) {
    const state = this.capabilities.getState();
    // Loading a won game emits TIME_CHANGED, and an event then would interrupt
    // the ending
    if (!state || state.meta?.victory) return;
    // Loading emits it with an encounter open too, and a story would cover the
    // encounter. A skipped story can still come at the next check.
    if (state.world.openEncounter) return;

    let event = this.check(eventType, context);
    if (!event && eventType !== 'condition') {
      event = this.check('condition', context);
    }
    this.dispatch(event, context);
  }

  /**
   * Returns the winning event of `eventType` for today and the current
   * system, or null. Has no side effects: firing and cooldowns are recorded
   * when the player resolves the event.
   *
   * @param {string} eventType
   * @param {TriggerContext} context
   * @returns {EventDefinition|null}
   */
  check(eventType, context) {
    const state = this.requireState();
    const day = Math.floor(state.player.daysElapsed);
    const rng = new SeededRandom(
      withGameSeed(
        state.meta.seed,
        `event-${eventType}-${day}-${state.player.currentSystem}`
      )
    );
    return this.capabilities.checkEvents(eventType, context, () => rng.next());
  }

  /**
   * Returns the jump context, with danger chances resolved for the engine.
   * Mechanical failure and distress are rolled here, by their own seeded
   * managers, and passed to the engine as a certain or impossible chance.
   *
   * @param {number} systemId
   * @param {GameState} state
   * @returns {TriggerContext}
   */
  buildJumpContext(systemId, state) {
    const mechanicalResult = this.capabilities.checkMechanicalFailure();
    const distressResult = this.capabilities.checkDistressCall();
    return {
      system: systemId,
      chances: {
        pirate_chance: this.capabilities.calculatePirateEncounterChance(
          systemId,
          state
        ),
        inspection_chance: this.capabilities.calculateInspectionChance(
          systemId,
          state
        ),
        mechanical_chance: mechanicalResult ? 1.0 : 0,
        distress_chance: distressResult ? 1.0 : 0,
        salvage_chance:
          NARRATIVE_EVENT_CONFIG.JUMP_SALVAGE_BASE_CHANCE *
          getShipEffect(
            'salvageChance',
            state.ship.quirks,
            state.ship.upgrades
          ),
      },
      mechanicalResult,
      distressResult,
    };
  }

  /**
   * @param {EventDefinition|null} event
   * @param {TriggerContext|null} context - Required for a danger event, which
   *   only a jump brings
   */
  dispatch(event, context) {
    if (!event) return;
    if (event.category === 'danger') {
      if (!context) throw new Error(`Danger event ${event.id} has no context`);
      const data = this.generateEncounter(event, context);
      if (data) this.capabilities.startEncounter(data);
    } else {
      this.capabilities.queueNarrative(event);
    }
  }

  /**
   * Returns the encounter payload the danger panels expect, or null for an
   * unknown generator. Throws if `context` lacks the failure or distress call
   * the generator needs.
   *
   * @param {Pick<import('@game/state/game-state').DangerEventDefinition, 'encounter'>} event
   * @param {TriggerContext} context - Jump context from buildJumpContext
   * @returns {import('@game/state/game-state').EncounterData|null}
   */
  generateEncounter(event, context) {
    const state = this.requireState();
    const systemId = context.system;
    const day = Math.floor(state.player.daysElapsed);

    switch (event.encounter?.generator) {
      case 'pirate':
        return {
          type: 'pirate',
          encounter: {
            id: `pirate_jump_${day}_${systemId}`,
            type: 'pirate',
            systemId,
            threatLevel: determineThreatLevel(state),
            ...(hullDrawsCrew(state) && { threatCause: 'hull' }),
            demandPercent: PIRATE_CREDIT_DEMAND_CONFIG.CARGO_DEMAND_PERCENT,
          },
        };
      case 'inspection':
        return {
          type: 'inspection',
          encounter: {
            id: `inspection_jump_${day}_${systemId}`,
            type: 'inspection',
            systemId,
            severity: determineInspectionSeverity(
              state,
              this.capabilities.getDangerZone(systemId),
              systemId
            ),
          },
        };
      case 'mechanical_failure': {
        const failure = context.mechanicalResult;
        // The engine can pick this event only when a failure was rolled, so a
        // missing one is a caller's bug
        if (!failure)
          throw new Error('Mechanical failure event with no failure');
        return {
          type: 'mechanical_failure',
          encounter: {
            id: `failure_jump_${day}_${systemId}`,
            type: failure.type,
            systemId,
            severity: failure.severity,
            luckyNegated: Boolean(failure.luckyNegated),
          },
        };
      }
      case 'distress_call': {
        const call = context.distressResult;
        if (!call) throw new Error('Distress call event with no distress call');
        return { type: 'distress_call', encounter: call };
      }
      default:
        return null;
    }
  }

  /**
   * Returns the payload a jump into the current system would bring for
   * `generator`, so encounters opened outside a jump (the dev panel) match
   * play, or null for an unknown generator. Throws for a mechanical failure
   * with no mechanicalResult in `rolls`.
   *
   * @param {string} generator
   * @param {Pick<TriggerContext, 'mechanicalResult' | 'distressResult'>} [rolls] -
   *   Stands in for the rolls a jump makes first; a distress call left out is
   *   built as if its roll hit
   * @returns {import('@game/state/game-state').EncounterData|null}
   */
  buildEncounter(generator, rolls = {}) {
    return this.generateEncounter(
      { encounter: { generator } },
      {
        system: this.requireState().player.currentSystem,
        distressResult:
          generator === 'distress_call'
            ? this.capabilities.buildDistressCall()
            : undefined,
        ...rolls,
      }
    );
  }

  showDebtFree() {
    const event = this.capabilities.getEventById('cond_debt_free');
    if (!event) return;
    if (event.category !== 'narrative') {
      throw new Error(`${event.id} is not a narrative event`);
    }
    const { fired } = this.requireState().world.narrativeEvents;
    if (event.once && fired.includes(event.id)) return;
    this.capabilities.queueNarrative(event);
  }
}
