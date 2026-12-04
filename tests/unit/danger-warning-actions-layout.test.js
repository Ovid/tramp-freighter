import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

// Proceed and Cancel Jump stacked on desktop, where they fit side by side.
// Phones keep the column, with full-width buttons.
const css = readFileSync(
  'src/features/danger/DangerWarningDialog.module.css',
  'utf8'
);
const phone = css.split('@media (max-width: 600px)')[1] ?? '';

describe('Jump Warning action buttons', () => {
  it('sit in a row on desktop', () => {
    expect(css).toMatch(/\.warning-actions\s*\{[^}]*flex-direction:\s*row;/);
  });

  it('stack on phones', () => {
    expect(phone).toMatch(
      /\.warning-actions\s*\{[^}]*flex-direction:\s*column;/
    );
  });
});
