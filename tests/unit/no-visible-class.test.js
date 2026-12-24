import { describe, it, expect } from 'vitest';
import { readFileSync, readdirSync } from 'fs';
import { join } from 'path';

// Panels unmount when closed, so a `visible` class is always on: rules hung
// off it look conditional but aren't, and an element without it vanishes.
const sources = readdirSync('src', { recursive: true })
  .map((f) => join('src', String(f)))
  .filter((f) => f.endsWith('.module.css') || f.endsWith('.jsx'));

describe('no always-on visible class', () => {
  it.each(sources)('%s', (file) => {
    const text = readFileSync(file, 'utf-8');
    const pattern = file.endsWith('.css')
      ? /\.visible\b/
      : /[sS]tyles\.visible\b/;
    expect(text).not.toMatch(pattern);
  });
});
