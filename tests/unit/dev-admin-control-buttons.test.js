import { describe, it, expect } from 'vitest';
import { readFileSync } from 'fs';
import { resolve } from 'path';

// A descendant rule would also reach the CustomSelect trigger inside each
// control and give it Dev Admin's padding and red hover (ADR 0011: no module
// styles another component's markup)
const css = readFileSync(
  resolve('src/features/dev-admin/DevAdminPanel.module.css'),
  'utf-8'
);

describe('Dev Admin control buttons', () => {
  it('styles only its own buttons, not ones nested in child components', () => {
    expect(css).not.toMatch(/\.dev-admin-control\s+button/);
    expect(css).toMatch(/\.dev-admin-control\s*>\s*button\s*\{/);
  });
});
