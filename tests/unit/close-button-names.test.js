import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

// With two panels on screen, screen reader and voice control users can only
// tell their close buttons apart by name.
describe('Close button names', () => {
  it('names each close button after what it closes', () => {
    const offenders = readdirSync('src', { recursive: true })
      .map((f) => join('src', String(f)))
      .filter((f) => f.endsWith('.jsx'))
      .filter((f) => readFileSync(f, 'utf8').includes('aria-label="Close"'));
    expect(offenders).toEqual([]);
  });
});
