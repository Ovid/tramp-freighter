import { describe, it, expect } from 'vitest';
import { readFileSync } from 'fs';
import { resolve } from 'path';

// dialogue.css loads after variables.css, so its 900px rule
// (width: 90vw; max-width: 500px) beat the consolidated mobile full-screen
// override and left the station panel and its × peeking out beside it.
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
