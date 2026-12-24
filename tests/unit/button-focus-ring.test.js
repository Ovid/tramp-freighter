import { describe, it, expect } from 'vitest';
import { readFileSync } from 'fs';
import { resolve } from 'path';

// Focus uses the game's primary color, not the browser's default blue ring
describe('Button focus ring styling', () => {
  const css = readFileSync(resolve('css/base.css'), 'utf-8');

  it('should override the default browser focus outline on buttons', () => {
    expect(css).toMatch(/button.*focus/s);
    expect(css).toMatch(/outline/);
  });
});
