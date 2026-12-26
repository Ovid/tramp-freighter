import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { COLE_DEBT_CONFIG } from '../../src/game/constants/npcs.js';
import { NEW_GAME_DEFAULTS } from '../../src/game/constants/game.js';
import { DebtManager } from '../../src/game/state/managers/debt.js';
import { buildDebtCapabilities, createRealGame } from '../test-utils.js';

describe('Cole Debt System', () => {
  let gsm;

  beforeEach(() => {
    vi.spyOn(console, 'log').mockImplementation(() => {});
    vi.spyOn(console, 'warn').mockImplementation(() => {});

    gsm = createRealGame();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('Finance State Initialization', () => {
    it('initializes player.finance with correct defaults', () => {
      const state = gsm.state;
      expect(state.player.finance).toEqual(expect.any(Object));
      expect(state.player.finance.heat).toBe(COLE_DEBT_CONFIG.STARTING_HEAT);
      expect(state.player.finance.lienRate).toBe(
        COLE_DEBT_CONFIG.STARTING_LIEN_RATE
      );
      expect(state.player.finance.interestRate).toBe(
        COLE_DEBT_CONFIG.INTEREST_RATE
      );
      expect(state.player.finance.lastInterestDay).toBe(0);
      expect(state.player.finance.nextCheckpoint).toBe(
        COLE_DEBT_CONFIG.STARTING_CHECKPOINT_DAY
      );
      expect(state.player.finance.totalBorrowed).toBe(0);
      expect(state.player.finance.totalRepaid).toBe(0);
    });

    it('player.debt still exists at starting value', () => {
      expect(gsm.state.player.debt).toBe(NEW_GAME_DEFAULTS.STARTING_DEBT);
    });
  });

  describe('DebtManager', () => {
    let gsm;
    let debtManager;

    beforeEach(() => {
      gsm = createRealGame();
      debtManager = new DebtManager(buildDebtCapabilities(gsm));
    });

    describe('getHeatTier', () => {
      it('returns "low" for heat 0-20', () => {
        gsm.state.player.finance.heat = 0;
        expect(debtManager.getHeatTier()).toBe('low');
        gsm.state.player.finance.heat = 20;
        expect(debtManager.getHeatTier()).toBe('low');
      });

      it('returns "medium" for heat 21-45', () => {
        gsm.state.player.finance.heat = 21;
        expect(debtManager.getHeatTier()).toBe('medium');
        gsm.state.player.finance.heat = 45;
        expect(debtManager.getHeatTier()).toBe('medium');
      });

      it('returns "high" for heat 46-70', () => {
        gsm.state.player.finance.heat = 46;
        expect(debtManager.getHeatTier()).toBe('high');
        gsm.state.player.finance.heat = 70;
        expect(debtManager.getHeatTier()).toBe('high');
      });

      it('returns "critical" for heat 71-100', () => {
        gsm.state.player.finance.heat = 71;
        expect(debtManager.getHeatTier()).toBe('critical');
        gsm.state.player.finance.heat = 100;
        expect(debtManager.getHeatTier()).toBe('critical');
      });
    });

    describe('getLienRate', () => {
      it('returns correct lien rate for each heat tier', () => {
        gsm.state.player.finance.heat = 10;
        expect(debtManager.getLienRate()).toBe(COLE_DEBT_CONFIG.LIEN_RATE_LOW);

        gsm.state.player.finance.heat = 30;
        expect(debtManager.getLienRate()).toBe(
          COLE_DEBT_CONFIG.LIEN_RATE_MEDIUM
        );

        gsm.state.player.finance.heat = 50;
        expect(debtManager.getLienRate()).toBe(COLE_DEBT_CONFIG.LIEN_RATE_HIGH);

        gsm.state.player.finance.heat = 80;
        expect(debtManager.getLienRate()).toBe(
          COLE_DEBT_CONFIG.LIEN_RATE_CRITICAL
        );
      });

      it('returns 0 when debt is 0', () => {
        gsm.state.player.debt = 0;
        gsm.state.player.finance.heat = 80;
        expect(debtManager.getLienRate()).toBe(0);
      });
    });

    describe('getMaxDraw', () => {
      it('calculates max draw based on net worth', () => {
        gsm.state.player.credits = 50000;
        gsm.state.player.debt = 100000;
        gsm.state.ship.cargo = [{ good: 'grain', qty: 10, buyPrice: 500 }];

        const maxDraw = debtManager.getMaxDraw();
        // netWorth = 50000 + (10*500) - 100000 = -45000, negative
        // max(2000, round(-45000 * 0.08)) = max(2000, -3600) = 2000
        expect(maxDraw).toBe(2000);
      });

      // A stack with no recorded buy price is worth nothing, not NaN
      it('values a stack with no buy price at zero', () => {
        gsm.state.player.credits = 100000;
        gsm.state.player.debt = 0;
        gsm.state.ship.cargo = [{ good: 'grain', qty: 10 }];

        expect(Number.isNaN(debtManager.getMaxDraw())).toBe(false);
      });

      it('returns minimum 2000 even with negative net worth', () => {
        gsm.state.player.credits = 0;
        gsm.state.player.debt = 500000;
        gsm.state.ship.cargo = [];

        expect(debtManager.getMaxDraw()).toBe(2000);
      });
    });

    describe('borrow', () => {
      it('increases debt and credits by draw amount', () => {
        gsm.state.player.credits = 50000;
        gsm.state.player.debt = 0;
        const initialDebt = gsm.state.player.debt;
        const initialCredits = gsm.state.player.credits;

        const result = debtManager.borrow(2500);

        expect(result.success).toBe(true);
        expect(gsm.state.player.debt).toBe(initialDebt + 2500);
        expect(gsm.state.player.credits).toBe(initialCredits + 2500);
      });

      it('increases heat by base + per-5000 formula', () => {
        gsm.state.player.finance.heat = 0;

        debtManager.borrow(1000);
        // heat += 8 + floor(1000/5000)*2 = 8 + 0 = 8
        expect(gsm.state.player.finance.heat).toBe(8);
      });

      it('increases heat more for larger draws', () => {
        gsm.state.player.credits = 100000;
        gsm.state.player.debt = 0;
        gsm.state.player.finance.heat = 0;

        debtManager.borrow(5000);
        // heat += 8 + floor(5000/5000)*2 = 8 + 2 = 10
        expect(gsm.state.player.finance.heat).toBe(10);
      });

      it('accelerates next checkpoint', () => {
        gsm.state.player.finance.nextCheckpoint = 60;
        gsm.state.player.daysElapsed = 10;

        debtManager.borrow(1000);

        // min(60, 10 + 7) = 17
        expect(gsm.state.player.finance.nextCheckpoint).toBe(17);
      });

      it('tracks totalBorrowed', () => {
        gsm.state.player.credits = 50000;
        gsm.state.player.debt = 0;

        debtManager.borrow(2500);
        expect(gsm.state.player.finance.totalBorrowed).toBe(2500);

        debtManager.borrow(1000);
        expect(gsm.state.player.finance.totalBorrowed).toBe(3500);
      });

      it('rejects draw amount exceeding maxDraw', () => {
        gsm.state.player.credits = 0;
        gsm.state.player.debt = 500000;
        gsm.state.ship.cargo = [];

        const result = debtManager.borrow(5000);
        expect(result.success).toBe(false);
      });

      it('sets borrowedThisPeriod flag', () => {
        debtManager.borrow(1000);
        expect(gsm.state.player.finance.borrowedThisPeriod).toBe(true);
      });
    });

    describe('makePayment', () => {
      it('reduces debt and deducts credits', () => {
        gsm.state.player.credits = 5000;
        gsm.state.player.debt = 10000;

        const result = debtManager.makePayment(1000);

        expect(result.success).toBe(true);
        expect(gsm.state.player.debt).toBe(9000);
        expect(gsm.state.player.credits).toBe(4000);
      });

      it('reduces heat in proportion to the amount paid', () => {
        gsm.state.player.credits = 50000;
        gsm.state.player.debt = 100000;
        gsm.state.player.finance.heat = 30;

        debtManager.makePayment(10000);

        expect(gsm.state.player.finance.heat).toBe(26);
      });

      it('does not reduce heat for payments too small to matter', () => {
        // Otherwise splitting a payment into many small clicks erases heat cheaply
        gsm.state.player.credits = 5000;
        gsm.state.player.debt = 10000;
        gsm.state.player.finance.heat = 30;

        debtManager.makePayment(100);

        expect(gsm.state.player.finance.heat).toBe(30);
      });

      it('caps payment at current debt', () => {
        gsm.state.player.credits = 5000;
        gsm.state.player.debt = 300;

        debtManager.makePayment(500);

        expect(gsm.state.player.debt).toBe(0);
        expect(gsm.state.player.credits).toBe(4700);
      });

      it('resets heat to 0 when debt reaches 0', () => {
        gsm.state.player.credits = 15000;
        gsm.state.player.debt = 1000;
        gsm.state.player.finance.heat = 50;

        debtManager.makePayment(1000);

        expect(gsm.state.player.debt).toBe(0);
        expect(gsm.state.player.finance.heat).toBe(0);
      });

      it('rejects payment when credits insufficient', () => {
        gsm.state.player.credits = 50;

        const result = debtManager.makePayment(100);

        expect(result.success).toBe(false);
      });

      it('rejects payment when debt is 0', () => {
        gsm.state.player.debt = 0;
        gsm.state.player.credits = 5000;

        const result = debtManager.makePayment(100);

        expect(result.success).toBe(false);
      });

      it('rejects zero payment amount', () => {
        gsm.state.player.credits = 5000;
        gsm.state.player.debt = 1000;

        const result = debtManager.makePayment(0);

        expect(result.success).toBe(false);
        expect(gsm.state.player.credits).toBe(5000);
        expect(gsm.state.player.finance.totalRepaid).toBe(0);
      });

      it('tracks totalRepaid', () => {
        gsm.state.player.credits = 5000;
        gsm.state.player.debt = 10000;

        debtManager.makePayment(500);

        expect(gsm.state.player.finance.totalRepaid).toBe(500);
      });

      it('improves Cole rep by +1 per ₡5,000 of total repaid', () => {
        gsm.state.player.credits = 150000;
        gsm.state.player.debt = 150000;

        expect(gsm.getNPCState('cole_sol').rep).toBe(-20);

        debtManager.makePayment(5000); // total 5000
        expect(gsm.getNPCState('cole_sol').rep).toBe(-19);

        debtManager.makePayment(1000); // total 6000: no new 5,000-credit step
        expect(gsm.getNPCState('cole_sol').rep).toBe(-19);

        debtManager.makePayment(4000); // total 10000
        expect(gsm.getNPCState('cole_sol').rep).toBe(-18);

        debtManager.makePayment(10000); // total 20000
        expect(gsm.getNPCState('cole_sol').rep).toBe(-16);
      });

      it('gives Cole a significant rep bonus when debt is fully cleared', () => {
        gsm.state.player.credits = 15000;
        gsm.state.player.debt = 500;

        const repBefore = gsm.getNPCState('cole_sol').rep;

        debtManager.makePayment(500);

        expect(gsm.state.player.debt).toBe(0);

        const repAfter = gsm.getNPCState('cole_sol').rep;
        // Debt-cleared bonus should push Cole well past COLD (-10) into NEUTRAL or higher
        expect(repAfter).toBeGreaterThanOrEqual(-9);
        // 500 credits earn no rep by themselves, so all of the rise is the bonus
        expect(repAfter - repBefore).toBeGreaterThan(5);
      });
    });

    describe('calculateWithholding', () => {
      it('calculates withholding based on current lien rate', () => {
        gsm.state.player.debt = 10000;
        gsm.state.player.finance.heat = 10; // low tier, 5%

        const result = debtManager.calculateWithholding(1000);

        expect(result.withheld).toBe(50); // ceil(1000 * 0.05) = 50
        expect(result.playerReceives).toBe(950);
      });

      it('does not cap withholding at current debt (pure penalty)', () => {
        gsm.state.player.debt = 20;
        gsm.state.player.finance.heat = 10;

        const result = debtManager.calculateWithholding(1000);

        // 5% of 1000 = 50, NOT capped at debt of 20
        expect(result.withheld).toBe(50);
        expect(result.playerReceives).toBe(950);
      });

      it('returns 0 withholding when debt is 0', () => {
        gsm.state.player.debt = 0;

        const result = debtManager.calculateWithholding(1000);

        expect(result.withheld).toBe(0);
        expect(result.playerReceives).toBe(1000);
      });

      it('uses higher lien rate at higher heat', () => {
        gsm.state.player.debt = 10000;
        gsm.state.player.finance.heat = 80; // critical, 20%

        const result = debtManager.calculateWithholding(1000);

        expect(result.withheld).toBe(200);
        expect(result.playerReceives).toBe(800);
      });
    });

    describe('applyWithholding', () => {
      it('does not reduce debt (pure penalty)', () => {
        gsm.state.player.debt = 10000;
        gsm.state.player.finance.heat = 10;

        debtManager.applyWithholding(1000);

        expect(gsm.state.player.debt).toBe(10000);
        expect(gsm.state.player.finance.totalRepaid).toBe(0);
      });

      it('returns withheld amount without affecting debt', () => {
        gsm.state.player.debt = 10000;
        gsm.state.player.finance.heat = 80; // critical, 20% lien

        const result = debtManager.applyWithholding(5000);

        expect(result.withheld).toBe(1000);
        expect(gsm.state.player.debt).toBe(10000);
      });

      it('adds the withheld amount to the creditsWithheld stat', () => {
        gsm.state.player.debt = 10000;
        gsm.state.player.finance.heat = 80; // critical, 20% lien

        gsm.debtManager.applyWithholding(5000);
        gsm.debtManager.applyWithholding(1000);

        expect(gsm.state.stats.creditsWithheld).toBe(1200);
        expect(gsm.getStatsSnapshot().creditsWithheld).toBe(1200);
      });

      it('does not modify Cole rep', () => {
        gsm.state.player.debt = 100000;
        gsm.state.player.finance.heat = 80; // critical, 20% lien

        expect(gsm.getNPCState('cole_sol').rep).toBe(-20);

        debtManager.applyWithholding(5000);

        expect(gsm.getNPCState('cole_sol').rep).toBe(-20);
      });
    });

    describe('applyInterest', () => {
      it('applies interest when period has elapsed', () => {
        gsm.state.player.debt = 10000;
        gsm.state.player.finance.lastInterestDay = 0;
        gsm.state.player.daysElapsed = 30;

        debtManager.applyInterest();

        // 10000 * 0.03 = 300, ceil = 300
        expect(gsm.state.player.debt).toBe(10300);
        expect(gsm.state.player.finance.lastInterestDay).toBe(30);
      });

      it('does not apply interest before period elapses', () => {
        gsm.state.player.debt = 10000;
        gsm.state.player.finance.lastInterestDay = 0;
        gsm.state.player.daysElapsed = 29;

        debtManager.applyInterest();

        expect(gsm.state.player.debt).toBe(10000);
        expect(gsm.state.player.finance.lastInterestDay).toBe(0);
      });

      it('does not apply interest when debt is 0', () => {
        gsm.state.player.debt = 0;
        gsm.state.player.finance.lastInterestDay = 0;
        gsm.state.player.daysElapsed = 30;

        debtManager.applyInterest();

        expect(gsm.state.player.debt).toBe(0);
      });

      it('gives new debt a full period after a time without debt', () => {
        gsm.state.player.debt = 0;
        gsm.state.player.finance.lastInterestDay = 0;
        gsm.state.player.daysElapsed = 100;
        debtManager.applyInterest();

        debtManager.updateDebt(2000);
        gsm.state.player.daysElapsed = 129;
        debtManager.applyInterest();
        expect(gsm.state.player.debt).toBe(2000);

        gsm.state.player.daysElapsed = 130;
        debtManager.applyInterest();
        expect(gsm.state.player.debt).toBe(2060);
      });

      it('lets heat cool after a period whose only loan was repaid before it began', () => {
        gsm.state.player.debt = 0;
        gsm.state.player.finance.heat = 20;
        gsm.state.player.finance.borrowedThisPeriod = true;
        gsm.state.player.daysElapsed = 100;
        debtManager.applyInterest();

        debtManager.updateDebt(2000);
        gsm.state.player.daysElapsed = 130;
        debtManager.applyInterest();

        expect(gsm.state.player.finance.heat).toBe(19);
      });

      it('rounds interest up with Math.ceil', () => {
        gsm.state.player.debt = 150;
        gsm.state.player.finance.lastInterestDay = 0;
        gsm.state.player.daysElapsed = 30;

        debtManager.applyInterest();

        // 150 * 0.03 = 4.5, ceil = 5
        expect(gsm.state.player.debt).toBe(155);
      });

      it('applies natural heat decay when no new borrowing in period', () => {
        gsm.state.player.debt = 10000;
        gsm.state.player.finance.heat = 25;
        gsm.state.player.finance.lastInterestDay = 0;
        gsm.state.player.finance.borrowedThisPeriod = false;
        gsm.state.player.daysElapsed = 30;

        debtManager.applyInterest();

        expect(gsm.state.player.finance.heat).toBe(24);
      });
    });

    describe('previewFavorFailure', () => {
      it('counts heat from debt the same outcome adds', () => {
        gsm.state.player.debt = 0;
        gsm.state.player.finance.heat = 0;

        expect(debtManager.previewFavorFailure(true).heat).toBe(0);
        expect(debtManager.previewFavorFailure(true, 500).heat).toBe(
          COLE_DEBT_CONFIG.HEAT_FAIL_MANDATORY
        );
      });
    });

    describe('checkCheckpoint', () => {
      it('puts the next check-in within one interval of today, however old the last', () => {
        const { finance } = gsm.state.player;
        gsm.state.player.daysElapsed = 40;
        for (const due of [40, 39, 11, 10, 9, -500, -1e15]) {
          finance.nextCheckpoint = due;
          debtManager.checkCheckpoint();
          const interval = debtManager.getCheckpointInterval();
          const wait = finance.nextCheckpoint - 40;
          expect(wait, `due ${due}`).toBeGreaterThan(0);
          expect(wait, `due ${due}`).toBeLessThanOrEqual(interval);
        }
      });

      it('does not trigger before checkpoint day', () => {
        gsm.state.player.finance.nextCheckpoint = 30;
        gsm.state.player.daysElapsed = 29;

        const result = debtManager.checkCheckpoint();

        expect(result).toBeNull();
      });

      it('does not trigger when debt is 0', () => {
        gsm.state.player.debt = 0;
        gsm.state.player.finance.nextCheckpoint = 30;
        gsm.state.player.daysElapsed = 30;

        const result = debtManager.checkCheckpoint();

        expect(result).toBeNull();
      });

      it('triggers on checkpoint day with payment made', () => {
        gsm.state.player.debt = 10000;
        gsm.state.player.finance.nextCheckpoint = 30;
        gsm.state.player.finance.totalRepaid = 500;
        gsm.state.player.finance.lastCheckpointRepaid = 0;
        gsm.state.player.daysElapsed = 30;

        const result = debtManager.checkCheckpoint();

        expect(result).not.toBeNull();
        expect(result.madePayments).toBe(true);
      });

      it('increases heat when no payments made since last checkpoint', () => {
        gsm.state.player.debt = 10000;
        gsm.state.player.finance.nextCheckpoint = 30;
        gsm.state.player.finance.totalRepaid = 0;
        gsm.state.player.finance.lastCheckpointRepaid = 0;
        gsm.state.player.finance.heat = 10;
        gsm.state.player.daysElapsed = 30;

        debtManager.checkCheckpoint();

        expect(gsm.state.player.finance.heat).toBe(20); // +10
      });

      it('schedules next checkpoint based on heat tier', () => {
        gsm.state.player.debt = 10000;
        gsm.state.player.finance.nextCheckpoint = 30;
        gsm.state.player.finance.totalRepaid = 500;
        gsm.state.player.finance.lastCheckpointRepaid = 0;
        gsm.state.player.finance.heat = 10; // low tier
        gsm.state.player.daysElapsed = 30;

        debtManager.checkCheckpoint();

        // low tier: +30 days
        expect(gsm.state.player.finance.nextCheckpoint).toBe(60);
      });

      it('keeps the checkpoint schedule when processed after its due day', () => {
        gsm.state.player.debt = 10000;
        gsm.state.player.finance.nextCheckpoint = 60;
        gsm.state.player.finance.totalRepaid = 500;
        gsm.state.player.finance.lastCheckpointRepaid = 0;
        gsm.state.player.finance.heat = 10; // low tier
        gsm.state.player.daysElapsed = 62;

        debtManager.checkCheckpoint();

        expect(gsm.state.player.finance.nextCheckpoint).toBe(90);
      });

      it('skips to the next due day after a long absence', () => {
        gsm.state.player.debt = 10000;
        gsm.state.player.finance.nextCheckpoint = 60;
        gsm.state.player.finance.totalRepaid = 500;
        gsm.state.player.finance.lastCheckpointRepaid = 0;
        gsm.state.player.finance.heat = 10; // low tier
        gsm.state.player.daysElapsed = 125;

        debtManager.checkCheckpoint();

        expect(gsm.state.player.finance.nextCheckpoint).toBe(150);
      });

      it('gives a full interval after debt returns from zero', () => {
        gsm.state.player.debt = 0;
        gsm.state.player.finance.nextCheckpoint = 30;
        gsm.state.player.finance.heat = 10; // low tier
        gsm.state.player.daysElapsed = 85;

        expect(debtManager.checkCheckpoint()).toBeNull();
        // A fine's unpaid rest lands as debt without touching the schedule
        debtManager.updateDebt(500);
        gsm.state.player.daysElapsed = 90;

        expect(debtManager.checkCheckpoint()).toBeNull();
        expect(gsm.state.player.finance.nextCheckpoint).toBe(115);
      });

      it('reduces Cole rep by 3 when no payments made at checkpoint', () => {
        gsm.state.player.debt = 10000;
        gsm.state.player.finance.nextCheckpoint = 30;
        gsm.state.player.finance.totalRepaid = 0;
        gsm.state.player.finance.lastCheckpointRepaid = 0;
        gsm.state.player.finance.heat = 10;
        gsm.state.player.daysElapsed = 30;

        expect(gsm.getNPCState('cole_sol').rep).toBe(-20);

        debtManager.checkCheckpoint();

        expect(gsm.getNPCState('cole_sol').rep).toBe(-23);
      });

      it('does not reduce Cole rep when payments were made at checkpoint', () => {
        gsm.state.player.debt = 10000;
        gsm.state.player.finance.nextCheckpoint = 30;
        gsm.state.player.finance.totalRepaid = 500;
        gsm.state.player.finance.lastCheckpointRepaid = 0;
        gsm.state.player.finance.heat = 10;
        gsm.state.player.daysElapsed = 30;

        expect(gsm.getNPCState('cole_sol').rep).toBe(-20);

        debtManager.checkCheckpoint();

        expect(gsm.getNPCState('cole_sol').rep).toBe(-20);
      });
    });

    describe('getDebtInfo', () => {
      it('returns complete debt summary for UI', () => {
        gsm.state.player.debt = 8000;
        gsm.state.player.credits = 3000;
        gsm.state.player.finance.heat = 25;
        gsm.state.player.finance.totalBorrowed = 2000;
        gsm.state.player.finance.totalRepaid = 4000;
        gsm.state.player.daysElapsed = 15;

        const info = debtManager.getDebtInfo();

        expect(info.debt).toBe(8000);
        expect(info.lienRate).toBe(COLE_DEBT_CONFIG.LIEN_RATE_MEDIUM);
        expect(info.interestRate).toBe(COLE_DEBT_CONFIG.INTEREST_RATE_MEDIUM);
        expect(info.nextInterestDay).toEqual(expect.any(Number));
        expect(info.maxDraw).toBeGreaterThanOrEqual(
          COLE_DEBT_CONFIG.DEFAULT_DRAW
        );
        expect(info.availableDrawTiers).toBeInstanceOf(Array);
        expect(info.canPay).toBe(true);
        expect(info.totalBorrowed).toBe(2000);
        expect(info.totalRepaid).toBe(4000);
      });

      it("exposes Cole's heat and whether a payment was made since the last check-in", () => {
        gsm.state.player.debt = 8000;
        gsm.state.player.finance.heat = 25;
        gsm.state.player.finance.totalRepaid = 4000;
        gsm.state.player.finance.lastCheckpointRepaid = 4000;

        const unpaid = debtManager.getDebtInfo();
        expect(unpaid.heat).toBe(25);
        expect(unpaid.heatTier).toBe('medium');
        expect(unpaid.paidSinceCheckpoint).toBe(false);

        gsm.state.player.finance.totalRepaid = 4500;
        expect(debtManager.getDebtInfo().paidSinceCheckpoint).toBe(true);
      });
    });

    describe('generateFavorMission', () => {
      it('returns a mission with source cole and 0 reward', () => {
        const mission = debtManager.generateFavorMission();

        expect(mission).toEqual(expect.objectContaining({ source: 'cole' }));
        expect(mission.reward).toBe(0);
        expect(mission.abandonable).toBe(false);
      });

      it('assigns a valid destination system', () => {
        const mission = debtManager.generateFavorMission();

        expect(mission.requirements.destination).toEqual(expect.any(Number));
      });

      it('assigns a destination different from current system', () => {
        const mission = debtManager.generateFavorMission();

        expect(mission.requirements.destination).not.toBe(
          gsm.state.player.currentSystem
        );
      });

      it('includes the destination systemId, and no name a save would keep', () => {
        const mission = debtManager.generateFavorMission();

        expect(mission.destination).toEqual({
          systemId: mission.requirements.destination,
        });
      });

      it('has a unique id based on template', () => {
        const mission = debtManager.generateFavorMission();

        expect(mission.id).toMatch(/^cole_/);
      });

      it('includes rewards with 0 credits', () => {
        const mission = debtManager.generateFavorMission();

        expect(mission.rewards).toEqual(
          expect.objectContaining({ credits: 0 })
        );
      });

      it('includes coleRepReward from template', () => {
        const mission = debtManager.generateFavorMission();

        expect(mission.coleRepReward).toEqual(expect.any(Number));
        expect(mission.coleRepReward).toBeGreaterThanOrEqual(8);
        expect(mission.coleRepReward).toBeLessThanOrEqual(12);
      });
    });

    describe('modifyColeRep', () => {
      it('changes Cole rep by delta, bypassing trust modifier', () => {
        // Cole starts at -20 (COLD)
        const coleBefore = gsm.getNPCState('cole_sol');
        expect(coleBefore.rep).toBe(-20);

        debtManager.modifyColeRep(5);

        const coleAfter = gsm.getNPCState('cole_sol');
        expect(coleAfter.rep).toBe(-15);
      });

      it('clamps rep to [-100, 100] range', () => {
        gsm.setNpcRep('cole_sol', 98);

        debtManager.modifyColeRep(10);

        const coleAfter = gsm.getNPCState('cole_sol');
        expect(coleAfter.rep).toBe(100);
      });

      it('handles negative deltas', () => {
        gsm.setNpcRep('cole_sol', 0);

        debtManager.modifyColeRep(-5);

        const coleAfter = gsm.getNPCState('cole_sol');
        expect(coleAfter.rep).toBe(-5);
      });
    });
  });

  describe('Cole Mission Reputation', () => {
    it('completes cole mission and applies direct rep reward', () => {
      gsm.state.player.credits = 5000;
      gsm.state.player.currentSystem = 0;

      // Bound for the current system, so it can complete
      const coleMission = {
        id: 'cole_courier_test',
        type: 'delivery',
        source: 'cole',
        title: 'Sealed Package',
        description: 'Test delivery',
        giverSystem: 1,
        requirements: { destination: 0, deadline: 21, cargoSpace: 1 },
        destination: { systemId: 0, name: 'Sol' },
        missionCargo: { good: 'sealed_package', quantity: 1 },
        rewards: { credits: 0 },
        reward: 0,
        abandonable: false,
        coleRepReward: 8,
      };

      gsm.state.missions.active.push(coleMission);
      gsm.state.ship.cargo.push({
        good: 'sealed_package',
        qty: 1,
        buyPrice: 0,
        missionId: 'cole_courier_test',
      });

      expect(gsm.getNPCState('cole_sol').rep).toBe(-20);

      gsm.completeMission('cole_courier_test');

      expect(gsm.getNPCState('cole_sol').rep).toBe(-12); // -20 + 8
    });

    it('applies -5 rep when Cole mission deadline expires', () => {
      gsm.state.player.daysElapsed = 50;

      const coleMission = {
        id: 'cole_courier_fail_test',
        type: 'delivery',
        source: 'cole',
        title: 'Sealed Package',
        description: 'Test delivery',
        giverSystem: 1,
        requirements: { destination: 5, deadline: 21, cargoSpace: 1 },
        destination: { systemId: 5, name: 'Alpha Centauri' },
        missionCargo: { good: 'sealed_package', quantity: 1 },
        rewards: { credits: 0 },
        reward: 0,
        abandonable: false,
        deadlineDay: 40, // Already past (daysElapsed is 50)
      };

      gsm.state.missions.active.push(coleMission);
      gsm.state.ship.cargo.push({
        good: 'sealed_package',
        qty: 1,
        buyPrice: 0,
        missionId: 'cole_courier_fail_test',
      });

      expect(gsm.getNPCState('cole_sol').rep).toBe(-20);

      gsm.checkMissionDeadlines();

      expect(gsm.getNPCState('cole_sol').rep).toBe(-25); // -20 + (-5)
    });
  });

  describe('Cole Reputation Constants', () => {
    it('exports all Cole reputation constants', () => {
      expect(COLE_DEBT_CONFIG.COLE_NPC_ID).toBe('cole_sol');
      expect(COLE_DEBT_CONFIG.REP_PER_CREDIT_DIVISOR).toBe(5000);
      expect(COLE_DEBT_CONFIG.REP_MISSED_CHECKPOINT).toBe(-3);
      expect(COLE_DEBT_CONFIG.REP_FAVOR_FAIL).toBe(-5);
    });
  });

  describe('Save/Load Compatibility', () => {
    it('initializes finance state when loading old save without it', () => {
      gsm.initNewGame();
      const oldSave = JSON.parse(JSON.stringify(gsm.state));
      delete oldSave.player.finance;
      expect(gsm.restoreState(oldSave).success).toBe(true);

      const info = gsm.getDebtInfo();
      expect(info).toEqual(
        expect.objectContaining({ debt: gsm.state.player.debt })
      );
    });
  });

  describe('Trading Integration', () => {
    it('applies withholding when selling goods without reducing debt', () => {
      gsm.state.player.credits = 500;
      gsm.state.player.debt = 10000;
      gsm.state.player.finance.heat = 10; // low tier => 5% lien

      gsm.state.ship.cargo = [{ good: 'grain', qty: 10, buyPrice: 50 }];

      gsm.state.world.currentSystemPrices.grain = 100;
      const result = gsm.sellGood(0, 10);

      expect(result.success).toBe(true);
      // Revenue = 10 * 100 = 1000, profit = 10 * (100 - 50) = 500
      // Withholding = ceil(500 * 0.05) = 25
      // Player gets 500 + 975 = 1475
      expect(gsm.state.player.credits).toBe(1475);
      // Debt NOT reduced -- Cole's cut is a penalty, not repayment
      expect(gsm.state.player.debt).toBe(10000);
      expect(result.withheld).toBe(25);
    });

    it('returns receipt data (totalRevenue, playerReceives) for trade receipt display', () => {
      gsm.state.player.credits = 500;
      gsm.state.player.debt = 10000;
      gsm.state.player.finance.heat = 10; // low tier => 5% lien

      gsm.state.ship.cargo = [{ good: 'grain', qty: 10, buyPrice: 50 }];

      gsm.state.world.currentSystemPrices.grain = 100;
      const result = gsm.sellGood(0, 10);

      expect(result.success).toBe(true);
      // Revenue = 10 * 100 = 1000
      expect(result.totalRevenue).toBe(1000);
      // Withholding = ceil(profit 500 * 0.05) = 25
      expect(result.withheld).toBe(25);
      // Player receives = 1000 - 25 = 975
      expect(result.playerReceives).toBe(975);
    });

    it('does not withhold when debt is 0', () => {
      gsm.state.player.credits = 500;
      gsm.state.player.debt = 0;
      gsm.state.player.finance.heat = 10;

      gsm.state.ship.cargo = [{ good: 'grain', qty: 5, buyPrice: 50 }];

      gsm.state.world.currentSystemPrices.grain = 100;
      const result = gsm.sellGood(0, 5);

      expect(result.success).toBe(true);
      // Revenue = 5 * 100 = 500, no withholding
      expect(gsm.state.player.credits).toBe(1000);
      expect(gsm.state.player.debt).toBe(0);
      expect(result.withheld).toBe(0);
      expect(result.totalRevenue).toBe(500);
      expect(result.playerReceives).toBe(500);
    });
  });

  describe('Cole Reputation Progression', () => {
    let debtManager;

    beforeEach(() => {
      debtManager = new DebtManager(buildDebtCapabilities(gsm));
    });

    it('paying off 100K in voluntary payments moves Cole from COLD to NEUTRAL or better', () => {
      gsm.state.player.credits = 200000;
      gsm.state.player.debt = 100000;

      expect(gsm.getNPCState('cole_sol').rep).toBe(-20);

      for (let i = 0; i < 10; i++) {
        debtManager.makePayment(10000);
      }

      const coleRep = gsm.getNPCState('cole_sol').rep;
      // Each 10,000 credits earns +2, so +20 in all, and clearing the debt adds
      // REP_DEBT_CLEARED_BONUS: -20 + 20 + 15 = 15 (WARM)
      expect(coleRep).toBe(15);
    });

    it('splitting a payment earns the same rep as paying it at once', () => {
      gsm.state.player.credits = 200000;
      gsm.state.player.debt = 100000;
      gsm.setNpcRep('cole_sol', 0);

      for (let i = 0; i < 10; i++) {
        debtManager.makePayment(1000);
      }
      const splitRep = gsm.getNPCState('cole_sol').rep;

      gsm.setNpcRep('cole_sol', 0);
      gsm.state.player.finance.totalRepaid = 0;
      debtManager.makePayment(10000);

      // 10,000 credits is two 5,000-credit steps either way
      expect(splitRep).toBe(2);
      expect(gsm.getNPCState('cole_sol').rep).toBe(2);
    });

    it('gives the debt-cleared bonus only the first time debt is cleared', () => {
      gsm.state.player.credits = 10000;
      gsm.state.player.debt = 100;
      gsm.setNpcRep('cole_sol', 0);

      debtManager.makePayment(100);
      expect(gsm.getNPCState('cole_sol').rep).toBe(
        COLE_DEBT_CONFIG.REP_DEBT_CLEARED_BONUS
      );

      // A fee or fine reopens the debt, then the player clears it again
      gsm.state.player.debt = 100;
      debtManager.makePayment(100);

      expect(gsm.getNPCState('cole_sol').rep).toBe(
        COLE_DEBT_CONFIG.REP_DEBT_CLEARED_BONUS
      );
    });

    it('borrow-and-repay loops earn only the ₡5,000-step rep', () => {
      gsm.state.player.credits = 10000;
      gsm.state.player.debt = 0;
      gsm.state.player.finance.debtClearedBonusGiven = true;
      gsm.setNpcRep('cole_sol', 0);

      for (let i = 0; i < 5; i++) {
        debtManager.borrow(1000);
        debtManager.makePayment(1000);
      }

      // 5,000 credits repaid in total -> one step
      expect(gsm.getNPCState('cole_sol').rep).toBe(1);
    });

    it('borrowing earns no rep', () => {
      gsm.state.player.credits = 100000;
      gsm.state.player.debt = 0;
      gsm.setNpcRep('cole_sol', 0);

      expect(debtManager.borrow(5000).success).toBe(true);

      expect(gsm.getNPCState('cole_sol').rep).toBe(0);
    });
  });

  describe('Early repayment fee', () => {
    let debtManager;

    beforeEach(() => {
      gsm = createRealGame();
      debtManager = new DebtManager(buildDebtCapabilities(gsm));
    });

    it('should track lastBorrowDay when borrowing', () => {
      gsm.state.player.daysElapsed = 10;
      debtManager.borrow(2000);
      const finance = debtManager.getFinance();
      expect(finance.lastBorrowDay).toBe(10);
    });

    it('should update lastBorrowDay on each borrow', () => {
      gsm.state.player.daysElapsed = 5;
      debtManager.borrow(2000);
      gsm.state.player.daysElapsed = 15;
      debtManager.borrow(2000);
      const finance = debtManager.getFinance();
      expect(finance.lastBorrowDay).toBe(15);
    });

    it('should initialize lastBorrowDay to null', () => {
      const finance = debtManager.getFinance();
      expect(finance.lastBorrowDay).toBeNull();
    });

    it('should charge 10% fee when repaying within 20 days of borrowing', () => {
      gsm.state.player.credits = 50000;
      gsm.state.player.daysElapsed = 10;
      const borrowResult = debtManager.borrow(2000);
      expect(borrowResult.success).toBe(true);

      gsm.state.player.daysElapsed = 25;
      const creditsBefore = gsm.state.player.credits;
      const debtBefore = gsm.state.player.debt;

      const result = debtManager.makePayment(2000);
      expect(result.success).toBe(true);

      // Fee = ceil(2000 * 0.10) = 200
      expect(gsm.state.player.credits).toBe(creditsBefore - 2200);
      expect(gsm.state.player.debt).toBe(debtBefore - 2000);
      expect(result.fee).toBe(200);
    });

    it('should NOT charge fee when repaying after 20 days', () => {
      gsm.state.player.credits = 50000;
      gsm.state.player.daysElapsed = 10;
      debtManager.borrow(2000);

      gsm.state.player.daysElapsed = 31;
      const creditsBefore = gsm.state.player.credits;

      const result = debtManager.makePayment(2000);
      expect(result.success).toBe(true);

      expect(gsm.state.player.credits).toBe(creditsBefore - 2000);
      expect(result.fee).toBe(0);
    });

    it('should NOT charge fee when lastBorrowDay is null (starting debt)', () => {
      gsm.state.player.credits = 50000;
      gsm.state.player.daysElapsed = 5;

      const creditsBefore = gsm.state.player.credits;
      const result = debtManager.makePayment(5000);
      expect(result.success).toBe(true);
      expect(gsm.state.player.credits).toBe(creditsBefore - 5000);
      expect(result.fee).toBe(0);
    });

    it('getDebtInfo should report earlyRepaymentFeeRate when within window', () => {
      gsm.state.player.daysElapsed = 10;
      debtManager.borrow(2000);
      gsm.state.player.daysElapsed = 15;
      const info = debtManager.getDebtInfo();
      expect(info.earlyRepaymentFeeRate).toBe(0.1);
    });

    it('getDebtInfo should report zero earlyRepaymentFeeRate when outside window', () => {
      gsm.state.player.daysElapsed = 10;
      debtManager.borrow(2000);
      gsm.state.player.daysElapsed = 31;
      const info = debtManager.getDebtInfo();
      expect(info.earlyRepaymentFeeRate).toBe(0);
    });

    it('getDebtInfo should report zero earlyRepaymentFeeRate when lastBorrowDay is null', () => {
      const info = debtManager.getDebtInfo();
      expect(info.earlyRepaymentFeeRate).toBe(0);
    });

    it('should reduce payment if credits insufficient for payment plus fee', () => {
      gsm.state.player.credits = 50000;
      gsm.state.player.daysElapsed = 10;
      debtManager.borrow(2000);

      gsm.state.player.credits = 2000;
      gsm.state.player.daysElapsed = 15;

      const result = debtManager.makePayment(2000);
      expect(result.success).toBe(true);
      // Max payment where payment + ceil(payment * 0.1) <= 2000
      // payment=1818: 1818 + ceil(181.8) = 1818 + 182 = 2000
      expect(gsm.state.player.credits).toBe(0);
    });
  });
});
