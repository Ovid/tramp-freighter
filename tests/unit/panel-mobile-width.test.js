import { describe, it, expect } from 'vitest';
import { readFileSync, readdirSync } from 'fs';
import { join } from 'path';

// A panel's own tablet width, set by id, beats the shared full-width phone
// rule and leaves a strip of starmap beside the panel.
const stylesheets = [
  ...readdirSync('src', { recursive: true })
    .map((f) => join('src', String(f)))
    .filter((f) => f.endsWith('.module.css')),
].filter((f) => f.endsWith('.css'));
const tabletSized = stylesheets.flatMap((file) => {
  const css = readFileSync(file, 'utf-8');
  const tablet = css.split('@media (max-width: 900px)')[1] ?? '';
  const match = tablet.match(/^\s*\{\s*([#.][\w-]+)\s*\{[^}]*width:\s*90vw;/);
  return match ? [[file, match[1], css]] : [];
});

describe('panels sized 90vw on tablets are full-width on phones', () => {
  it('finds the tablet-sized panels', () => {
    expect(tabletSized.length).toBeGreaterThan(0);
  });

  it.each(tabletSized)('%s %s', (file, selector, css) => {
    const phone = css.split('@media (max-width: 600px)')[1];
    expect(phone).toBeDefined();
    const escaped = selector.replace(/[.#-]/g, '\\$&');
    expect(phone).toMatch(
      new RegExp(
        `${escaped}\\s*\\{[^}]*width:\\s*100%;[^}]*max-width:\\s*none;`
      )
    );
  });
});
