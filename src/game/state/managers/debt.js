/**
 * @fileoverview Runs the player's debt to Marcus Cole: interest, payments, his
 * cut of earnings, and the favors he demands.
 */

import { MISSION_CONFIG } from '@game/constants/missions.js';
import { COLE_DEBT_CONFIG, REPUTATION_BOUNDS } from '@game/constants/npcs.js';
import { COLE_FAVOR_MISSIONS } from '@game/data/cole-missions.js';
import { EVENT_NAMES } from '@game/event-names.js';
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
 * Events that change what previewFavorFailure reads: Cole's standing, heat
 * and the debt. A new read there needs its event here, or an open encounter
 * panel shows a stale Cole cost.
 */
export const COLE_FAVOR_PREVIEW_EVENTS = Object.freeze([
  EVENT_NAMES.NPCS_CHANGED,
  EVENT_NAMES.FINANCE_CHANGED,
  EVENT_NAMES.DEBT_CHANGED,
]);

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
   * Store the debt amount, announce it and mark the save dirty
   * @param {number} newDebt - New debt amount
   */
  updateDebt(newDebt) {
    this.capabilities.getOwnState().debt = newDebt;
    this.capabilities.emit(EVENT_NAMES.DEBT_CHANGED, newDebt);
    this.capabilities.markDirty();
  }

  /**
   * Set debt directly (dev mode only)
   * @param {number} amount - New debt amount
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

  /** @param {number} delta */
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

    if (debt === 0) return;

    const daysElapsed = this.capabilities.getDaysElapsed();
    const daysSinceLast = daysElapsed - finance.lastInterestDay;
    if (daysSinceLast < COLE_DEBT_CONFIG.INTEREST_PERIOD_DAYS) return;

    const interest = Math.ceil(
      debt * this.getInterestRate() * (1 - this.getInterestDiscount())
    );
    this.updateDebt(debt + interest);
    finance.lastInterestDay = daysElapsed;

    // Natural heat decay if player hasn't borrowed this period
    if (!finance.borrowedThisPeriod) {
      this.updateHeat(COLE_DEBT_CONFIG.HEAT_NATURAL_DECAY);
    }
    finance.borrowedThisPeriod = false;

    this.emitFinanceChanged();
  }

  getMaxDraw() {
    const credits = this.capabilities.getCredits();
    const debt = this.getDebt();

    // Estimate cargo liquidation value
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

    // Increase debt
    this.updateDebt(this.getDebt() + amount);

    // Give credits
    this.capabilities.updateCredits(credits + amount);

    // Increase heat
    const heatIncrease =
      COLE_DEBT_CONFIG.HEAT_BORROW_BASE +
      Math.floor(amount / COLE_DEBT_CONFIG.HEAT_BORROW_STEP) *
        COLE_DEBT_CONFIG.HEAT_BORROW_PER_STEP;
    this.updateHeat(heatIncrease);

    // Accelerate next checkpoint
    const accelerated =
      daysElapsed + COLE_DEBT_CONFIG.BORROW_CHECKPOINT_ACCELERATION_DAYS;
    finance.nextCheckpoint = Math.min(finance.nextCheckpoint, accelerated);

    // Track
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
   * Early-repayment fee for paying `amount` now (0 outside the window).
   * @param {number} amount - Payment amount
   * @returns {number} Fee in credits, rounded up
   */
  getPaymentFee(amount) {
    return this.isEarlyRepayment()
      ? ceilCredits(amount * COLE_DEBT_CONFIG.EARLY_REPAYMENT_FEE_RATE)
      : 0;
  }

  /**
   * What makePayment(amount) would pay and charge right now, without paying.
   * When a fee applies and credits fall short, the payment is reduced to fit.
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

    // If can't afford payment + fee, reduce payment to fit
    if (credits < actualPayment + fee) {
      if (fee > 0) {
        // Snapped so 3300 / 1.1 = 2999.99… still offers 3000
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

    // If debt is now 0, reset heat and notify for immediate narrative trigger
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

  /** @param {number} liened - As for calculateWithholding */
  applyWithholding(liened) {
    const { withheld } = this.calculateWithholding(liened);
    if (withheld === 0) return { withheld: 0 };
    this.capabilities.updateStats('creditsWithheld', withheld);

    // Cole's cut is a pure penalty — money taken, debt unchanged.
    // Only voluntary payments through the Finance panel reduce debt.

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

    // Before the missed-payment check, so its heat counts toward this tier
    this.settlePendingFavor();

    const madePayments = finance.totalRepaid > finance.lastCheckpointRepaid;

    if (!madePayments) {
      this.updateHeat(COLE_DEBT_CONFIG.HEAT_MISSED_CHECKPOINT);
      this.modifyColeRep(COLE_DEBT_CONFIG.REP_MISSED_CHECKPOINT);
    }

    // Record repayment level at this checkpoint
    finance.lastCheckpointRepaid = finance.totalRepaid;

    // Counted from the due day, not the arrival day, so a late arrival
    // doesn't push every later check-in back; a long absence skips the
    // missed ones rather than firing them back to back. A late arrival
    // leaves less than a full interval to pay before the next; that's its cost.
    const interval = this.getCheckpointInterval();
    let next = finance.nextCheckpoint + interval;
    while (next <= daysElapsed) next += interval;
    finance.nextCheckpoint = next;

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

    // Critical checkpoints come every 7 days and favors run 14–21, so a new
    // one while the last is running would stack unpaid jobs in every slot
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
   * Why taking the pending favor would fail before the mission board is
   * asked, or null. canOfferColeFavor and acceptFavor both start here.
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
   * system, or can't be reached from here before its deadline. Cole picks at
   * the checkpoint, which can fall due mid-jump, and the player may jump any
   * number of times before docking to hear the offer.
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

  /** The player turned Cole down, by button or by ignoring him. */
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
   * The one place Cole's favor-failure penalties live, so a failed job and
   * an ignored mandatory offer can't drift apart (ADR 0007).
   *
   * @param {boolean} mandatory
   */
  applyFavorFailure(mandatory) {
    this.modifyColeRep(COLE_DEBT_CONFIG.REP_FAVOR_FAIL);
    if (mandatory) this.addHeat(COLE_DEBT_CONFIG.HEAT_FAIL_MANDATORY);
  }

  /**
   * What applyFavorFailure would change now. Both stop at their bounds, and
   * heat doesn't rise with no debt, so this is the change, not the penalty.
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
      paidSinceCheckpoint: finance.totalRepaid > finance.lastCheckpointRepaid,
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

    const seed = buildEncounterSeed(
      daysElapsed,
      currentSystem,
      'favor_mission',
      this.capabilities.getGameSeed()
    );
    const rng = new SeededRandom(seed);

    // Pick a random template
    const template = rng.pickRandom(COLE_FAVOR_MISSIONS);
    const { deadline } = template.requirements;
    const destination = this.pickFavorDestination(deadline, rng);

    return {
      id: `${template.id}_${daysElapsed}_${Math.floor(rng.next() * MISSION_CONFIG.ID_SUFFIX_RANGE)}`,
      templateId: template.id,
      type: template.type,
      source: template.source,
      giverSystem: currentSystem,
      requirements: {
        destination,
        deadline,
        cargoSpace: template.requirements.cargoSpace,
      },
      destination: { systemId: destination },
      missionCargo: template.missionCargo || null,
      // Copied so satisfaction changes on one job never touch the template
      ...(template.passenger && {
        passenger: {
          ...template.passenger,
          satisfactionWeights: { ...template.passenger.satisfactionWeights },
        },
      }),
      rewards: { credits: template.reward },
      reward: template.reward,
      abandonable: template.abandonable,
      coleRepReward: template.coleRepReward,
    };
  }

  /** Heat from outside the debt itself, such as a failed mandatory favor. */
  /** @param {number} delta */
  addHeat(delta) {
    // With no debt there is no heat to raise; paying off resets it to 0
    if (this.getDebt() === 0) return;
    this.updateHeat(delta);
    this.emitFinanceChanged();
    this.capabilities.markDirty();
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
   * Charge a station fee. Credits cover what they can and the rest is added
   * to the debt, so docking never fails. This is a charge, not a loan: no
   * heat, no checkpoint change, and it doesn't count as borrowing.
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
