import { describe, it, expect } from 'vitest';
import { readFileSync } from 'fs';
import { resolve } from 'path';

// The gauge text is centred with left: 50%, which leaves it only half the
// bar's width, so "150 / 150" on an Extended Tank wraps out of the bar
describe('HUD gauge text CSS', () => {
  const css = readFileSync(
    resolve('src/features/hud/ShipStatus.module.css'),
    'utf-8'
  );

  it('keeps the gauge text on one line', () => {
    expect(css).toMatch(/\.condition-text\s*\{[^}]*white-space:\s*nowrap/);
  });
});
