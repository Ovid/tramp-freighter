import { describe, it, expect } from 'vitest';
import { readFileSync } from 'fs';
import { resolve } from 'path';

/**
 * A long list of accepted jobs would overflow the viewport, so the panel
 * constrains its height and shows a scrollbar.
 */
describe('HUD scrollbar', () => {
  const hudCss = readFileSync(
    resolve('src/features/hud/HUD.module.css'),
    'utf-8'
  );
  const baseCss = readFileSync(resolve('css/base.css'), 'utf-8');

  it('should constrain #game-hud height to the viewport', () => {
    expect(hudCss).toMatch(/\.hud\s*\{[^}]*max-height/);
  });

  it('should enable vertical scrolling on #game-hud', () => {
    expect(hudCss).toMatch(/\.hud\s*\{[^}]*overflow-y:\s*auto/);
  });

  it('should style scrollbars globally to match the game theme', () => {
    expect(baseCss).toMatch(/::-webkit-scrollbar\s*\{/);
    expect(baseCss).toMatch(/::-webkit-scrollbar-thumb\s*\{/);
  });
});
