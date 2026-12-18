import { existsSync, statSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { aliases } from '../shared-config.js';

// Resolves an import the way Vite does, for tests that check how src files
// depend on each other.

const EXTENSIONS = ['', '.js', '.jsx'];

// Vite matches a string alias only when the import equals it or continues
// with a slash, so '@' does not swallow '@game/...' or '@testing-library/...'.
// Vite reads a leading / as the project root first, and as a filesystem path
// only when the root holds no such file
function basePaths(target, fromFile) {
  if (target.startsWith('/')) return [join(process.cwd(), target), target];
  if (target.startsWith('.')) return [resolve(dirname(fromFile), target)];
  const alias = aliases.find(
    ({ find }) => target === find || target.startsWith(`${find}/`)
  );
  return alias ? [alias.replacement + target.slice(alias.find.length)] : null;
}

export function resolveTarget(target, fromFile) {
  const bases = basePaths(target, fromFile);
  if (bases === null) return { kind: 'package' };
  const file = bases
    .flatMap((base) => EXTENSIONS.map((ext) => base + ext))
    .find((f) => existsSync(f) && statSync(f).isFile());
  if (!file) return { kind: 'missing' };
  const path = relative(process.cwd(), file);
  return path.startsWith('src/')
    ? { kind: 'internal', path }
    : { kind: 'other' };
}
