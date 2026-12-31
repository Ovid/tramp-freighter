import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import messages from '../../src/i18n/locales/en/index.js';

// With two panels on screen, screen reader and voice control users can only
// tell their close buttons apart by name.
describe('Close button names', () => {
  it('names each close button after what it closes', () => {
    const keys = readdirSync('src', { recursive: true })
      .filter((file) => String(file).endsWith('.jsx'))
      .map((file) => readFileSync(join('src', String(file)), 'utf8'))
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
