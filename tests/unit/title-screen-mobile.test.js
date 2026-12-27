import { describe, it, expect } from 'vitest';
import { readFileSync } from 'fs';
import { resolve } from 'path';

describe('Title screen mobile styles', () => {
  const css = readFileSync(
    resolve('src/features/title-screen/TitleScreen.module.css'),
    'utf-8'
  );

  it('should have a mobile media query for .menu-content', () => {
    expect(css).toMatch(
      /@media\s*\(max-width:\s*600px\)[^]*\.menu-content\s*\{[^}]*min-width:\s*0/s
    );
  });

  it('should reduce .menu-title font-size on mobile', () => {
    expect(css).toMatch(
      /@media\s*\(max-width:\s*600px\)[^]*\.menu-title\s*\{[^}]*font-size:\s*var\(--font-size-title\)/s
    );
  });

  // The body hides overflow, so nothing else can bring the Sound button up
  it('scrolls a menu taller than the screen from its top, over still art', () => {
    const rule = (selector) =>
      css.match(new RegExp(`\n${selector} \\{[^}]*\\}`))?.[0];
    expect(rule('\\.title-screen')).toMatch(/overflow-y:\s*auto/);
    // Centring with it would put the top out of scroll reach
    expect(rule('\\.title-screen')).not.toMatch(/align-items:\s*center/);
    expect(rule('\\.menu-content')).toMatch(/margin-block:\s*auto/);
    expect(rule('\\.title-screen-art')).toMatch(/position:\s*fixed/);
  });
});
