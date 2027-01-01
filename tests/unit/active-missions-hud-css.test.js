import { describe, it, expect } from 'vitest';
import { readFileSync } from 'fs';
import { resolve } from 'path';

// The abandon button and mission items must not show default browser styles
describe('ActiveMissions HUD CSS', () => {
  const css = readFileSync(
    resolve('src/features/hud/ActiveMissions.module.css'),
    'utf-8'
  );
  const jsx = readFileSync(
    resolve('src/features/hud/ActiveMissions.jsx'),
    'utf-8'
  );

  it('should use h2 heading for proper hierarchy within nav landmark', () => {
    expect(jsx).toContain('<h2>');
    expect(jsx).not.toMatch(/<h[3-6]>/);
  });

  it('styles the Abandon button as a dangerous one, in the game font', () => {
    const [, rule] = css.match(/^\.mission-abandon-btn \{([^}]*)\}/m);
    expect(rule).toMatch(/^\s*color: var\(--color-danger\);/m);
    expect(rule).toMatch(/^\s*border: .*var\(--border-danger\);/m);
    expect(rule).toMatch(/font-family: var\(--font-family-mono\);/);
    expect(rule).toMatch(/cursor: pointer;/);
  });
});
