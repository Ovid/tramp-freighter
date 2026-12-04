import { describe, it, expect } from 'vitest';
import { readFileSync } from 'fs';
import { resolve } from 'path';

// The HUD colours engine orange and life support pink, but the Repair
// panel drew them red and green, so the same gauge changed colour between
// screens. Each repair gradient starts from its HUD colour.
// The HUD's gauge colours live in the shared condition-bar module
const hud = readFileSync(
  resolve('src/components/styles/condition-bar.module.css'),
  'utf-8'
);
const repair = readFileSync(
  resolve('src/features/repair/RepairPanel.module.css'),
  'utf-8'
);
const body = (css, selector) => {
  const escaped = selector.replace(/[.()]/g, '\\$&');
  const match = css.match(new RegExp(`\\n${escaped}\\s*\\{([^}]*)\\}`));
  expect(match).not.toBeNull();
  return match[1];
};
const hudColor = (bar) =>
  body(hud, `:where(.${bar})`)
    .match(/background-color:\s*([^;]+);/)[1]
    .trim();

describe('repair panel condition bars match the HUD', () => {
  it.each(['hull-bar', 'engine-bar', 'life-support-bar'])('%s', (bar) => {
    const gradient = body(repair, `.${bar}`);
    expect(gradient).toContain(`linear-gradient(90deg, ${hudColor(bar)},`);
  });
});
