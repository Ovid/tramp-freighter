import { describe, it, expect } from 'vitest';
import { formatFailedJob } from '@game/utils/string-utils.js';
import { missionText } from '@game/mission-text.js';

const job = {
  type: 'delivery',
  missionCargo: { good: 'prohibited_tech', quantity: 5 },
  requirements: { destination: 15 },
};
const { title } = missionText(job);

describe('formatFailedJob', () => {
  it('is the bare title when failing costs nothing', () => {
    expect(formatFailedJob(job, {})).toBe(title);
    expect(formatFailedJob(job, { traders: 0 }, { rep: 0, heat: 0 })).toBe(
      title
    );
  });

  it('lists faction, Cole and heat costs after the title', () => {
    expect(formatFailedJob(job, { traders: -2 }, { rep: -5, heat: 15 })).toBe(
      `${title} (-2 Traders reputation, -5 Cole reputation, +15 heat)`
    );
  });

  it('leaves out a cost of zero', () => {
    expect(formatFailedJob(job, { traders: -2 }, { rep: 0, heat: 15 })).toBe(
      `${title} (-2 Traders reputation, +15 heat)`
    );
  });
});
