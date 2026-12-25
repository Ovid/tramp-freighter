import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import ts from 'typescript';
import { describe, expect, it } from 'vitest';
import { resolveTarget } from '../module-paths.js';

// A module in an import cycle can be read before it has finished loading, so
// a top-level use of an import can fail, depending on load order.

/**
 * Cycles in `graph`, each as the files on it. Empty only when there are none,
 * though tangled cycles may be reported as one.
 *
 * @param {Map<string, string[]>} graph - File to the files it imports
 * @returns {string[][]}
 */
function findCycles(graph) {
  const done = new Set();
  const path = [];
  const cycles = [];
  const visit = (file) => {
    const at = path.indexOf(file);
    if (at !== -1) {
      cycles.push(path.slice(at));
      return;
    }
    if (done.has(file)) return;
    path.push(file);
    for (const next of graph.get(file) ?? []) visit(next);
    path.pop();
    done.add(file);
  };
  for (const file of graph.keys()) visit(file);
  return cycles;
}

/** Each src file and the src files it imports */
function importGraph() {
  const files = readdirSync('src', { recursive: true })
    .map((f) => join('src', String(f)))
    .filter((f) => /\.jsx?$/.test(f));
  return new Map(
    files.map((file) => [
      file,
      ts
        .preProcessFile(readFileSync(file, 'utf8'), true, true)
        .importedFiles.map(({ fileName }) => resolveTarget(fileName, file))
        .filter((target) => target.kind === 'internal')
        .map((target) => target.path),
    ])
  );
}

describe('import cycles', () => {
  it('finds a cycle, so the lock below can fail', () => {
    const graph = new Map([
      ['a', ['b']],
      ['b', ['c']],
      ['c', ['a']],
      ['d', ['a']],
    ]);
    expect(findCycles(graph)).toEqual([['a', 'b', 'c']]);
  });

  it('src has none', () => {
    expect(
      findCycles(importGraph()).map((cycle) => cycle.join(' → ')),
      'Move the shared code to a module both sides can import'
    ).toEqual([]);
  });

  // preProcessFile does not see a JSDoc import() type, so the graph above
  // misses a manager that names the coordinator that imports it
  it('no manager names the coordinator, even in a type', () => {
    const dir = 'src/game/state/managers';
    const naming = readdirSync(dir).filter((f) =>
      readFileSync(join(dir, f), 'utf8').includes('game-coordinator')
    );
    expect(naming).toEqual([]);
  });
});
