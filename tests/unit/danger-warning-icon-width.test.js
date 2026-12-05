import { describe, it, expect } from 'vitest';
import { readFileSync } from 'fs';
import { resolve } from 'path';

// The emoji icons were boxed at 20px, but their font grows to 25px on
// phones, so each icon spilled 5px past its box toward the text.
const css = readFileSync(
  resolve('src/features/danger/DangerWarningDialog.module.css'),
  'utf-8'
);

describe('Jump Warning icons fit their box at any font size', () => {
  it.each(['factor-icon', 'rec-icon'])(
    '%s width scales with its font',
    (cls) => {
      const rule = css.match(new RegExp(`\\.${cls}\\s*\\{([^}]*)\\}`));
      expect(rule).not.toBeNull();
      expect(rule[1]).toMatch(/width:\s*[\d.]+em;/);
      expect(rule[1]).toMatch(/flex-shrink:\s*0;/);
    }
  );
});
