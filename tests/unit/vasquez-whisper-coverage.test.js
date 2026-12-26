import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { CAPTAIN_VASQUEZ_DIALOGUE } from '../../src/game/data/dialogue/captain-vasquez.js';
import { COMMODITY_TYPES } from '../../src/game/constants/economy.js';
import {
  ALPHA_CENTAURI_SYSTEM_ID,
  SOL_SYSTEM_ID,
} from '../../src/game/constants/game.js';
import { TradingSystem } from '../../src/game/game-trading.js';
import { isRestrictedGood } from '../../src/game/utils/restricted-goods.js';
import { createRealGame } from '../test-utils.js';
import { STAR_DATA } from '../../src/game/data/star-data.js';
import { WORMHOLE_DATA } from '../../src/game/data/wormhole-data.js';
import { starName } from '../../src/game/utils/display-names.js';
import { LOCALES, translatorFor } from '../../src/i18n/index.js';
import { WHISPER_DIALOGUE } from '../../src/game/data/dialogue/whisper.js';
import {
  REPUTATION_BOUNDS,
  NPC_BENEFITS_CONFIG,
} from '../../src/game/constants/npcs.js';

describe('Captain Vasquez dialogue coverage', () => {
  beforeEach(() => {
    vi.spyOn(console, 'log').mockImplementation(() => {});
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('calls the captain one of the good ones only once', () => {
    const greeting = CAPTAIN_VASQUEZ_DIALOGUE.greeting.text(
      REPUTATION_BOUNDS.TRUSTED_MIN,
      { karma: 60, factionReps: {} }
    );
    expect(greeting.match(/one of the good ones/g)).toHaveLength(1);
  });

  it('recommends a triangle whose three jumps all exist', () => {
    const triangle = translatorFor('en')(
      'dialogue.vasquez_epsilon.route_advice'
    ).match(/The (.+)-(.+)-(.+) triangle/);
    const ids = triangle
      .slice(1)
      .map((name) => STAR_DATA.find((s) => starName(s.id).startsWith(name)).id);

    const isLinked = (a, b) =>
      WORMHOLE_DATA.some(
        ([x, y]) => (x === a && y === b) || (x === b && y === a)
      );
    const [a, b, c] = ids;
    expect([isLinked(a, b), isLinked(b, c), isLinked(a, c)]).toEqual([
      true,
      true,
      true,
    ]);
  });

  it.each(Object.keys(LOCALES))(
    'names a real, legal, and profitable cargo for the Sol run in %s',
    (lang) => {
      const [sol, alpha] = [SOL_SYSTEM_ID, ALPHA_CENTAURI_SYSTEM_ID];
      const t = translatorFor(lang);
      const advice = t('dialogue.vasquez_epsilon.route_advice').toLowerCase();
      const named = COMMODITY_TYPES.filter((good) =>
        advice.includes(t(`good.${good}`).toLowerCase())
      );
      expect(named).toHaveLength(1);

      const game = createRealGame({ seed: 'vasquez' });
      const price = (id, day) =>
        TradingSystem.calculatePrice(
          named[0],
          STAR_DATA.find((s) => s.id === id),
          day
        );
      for (const id of [sol, alpha]) {
        expect(isRestrictedGood(named[0], game.getDangerZone(id), id)).toBe(
          false
        );
      }
      for (let day = 0; day < 30; day++) {
        expect(price(alpha, day)).toBeGreaterThan(price(sol, day));
      }
    }
  );

  describe.each(Object.keys(LOCALES))('trading tips in %s', (lang) => {
    const t = translatorFor(lang);
    // Whole words, or "before" would name ore. Only Latin letters count, because
    // Chinese has no spaces between words
    const goodsNamed = (key) =>
      COMMODITY_TYPES.filter((good) =>
        new RegExp(
          `(?<!\\p{Script=Latin})${t(`good.${good}`)}(?!\\p{Script=Latin})`,
          'iu'
        ).test(t(key))
      );
    const linked = new Set(WORMHOLE_DATA.flatMap(([a, b]) => [a, b]));
    const stations = STAR_DATA.filter((s) => s.st && linked.has(s.id));
    const median = (values) =>
      values.sort((a, b) => a - b)[Math.floor(values.length / 2)];
    // Over the 30-day price cycle
    const price = (good, id) => {
      const star = STAR_DATA.find((s) => s.id === id);
      return median(
        Array.from({ length: 30 }, (_, day) =>
          TradingSystem.calculatePrice(good, star, day)
        )
      );
    };

    it('sends medicine from Sol to Sirius, where customs restrict it', () => {
      const SIRIUS = 7;
      expect(goodsNamed('npc.vasquez_epsilon.tip.1')).toEqual(['medicine']);
      expect(price('medicine', SIRIUS)).toBeGreaterThan(
        price('medicine', SOL_SYSTEM_ID)
      );
      const zone = createRealGame({ seed: 'v' }).getDangerZone(SIRIUS);
      expect(isRestrictedGood('medicine', zone, SIRIUS)).toBe(true);
    });

    it('gives the best margins to the good with the widest price gaps', () => {
      const ids = new Set(stations.map((s) => s.id));
      const jumps = WORMHOLE_DATA.filter(([a, b]) => ids.has(a) && ids.has(b));
      const gap = (good) =>
        median(
          jumps.map(([a, b]) => Math.abs(price(good, a) - price(good, b)))
        );
      const widest = COMMODITY_TYPES.reduce((a, b) =>
        gap(b) > gap(a) ? b : a
      );
      expect(goodsNamed('npc.osman_luyten.tip.1')).toEqual([widest]);
    });

    it('names a good the core systems pay more than most for', () => {
      const [good, ...others] = goodsNamed(
        'dialogue.vasquez_epsilon.trading_talk'
      );
      expect(good).toBeDefined();
      expect(others).toEqual([]);
      const usual = median(stations.map((s) => price(good, s.id)));
      expect(price(good, SOL_SYSTEM_ID)).toBeGreaterThan(usual);
      expect(price(good, ALPHA_CENTAURI_SYSTEM_ID)).toBeGreaterThan(usual);
    });
  });

  describe('greeting text validation (lines 42-45)', () => {
    it('throws when rep is not a number', () => {
      expect(() =>
        CAPTAIN_VASQUEZ_DIALOGUE.greeting.text(undefined, {})
      ).toThrow('reputation must be a number');
    });

    it('throws when rep is a string', () => {
      expect(() => CAPTAIN_VASQUEZ_DIALOGUE.greeting.text('high', {})).toThrow(
        'reputation must be a number'
      );
    });

    it('throws when rep is null', () => {
      expect(() => CAPTAIN_VASQUEZ_DIALOGUE.greeting.text(null, {})).toThrow(
        'reputation must be a number'
      );
    });
  });

  describe('loan reminder near deadline (line 103)', () => {
    it('shows friendly reminder when loan is due within LOAN_REMINDER_DAYS', () => {
      const loanDay = 10;
      // Three days remaining, within LOAN_REMINDER_DAYS
      const daysElapsed =
        loanDay + NPC_BENEFITS_CONFIG.LOAN_REPAYMENT_DEADLINE - 3;
      const context = {
        npcState: { loanAmount: 500, loanDay },
        daysElapsed,
        karma: 0,
        factionReps: { civilians: 0, authorities: 0, outlaws: 0 },
      };
      const text = CAPTAIN_VASQUEZ_DIALOGUE.greeting.text(
        REPUTATION_BOUNDS.WARM_MIN,
        context
      );
      expect(text).toContain('friendly reminder');
      expect(text).toContain('3 days');
    });
  });

  describe('tanaka message action callback (lines 178-179)', () => {
    it('calls updateQuestData and returns success', () => {
      const tanakaChoice = CAPTAIN_VASQUEZ_DIALOGUE.greeting.choices.find(
        (c) => c.textKey === 'dialogue.vasquez_epsilon.greeting.yukiMessage'
      );
      expect(tanakaChoice).toBeDefined();
      expect(tanakaChoice.action).toBeDefined();

      const mockContext = {
        updateQuestData: vi.fn(),
      };
      const result = tanakaChoice.action(mockContext);
      expect(mockContext.updateQuestData).toHaveBeenCalledWith(
        'tanaka',
        'messageDelivered',
        1
      );
      expect(result).toEqual({ success: true, message: 'Message delivered.' });
    });
  });

  describe('request_loan action callback (line 430)', () => {
    it('calls context.requestLoan()', () => {
      const acceptChoice = CAPTAIN_VASQUEZ_DIALOGUE.request_loan.choices.find(
        (c) => c.textKey === 'dialogue.vasquez_epsilon.request_loan.accept'
      );
      expect(acceptChoice).toBeDefined();
      expect(acceptChoice.action).toBeDefined();

      const mockContext = {
        requestLoan: vi.fn().mockReturnValue({ success: true }),
      };
      const result = acceptChoice.action(mockContext);
      expect(mockContext.requestLoan).toHaveBeenCalled();
      expect(result).toEqual({ success: true });
    });
  });

  describe('repay_loan action callback (line 469)', () => {
    it('calls context.repayLoan()', () => {
      const repayChoice = CAPTAIN_VASQUEZ_DIALOGUE.repay_loan.choices.find(
        (c) => c.textKey === 'dialogue.vasquez_epsilon.repay_loan.pay'
      );
      expect(repayChoice).toBeDefined();
      expect(repayChoice.action).toBeDefined();

      const mockContext = {
        repayLoan: vi.fn().mockReturnValue({ success: true }),
      };
      const result = repayChoice.action(mockContext);
      expect(mockContext.repayLoan).toHaveBeenCalled();
      expect(result).toEqual({ success: true });
    });
  });
});

describe('Whisper dialogue coverage', () => {
  beforeEach(() => {
    vi.spyOn(console, 'log').mockImplementation(() => {});
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('greeting text validation (lines 44-45)', () => {
    it('throws when rep is not a number', () => {
      expect(() => WHISPER_DIALOGUE.greeting.text(undefined, {})).toThrow(
        'reputation must be a number'
      );
    });

    it('throws when rep is a string', () => {
      expect(() => WHISPER_DIALOGUE.greeting.text('high', {})).toThrow(
        'reputation must be a number'
      );
    });
  });

  describe('faction commentary for known to outlaws (lines 76, 78-79)', () => {
    it('adds outlaw connection comment at warm rep', () => {
      const context = {
        karma: 0,
        factionReps: { outlaws: 50, authorities: 0, civilians: 0 },
      };
      const text = WHISPER_DIALOGUE.greeting.text(
        REPUTATION_BOUNDS.WARM_MIN,
        context
      );
      expect(text).toContain('interesting connections in the underworld');
    });
  });

  describe('loan status in greeting (lines 92-104)', () => {
    it('shows due-today loan message on the deadline day', () => {
      const loanDay = 10;
      const daysElapsed = loanDay + NPC_BENEFITS_CONFIG.LOAN_REPAYMENT_DEADLINE;
      const context = {
        karma: 0,
        factionReps: { outlaws: 0, authorities: 0, civilians: 0 },
        npcState: { loanAmount: 500, loanDay },
        daysElapsed,
      };
      const text = WHISPER_DIALOGUE.greeting.text(
        REPUTATION_BOUNDS.WARM_MIN,
        context
      );
      expect(text).toContain('due today');
    });

    it('shows reminder when loan is due within LOAN_REMINDER_DAYS', () => {
      const loanDay = 10;
      // Four days remaining, within LOAN_REMINDER_DAYS
      const daysElapsed =
        loanDay + NPC_BENEFITS_CONFIG.LOAN_REPAYMENT_DEADLINE - 4;
      const context = {
        karma: 0,
        factionReps: { outlaws: 0, authorities: 0, civilians: 0 },
        npcState: { loanAmount: 500, loanDay },
        daysElapsed,
      };
      const text = WHISPER_DIALOGUE.greeting.text(
        REPUTATION_BOUNDS.WARM_MIN,
        context
      );
      expect(text).toContain('Reminder');
      expect(text).toContain('4 days');
    });

    it('shows standard loan message when not near deadline', () => {
      const loanDay = 10;
      // More days remaining than LOAN_REMINDER_DAYS
      const daysElapsed = 15;
      const context = {
        karma: 0,
        factionReps: { outlaws: 0, authorities: 0, civilians: 0 },
        npcState: { loanAmount: 500, loanDay },
        daysElapsed,
      };
      const text = WHISPER_DIALOGUE.greeting.text(
        REPUTATION_BOUNDS.WARM_MIN,
        context
      );
      expect(text).toContain('Outstanding loan');
      expect(text).toContain('25 days remaining');
    });
  });

  describe('request_loan action callback (line 299)', () => {
    it('calls context.requestLoan()', () => {
      const acceptChoice = WHISPER_DIALOGUE.request_loan.choices.find(
        (c) => c.textKey === 'dialogue.whisper_sirius.request_loan.accept'
      );
      expect(acceptChoice).toBeDefined();
      expect(acceptChoice.action).toBeDefined();

      const mockContext = {
        requestLoan: vi.fn().mockReturnValue({ success: true }),
      };
      const result = acceptChoice.action(mockContext);
      expect(mockContext.requestLoan).toHaveBeenCalled();
      expect(result).toEqual({ success: true });
    });
  });

  describe('repay_loan action callback (line 338)', () => {
    it('calls context.repayLoan()', () => {
      const repayChoice = WHISPER_DIALOGUE.repay_loan.choices.find(
        (c) => c.textKey === 'dialogue.whisper_sirius.repay_loan.pay'
      );
      expect(repayChoice).toBeDefined();
      expect(repayChoice.action).toBeDefined();

      const mockContext = {
        repayLoan: vi.fn().mockReturnValue({ success: true }),
      };
      const result = repayChoice.action(mockContext);
      expect(mockContext.repayLoan).toHaveBeenCalled();
      expect(result).toEqual({ success: true });
    });
  });
});
