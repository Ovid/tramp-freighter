import { describe, it, expect, beforeEach } from 'vitest';
import { createRealGame } from '../test-utils.js';

/**
 * React skips the re-render when an event carries the same object reference,
 * so each refresh must emit a new one.
 */
describe('Mission board refresh event emission', () => {
  let gsm;

  beforeEach(() => {
    gsm = createRealGame();
  });

  it('should emit a new object reference when refreshing the board', () => {
    const emittedValues = [];
    gsm.subscribe('missionsChanged', (data) => {
      emittedValues.push(data);
    });

    const stateMissionsBefore = gsm.getState().missions;

    gsm.refreshMissionBoard();

    expect(emittedValues.length).toBe(1);
    expect(emittedValues[0]).not.toBe(stateMissionsBefore);
    expect(emittedValues[0].board.length).toBeGreaterThan(0);
  });
});
