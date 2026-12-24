/**
 * @fileoverview Advances the calendar, and everything that happens each day.
 */

import { EVENT_NAMES } from '@game/event-names.js';

import { BaseManager } from './base-manager.js';

/**
 * @typedef {Object} TimeCapabilities
 *
 * @property {() => {daysElapsed: number}} getOwnState
 *
 * @property {function(number): void} incrementPriceKnowledgeStaleness
 * @property {function(): void} cleanupOldIntelligence
 * @property {function(number): void} applyMarketRecovery
 * @property {function(number): void} rollEconomicEvents
 *   Stores the events without announcing them
 * @property {function(): void} recalculatePricesForKnownSystems
 * @property {function(): void} checkLoanDefaults
 * @property {function(): void} checkMissionDeadlines
 * @property {function(): void} processDebtTick
 *   Accrues interest and runs any checkpoint that is due
 * @property {function(): void} announceActiveEvents
 * @property {function(): void} markDirty
 * @property {import('@game/state/managers/event-system.js').EmitFn} emit
 */

/** @extends {BaseManager<TimeCapabilities>} */
export class TimeManager extends BaseManager {
  /**
   * Sets the day and announces it. When the day advances, the daily work runs
   * before the announcement.
   *
   * @param {number} newDays
   */
  updateTime(newDays) {
    const oldDays = this.capabilities.getOwnState().daysElapsed;
    this.capabilities.getOwnState().daysElapsed = newDays;

    if (newDays > oldDays) {
      const daysPassed = newDays - oldDays;

      this.capabilities.incrementPriceKnowledgeStaleness(daysPassed);
      this.capabilities.cleanupOldIntelligence();
      this.capabilities.applyMarketRecovery(daysPassed);

      // Before the prices are recalculated, which read the new events
      this.capabilities.rollEconomicEvents(newDays);

      this.capabilities.recalculatePricesForKnownSystems();

      this.capabilities.checkLoanDefaults();

      // Before the debt tick, so a Cole job that expires this tick frees the
      // favor slot and its failure heat counts toward this checkpoint's tier
      this.capabilities.checkMissionDeadlines();

      this.capabilities.processDebtTick();

      this.capabilities.announceActiveEvents();
    }

    this.capabilities.markDirty();
    this.capabilities.emit(EVENT_NAMES.TIME_CHANGED, newDays);
  }
}
