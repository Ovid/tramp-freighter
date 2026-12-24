import { describe, it, expect } from 'vitest';
import { readFileSync, readdirSync } from 'fs';
import { join } from 'path';

function cssFiles(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return cssFiles(path);
    return entry.name.endsWith('.css') ? [path] : [];
  });
}

// A grid column of minmax(400px, 1fr) never shrinks below 400px, so a card
// runs off the right edge of a phone. A fixed minimum is written
// min(400px, 100%), so it gives way to a narrower container.
describe('grid columns fit a phone', () => {
  it('caps every fixed minmax() minimum at its container', () => {
    const fixed = [...cssFiles('src'), ...cssFiles('css')].flatMap((file) =>
      [...readFileSync(file, 'utf-8').matchAll(/minmax\(\s*\d+px/g)].map(
        () => file
      )
    );
    expect(fixed).toEqual([]);
  });

  // A long French upgrade name with its price is wider than a phone's card, so
  // the price moves under the name instead of leaving the card
  it('lets an upgrade card header wrap its price under its name', () => {
    const css = readFileSync(
      'src/features/upgrades/UpgradesPanel.module.css',
      'utf-8'
    );
    const header = css.match(/\.upgrade-header\s*\{[^}]*\}/s)?.[0];
    expect(header).toMatch(/flex-wrap:\s*wrap/);
  });
});
