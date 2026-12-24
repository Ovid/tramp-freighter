import { describe, it, expect } from 'vitest';
import fs from 'fs';
import path from 'path';

describe('End credits cast row alignment', () => {
  it('centres cast rows so text sits beside the portrait thumbnail', () => {
    // Baseline alignment lines text up with an <img>'s bottom edge, so the
    // name and role would hang off the bottom of the thumbnail
    const css = fs.readFileSync(
      path.resolve('src/features/endgame/EndCredits.module.css'),
      'utf-8'
    );

    const rule = css.match(/\.credits-cast-row\s*\{([^}]*)\}/);
    expect(rule).not.toBeNull();
    expect(rule[1]).toMatch(/align-items:\s*center/);
  });

  // French roles ("Capitaine de cargo à la retraite") are longer than the
  // column, so a role wraps under itself instead of running off the edge
  it('lets a long role wrap rather than overflow the column', () => {
    const css = fs.readFileSync(
      path.resolve('src/features/endgame/EndCredits.module.css'),
      'utf-8'
    );

    const role = css.match(/\.credits-cast-role\s*\{([^}]*)\}/);
    expect(role).not.toBeNull();
    expect(role[1]).not.toMatch(/white-space:\s*nowrap/);
    expect(role[1]).toMatch(/min-width:\s*0/);
  });
});
