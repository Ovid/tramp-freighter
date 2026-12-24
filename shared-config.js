/**
 * @fileoverview Build settings that Vite and Vitest must agree on: path
 * aliases, CSS Modules naming, and the version injected into the app.
 */

import { execSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import path from 'path';

// Releases bump major.minor by hand in package.json; the patch is the commit
// count, so it rises by itself. A shallow clone undercounts it.
function appVersion() {
  const { version } = JSON.parse(readFileSync('package.json', 'utf8'));
  const [major, minor] = version.split('.');
  return `${major}.${minor}.${commitCount()}`;
}

// The build must still run without git: a ZIP export, a container without
// .git, or a "dubious ownership" refusal.
function commitCount() {
  try {
    return execSync('git rev-list --count HEAD', {
      stdio: ['ignore', 'pipe', 'ignore'],
    })
      .toString()
      .trim();
  } catch {
    return '0';
  }
}

export const define = {
  __APP_VERSION__: JSON.stringify(appVersion()),
};

/**
 * JS reads kebab-case class names as camelCase keys (styles.statusItem). The
 * kebab-case keys stay too, for code that builds names like `tier-${x}`.
 */
export const css = {
  modules: { localsConvention: 'camelCase' },
};

export const aliases = [
  { find: '@', replacement: path.resolve(process.cwd(), './src') },
  {
    find: '@components',
    replacement: path.resolve(process.cwd(), './src/components'),
  },
  {
    find: '@features',
    replacement: path.resolve(process.cwd(), './src/features'),
  },
  { find: '@hooks', replacement: path.resolve(process.cwd(), './src/hooks') },
  {
    find: '@context',
    replacement: path.resolve(process.cwd(), './src/context'),
  },
  { find: '@game', replacement: path.resolve(process.cwd(), './src/game') },
  { find: '@i18n', replacement: path.resolve(process.cwd(), './src/i18n') },
  {
    find: '@assets',
    replacement: path.resolve(process.cwd(), './src/assets'),
  },
  { find: '@css', replacement: path.resolve(process.cwd(), './css') },
];
