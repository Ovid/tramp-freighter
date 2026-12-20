import { EVENT_NAMES } from '@game/event-names.js';

import { BaseManager } from './base-manager.js';

/**
 * Time Manager - owns the day counter and runs each day's work, in order,
 * when it advances.
 *
 * @extends {BaseManager<import('@game/state/capabilities.js').TimeCapabilities>}
 */
export class TimeManager extends BaseManager {
  /**
   * Set the day and, when it advances, run the daily work:
   * 1. Increments price knowledge staleness
   * 2. Cleans up old intelligence data
   * 3. Applies market recovery
   * 4. Rolls economic events
   * 5. Recalculates prices for known systems
   * 6. Checks for loan defaults
   * 7. Checks mission deadlines, then ticks Cole's debt
   * 8. Announces the events, then the day
   *
   * @param {number} newDays - New days elapsed value
   */
  updateTime(newDays) {
    const oldDays = this.capabilities.getOwnState().daysElapsed;
    this.capabilities.getOwnState().daysElapsed = newDays;

    if (newDays > oldDays) {
      const daysPassed = newDays - oldDays;

      this.capabilities.incrementPriceKnowledgeStaleness(daysPassed);
      this.capabilities.cleanupOldIntelligence();
      this.capabilities.applyMarketRecovery(daysPassed);

      // Prices recalculated below read the new events
      this.capabilities.rollEconomicEvents(newDays);

      // Recalculate prices with new day number (for daily fluctuations)
      this.capabilities.recalculatePricesForKnownSystems();

      this.capabilities.checkLoanDefaults();

      // Before the debt tick, so a Cole job that expires this tick frees the
      // favor slot and its failure heat counts toward this checkpoint's tier
      this.capabilities.checkMissionDeadlines();

      // Process Cole debt: interest accrual and checkpoint checks
      this.capabilities.processDebtTick();

      this.capabilities.announceActiveEvents();
    }

    this.capabilities.markDirty();
    this.capabilities.emit(EVENT_NAMES.TIME_CHANGED, newDays);
  }
}
