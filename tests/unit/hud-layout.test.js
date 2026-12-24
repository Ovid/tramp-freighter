import { describe, it, expect } from 'vitest';
import { readFileSync } from 'fs';
import { resolve } from 'path';

const css = [
  'src/features/hud/HUD.module.css',
  'src/components/styles/hud-section.module.css',
  'src/features/hud/MobileHUD.module.css',
]
  .map((f) => '\n' + readFileSync(resolve(f), 'utf-8'))
  .join('');
const rule = (selector) => {
  const escaped = selector.replace(/[.#()]/g, '\\$&');
  const match = css.match(new RegExp(`\\n${escaped}\\s*\\{([^}]*)\\}`));
  expect(match).not.toBeNull();
  return match[1];
};

describe('desktop HUD layout', () => {
  // The camera settings gear sits 20px from the bottom-left and is 40px tall,
  // so a HUD with a full Active Jobs list must stop short of it.
  it('stops above the camera settings gear', () => {
    expect(rule('.hud')).toMatch(/max-height:\s*calc\(100vh - 100px\)/);
  });

  // The row spreads label and value apart, but once they fill it nothing else
  // keeps them from running together.
  it('keeps a gap between a row label and its value', () => {
    expect(rule(':where(.hud-row)')).toMatch(/gap:\s*\S+/);
  });

  // The expanded HUD covers the phone screen, so the star labels and the
  // camera toolbar would show through a translucent one.
  it('expanded mobile HUD is opaque', () => {
    expect(rule('.mobile-hud-expanded')).toMatch(
      /background-color:\s*var\(--bg-panel\)/
    );
  });
});
