import { describe, expect, it } from 'vitest';

import { FACTION_CONFIG, KARMA_CONFIG } from '@game/constants.js';
import { previewStandingChange } from '@features/danger/dangerDisplayUtils.js';

describe('previewStandingChange', () => {
  it('shows the signed change that would actually happen', () => {
    expect(previewStandingChange(0, 5, FACTION_CONFIG)).toBe('+5');
    expect(previewStandingChange(0, -10, FACTION_CONFIG)).toBe('-10');
    expect(previewStandingChange(98, 5, KARMA_CONFIG)).toBe('+2');
    expect(previewStandingChange(-100, -10, FACTION_CONFIG)).toBe('0');
  });
});
