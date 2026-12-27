import { describe, it, expect } from 'vitest';
import { readFileSync } from 'fs';
import { resolve } from 'path';

describe('Title screen mobile styles', () => {
  const css = readFileSync(
    resolve('src/features/title-screen/TitleScreen.module.css'),
    'utf-8'
  );
  const jsx = readFileSync(
    resolve('src/features/title-screen/TitleScreen.jsx'),
    'utf-8'
  );
  const rule = (selector) =>
    css.match(new RegExp(`\n${selector} \\{[^}]*\\}`))?.[0];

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
  it('scrolls a menu taller than the screen from its top', () => {
    expect(rule('\\.menu-scroller')).toMatch(/overflow-y:\s*auto/);
    // Centring with it would put the top out of scroll reach
    expect(rule('\\.menu-scroller')).not.toMatch(/align-items:\s*center/);
    expect(rule('\\.menu-content')).toMatch(/margin-block:\s*auto/);
  });

  // Art inside the scroller either scrolls away or covers the scrollbar
  it('keeps the art out of the scroller, under it', () => {
    expect(rule('\\.title-screen')).not.toMatch(/overflow/);
    expect(rule('\\.title-screen-art')).toMatch(/position:\s*absolute/);
    // Without a position it would be painted under the art
    expect(rule('\\.menu-scroller')).toMatch(/position:\s*absolute/);
    expect(jsx).toMatch(
      /className=\{styles\.titleScreenArt\}\s*\/>\s*<div className=\{styles\.menuScroller\}>/
    );
  });
});
