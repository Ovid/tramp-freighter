import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import messages from '../../src/i18n/locales/en/index.js';

// With two panels on screen, screen reader and voice control users can only
// tell their close buttons apart by name.
describe('Close button names', () => {
  // The dev admin panel is for developers only
  const sources = readdirSync('src', { recursive: true })
    .map(String)
    .filter((file) => file.endsWith('.jsx') && !file.includes('dev-admin'))
    .map((file) => readFileSync(join('src', file), 'utf8'));

  it('names every button that shows only a cross', () => {
    const buttons = sources.flatMap(
      (source) =>
        source.match(
          /<button\b(?:(?!<button\b)[^])*?>\s*(?:×|&times;)\s*<\/button>/g
        ) ?? []
    );

    expect(buttons.length).toBeGreaterThan(1);
    expect(buttons.filter((tag) => !tag.includes('aria-label='))).toEqual([]);
  });

  it('names each close button after what it closes', () => {
    const keys = sources
      .flatMap((source) => [
        ...source.matchAll(/aria-label=\{t\(\s*'([\w.]*\.close(?:Label)?)'/g),
      ])
      .map(([, key]) => key);
    const names = [...new Set(keys)].map((key) => messages[key]);

    expect(names).toContain('Close trade panel');
    for (const name of names) expect(name).toMatch(/^Close \S/);
    expect(new Set(names).size).toBe(names.length);
  });
});
