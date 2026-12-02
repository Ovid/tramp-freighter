import { describe, it, expect } from 'vitest';
import { eventTimeLeft } from '../../src/game/utils/string-utils.js';

describe('eventTimeLeft', () => {
  it('counts the days an economic event has left', () => {
    expect(eventTimeLeft({ endDay: 12 }, 10)).toBe('2 days remaining');
    expect(eventTimeLeft({ endDay: 11 }, 10)).toBe('1 day remaining');
    expect(eventTimeLeft({ endDay: 10 }, 10)).toBe('Final day');
  });

  it('gives nothing for an event that has ended or is absent', () => {
    expect(eventTimeLeft({ endDay: 9 }, 10)).toBeNull();
    expect(eventTimeLeft(null, 10)).toBeNull();
  });
});
