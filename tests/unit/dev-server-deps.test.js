// @vitest-environment node
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, expect, it } from 'vitest';
import { optimizeDeps, resolveConfig } from 'vite';

// The dev server does this on its first page load. The build and the other
// tests never do, so a package it can't prepare would break only `npm run dev`
let cacheDir;

afterEach(() => rmSync(cacheDir, { recursive: true, force: true }));

it('prepares every dependency for the dev server from an empty cache', async () => {
  cacheDir = mkdtempSync(join(tmpdir(), 'vite-cache-'));
  const config = await resolveConfig(
    { cacheDir, logLevel: 'silent' },
    'serve',
    'development'
  );
  const { optimized } = await optimizeDeps(config, true);
  expect(Object.keys(optimized)).toContain('react');
}, 60_000);
