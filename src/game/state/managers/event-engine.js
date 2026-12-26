/**
 * @fileoverview Picks which registered event may fire next, and carries out
 * story choices.
 */

import { evaluateCondition } from '@game/event-conditions.js';
import { EVENT_NAMES } from '@game/event-names.js';
import { seededFallback } from '@game/utils/seeded-random.js';

import { BaseManager } from './base-manager.js';

/**
 * @typedef {Object} EventEngineCapabilities
 *
 * @property {() => import('@game/state/game-state').NarrativeEventsState} getOwnState
 *   Returns: state.world.narrativeEvents (flags, fired, cooldowns, the
 *   pending queue)
 *
 * @property {() => import('@game/state/game-state').GameState} getState
 *   Returns: readOnlyView of the whole state (read-only-view.js); authored
 *   event conditions and content generators may read any slice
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
 * @typedef {import('@game/state/game-state').EventDefinition} EventDefinition
 * @typedef {import('@game/state/game-state').NarrativeEventDefinition} NarrativeEventDefinition
 * @typedef {import('@game/state/game-state').NarrativeStep} NarrativeStep
 */

/** Events after which getCurrentNarrative may return another step */
export const CURRENT_NARRATIVE_EVENTS = /** @type {const} */ ([
  EVENT_NAMES.NARRATIVE_EVENT_TRIGGERED,
]);

/**
 * Handles every event type alike up to choosing a winner. It also resolves
 * narrative choices, whose costs and rewards go through OutcomeManager and so can
 * change other slices. Danger encounters are resolved by their own managers.
 *
 * @extends {BaseManager<EventEngineCapabilities>}
 */
export class EventEngineManager extends BaseManager {
  /** @param {EventEngineCapabilities} capabilities */
  constructor(capabilities) {
    super(capabilities);
    /** @type {EventDefinition[]} */
    this.events = [];
    /**
     * Steps built for the queued ids. Content is never saved, so a reload
     * rebuilds a queued step from its definition.
     * @type {Map<string, NarrativeStep>}
     */
    this.steps = new Map();
    /**
     * The step on screen: the queue's head, or a step it chained to.
     * @type {NarrativeStep|null}
     */
    this.shown = null;
    /**
     * Stories whose choice threw, and those that lead to one. Not saved, so a story is offered again once
     * the game is reloaded, perhaps with its fault fixed.
     * @type {Set<string>}
     */
    this.failed = new Set();
  }

  /**
   * Removes all registered events, the steps built from them, and the record of
   * which failed. Registering the same events again without this duplicates
   * them.
   */
  clearEvents() {
    this.events = [];
    this.steps.clear();
    this.failed.clear();
    this.shown = null;
  }

  /** @param {EventDefinition} event */
  registerEvent(event) {
    this.events.push(event);
  }

  /** @param {EventDefinition[]} events */
  registerEvents(events) {
    events.forEach((e) => this.registerEvent(e));
  }

  /**
   * @param {string} id
   * @returns {EventDefinition|null}
   */
  getEventById(id) {
    return this.events.find((e) => e.id === id) || null;
  }

  /**
   * Returns the highest-priority event of `eventType` that may fire, or null.
   * Records nothing: markFired and setCooldown do.
   *
   * @param {string} eventType - 'dock' | 'jump' | 'time' | 'condition'
   * @param {import('@game/state/game-state').EventContext} context
   * @param {(() => number)|number} rngFn - Returns 0-1, and is called once for
   *   each event that passes its other checks; a number is used for every roll.
   *   Defaults to a fixed seed.
   * @returns {EventDefinition|null}
   */
  checkEvents(eventType, context = {}, rngFn = seededFallback('event-engine')) {
    const rollFn = typeof rngFn === 'function' ? rngFn : () => rngFn;

    const state = this.capabilities.getState();
    const { narrativeEvents } = state.world;

    const eligible = this.events.filter((event) => {
      if (event.type !== eventType) return false;
      if (this.failed.has(event.id)) return false;

      if (
        event.trigger.system != null &&
        event.trigger.system !== context.system
      ) {
        return false;
      }

      if (event.once && narrativeEvents.fired.includes(event.id)) return false;

      const cooldownEnd = narrativeEvents.cooldowns[event.id];
      if (event.cooldown && cooldownEnd != null) {
        if (state.player.daysElapsed < cooldownEnd) {
          return false;
        }
      }

      if (event.trigger.condition) {
        if (!evaluateCondition(event.trigger.condition, state, context)) {
          return false;
        }
      }

      let chance = event.trigger.chance;
      if (typeof chance === 'string') {
        chance = context.chances?.[chance] ?? 0;
      } else if (typeof chance === 'function') {
        chance = chance(state);
      }
      if (rollFn() >= chance) return false;

      return true;
    });

    eligible.sort((a, b) => (b.priority || 0) - (a.priority || 0));

    return eligible[0] ?? null;
  }

  /**
   * Records that an event fired, so it never fires again if it is once-only.
   *
   * @param {string} eventId
   */
  markFired(eventId) {
    const ownState = this.capabilities.getOwnState();
    if (!ownState.fired.includes(eventId)) {
      ownState.fired.push(eventId);
    }
    this.capabilities.markDirty();
  }

  /**
   * Records that the player has docked at `systemId`. Saves without a
   * docked list are left alone.
   * @param {number} systemId
   */
  markDocked(systemId) {
    const docked = this.capabilities.getOwnState()?.dockedSystems;
    if (docked && !docked.includes(systemId)) {
      docked.push(systemId);
    }
    this.capabilities.markDirty();
  }

  /**
   * @param {string} eventId
   * @param {number} cooldownDays - Counted from today
   */
  setCooldown(eventId, cooldownDays) {
    this.capabilities.getOwnState().cooldowns[eventId] =
      this.capabilities.getDaysElapsed() + cooldownDays;
    this.capabilities.markDirty();
  }

  /** @param {string} flagName */
  setFlag(flagName) {
    this.capabilities.getOwnState().flags[flagName] = true;
    this.capabilities.markDirty();
  }

  /** @returns {Record<string, boolean>} */
  getFlags() {
    return this.capabilities.getOwnState()?.flags ?? {};
  }

  /**
   * Returns the notices to show and the step to chain to (null to close), after
   * applying the choice's effects and flags, marking `event` fired, and
   * starting its cooldown. Throws, before changing anything, if the choice was
   * not on screen, or if it chains by id to an event that is not narrative.
   *
   * @param {import('@game/state/game-state').NarrativeStep} event
   * @param {import('@game/state/game-state').NarrativeChoice} choice
   * @returns {{ salvageMessages: string[], favorRefusal: string|null, nextEvent: import('@game/state/game-state').NarrativeStep|null }}
   */
  resolveChoice(event, choice) {
    // Any other step or choice would apply effects the player was never offered
    if (event !== this.shown || !event.content.choices?.includes(choice)) {
      throw new Error(`Narrative choice for ${event.id}, which is not showing`);
    }
    // Generated chains carry the next step inline; authored chains name it.
    const authored =
      !choice.nextEvent && choice.next ? this.getEventById(choice.next) : null;
    if (authored && authored.category !== 'narrative') {
      throw new Error(
        `Narrative chain to ${choice.next}, which is not a narrative event`
      );
    }

    let salvageMessages = /** @type {string[]} */ ([]);
    let favorRefusal = null;
    const { costs, rewards } = choice.effects ?? {};
    if (
      (costs && Object.keys(costs).length > 0) ||
      (rewards && Object.keys(rewards).length > 0)
    ) {
      const outcome = this.capabilities.applyEncounterOutcome(
        /** @type {import('@game/state/game-state').EncounterOutcome} */ (
          choice.effects
        )
      );
      salvageMessages = outcome.salvageMessages;
      favorRefusal = outcome.favorRefusal ?? null;
    }

    for (const flag of choice.flags ?? []) this.setFlag(flag);
    this.markFired(event.id);
    if (event.cooldown) this.setCooldown(event.id, event.cooldown);
    this.capabilities.markDirty();

    const nextEvent = choice.nextEvent ?? authored;
    if (authored) {
      // Saved in the head's place, so a reload resumes here instead of
      // offering the choice just paid for again
      const { pending } = this.capabilities.getOwnState();
      this.steps.delete(event.id);
      pending[0] = authored.id;
      this.steps.set(authored.id, authored);
      this.shown = authored;
    } else if (nextEvent) {
      this.shown = nextEvent;
    } else {
      this.finishHead();
    }
    return { salvageMessages, favorRefusal, nextEvent };
  }

  /**
   * Queues a narrative event to show once those before it are done. One
   * already waiting is not queued twice, and one that failed is not queued:
   * the debt-free story comes here without going through checkEvents.
   *
   * @param {NarrativeEventDefinition} event
   */
  queueNarrative(event) {
    if (this.failed.has(event.id)) return;
    const { pending } = this.capabilities.getOwnState();
    if (pending.includes(event.id)) return;
    // Built here rather than when shown, so it shows the game as it was when it
    // fired
    this.steps.set(event.id, this.buildStep(event));
    pending.push(event.id);
    this.capabilities.markDirty();
    if (pending.length === 1) this.announce();
  }

  /** @returns {NarrativeStep|null} The step on screen, or null */
  getCurrentNarrative() {
    return this.shown;
  }

  /**
   * Puts the queue's head on screen and tells the UI, or tells it there is
   * none. Ids that no longer name a narrative event are dropped, so a save
   * from a version that had one still loads. So is a story whose content can't
   * be built, which would otherwise hold up every story behind it.
   */
  announce() {
    const { pending } = this.capabilities.getOwnState();
    /** @type {NarrativeEventDefinition|null} */
    let head = null;
    while (pending.length > 0 && !head) {
      const event = this.getEventById(/** @type {string} */ (pending[0]));
      try {
        if (event?.category !== 'narrative') throw new Error('no such event');
        if (!this.steps.has(event.id)) {
          this.steps.set(event.id, this.buildStep(event));
        }
        head = event;
      } catch (error) {
        this.warn(`Dropping queued narrative ${pending[0]}:`, error);
        pending.shift();
        this.capabilities.markDirty();
      }
    }
    this.shown = head ? (this.steps.get(head.id) ?? null) : null;
    this.capabilities.emit(EVENT_NAMES.NARRATIVE_EVENT_TRIGGERED, this.shown);
  }

  /**
   * Drops the queue's head and announces the next one. Call once the head's
   * chain has ended.
   */
  finishHead() {
    const { pending } = this.capabilities.getOwnState();
    const id = pending.shift();
    if (id !== undefined) this.steps.delete(id);
    this.capabilities.markDirty();
    this.announce();
  }

  /**
   * As finishHead, for a head whose choice threw: it is not offered again
   * until events are next cleared, or it would come back at every check and
   * hold back the stories behind it. Nor is any story whose authored
   * choices lead to it, or the player could pay to reach it again.
   */
  dropFailedHead() {
    const [id] = this.capabilities.getOwnState().pending;
    if (id !== undefined) this.failed.add(id);
    // A Set's loop also visits what is added during it, so this follows a chain
    // back to its first story
    for (const failedId of this.failed) {
      for (const event of this.events) {
        if (
          event.category === 'narrative' &&
          event.content.choices?.some((choice) => choice.next === failedId)
        ) {
          this.failed.add(event.id);
        }
      }
    }
    this.finishHead();
  }

  /**
   * Returns the step a narrative event shows: its authored content, or what its
   * generator builds from the current game.
   *
   * @param {NarrativeEventDefinition} event
   * @returns {NarrativeStep}
   */
  buildStep(event) {
    if (typeof event.generateContent !== 'function') return { ...event };
    const dynamicContent = event.generateContent(
      this.capabilities.getState(),
      this.capabilities.starData,
      this.capabilities.wormholeData
    );
    // Generated lines replace the authored ones, keys and all
    const authored =
      'text' in dynamicContent
        ? { ...event.content, textKeys: undefined, params: undefined }
        : event.content;
    return { ...event, content: { ...authored, ...dynamicContent } };
  }
}
