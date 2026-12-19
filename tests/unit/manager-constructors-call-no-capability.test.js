import { describe, it, expect } from 'vitest';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

// The coordinator builds managers in one pass, and a capability may name a
// manager built later. So a constructor may store capabilities but never
// call one; work that needs them goes in start(), which the coordinator calls
// once every manager exists.

const DIR = 'src/game/state/managers';

/** The constructor's body, by brace matching from `constructor(` */
function constructorBody(text) {
  const at = text.search(/^ {2}constructor\(/m);
  if (at < 0) return '';
  const open = text.indexOf('{', text.indexOf(')', at));
  let depth = 0;
  for (let i = open; i < text.length; i++) {
    if (text[i] === '{') depth++;
    if (text[i] === '}') depth--;
    if (depth === 0) return text.slice(open, i + 1);
  }
  return text.slice(open);
}

const CALL = /\bcapabilities\s*(?:\.\s*\w+|\[[^\]]+\])\s*\(/;

describe('manager constructors', () => {
  const files = readdirSync(DIR).filter((f) => f.endsWith('.js'));

  it.each(files)('%s calls no capability in its constructor', (file) => {
    const body = constructorBody(readFileSync(join(DIR, file), 'utf8'));
    expect(body).not.toMatch(CALL);
  });

  it('the pattern sees direct and stored capability calls', () => {
    expect('{ capabilities.subscribe(x); }').toMatch(CALL);
    expect('{ this.capabilities.getState(); }').toMatch(CALL);
    expect('{ this.starData = capabilities.starData; }').not.toMatch(CALL);
  });
});
