import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

// These rows match the reward rows beside them, so they don't take the larger
// type that other panels give their cost rows.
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
