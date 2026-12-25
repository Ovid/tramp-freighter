/**
 * @fileoverview The Vite plugin that serves the code viewer's data as the
 * module virtual:code-map. The measuring itself is in code-map.js.
 */

import { execSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { buildCodeMap } from './code-map.js';

const MODULE_ID = 'virtual:code-map';
// Rollup's convention: the \0 keeps other plugins off a module with no file
const RESOLVED_ID = `\0${MODULE_ID}`;

// A build without git links to main instead
function currentCommit(root) {
  try {
    return execSync('git rev-parse HEAD', {
      cwd: root,
      stdio: ['ignore', 'pipe', 'ignore'],
    })
      .toString()
      .trim();
  } catch {
    return null;
  }
}

/**
 * @param {object} [options]
 * @param {string} [options.root]
 * @param {Record<string, string | undefined>} [options.env] -
 *   CODE_MAP_COVERAGE=1 vouches that the coverage report belongs to this code.
 *   For a build, only `make all` and `make deploy` set it, right after running
 *   the tests: nothing in the report itself tells a fresh one from a stale or
 *   partial one. `make dev` sets it for any report, as only a developer sees it.
 *   Loading the module then throws if the report is missing.
 * @returns {import('vite').Plugin}
 */
export function codeMap({ root = process.cwd(), env = process.env } = {}) {
  return {
    name: 'code-map',
    resolveId: (id) => (id === MODULE_ID ? RESOLVED_ID : null),
    load(id) {
      if (id !== RESOLVED_ID) return null;
      const coverage =
        env.CODE_MAP_COVERAGE === '1'
          ? JSON.parse(
              readFileSync(join(root, 'coverage/coverage-final.json'), 'utf8')
            )
          : null;
      const map = buildCodeMap({ root, coverage, commit: currentCommit(root) });
      return `export default ${JSON.stringify(map)};`;
    },
  };
}
