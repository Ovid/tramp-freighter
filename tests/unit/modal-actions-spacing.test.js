import { describe, it, expect } from 'vitest';
import { readFileSync } from 'fs';
import { resolve } from 'path';

// Confirm dialogs and the Job Complete notice put their buttons straight
// after the message, so without a gap its last line sits flush on them.
describe('modal action buttons', () => {
  it('keep a gap from the content above them', () => {
    const css = readFileSync(
      resolve('src/components/styles/modal.module.css'),
      'utf-8'
    );
    const rule = css.match(/\n:where\(\.modal-actions\)\s*\{([^}]*)\}/);
    expect(rule).not.toBeNull();
    expect(rule[1]).toMatch(/margin-top:\s*\S+/);
  });
});
