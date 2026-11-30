import { describe, it, expect } from 'vitest';
import { readFileSync, readdirSync } from 'fs';
import { resolve } from 'path';

// Panels go full-width on phones, but a panel's own tablet width (90vw,
// set by id) beat the shared phone rule, so encounter panels sat flush left
// with the starmap or System Info showing in a strip beside them.
const dir = resolve('css/panel');
const tabletSized = readdirSync(dir)
  .filter((f) => f.endsWith('.css'))
  .flatMap((file) => {
    const css = readFileSync(resolve(dir, file), 'utf-8');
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
