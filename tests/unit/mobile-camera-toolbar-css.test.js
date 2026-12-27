import { describe, it, expect } from 'vitest';
import { readFileSync } from 'fs';
import { resolve } from 'path';

describe('Mobile camera toolbar CSS', () => {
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

  // Four 44px buttons and a 220px Find are wider than a 375px phone, so
  // without a cap the outer buttons hang off both edges
  it('fits a 375px screen: the toolbar is capped and Find gives way', () => {
    const css = readFileSync(resolve(cssPath), 'utf-8');
    const bar = css.match(/\.mobile-camera-toolbar\s*\{[^}]*\}/s)?.[0];
    expect(bar).toMatch(/max-width:\s*100vw/);
    const find = css.match(/\.mobile-toolbar-find\s*\{[^}]*\}/s)?.[0];
    expect(find).toMatch(/min-width:\s*0/);
    expect(find).not.toMatch(/(^|[^-])width:\s*220px/);
  });

  // The popover is anchored on the right, so a label too long for the screen must
  // wrap or the left edge is cut off
  it('keeps the settings popover inside the screen', () => {
    const css = readFileSync(resolve(cssPath), 'utf-8');
    const pop = css.match(/\.mobile-toolbar-popover\s*\{[^}]*\}/s)?.[0];
    expect(pop).toMatch(/max-width:\s*calc\(100vw/);
    const toggle = css.match(/\.mobile-toolbar-toggle\s*\{[^}]*\}/s)?.[0];
    expect(toggle).not.toMatch(/white-space:\s*nowrap/);
  });

  // The language list opens below the popover's last item, where the toolbar
  // leaves room for three languages
  it('scrolls the settings popover to reach every language', () => {
    const css = readFileSync(resolve(cssPath), 'utf-8');
    const pop = css.match(/\.mobile-toolbar-popover\s*\{[^}]*\}/s)?.[0];
    expect(pop).toMatch(/max-height:\s*calc\(\s*100dvh - /);
    expect(pop).toMatch(/overflow-y:\s*auto/);
  });
});
