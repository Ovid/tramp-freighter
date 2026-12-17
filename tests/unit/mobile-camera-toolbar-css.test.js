import { describe, it, expect } from 'vitest';
import { readFileSync } from 'fs';
import { resolve } from 'path';

describe('Mobile camera toolbar CSS', () => {
  // Find the CSS file containing toolbar styles
  const possiblePaths = [
    'src/features/navigation/MobileCameraToolbar.module.css',
  ];
  const cssPath = possiblePaths.find((p) => {
    try {
      return readFileSync(resolve(p), 'utf-8').includes(
        '.mobile-camera-toolbar'
      );
    } catch {
      return false;
    }
  });

  it('should define .mobile-camera-toolbar', () => {
    expect(cssPath).toBeDefined();
    const css = readFileSync(resolve(cssPath), 'utf-8');
    expect(css).toMatch(/\.mobile-camera-toolbar\s*\{/);
  });

  it('should use z-index variable for toolbar', () => {
    const css = readFileSync(resolve(cssPath), 'utf-8');
    expect(css).toContain('var(--z-camera-toolbar)');
  });

  it('should use safe-bottom for toolbar padding', () => {
    const css = readFileSync(resolve(cssPath), 'utf-8');
    expect(css).toContain('--safe-bottom');
  });

  it('should define 44px minimum touch targets for buttons', () => {
    const css = readFileSync(resolve(cssPath), 'utf-8');
    expect(css).toMatch(/\.mobile-toolbar-btn\s*\{[^}]*min-width:\s*44px/s);
    expect(css).toMatch(/\.mobile-toolbar-btn\s*\{[^}]*min-height:\s*44px/s);
  });

  // Four 44px buttons and a 220px Find came to 454px, wider than a 375px
  // phone, so the zoom-out and settings buttons hung off both edges
  it('fits a 375px screen: the toolbar is capped and Find gives way', () => {
    const css = readFileSync(resolve(cssPath), 'utf-8');
    const bar = css.match(/\.mobile-camera-toolbar\s*\{[^}]*\}/s)?.[0];
    expect(bar).toMatch(/max-width:\s*100vw/);
    const find = css.match(/\.mobile-toolbar-find\s*\{[^}]*\}/s)?.[0];
    expect(find).toMatch(/min-width:\s*0/);
    expect(find).not.toMatch(/(^|[^-])width:\s*220px/);
  });

  // The French toggle labels made the settings popover 418px wide, so on a
  // 375px phone its left edge was cut off; labels now wrap inside the screen
  it('keeps the settings popover inside the screen', () => {
    const css = readFileSync(resolve(cssPath), 'utf-8');
    const pop = css.match(/\.mobile-toolbar-popover\s*\{[^}]*\}/s)?.[0];
    expect(pop).toMatch(/max-width:\s*calc\(100vw/);
    const toggle = css.match(/\.mobile-toolbar-toggle\s*\{[^}]*\}/s)?.[0];
    expect(toggle).not.toMatch(/white-space:\s*nowrap/);
  });
});
