import { describe, it, expect } from 'vitest';
import { readFileSync } from 'fs';
import { resolve } from 'path';

// Panels go full-width on phones, but the Jump Warning's id-level 90vw (from
// the tablet rule) beat .panel-base, leaving a strip of System Info beside it.
const css = readFileSync(resolve('css/panel/danger-warning.css'), 'utf-8');

describe('Jump Warning on phones', () => {
  it('is full-width at 600px and below', () => {
    const phone = css.split('@media (max-width: 600px)')[1];
    expect(phone).toBeDefined();
    expect(phone).toMatch(/#danger-warning-dialog\s*\{[^}]*width:\s*100%;/);
  });
});
