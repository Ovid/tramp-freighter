import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { aliases } from '../../shared-config.js';

// tsc reads jsconfig.json, knip reads knip.json and Vite reads
// shared-config.js; none of them can read another's aliases.

/** @param {string} file @returns {Record<string, string>} */
function fromPaths(file) {
  const json = JSON.parse(readFileSync(file, 'utf8'));
  const paths = json.compilerOptions?.paths ?? json.paths;
  return Object.fromEntries(
    Object.entries(paths).map(([key, [target]]) => [
      key.replace(/\/\*$/, ''),
      path.normalize(target.replace(/\/\*$/, '')),
    ])
  );
}

const vite = Object.fromEntries(
  aliases.map(({ find, replacement }) => [
    find,
    path.relative(process.cwd(), replacement),
  ])
);

describe('path aliases', () => {
  it('jsconfig.json declares the aliases Vite uses', () => {
    expect(fromPaths('jsconfig.json')).toEqual(vite);
  });

  it('knip.json declares the aliases Vite uses', () => {
    expect(fromPaths('knip.json')).toEqual(vite);
  });
});
