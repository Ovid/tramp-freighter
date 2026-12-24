import { describe, it, expect } from 'vitest';
import fs from 'fs';
import path from 'path';

describe('Dialogue panel mobile open animation', () => {
  it('does not animate transform on mobile, where the panel is full screen', () => {
    // The mobile panel is pinned at top-left with transform: none, and a
    // keyframe transform overrides that while it runs, so the desktop
    // centring translate would shove the panel half off screen.
    const css = fs.readFileSync(
      path.resolve('src/features/dialogue/DialoguePanel.module.css'),
      'utf-8'
    );

    const mobileRule = css.match(
      /@media\s*\(max-width:\s*600px\)\s*\{[\s\S]*?\.panel\s*\{[^}]*animation-name:\s*([\w-]+)/
    );
    expect(mobileRule).not.toBeNull();

    const keyframes = css.match(
      new RegExp(`@keyframes\\s+${mobileRule[1]}\\s*\\{([\\s\\S]*?)\\n\\}`)
    );
    expect(keyframes).not.toBeNull();
    expect(keyframes[1]).not.toContain('transform');
  });
});
