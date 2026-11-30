import { describe, it, expect } from 'vitest';
import { readFileSync } from 'fs';
import { resolve } from 'path';

// "Arrive at Delta Pavonis" wraps to two lines, and a fixed 50px height
// with no padding pressed the text against the button's top and bottom.
const css = readFileSync(resolve('src/features/endgame/endgame.css'), 'utf-8');

describe('endgame buttons grow with their label', () => {
  it('uses a minimum height, not a fixed one', () => {
    const rule = css.match(/\n\.endgame-panel \.btn\s*\{([^}]*)\}/);
    expect(rule).not.toBeNull();
    expect(rule[1]).toMatch(/min-height:\s*50px;/);
    expect(rule[1]).toMatch(/height:\s*auto;/);
    expect(rule[1]).not.toMatch(/(^|[^-])height:\s*50px;/);
  });
});
