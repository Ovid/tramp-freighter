import { describe, it, expect } from 'vitest';
import { readFileSync } from 'fs';
import { resolve } from 'path';

// Centred, the legend wraps upward on a window this narrow and slides behind
// the HUD, which hid its first entries. It must start past the HUD's edge.
describe('Region legend beside the HUD', () => {
  const css = readFileSync(
    resolve('src/features/navigation/RegionLegend.module.css'),
    'utf-8'
  );

  it('starts right of the HUD between the phone layout and 1000px', () => {
    const block = css.match(
      /@media \(min-width: 601px\) and \(max-width: 1000px\) \{([^]*?)\n\}/
    )?.[1];
    const rule = block?.match(/\.region-legend\s*\{([^}]*)\}/)?.[1];
    expect(rule).toMatch(/left:\s*calc\(var\(--hud-width, 320px\) \+ \d+px\)/);
    expect(rule).toMatch(/transform:\s*none/);
  });
});
