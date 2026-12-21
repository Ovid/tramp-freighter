import { describe, expect, it } from 'vitest';
import { createRealGame } from '../test-utils.js';
import { sweep } from '../balance/sweep.js';

describe('economy balance', () => {
  it("sweep matches the spec's measurement on today's numbers", () => {
    const { driftShare } = sweep(createRealGame());
    expect(Math.abs(driftShare - 19 / 31)).toBeLessThanOrEqual(0.05);
  });
});
