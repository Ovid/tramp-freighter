import { describe, it, expect } from 'vitest';
import { useRef, useState } from 'react';
import { render, fireEvent } from '@testing-library/react';
import { useFocusTrap } from '../../src/hooks/useFocusTrap';

function Dialog() {
  const ref = useRef(null);
  useFocusTrap(ref);
  return (
    <div ref={ref}>
      <button>Inside</button>
    </div>
  );
}

// The opener removes itself when it opens the dialog, as SystemPanel's Jump
// button does when DangerWarningDialog's Proceed closes the panel.
function Harness() {
  const [open, setOpen] = useState(false);
  return (
    <main id="main-content" tabIndex={-1}>
      {!open && <button onClick={() => setOpen(true)}>Opener</button>}
      {open && <Dialog />}
      {open && <button onClick={() => setOpen(false)}>Close</button>}
    </main>
  );
}

describe('useFocusTrap', () => {
  it('falls back to #main-content when the element to restore is gone', () => {
    const { getByText } = render(<Harness />);
    const opener = getByText('Opener');
    opener.focus();
    fireEvent.click(opener);
    fireEvent.click(getByText('Close'));
    expect(document.activeElement.id).toBe('main-content');
  });
});

// NarrativeEventPanel focuses its text (tabIndex -1, so not in the tab
// order) when an event chains. Nothing tabbable precedes it in the dialog,
// so an unhandled Shift+Tab would leave for the HUD behind the overlay.
function TextFirstDialog() {
  const ref = useRef(null);
  useFocusTrap(ref);
  return (
    <div ref={ref}>
      <div tabIndex={-1}>Story text</div>
      <button>First</button>
      <button>Last</button>
      <div tabIndex={-1}>Footnote</div>
    </div>
  );
}

describe('useFocusTrap with focus on an untabbable element', () => {
  it('wraps Shift+Tab to the last control when nothing tabbable precedes it', () => {
    const { getByText } = render(<TextFirstDialog />);
    getByText('Story text').focus();
    const notPrevented = fireEvent.keyDown(document, {
      key: 'Tab',
      shiftKey: true,
    });
    expect(notPrevented).toBe(false);
    expect(document.activeElement).toBe(getByText('Last'));
  });

  it('wraps Tab to the first control when nothing tabbable follows it', () => {
    const { getByText } = render(<TextFirstDialog />);
    getByText('Footnote').focus();
    const notPrevented = fireEvent.keyDown(document, { key: 'Tab' });
    expect(notPrevented).toBe(false);
    expect(document.activeElement).toBe(getByText('First'));
  });

  it('leaves Tab to the browser when a control follows the focus', () => {
    const { getByText } = render(<TextFirstDialog />);
    getByText('Story text').focus();
    expect(fireEvent.keyDown(document, { key: 'Tab' })).toBe(true);
  });
});
