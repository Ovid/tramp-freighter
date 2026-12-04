import { describe, it, expect } from 'vitest';
import { readFileSync } from 'fs';
import { resolve } from 'path';

// The station menu takes its phone layout from the shared full-screen rule
// and adds only the safe-area padding at the bottom
describe('Station menu mobile styles', () => {
  const station = readFileSync(
    resolve('src/features/station/StationMenu.module.css'),
    'utf-8'
  );
  const panel = readFileSync(
    resolve('src/components/styles/panel.module.css'),
    'utf-8'
  );
  const fullscreen = panel.match(
    /@media\s*\(max-width:\s*600px\)\s*\{[^}]*\.fullscreen-mobile\.fullscreen-mobile\s*\{([^}]*)\}/s
  );

  it('composes the full-screen rule', () => {
    expect(station).toMatch(
      /\.station-interface\s*\{[^}]*composes:[^;]*fullscreen-mobile/s
    );
  });

  it('is fixed full-screen below the mobile HUD on phones', () => {
    expect(fullscreen).not.toBeNull();
    expect(fullscreen[1]).toContain('position: fixed');
    expect(fullscreen[1]).toContain('width: 100%');
    expect(fullscreen[1]).toContain(
      'height: calc(100% - var(--mobile-hud-height, 0px))'
    );
  });

  it('keeps its last button clear of the home indicator', () => {
    expect(station).toMatch(
      /@media\s*\(max-width:\s*600px\)\s*\{\s*\.station-interface\s*\{[^}]*padding-bottom:\s*calc\(20px \+ var\(--safe-bottom/s
    );
  });
});
