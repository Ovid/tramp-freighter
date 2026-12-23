import { describe, it, expect } from 'vitest';
import { readFileSync } from 'fs';
import { resolve } from 'path';

/**
 * Camera controls must use the game's mono font, and sit above the HUD panel.
 */
describe('Camera controls CSS', () => {
  const css = readFileSync(
    resolve('src/features/navigation/CameraControls.module.css'),
    'utf-8'
  );
  const variablesCss = readFileSync(resolve('css/variables.css'), 'utf-8');

  it('should use mono font-family on settings action buttons', () => {
    const actionBtnBlock = css.match(/\.settings-action-btn\s*\{[^}]*\}/s)?.[0];
    expect(actionBtnBlock).toBeDefined();
    expect(actionBtnBlock).toMatch(/font-family/);
  });

  it('should use mono font-family on camera toggle button', () => {
    const toggleBlock = css.match(/\.camera-controls-toggle\s*\{[^}]*\}/s)?.[0];
    expect(toggleBlock).toBeDefined();
    expect(toggleBlock).toMatch(/font-family/);
  });

  it('should have camera controls z-index above the HUD', () => {
    const cameraBlock = css.match(/\.camera-controls\s*\{[^}]*\}/s)?.[0];
    expect(cameraBlock).toBeDefined();
    const zVar = cameraBlock.match(/z-index:\s*var\((--z-[\w-]+)\)/);
    expect(zVar).not.toBeNull();
    const zMatch = variablesCss.match(new RegExp(`${zVar[1]}:\\s*(\\d+)`));
    expect(zMatch).not.toBeNull();
    const hudMatch = variablesCss.match(/--z-hud:\s*(\d+)/);
    expect(hudMatch).not.toBeNull();
    expect(Number(zMatch[1])).toBeGreaterThan(Number(hudMatch[1]));
  });

  // French labels ("Rotation des étoiles") are longer than English ones, so
  // a label must keep apart from its control and wrap rather than push it
  it('keeps a settings label apart from its control, and lets it wrap', () => {
    const toggleCss = readFileSync(
      resolve('src/components/styles/toggle.module.css'),
      'utf-8'
    );
    const row = toggleCss.match(/:where\(\.toggle-row\)\s*\{[^}]*\}/s)?.[0];
    expect(row).toMatch(/\bgap:/);
    const label = toggleCss.match(/:where\(\.toggle-label\)\s*\{[^}]*\}/s)?.[0];
    expect(label).toMatch(/min-width:\s*0/);
  });
});
