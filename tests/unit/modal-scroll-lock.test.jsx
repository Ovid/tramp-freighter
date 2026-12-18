import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render } from '@testing-library/react';

import { Modal } from '@components/Modal.jsx';

/** @param {{a: boolean, b: boolean}} open */
function Two({ a, b }) {
  return (
    <>
      <Modal isOpen={a} onClose={() => {}} title="A">
        a
      </Modal>
      <Modal isOpen={b} onClose={() => {}} title="B">
        b
      </Modal>
    </>
  );
}

describe('Modal body scroll lock', () => {
  afterEach(() => {
    cleanup();
    document.body.style.overflow = '';
  });

  it('keeps the page locked until the last of two modals closes', () => {
    const { rerender } = render(<Two a b />);
    expect(document.body.style.overflow).toBe('hidden');

    rerender(<Two a={false} b />);
    expect(document.body.style.overflow).toBe('hidden');

    rerender(<Two a={false} b={false} />);
    expect(document.body.style.overflow).toBe('');
  });

  it('unlocks whichever order the modals close in', () => {
    const { rerender } = render(<Two a b />);

    rerender(<Two a b={false} />);
    expect(document.body.style.overflow).toBe('hidden');

    rerender(<Two a={false} b={false} />);
    expect(document.body.style.overflow).toBe('');
  });

  it('unlocks when open modals are unmounted together', () => {
    const { unmount } = render(<Two a b />);
    unmount();
    expect(document.body.style.overflow).toBe('');
  });

  it('locks again after every modal has closed and one reopens', () => {
    const { rerender } = render(<Two a={false} b={false} />);
    rerender(<Two a b={false} />);
    expect(document.body.style.overflow).toBe('hidden');
    rerender(<Two a={false} b={false} />);
    expect(document.body.style.overflow).toBe('');
  });
});
