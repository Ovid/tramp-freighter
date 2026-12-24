import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

import { validateRequiredConstants } from '../../src/game/data/dialogue/validation.js';

import {
  getKarmaFirstImpression,
  getFactionAttitudeModifier,
} from '../../src/game/data/dialogue/faction-karma-conditions.js';

import { MARCUS_COLE_DIALOGUE } from '../../src/game/data/dialogue/marcus-cole.js';

import { validateAllDialogueTrees } from '../../src/game/data/dialogue-trees.js';

import { REPUTATION_BOUNDS } from '../../src/game/constants/npcs.js';
import {
  KARMA_CONFIG,
  FACTION_CONFIG,
} from '../../src/game/constants/danger.js';

describe('validation.js uncovered error paths', () => {
  let originalBounds;

  beforeEach(() => {
    originalBounds = { ...REPUTATION_BOUNDS };
  });

  afterEach(() => {
    Object.keys(REPUTATION_BOUNDS).forEach((k) => delete REPUTATION_BOUNDS[k]);
    Object.assign(REPUTATION_BOUNDS, originalBounds);
  });

  it('throws when a required reputation bound is missing', () => {
    delete REPUTATION_BOUNDS.FAMILY_MIN;
    expect(() => validateRequiredConstants()).toThrow(
      'Missing required reputation bound: REPUTATION_BOUNDS.FAMILY_MIN'
    );
  });

  it('throws when a reputation bound is not a number', () => {
    REPUTATION_BOUNDS.TRUSTED_MAX = 'not_a_number';
    expect(() => validateRequiredConstants()).toThrow(
      'REPUTATION_BOUNDS.TRUSTED_MAX must be a number, got string'
    );
  });

  it('throws when tier minimums are not in ascending order', () => {
    REPUTATION_BOUNDS.WARM_MIN = REPUTATION_BOUNDS.NEUTRAL_MIN - 1;
    expect(() => validateRequiredConstants()).toThrow(
      'Reputation tier minimums must be in ascending order'
    );
  });

  it('throws when MAX is not greater than FAMILY_MIN', () => {
    REPUTATION_BOUNDS.MAX = REPUTATION_BOUNDS.FAMILY_MIN;
    expect(() => validateRequiredConstants()).toThrow('REPUTATION_BOUNDS.MAX');
  });
});

describe('faction-karma-conditions.js uncovered lines', () => {
  describe('getKarmaFirstImpression good karma tier', () => {
    const goodKarma = KARMA_CONFIG.THRESHOLDS.GOOD;

    it('returns lawful impression for good karma', () => {
      const result = getKarmaFirstImpression(goodKarma, 'lawful');
      expect(result).toBe(' You seem like a decent sort.');
    });

    it('returns chaotic impression for good karma', () => {
      const result = getKarmaFirstImpression(goodKarma, 'chaotic');
      expect(result).toBe(' You look like you follow the rules.');
    });
  });

  describe('getKarmaFirstImpression very bad karma tier', () => {
    const veryBadKarma = KARMA_CONFIG.THRESHOLDS.VERY_BAD;

    it('returns lawful impression for very bad karma', () => {
      const result = getKarmaFirstImpression(veryBadKarma, 'lawful');
      expect(result).toBe(' I can see trouble in your eyes.');
    });

    it('returns chaotic impression for very bad karma', () => {
      const result = getKarmaFirstImpression(veryBadKarma, 'chaotic');
      expect(result).toBe(
        " Now here's someone who knows how the sector really works."
      );
    });
  });

  describe('getKarmaFirstImpression bad karma tier', () => {
    const badKarma = KARMA_CONFIG.THRESHOLDS.BAD;

    it('returns lawful impression for bad karma', () => {
      const result = getKarmaFirstImpression(badKarma, 'lawful');
      expect(result).toBe(' You look like someone I should be careful around.');
    });

    it('returns chaotic impression for bad karma', () => {
      const result = getKarmaFirstImpression(badKarma, 'chaotic');
      expect(result).toBe(' You look like you know how to bend the rules.');
    });
  });

  describe('getFactionAttitudeModifier', () => {
    it('returns very high attitude for very high faction rep', () => {
      const context = {
        factionReps: {
          authorities: FACTION_CONFIG.REPUTATION_THRESHOLDS.VERY_HIGH,
        },
      };
      const result = getFactionAttitudeModifier('authorities', context);
      expect(result).toBe(" You're a true friend to our cause.");
    });

    it('returns extreme low attitude for extreme low faction rep', () => {
      const context = {
        factionReps: {
          traders: FACTION_CONFIG.REPUTATION_THRESHOLDS.EXTREME_LOW,
        },
      };
      const result = getFactionAttitudeModifier('traders', context);
      expect(result).toBe(" Your reputation precedes you, and it's not good.");
    });

    it('returns very low attitude for very low faction rep', () => {
      const context = {
        factionReps: {
          outlaws: FACTION_CONFIG.REPUTATION_THRESHOLDS.VERY_LOW,
        },
      };
      const result = getFactionAttitudeModifier('outlaws', context);
      expect(result).toBe(' We have... concerns about your activities.');
    });

    it('returns empty string for moderate faction rep', () => {
      const context = {
        factionReps: { civilians: 0 },
      };
      const result = getFactionAttitudeModifier('civilians', context);
      expect(result).toBe('');
    });
  });
});

describe('marcus-cole.js uncovered greeting and debt_talk lines', () => {
  const greetingTextFn = MARCUS_COLE_DIALOGUE.greeting.text;
  const debtTalkTextFn = MARCUS_COLE_DIALOGUE.debt_talk.text;
  const defiantTextFn = MARCUS_COLE_DIALOGUE.defiant_response.text;

  it('returns critical heat greeting', () => {
    const result = greetingTextFn(0, { heat: 'critical' });
    expect(result).toContain('No more games');
  });

  it('returns high heat greeting with neutral or better rep', () => {
    const result = greetingTextFn(REPUTATION_BOUNDS.NEUTRAL_MIN, {
      heat: 'high',
    });
    expect(result).toContain("You're running out of time");
  });

  it('returns high heat greeting with low rep', () => {
    const result = greetingTextFn(REPUTATION_BOUNDS.NEUTRAL_MIN - 1, {
      heat: 'high',
    });
    expect(result).toContain('I warned you');
  });

  it('returns medium heat greeting with warm rep', () => {
    const result = greetingTextFn(REPUTATION_BOUNDS.WARM_MIN, {
      heat: 'medium',
    });
    expect(result).toContain('debt trajectory concerns me');
  });

  it('returns medium heat greeting with neutral rep', () => {
    const result = greetingTextFn(REPUTATION_BOUNDS.NEUTRAL_MIN, {
      heat: 'medium',
    });
    expect(result).toContain('pattern forming');
  });

  it('returns medium heat greeting with low rep', () => {
    const result = greetingTextFn(REPUTATION_BOUNDS.NEUTRAL_MIN - 1, {
      heat: 'medium',
    });
    expect(result).toContain('trending in the wrong direction');
  });

  it('returns debt_talk text for critical heat', () => {
    const result = debtTalkTextFn(0, { heat: 'critical' });
    expect(result).toContain('no longer a topic of negotiation');
  });

  it('returns debt_talk text for high heat with neutral rep', () => {
    const result = debtTalkTextFn(REPUTATION_BOUNDS.NEUTRAL_MIN, {
      heat: 'high',
    });
    expect(result).toContain('Your balance grows while your payments stagnate');
  });

  it('returns debt_talk text for high heat with low rep', () => {
    const result = debtTalkTextFn(REPUTATION_BOUNDS.NEUTRAL_MIN - 1, {
      heat: 'high',
    });
    expect(result).toContain('Your balance grows. Your payments do not');
  });

  it('returns debt_talk text for medium heat', () => {
    const result = debtTalkTextFn(0, { heat: 'medium' });
    expect(result).toContain('The terms were clear when you signed');
  });

  it('returns defiant_response text for high heat', () => {
    const result = defiantTextFn(0, { heat: 'high' });
    expect(result).toContain('Defiance. How refreshing');
  });

  it('returns defiant_response text for critical heat', () => {
    const result = defiantTextFn(0, { heat: 'critical' });
    expect(result).toContain('Defiance. How refreshing');
  });
});

describe('dialogue-trees.js validateAllDialogueTrees error wrapping', () => {
  let consoleSpy;

  beforeEach(() => {
    consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    consoleSpy.mockRestore();
  });

  it('wraps dialogue tree validation errors with NPC identifier', () => {
    const originalGreeting = MARCUS_COLE_DIALOGUE.greeting;
    delete MARCUS_COLE_DIALOGUE.greeting;

    try {
      expect(() => validateAllDialogueTrees()).toThrow(
        "Invalid dialogue tree for NPC 'cole_sol'"
      );
    } finally {
      MARCUS_COLE_DIALOGUE.greeting = originalGreeting;
    }
  });

  it('keeps the original validation error as the cause', () => {
    const originalGreeting = MARCUS_COLE_DIALOGUE.greeting;
    delete MARCUS_COLE_DIALOGUE.greeting;

    try {
      validateAllDialogueTrees();
      expect.unreachable('validation should have thrown');
    } catch (error) {
      expect(error.cause).toBeInstanceOf(Error);
    } finally {
      MARCUS_COLE_DIALOGUE.greeting = originalGreeting;
    }
  });
});
