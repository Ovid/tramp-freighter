import { describe, it, expect } from 'vitest';
import { readFileSync, readdirSync } from 'fs';
import { join } from 'path';

// Panels unmount when closed, so a `visible` class was always on and the
// `display: none` it undid never applied. Rules hung off `.visible` looked
// conditional but weren't, and an element rendered without it vanished.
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
