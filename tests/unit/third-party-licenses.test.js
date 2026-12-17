import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

/**
 * The deployed game bundles these packages, and their licences require the
 * notice to travel with it. Vite copies public/ into dist/.
 */

// Build-time only: react lists it as a dependency, but it is never bundled
const NOT_BUNDLED = ['loose-envify'];

const root = path.resolve(import.meta.dirname, '../..');
const read = (...parts) => readFileSync(path.join(root, ...parts), 'utf8');

/** Every package the game ships: its dependencies, and theirs */
function bundled(manifest, found = new Set()) {
  for (const name of Object.keys(manifest.dependencies ?? {})) {
    if (found.has(name) || NOT_BUNDLED.includes(name)) continue;
    found.add(name);
    bundled(JSON.parse(read('node_modules', name, 'package.json')), found);
  }
  return found;
}

describe('public/THIRD-PARTY-LICENSES.txt', () => {
  it.each([...bundled(JSON.parse(read('package.json')))])(
    'holds the licence of %s',
    (name) => {
      const file = readdirSync(path.join(root, 'node_modules', name)).find(
        (f) => /^licen[cs]e/i.test(f)
      );
      const notices = read('public', 'THIRD-PARTY-LICENSES.txt');
      expect(notices).toContain(`=== ${name} ===`);
      expect(notices).toContain(read('node_modules', name, file).trim());
    }
  );
});
