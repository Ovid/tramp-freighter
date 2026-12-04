import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

// The cost rows used to wear the Refuel panel's large cost styles, which
// leaked in through the shared global class names. They should match the
// reward rows beside them.
const css = readFileSync(
  'src/features/danger/DistressCallPanel.module.css',
  'utf8'
);
const rule = (selector) =>
  css.match(new RegExp(`^${selector}\\s*\\{([^}]*)\\}`, 'm'))?.[1] ?? '';

describe('Distress Call cost rows', () => {
  it('label like the reward rows', () => {
    const label = rule('\\.cost-label');
    expect(label).toMatch(/color:\s*rgba\(255, 255, 255, 0\.8\);/);
    expect(label).not.toMatch(/font-size/);
  });

  it('value like the reward rows', () => {
    const value = rule('\\.cost-value');
    expect(value).toMatch(/font-weight:\s*bold;/);
    expect(value).not.toMatch(/font-size|color/);
  });
});
