import { describe, it, expect } from 'vitest';
import { readFileSync } from 'fs';
import { resolve } from 'path';

// The gauge text shares a row with its label, so "150 / 150" on an Extended
// Tank could break across two lines
describe('HUD gauge text CSS', () => {
  const css = readFileSync(
    resolve('src/features/hud/ShipStatus.module.css'),
    'utf-8'
  );

  it('keeps the gauge text on one line', () => {
    expect(css).toMatch(/\.condition-text\s*\{[^}]*white-space:\s*nowrap/);
  });
});
