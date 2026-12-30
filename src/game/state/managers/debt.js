/**
 * @fileoverview Runs the player's debt to Marcus Cole: interest, payments, his
 * cut of earnings, and the favors he demands.
 */

import { MISSION_CONFIG } from '@game/constants/missions.js';
import { COLE_DEBT_CONFIG, REPUTATION_BOUNDS } from '@game/constants/npcs.js';
import { SHIP_LOSS_CONFIG } from '@game/constants/ship.js';
import { EVENT_NAMES } from '@game/event-names.js';
import { generateFavorMission } from '@game/mission-generator.js';
import { cargoValue } from '@game/utils/cargo-space.js';
import { ceilCredits, floorCredits } from '@game/utils/credits.js';
import { reasonOf, refusal } from '@game/utils/refusal.js';
import { buildEncounterSeed, SeededRandom } from '@game/utils/seeded-random.js';
import { standingChange } from '@game/utils/standing.js';
import { getWormholeGraph } from '@game/utils/wormhole-graph.js';

import { BaseManager } from './base-manager.js';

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
 * @property {(mission: import('@game/state/game-state').Mission) => {success: false, reason: string|null} | {success: true}} startOfferedJob
 *   Takes a job offered outside the board (Cole's favor)
 * @property {function(string, string): {discount: number, npcName: string|null}} getServiceDiscount
 *   Delegates to NPCManager
 *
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

/**
 * Events that change what previewFavorFailure reads. A new read there needs its
 * event here, or an open encounter panel shows a stale Cole cost.
 */
export const COLE_FAVOR_PREVIEW_EVENTS = Object.freeze([
  EVENT_NAMES.NPCS_CHANGED,
  EVENT_NAMES.FINANCE_CHANGED,
  EVENT_NAMES.DEBT_CHANGED,
]);

/**
 * Whether the player has paid Cole anything since his last check-in, which is
 * what keeps the next one from counting as missed.
 *
 * @param {{totalRepaid: number, lastCheckpointRepaid: number}} finance
 * @returns {boolean}
 */
export const paidSinceCheckpoint = (finance) =>
  finance.totalRepaid > finance.lastCheckpointRepaid;

/** @extends {BaseManager<DebtCapabilities>} */
export class DebtManager extends BaseManager {
  /** @returns {import('@game/state/game-state').Finance} */
  getFinance() {
    return this.capabilities.getOwnState().finance;
  }

  getDebt() {
    return this.capabilities.getOwnState().debt;
  }

  /**
   * Sets the debt, announces it, and schedules a save.
   *
   * @param {number} newDebt
   */
  updateDebt(newDebt) {
    this.capabilities.getOwnState().debt = newDebt;
    this.capabilities.emit(EVENT_NAMES.DEBT_CHANGED, newDebt);
    this.capabilities.markDirty();
  }

  /**
   * For the dev panel only.
   *
   * @param {number} amount
   */
  setDebt(amount) {
    this.updateDebt(amount);
  }

  /** @returns {'low'|'medium'|'high'|'critical'} */
  getHeatTier() {
    const heat = this.getFinance().heat;
    if (heat <= COLE_DEBT_CONFIG.HEAT_TIER_LOW_MAX) return 'low';
    if (heat <= COLE_DEBT_CONFIG.HEAT_TIER_MEDIUM_MAX) return 'medium';
    if (heat <= COLE_DEBT_CONFIG.HEAT_TIER_HIGH_MAX) return 'high';
    return 'critical';
  }

  getLienRate() {
    if (this.getDebt() === 0) return 0;

    const tier = this.getHeatTier();
    switch (tier) {
      case 'low':
        return COLE_DEBT_CONFIG.LIEN_RATE_LOW;
      case 'medium':
        return COLE_DEBT_CONFIG.LIEN_RATE_MEDIUM;
      case 'high':
        return COLE_DEBT_CONFIG.LIEN_RATE_HIGH;
      case 'critical':
        return COLE_DEBT_CONFIG.LIEN_RATE_CRITICAL;
      default:
        return COLE_DEBT_CONFIG.LIEN_RATE_LOW;
    }
  }

  getInterestRate() {
    if (this.getDebt() === 0) return 0;

    const tier = this.getHeatTier();
    switch (tier) {
      case 'low':
        return COLE_DEBT_CONFIG.INTEREST_RATE_LOW;
      case 'medium':
        return COLE_DEBT_CONFIG.INTEREST_RATE_MEDIUM;
      case 'high':
        return COLE_DEBT_CONFIG.INTEREST_RATE_HIGH;
      case 'critical':
        return COLE_DEBT_CONFIG.INTEREST_RATE_CRITICAL;
      default:
        return COLE_DEBT_CONFIG.INTEREST_RATE_LOW;
    }
  }

  /** @param {number} heat */
  clampHeat(heat) {
    return Math.max(
      COLE_DEBT_CONFIG.HEAT_MIN,
      Math.min(COLE_DEBT_CONFIG.HEAT_MAX, heat)
    );
  }

  /**
   * Adds `delta` to heat, within its bounds, and resets the lien and interest
   * rates to match. The caller announces and saves the change.
   *
   * @param {number} delta
   */
  updateHeat(delta) {
    const finance = this.getFinance();
    finance.heat = this.clampHeat(finance.heat + delta);
    finance.lienRate = this.getLienRate();
    finance.interestRate = this.getInterestRate();
  }

  // Interest builds wherever the player is, so Cole's goodwill isn't tied
  // to docking at Sol
  getInterestDiscount() {
    return this.capabilities.getServiceDiscount(
      COLE_DEBT_CONFIG.COLE_NPC_ID,
      'debt'
    ).discount;
  }

  applyInterest() {
    const finance = this.getFinance();
    const debt = this.getDebt();
    const daysElapsed = this.capabilities.getDaysElapsed();

    // Otherwise debt taken on later is charged a full period on its first day,
    // and a loan already repaid keeps heat from cooling
    if (debt === 0) {
      finance.lastInterestDay = daysElapsed;
      finance.borrowedThisPeriod = false;
      return;
    }

    const daysSinceLast = daysElapsed - finance.lastInterestDay;
    if (daysSinceLast < COLE_DEBT_CONFIG.INTEREST_PERIOD_DAYS) return;

    const interest = ceilCredits(
      debt * this.getInterestRate() * (1 - this.getInterestDiscount())
    );
    this.updateDebt(debt + interest);
    finance.lastInterestDay = daysElapsed;

    if (!finance.borrowedThisPeriod) {
      this.updateHeat(COLE_DEBT_CONFIG.HEAT_NATURAL_DECAY);
    }
    finance.borrowedThisPeriod = false;

    this.emitFinanceChanged();
  }

  getMaxDraw() {
    const credits = this.capabilities.getCredits();
    const debt = this.getDebt();

    const netWorth =
      credits + cargoValue(this.capabilities.getShipCargo()) - debt;
    const calculated = Math.round(
      netWorth * COLE_DEBT_CONFIG.NET_WORTH_DRAW_PERCENT
    );

    return Math.max(COLE_DEBT_CONFIG.DEFAULT_DRAW, calculated);
  }

  getAvailableDrawTiers() {
    const maxDraw = this.getMaxDraw();
    const tiers = COLE_DEBT_CONFIG.DRAW_TIERS.filter((tier) => tier <= maxDraw);
    const topTier = tiers.at(-1);
    if (topTier !== undefined && maxDraw > topTier) {
      tiers.push(maxDraw);
    }
    return tiers;
  }

  /**
   * Refuses an amount that is not whole, is below COLE_DEBT_CONFIG.MIN_DRAW, or
   * is above getMaxDraw(). A loan also raises heat and can bring Cole's next
   * checkpoint closer.
   *
   * @param {number} amount
   * @returns {{success: false, reason: string} | {success: true, amount: number}}
   */
  borrow(amount) {
    const finance = this.getFinance();
    const maxDraw = this.getMaxDraw();

    if (!Number.isInteger(amount)) {
      return { success: false, ...refusal('game.debt.invalidDraw') };
    }

    if (amount > maxDraw) {
      return { success: false, ...refusal('game.debt.aboveMaxDraw') };
    }

    if (amount < COLE_DEBT_CONFIG.MIN_DRAW) {
      return { success: false, ...refusal('game.debt.belowMinDraw') };
    }

    const credits = this.capabilities.getCredits();
    const daysElapsed = this.capabilities.getDaysElapsed();

    this.updateDebt(this.getDebt() + amount);

    this.capabilities.updateCredits(credits + amount);

    const heatIncrease =
      COLE_DEBT_CONFIG.HEAT_BORROW_BASE +
      Math.floor(amount / COLE_DEBT_CONFIG.HEAT_BORROW_STEP) *
        COLE_DEBT_CONFIG.HEAT_BORROW_PER_STEP;
    this.updateHeat(heatIncrease);

    const accelerated =
      daysElapsed + COLE_DEBT_CONFIG.BORROW_CHECKPOINT_ACCELERATION_DAYS;
    finance.nextCheckpoint = Math.min(finance.nextCheckpoint, accelerated);

    finance.totalBorrowed += amount;
    finance.borrowedThisPeriod = true;
    finance.lastBorrowDay = daysElapsed;

    this.emitFinanceChanged();
    this.capabilities.markDirty();

    return { success: true, amount };
  }

  isEarlyRepayment() {
    const { lastBorrowDay } = this.getFinance();
    return (
      lastBorrowDay !== null &&
      this.capabilities.getDaysElapsed() - lastBorrowDay <
        COLE_DEBT_CONFIG.EARLY_REPAYMENT_WINDOW_DAYS
    );
  }

  /**
   * Returns the early-repayment fee on a payment of `amount`, rounded up; 0
   * outside the early-repayment window.
   *
   * @param {number} amount
   * @returns {number}
   */
  getPaymentFee(amount) {
    return this.isEarlyRepayment()
      ? ceilCredits(amount * COLE_DEBT_CONFIG.EARLY_REPAYMENT_FEE_RATE)
      : 0;
  }

  /**
   * Returns what makePayment(amount) would pay and charge, without paying. The
   * payment is capped at the debt, and when a fee applies and credits fall
   * short, it is reduced to fit.
   *
   * @param {number} amount - Requested payment
   * @returns {{success: true, amount: number, fee: number} |
   *   {success: false, reason: string}}
   */
  quotePayment(amount) {
    const debt = this.getDebt();

    if (debt === 0) {
      return { success: false, ...refusal('game.debt.noDebt') };
    }

    let actualPayment = Math.min(amount, debt);

    if (!Number.isInteger(amount) || actualPayment <= 0) {
      return { success: false, ...refusal('game.debt.invalidPayment') };
    }

    const credits = this.capabilities.getCredits();
    let fee = this.getPaymentFee(actualPayment);

    if (credits < actualPayment + fee) {
      if (fee > 0) {
        // Snapped so 3300 / 1.1 = 2999.99... still offers 3000
        actualPayment = Math.min(
          floorCredits(
            credits / (1 + COLE_DEBT_CONFIG.EARLY_REPAYMENT_FEE_RATE)
          ),
          debt
        );
        if (actualPayment <= 0) {
          return {
            success: false,
            ...refusal('game.debt.insufficientCredits'),
          };
        }
        fee = this.getPaymentFee(actualPayment);
      } else {
        return { success: false, ...refusal('game.debt.insufficientCredits') };
      }
    }

    return { success: true, amount: actualPayment, fee };
  }

  /**
   * Returns whether makePayment(amount) would pay all of `amount` (capped
   * at the debt) plus its fee, and why not. Refuses where quotePayment
   * would shrink the payment to fit, so a button can pay what its label
   * says.
   *
   * @param {number} amount - Requested payment
   * @returns {{valid: boolean, reason: string|null}}
   */
  validatePayment(amount) {
    const quote = this.quotePayment(amount);
    if (quote.success === false) {
      return { valid: false, ...reasonOf(quote) };
    }
    if (quote.amount < Math.min(amount, this.getDebt())) {
      return {
        valid: false,
        ...refusal('game.debt.cannotAffordFee'),
      };
    }
    return { valid: true, reason: null };
  }

  /**
   * Returns what was paid, which can be less than `amount`, or a refusal, both
   * as quotePayment gives them. A payment also lowers heat and can raise Cole's
   * standing. Clearing the debt drops his pending favor and emits DEBT_CLEARED.
   *
   * @param {number} amount
   * @returns {{success: false, reason: string} | {success: true, amount: number, fee: number}}
   */
  makePayment(amount) {
    const quote = this.quotePayment(amount);
    if (!quote.success) {
      return quote;
    }

    const finance = this.getFinance();
    const debt = this.getDebt();
    const credits = this.capabilities.getCredits();
    const { amount: actualPayment, fee } = quote;

    this.updateDebt(debt - actualPayment);
    this.capabilities.updateCredits(credits - actualPayment - fee);

    if (finance.totalRepaid === 0 && this.capabilities.setNarrativeFlag) {
      this.capabilities.setNarrativeFlag('cole_first_payment_hint');
    }

    const oldTotalRepaid = finance.totalRepaid;
    finance.totalRepaid += actualPayment;

    // Scaled by amount so splitting one payment into many clicks gains nothing
    this.updateHeat(
      -Math.floor(actualPayment / COLE_DEBT_CONFIG.HEAT_CREDITS_PER_POINT)
    );

    // Counted from the running total so splitting a payment earns no extra
    // rep; Cole's rep lowers interest, so a per-click reward is a farm
    const divisor = COLE_DEBT_CONFIG.REP_PER_CREDIT_DIVISOR;
    const repGain =
      Math.floor(finance.totalRepaid / divisor) -
      Math.floor(oldTotalRepaid / divisor);
    if (repGain > 0) {
      this.modifyColeRep(repGain);
    }

    if (this.getDebt() === 0) {
      finance.heat = 0;
      finance.pendingFavor = null;
      finance.lienRate = 0;
      finance.interestRate = 0;
      if (!finance.debtClearedBonusGiven) {
        finance.debtClearedBonusGiven = true;
        this.modifyColeRep(COLE_DEBT_CONFIG.REP_DEBT_CLEARED_BONUS);
      }
    }

    this.emitFinanceChanged();

    if (this.getDebt() === 0) {
      this.capabilities.emit(EVENT_NAMES.DEBT_CLEARED);
    }
    this.capabilities.markDirty();

    return { success: true, amount: actualPayment, fee };
  }

  /**
   * Returns Cole's cut of `liened` and what is left of it.
   *
   * @param {number} liened - Credits the lien is charged on: a sale's profit,
   *   or a job's whole pay
   */
  calculateWithholding(liened) {
    const debt = this.getDebt();
    if (debt === 0) {
      return { withheld: 0, playerReceives: liened };
    }

    const lienRate = this.getLienRate();
    const withheld = ceilCredits(liened * lienRate);

    return {
      withheld,
      playerReceives: liened - withheld,
    };
  }

  /**
   * Returns Cole's cut of `liened` and counts it in the stats; the caller takes
   * the money. The cut is a penalty, so it never reduces the debt.
   *
   * @param {number} liened - As for calculateWithholding
   */
  applyWithholding(liened) {
    const { withheld } = this.calculateWithholding(liened);
    if (withheld === 0) return { withheld: 0 };
    this.capabilities.updateStats('creditsWithheld', withheld);

    return { withheld };
  }

  getCheckpointInterval() {
    const tier = this.getHeatTier();
    switch (tier) {
      case 'low':
        return COLE_DEBT_CONFIG.CHECKPOINT_INTERVAL_LOW;
      case 'medium':
        return COLE_DEBT_CONFIG.CHECKPOINT_INTERVAL_MEDIUM;
      case 'high':
        return COLE_DEBT_CONFIG.CHECKPOINT_INTERVAL_HIGH;
      case 'critical':
        return COLE_DEBT_CONFIG.CHECKPOINT_INTERVAL_CRITICAL;
      default:
        return COLE_DEBT_CONFIG.CHECKPOINT_INTERVAL_LOW;
    }
  }

  /**
   * Charges any interest due, then returns the checkpoint held today, or null.
   * Without debt it only restarts the interest and checkpoint periods from
   * today.
   */
  processTick() {
    this.applyInterest();
    return this.checkCheckpoint();
  }

  /**
   * For a save being loaded: restarts the interest and checkpoint periods if
   * there is no debt but one of them is already due. The daily tick never
   * leaves one due, so only an older save, which kept the dates of a debt
   * cleared on an earlier day, holds one. A debt cleared today keeps its dates,
   * or paying off, reloading, and borrowing again would restart both periods
   * with no day passing.
   */
  repairStalePeriods() {
    if (this.getDebt() !== 0) return;
    const { lastInterestDay, nextCheckpoint } = this.getFinance();
    const today = this.capabilities.getDaysElapsed();
    if (
      today - lastInterestDay >= COLE_DEBT_CONFIG.INTEREST_PERIOD_DAYS ||
      today >= nextCheckpoint
    ) {
      this.processTick();
    }
  }

  checkCheckpoint() {
    const finance = this.getFinance();
    const debt = this.getDebt();
    const daysElapsed = this.capabilities.getDaysElapsed();

    // With no debt the due day would go stale, and debt taken back on later
    // (a borrow, a fine's unpaid rest) would face a check-in within days
    if (debt === 0) {
      finance.nextCheckpoint = daysElapsed + this.getCheckpointInterval();
      return null;
    }
    if (daysElapsed < finance.nextCheckpoint) return null;

    // Before the heat tier is read, so an ignored favor's heat counts toward it
    this.settlePendingFavor();

    const madePayments = paidSinceCheckpoint(finance);

    if (!madePayments) {
      this.updateHeat(COLE_DEBT_CONFIG.HEAT_MISSED_CHECKPOINT);
      this.modifyColeRep(COLE_DEBT_CONFIG.REP_MISSED_CHECKPOINT);
    }

    finance.lastCheckpointRepaid = finance.totalRepaid;

    // Counted from the due day and skipping missed ones, so a late arrival
    // neither pushes every later check-in back nor fires several in a row. It
    // does leave less than a full interval to pay before the next; that's its
    // cost.
    const interval = this.getCheckpointInterval();
    const missed = Math.floor(
      (daysElapsed - finance.nextCheckpoint) / interval
    );
    finance.nextCheckpoint += (missed + 1) * interval;

    const tier = this.getHeatTier();
    const requiresFavor = tier === 'high' || tier === 'critical';
    const favorMandatory = tier === 'critical';

    /** @type {{madePayments: boolean, tier: string, requiresFavor: boolean, favorMandatory: boolean, debt: number, heat: number, favorMission?: import('@game/state/game-state').Mission}} */
    const result = {
      madePayments,
      tier,
      requiresFavor,
      favorMandatory,
      debt,
      heat: finance.heat,
    };

    // A favor can outlast a critical checkpoint interval, so a new one while
    // the last is running would stack unpaid jobs in every slot
    const coleJobActive = this.capabilities
      .getActiveMissions()
      .some((m) => m.source === 'cole');
    if (requiresFavor && !coleJobActive) {
      const favorMission = this.generateFavorMission();
      result.favorMission = favorMission;
      finance.pendingFavor = {
        mission: favorMission,
        mandatory: favorMandatory,
      };
    }

    this.emitFinanceChanged();
    return result;
  }

  getPendingFavor() {
    return this.getFinance().pendingFavor ?? null;
  }

  /**
   * Returns why the pending favor can't be taken, or null, leaving out the job
   * limit and hold checks that startOfferedJob makes.
   *
   * @returns {import('@game/utils/refusal.js').RefusalReason|null}
   */
  favorRefusal() {
    const pending = this.getPendingFavor();
    if (!pending) return refusal('game.debt.noFavorPending');
    // A job taken at its destination would be done on the spot
    if (
      this.capabilities.getCurrentSystem() ===
      pending.mission.requirements.destination
    ) {
      return refusal('game.debt.favorAtDestination');
    }
    return null;
  }

  /**
   * Gives the pending favor a new destination when the current one is this
   * system, or can't be reached from here before its deadline: Cole picks at
   * the checkpoint, and the player may jump any number of times before docking
   * to hear the offer. Throws if the favor has no deadline, or if no system
   * can be reached before it.
   */
  retargetPendingFavor() {
    const pending = this.getPendingFavor();
    if (!pending) return;
    const { mission } = pending;
    const { deadline, destination } = mission.requirements;
    if (deadline === undefined) {
      throw new Error(`Cole favor ${mission.id} has no deadline`);
    }
    const currentSystem = this.capabilities.getCurrentSystem();
    if (
      destination !== undefined &&
      this.favorDestinations(deadline).includes(destination)
    ) {
      return;
    }

    const rng = new SeededRandom(
      buildEncounterSeed(
        this.capabilities.getDaysElapsed(),
        currentSystem,
        'favor_retarget',
        this.capabilities.getGameSeed()
      )
    );
    const systemId = this.pickFavorDestination(deadline, rng);
    mission.giverSystem = currentSystem;
    mission.requirements.destination = systemId;
    mission.destination = { systemId };
    this.emitFinanceChanged();
    this.capabilities.markDirty();
  }

  acceptFavor() {
    const refused = this.favorRefusal();
    if (refused) return { success: false, ...refused };
    const finance = this.getFinance();
    const pending = /** @type {NonNullable<typeof finance.pendingFavor>} */ (
      finance.pendingFavor
    );
    const result = this.capabilities.startOfferedJob({
      ...pending.mission,
      mandatory: pending.mandatory,
    });
    if (result.success) {
      finance.pendingFavor = null;
      this.emitFinanceChanged();
      this.capabilities.markDirty();
    }
    return result;
  }

  /** Drops the pending favor, if any, at a cost in heat and Cole's standing. */
  declineFavor() {
    const finance = this.getFinance();
    if (!finance.pendingFavor) return;
    this.updateHeat(COLE_DEBT_CONFIG.HEAT_DECLINE_FAVOR);
    this.modifyColeRep(COLE_DEBT_CONFIG.REP_DECLINE_FAVOR);
    finance.pendingFavor = null;
    this.emitFinanceChanged();
    this.capabilities.markDirty();
  }

  // Ignoring Cole costs what refusing him costs, so stalling is never cheaper
  settlePendingFavor() {
    const finance = this.getFinance();
    if (!finance.pendingFavor) return;
    if (!finance.pendingFavor.mandatory) {
      this.declineFavor();
      return;
    }
    // A mandatory favor can't be refused, so ignoring it is failing it
    this.applyFavorFailure(true);
    finance.pendingFavor = null;
  }

  /**
   * Applies Cole's penalties for a failed favor; heat only when it was
   * mandatory. They live only here, so a failed job and an ignored mandatory
   * offer can't drift apart (ADR 0007).
   *
   * @param {boolean} mandatory
   */
  applyFavorFailure(mandatory) {
    this.modifyColeRep(COLE_DEBT_CONFIG.REP_FAVOR_FAIL);
    if (mandatory) this.addHeat(COLE_DEBT_CONFIG.HEAT_FAIL_MANDATORY);
  }

  /**
   * Returns what applyFavorFailure would change, not the full penalty: both
   * changes stop at their bounds, and heat doesn't rise with no debt.
   *
   * @param {boolean} mandatory
   * @param {number} [addedDebt] - Debt the same outcome adds first, such as
   *   a fine's unpaid rest, which lets heat rise from no debt
   * @returns {import('@game/state/game-state').ColeFavorFailureCost}
   */
  previewFavorFailure(mandatory, addedDebt = 0) {
    const heat = this.getFinance().heat;
    return {
      rep: standingChange(
        this.capabilities.getNPCRep(COLE_DEBT_CONFIG.COLE_NPC_ID),
        COLE_DEBT_CONFIG.REP_FAVOR_FAIL,
        REPUTATION_BOUNDS
      ),
      heat:
        mandatory && this.getDebt() + addedDebt > 0
          ? this.clampHeat(heat + COLE_DEBT_CONFIG.HEAT_FAIL_MANDATORY) - heat
          : 0,
    };
  }

  getDebtInfo() {
    const finance = this.getFinance();
    const debt = this.getDebt();
    const credits = this.capabilities.getCredits();

    return {
      debt,
      lienRate: this.getLienRate(),
      interestRate: this.getInterestRate(),
      interestDiscount: this.getInterestDiscount(),
      nextInterestDay:
        finance.lastInterestDay + COLE_DEBT_CONFIG.INTEREST_PERIOD_DAYS,
      maxDraw: this.getMaxDraw(),
      availableDrawTiers: this.getAvailableDrawTiers(),
      canPay: debt > 0 && credits > 0,
      totalBorrowed: finance.totalBorrowed,
      totalRepaid: finance.totalRepaid,
      nextCheckpoint: finance.nextCheckpoint,
      heat: finance.heat,
      heatTier: this.getHeatTier(),
      paidSinceCheckpoint: paidSinceCheckpoint(finance),
      earlyRepaymentFeeRate: this.isEarlyRepayment()
        ? COLE_DEBT_CONFIG.EARLY_REPAYMENT_FEE_RATE
        : 0,
    };
  }

  /**
   * Returns the systems a favor due in `deadline` days can be sent to from
   * here, leaving the spare days every board job gets.
   *
   * @param {number} deadline - Days from acceptance
   * @returns {number[]} System ids, never the current one
   */
  favorDestinations(deadline) {
    const { starData, wormholeData } = this.capabilities;
    return getWormholeGraph(starData, wormholeData)
      .getReachableSystems(this.capabilities.getCurrentSystem(), Infinity)
      .filter(
        ({ travelDays }) =>
          travelDays + MISSION_CONFIG.DEADLINE_BUFFER_DAYS <= deadline
      )
      .map(({ systemId }) => systemId);
  }

  /**
   * Returns a random system from favorDestinations.
   * Throws if there is none.
   *
   * @param {number} deadline - Days from acceptance
   * @param {SeededRandom} rng
   * @returns {number}
   */
  pickFavorDestination(deadline, rng) {
    const destinations = this.favorDestinations(deadline);
    if (destinations.length === 0) {
      throw new Error(
        `No system within ${deadline} days for a favor from system ${this.capabilities.getCurrentSystem()}`
      );
    }
    return rng.pickRandom(destinations);
  }

  generateFavorMission() {
    const daysElapsed = this.capabilities.getDaysElapsed();
    const currentSystem = this.capabilities.getCurrentSystem();
    const rng = new SeededRandom(
      buildEncounterSeed(
        daysElapsed,
        currentSystem,
        'favor_mission',
        this.capabilities.getGameSeed()
      )
    );
    return generateFavorMission(currentSystem, daysElapsed, rng, (deadline) =>
      this.pickFavorDestination(deadline, rng)
    );
  }

  /**
   * Changes heat for something outside the debt itself, such as a failed
   * mandatory favor. Does nothing with no debt, since paying off resets heat to
   * 0.
   *
   * @param {number} delta
   */
  addHeat(delta) {
    if (this.getDebt() === 0) return;
    this.updateHeat(delta);
    this.emitFinanceChanged();
    this.capabilities.markDirty();
  }

  /**
   * Puts a rescue's tow on the debt, with a stake that brings a captain short
   * of SHIP_LOSS_CONFIG.STAKE up to it. It is not a loan (ADR 0022): it raises
   * heat by a loan's base amount, and has no early-repayment fee or effect on
   * the next check-in.
   *
   * @returns {number} The stake lent
   */
  addTow() {
    const credits = this.capabilities.getCredits();
    const stake = Math.max(0, SHIP_LOSS_CONFIG.STAKE - credits);
    // Debt first: heat doesn't rise for a player who owes nothing
    this.updateDebt(this.getDebt() + SHIP_LOSS_CONFIG.TOW_COST + stake);
    if (stake > 0) this.capabilities.updateCredits(credits + stake);
    this.addHeat(COLE_DEBT_CONFIG.HEAT_BORROW_BASE);
    return stake;
  }

  /** @param {number} delta */
  modifyColeRep(delta) {
    this.capabilities.modifyRepRaw(
      COLE_DEBT_CONFIG.COLE_NPC_ID,
      delta,
      'cole_debt'
    );
  }

  /**
   * Returns how much of the fee credits covered and how much was added to the
   * debt, so docking never fails. This is a charge, not a loan: no heat, no
   * checkpoint change, and it doesn't count as borrowing.
   *
   * @param {number} fee - Whole credits
   * @returns {{paid: number, addedToDebt: number}}
   */
  chargeStationFee(fee) {
    const credits = this.capabilities.getCredits();
    const paid = Math.min(credits, fee);
    const addedToDebt = fee - paid;
    this.capabilities.updateCredits(credits - paid);
    if (addedToDebt > 0) {
      this.updateDebt(this.getDebt() + addedToDebt);
      this.emitFinanceChanged();
    }
    this.capabilities.markDirty();
    return { paid, addedToDebt };
  }

  // A new copy each time, so subscribers see a changed favor as a new value
  emitFinanceChanged() {
    this.capabilities.emit(
      EVENT_NAMES.FINANCE_CHANGED,
      structuredClone(this.getFinance())
    );
  }
}
