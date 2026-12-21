import { describe, expect, it } from 'vitest';
import { createRealGame } from '../test-utils.js';
import { sweep } from '../balance/sweep.js';

/** Tuned at 0.32 (docs/balance-log.md); above this, noise drowns the spread */
const DRIFT_SHARE_MAX = 0.4;

describe('economy balance', () => {
  const result = sweep(createRealGame());

  it('price drift stays below the spread', () => {
    expect(result.driftShare).toBeLessThan(DRIFT_SHARE_MAX);
  });
});
