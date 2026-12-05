import { describe, it, expect } from 'vitest';
import { readFileSync } from 'fs';
import { resolve } from 'path';

// The toast is centred with translateX(-50%); a keyframe that animates
// transform replaces it, so every frame must keep the horizontal shift.
describe('Achievement toast centring CSS', () => {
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
});
