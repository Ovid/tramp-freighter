import { describe, it, expect } from 'vitest';
import { readFileSync } from 'fs';
import { resolve } from 'path';

// #upgrades-panel { width: 800px } outranks the class-only .panel-base mobile
// rule, so on a phone the Upgrades panel ran off-screen with its × out of
// reach. Cargo Manifest (700px) had the same problem.
describe('.panel-base station panels on mobile', () => {
  const css = readFileSync(resolve('css/variables.css'), 'utf-8');

  it('names the id-sized station panels in the full-width mobile rule', () => {
    const rule = css.match(
      /@media \(max-width: 600px\) \{\s*([^{]*\.panel-base[^{]*)\{([^}]*)\}/
    );
    expect(rule).not.toBeNull();
    expect(rule[2]).toMatch(/width:\s*100%/);
    expect(rule[1]).toContain('#upgrades-panel');
    expect(rule[1]).toContain('#cargo-manifest-panel');
  });
});
