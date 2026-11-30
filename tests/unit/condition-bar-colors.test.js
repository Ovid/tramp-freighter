import { describe, it, expect } from 'vitest';
import { readFileSync } from 'fs';
import { resolve } from 'path';

// The HUD colours engine orange and life support pink, but the Repair
// panel drew them red and green, so the same gauge changed colour between
// screens. Each repair gradient starts from its HUD colour.
const css = readFileSync(resolve('css/hud.css'), 'utf-8');
const body = (selector) => {
  const escaped = selector.replace(/[.]/g, '\\.');
  const match = css.match(new RegExp(`\\n${escaped}\\s*\\{([^}]*)\\}`));
  expect(match).not.toBeNull();
  return match[1];
};
const hudColor = (bar) =>
  body(`.${bar}`)
    .match(/background-color:\s*([^;]+);/)[1]
    .trim();

describe('repair panel condition bars match the HUD', () => {
  it.each(['hull-bar', 'engine-bar', 'life-support-bar'])('%s', (bar) => {
    const gradient = body(`.repair-section .${bar}`);
    expect(gradient).toContain(`linear-gradient(90deg, ${hudColor(bar)},`);
  });
});
