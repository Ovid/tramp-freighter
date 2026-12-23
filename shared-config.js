/**
 * @fileoverview Build settings that Vite and Vitest must agree on: path
 * aliases, CSS Modules naming, and the version injected into the app.
 */

import { execSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import path from 'path';

// Major.minor come from package.json and are bumped by hand for releases.
// The patch is the git commit count, so it rises on every commit without
// anyone remembering to bump it. A shallow clone undercounts it.
function appVersion() {
  const { version } = JSON.parse(readFileSync('package.json', 'utf8'));
  const [major, minor] = version.split('.');
  return `${major}.${minor}.${commitCount()}`;
}

// Without git (a ZIP export, a container without .git, a "dubious ownership"
// refusal) the build must still run; a cosmetic version is not worth failing
// it over.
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
 * CSS Modules config shared by Vite and Vitest: CSS keeps kebab-case class
 * names, JS reads them as camelCase keys (styles.statusItem). Kebab-case
 * keys stay too, because helpers build names like `tier-${x}` and look
 * them up as styles[name].
 */
export const css = {
  modules: { localsConvention: 'camelCase' },
};

/**
 * Shared configuration for Vite and Vitest.
 * Centralizes path aliases to avoid duplication between build and test configs.
 */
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
