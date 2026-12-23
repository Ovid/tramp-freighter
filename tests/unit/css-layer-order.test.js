import { readFileSync, readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

// Shared module rules have zero specificity and load before base.css, so an
// unlayered `*` reset would tie with them and win on source order.
describe('universal reset', () => {
  it('sits in the base layer', () => {
    expect(readFileSync('css/base.css', 'utf8')).toMatch(
      /@layer base\s*\{\s*\*\s*\{/
    );
  });
});

// panel.module.css says why it must win
const DOUBLED = '.fullscreen-mobile.fullscreen-mobile {';

describe('shared style modules', () => {
  const dir = 'src/components/styles/';
  it.each(readdirSync(dir))('%s wraps its classes in :where()', (file) => {
    const bare = readFileSync(dir + file, 'utf8')
      .split('\n')
      .map((line) => line.trim())
      .filter((line) => line.startsWith('.') && line !== DOUBLED);
    expect(bare).toEqual([]);
  });
});
