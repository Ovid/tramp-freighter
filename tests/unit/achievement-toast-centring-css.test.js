import { describe, it, expect } from 'vitest';
import { readFileSync } from 'fs';
import { resolve } from 'path';

// The toast is centred with translateX(-50%); a keyframe that animates
// transform replaces it, so every frame must keep the horizontal shift.
describe('Achievement toast CSS', () => {
  const css = readFileSync(
    resolve('src/features/achievements/AchievementToast.module.css'),
    'utf-8'
  );

  it.each(['toast-slide-in', 'toast-fade-out'])(
    '%s keeps the toast centred in every frame',
    (name) => {
      const body = css.match(
        new RegExp(`@keyframes ${name}\\s*\\{([\\s\\S]*?\\})\\s*\\}`)
      )?.[1];
      const transforms = [...(body ?? '').matchAll(/transform:\s*([^;]+);/g)];
      expect(transforms).toHaveLength(2);
      for (const [, value] of transforms) {
        expect(value).toMatch(/translate\(-50%,/);
      }
    }
  );

  // left: 50% leaves half the screen to shrink into, which on a phone broke
  // the Chinese title in the middle of a word
  it('takes the width of its text, up to the screen', () => {
    const toast = css.match(/\n\.achievement-toast\s*\{([^}]*)\}/)?.[1];
    expect(toast).toMatch(/\n\s*width:\s*max-content;/);
    expect(toast).toMatch(/max-width:\s*90%;/);
  });

  // The ending's screens are at --z-modal, and hid the toast for the last jump
  it('stays visible over a dialog', () => {
    const toast = css.match(/\n\.achievement-toast\s*\{([^}]*)\}/)?.[1];
    expect(toast).toMatch(/z-index:\s*var\(--z-notification\);/);
  });
});
