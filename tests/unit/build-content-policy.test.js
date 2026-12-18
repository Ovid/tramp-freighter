import { describe, expect, it } from 'vitest';

import viteConfig from '../../vite.config.js';

/**
 * The built page names the origins it loads from in a meta tag, so the policy
 * travels with the static files to whatever host serves them.
 */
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
});
