import { describe, it, expect } from 'vitest';
import { readFileSync } from 'fs';
import { resolve } from 'path';

// The 900px rule caps the panel's width, which on a phone would leave the
// station panel and its close button showing beside it.
describe('Dialogue panel on mobile', () => {
  const css = readFileSync(
    resolve('src/features/dialogue/DialoguePanel.module.css'),
    'utf-8'
  );

  it('goes full width at the 600px breakpoint, past the 900px cap', () => {
    const mobileBlocks = [
      ...css.matchAll(/@media \(max-width: 600px\) \{([^]*?)\n\}/g),
    ].map((m) => m[1]);
    const panelRule = mobileBlocks
      .map((b) => b.match(/\.panel\s*\{([^}]*)\}/))
      .find(Boolean);
    expect(panelRule).toBeTruthy();
    expect(panelRule[1]).toMatch(/width:\s*100%/);
    expect(panelRule[1]).toMatch(/max-width:\s*none/);
  });
});
