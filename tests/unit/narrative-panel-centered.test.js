import { describe, it, expect } from 'vitest';
import { readFileSync } from 'fs';
import { resolve } from 'path';

// The panel used to borrow its centring from variables.css's .centered-panel.
// Its module now holds the centring, and phones still get the full-screen
// rule.
describe('Narrative event panel position', () => {
  const css = readFileSync(
    resolve('src/features/narrative/NarrativeEventPanel.module.css'),
    'utf-8'
  );
  const panel = css.match(/\n\.panel\s*\{([^}]*)\}/)?.[1] ?? '';

  it('centres itself on desktop', () => {
    expect(panel).toMatch(/position:\s*absolute/);
    expect(panel).toMatch(/transform:\s*translate\(-50%,\s*-50%\)/);
  });

  it('goes full screen on phones', () => {
    expect(panel).toMatch(/composes:[^;]*fullscreen-mobile/);
  });
});
