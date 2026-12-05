import { describe, it, expect } from 'vitest';
import { readFileSync } from 'fs';
import { resolve } from 'path';

// Before CSS Modules this box borrowed its red panel and normal-size text from
// the Inspection panel's stylesheet; the module must keep that look on its own.
describe('Mechanical Failure insufficient funds CSS', () => {
  const css = readFileSync(
    resolve('src/features/danger/MechanicalFailurePanel.module.css'),
    'utf-8'
  );
  const rule = (name) =>
    css.match(new RegExp(`\\.${name}\\s*\\{([^}]*)\\}`))?.[1] ?? '';

  it('draws the warning as a red box', () => {
    const box = rule('insufficient-funds');
    expect(box).toMatch(/padding:\s*6px/);
    expect(box).toMatch(/background-color:\s*rgba\(255, 0, 0, 0\.2\)/);
    expect(box).toMatch(/border-radius:\s*3px/);
  });

  it('keeps the warning text at normal size', () => {
    expect(rule('error-text')).toMatch(
      /font-size:\s*var\(--font-size-normal\)/
    );
  });
});
