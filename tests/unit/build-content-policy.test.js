import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

import viteConfig from '../../vite.config.js';

/**
 * The built page names the origins it loads from in a meta tag, so the policy
 * travels with the static files to whatever host serves them.
 */
// What the policy blocks in the build. The dev server applies no policy, so
// these work under `npm run dev` and fail only for players.
const BLOCKED_IN_BUILD = [
  /https?:\/\//, // another origin
  /url\(\s*['"]?\/\//, // another origin, scheme left out
  /\bdata:[a-z]+\/[a-z0-9+.-]+[;,]/i, // data: URL
  /\bblob:|createObjectURL/, // blob: URL
];
// A link the player follows is navigation, which the policy does not govern
const FOLLOWED_LINK = /href="https?:\/\/[^"]*"/;
// Nor does it govern a link the player downloads: checked by hand in Chrome
// on the built title screen's refused-save link, which downloaded
const DOWNLOADED_DATA_LINK = /href=\{`data:[^`]*`\}/;

function pageSources() {
  const files = readdirSync('src', { recursive: true })
    .map((f) => join('src', String(f)))
    .filter((f) => !f.startsWith(join('src', 'i18n', 'locales')));
  return [
    'index.html',
    ...files,
    ...readdirSync('css', { recursive: true }).map((f) =>
      join('css', String(f))
    ),
  ].filter((f) => /\.(html|js|jsx|css)$/.test(f));
}

function policyPlugin() {
  return viteConfig.plugins
    .flat()
    .find((p) => p && p.name === 'content-security-policy');
}

describe('built page origin policy', () => {
  it('applies to the build only, since the dev server injects inline code', () => {
    expect(policyPlugin()?.apply).toBe('build');
  });

  it('puts the policy first in the head, before any script or stylesheet', () => {
    const [tag] = policyPlugin().transformIndexHtml();
    expect(tag.tag).toBe('meta');
    expect(tag.injectTo).toBe('head-prepend');
    expect(tag.attrs['http-equiv']).toBe('Content-Security-Policy');
  });

  it('loads everything from the page origin and allows no plugins', () => {
    const [tag] = policyPlugin().transformIndexHtml();
    const directives = tag.attrs.content.split(';').map((d) => d.trim());
    expect(directives).toEqual(
      expect.arrayContaining([
        "default-src 'self'",
        "object-src 'none'",
        "base-uri 'self'",
      ])
    );
    expect(tag.attrs.content).not.toMatch(/unsafe-inline|unsafe-eval|\*/);
  });

  it('never inlines an asset as a data: URL, which the policy would block', () => {
    expect(viteConfig.build.assetsInlineLimit).toBe(0);
  });

  it('loads nothing in the game source that the policy would block', () => {
    const offenders = pageSources().flatMap((file) =>
      readFileSync(file, 'utf8')
        .split('\n')
        .map((line, i) => ({ line, at: `${file}:${i + 1}` }))
        .filter(({ line }) => {
          const loaded = file.endsWith('.jsx')
            ? line.replace(FOLLOWED_LINK, '').replace(DOWNLOADED_DATA_LINK, '')
            : line;
          return BLOCKED_IN_BUILD.some((pattern) => pattern.test(loaded));
        })
        .map(({ at }) => at)
    );
    expect(offenders).toEqual([]);
  });
});
