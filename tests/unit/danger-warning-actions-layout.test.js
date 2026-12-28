import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

// Proceed and Cancel Jump fit side by side on desktop; phones keep a column
// of full-width buttons.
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

  // Focusing Cancel on a fatal jump scrolls to it unless it is in view already,
  // which hides the line that says the ship won't survive
  it('stay in view however far the dialog scrolls', () => {
    expect(css).toMatch(
      /\.warning-actions\s*\{[^}]*position:\s*sticky;[^}]*bottom:\s*0;/
    );
  });
});
