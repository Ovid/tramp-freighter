import { describe, it, expect } from 'vitest';
import { readFileSync } from 'fs';
import { resolve } from 'path';

// Every other panel pins its × to the top-right corner (.close-btn). The
// shared Modal rendered its × as a flex row of its own under the title.
describe('Modal close button placement', () => {
  // The dialog rule is shared with other dialogs; the × and header are the
  // Modal component's own
  const css = [
    'src/components/styles/modal.module.css',
    'src/components/Modal.module.css',
  ]
    .map((f) => readFileSync(resolve(f), 'utf-8'))
    .join('\n');
  const rule = (selector) => {
    const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const match = css.match(new RegExp(`(^|\\n)${escaped}\\s*\\{([^}]*)\\}`));
    return match ? match[2] : '';
  };

  it('pins the × to the dialog top-right like .close-btn', () => {
    expect(rule(':where(.modal-dialog)')).toMatch(/position:\s*relative/);
    const close = rule('.modal-close');
    expect(close).toMatch(/position:\s*absolute/);
    expect(close).toMatch(/top:\s*var\(--close-button-top\)/);
    expect(close).toMatch(/right:\s*var\(--close-button-right\)/);
  });

  it('centers the title like the other panel headings', () => {
    expect(rule('.modal-header')).toMatch(/justify-content:\s*center/);
  });

  // "Achievements & Stats" ran underneath the pinned ×
  it('keeps long titles clear of the ×', () => {
    expect(rule('.modal-header')).toMatch(
      /padding-inline:\s*calc\(\s*var\(--close-button-size\)/
    );
  });
});
