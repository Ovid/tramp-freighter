import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import { Modal, ConfirmModal } from '../../src/components/Modal.jsx';
import { clickAt, doubleTap } from '../react-test-utils.jsx';

describe('Modal Component', () => {
  beforeEach(() => {
    cleanup();
  });

  it('should show modal with correct message', () => {
    const message =
      'Starting a new game will overwrite your existing save. Continue?';

    render(
      <Modal isOpen={true} onClose={() => {}} title="Confirm">
        <p className="modal-message">{message}</p>
      </Modal>
    );

    const modalOverlay = document.querySelector('.modal-overlay');
    const modalMessage = screen.getByText(message);

    expect(modalOverlay).toBeInTheDocument();
    expect(modalMessage).toBeInTheDocument();
  });

  it('marks its overlay for the click-outside and Escape guards', () => {
    render(
      <Modal isOpen={true} onClose={() => {}} title="T">
        x
      </Modal>
    );
    expect(document.querySelector('[data-modal-overlay]')).not.toBeNull();
  });

  it('should call onClose when overlay is clicked', () => {
    let closeCalled = false;

    render(
      <Modal
        isOpen={true}
        onClose={() => {
          closeCalled = true;
        }}
        title="Test"
      >
        <p>Test message</p>
      </Modal>
    );

    const modalOverlay = document.querySelector('.modal-overlay');
    fireEvent.click(modalOverlay);

    expect(closeCalled).toBe(true);
  });

  // Double-clicking Dock opens the modal under the pointer between the clicks
  it('ignores the second click of a double-click on the overlay', () => {
    const onClose = vi.fn();
    render(
      <Modal isOpen={true} onClose={onClose} title="T">
        x
      </Modal>
    );

    clickAt(document.body);
    clickAt(document.querySelector('[data-modal-overlay]'), { after: 100 });

    expect(onClose).not.toHaveBeenCalled();
  });

  // Closing one of several queued notices puts the next under the pointer
  it('ignores the second click of a double-click on the close button', () => {
    const onClose = vi.fn();
    render(
      <Modal isOpen={true} onClose={onClose} title="T">
        x
      </Modal>
    );
    const close = screen.getByRole('button', { name: /close modal/i });

    doubleTap(() => close);

    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('should not call onClose when modal content is clicked', () => {
    let closeCalled = false;

    render(
      <Modal
        isOpen={true}
        onClose={() => {
          closeCalled = true;
        }}
        title="Test"
      >
        <p data-testid="modal-content">Test message</p>
      </Modal>
    );

    const modalContent = screen.getByTestId('modal-content');
    fireEvent.click(modalContent);

    expect(closeCalled).toBe(false);
  });

  it('should hide modal when isOpen is false', () => {
    render(
      <Modal isOpen={false} onClose={() => {}} title="Test">
        <p>Test message</p>
      </Modal>
    );

    const modalOverlay = document.querySelector('.modal-overlay');
    expect(modalOverlay).not.toBeInTheDocument();
  });

  it('should call onClose when escape key is pressed', () => {
    let closeCalled = false;

    render(
      <Modal
        isOpen={true}
        onClose={() => {
          closeCalled = true;
        }}
        title="Test"
      >
        <p>Test message</p>
      </Modal>
    );

    fireEvent.keyDown(document, { key: 'Escape' });

    expect(closeCalled).toBe(true);
  });

  it('closes only the top modal on Escape when modals stack', () => {
    const closeBottom = vi.fn();
    const closeTop = vi.fn();
    render(
      <>
        <Modal isOpen={true} onClose={closeBottom} title="Bottom">
          <button>b</button>
        </Modal>
        <Modal isOpen={true} onClose={closeTop} title="Top">
          <button>t</button>
        </Modal>
      </>
    );

    fireEvent.keyDown(document, { key: 'Escape' });

    expect(closeTop).toHaveBeenCalledTimes(1);
    expect(closeBottom).not.toHaveBeenCalled();
  });

  // Closing removes the overlay that tells a panel underneath to stand down,
  // so a listener that ran next would close the panel (or undock) as well
  it('keeps the Escape it closes on from later listeners', () => {
    const later = vi.fn();
    render(
      <Modal isOpen={true} onClose={() => {}} title="T">
        x
      </Modal>
    );
    document.addEventListener('keydown', later);

    fireEvent.keyDown(document, { key: 'Escape' });
    fireEvent.keyDown(document, { key: 'a' });
    document.removeEventListener('keydown', later);

    expect(later.mock.calls.map(([event]) => event.key)).toEqual(['a']);
  });

  // A held Escape would otherwise close each modal that opens under it
  it('ignores a held Escape repeating', () => {
    const onClose = vi.fn();
    render(
      <Modal isOpen={true} onClose={onClose} title="T">
        x
      </Modal>
    );

    fireEvent.keyDown(document, { key: 'Escape', repeat: true });

    expect(onClose).not.toHaveBeenCalled();
  });

  it('should prevent body scroll when modal is open', () => {
    const { unmount } = render(
      <Modal isOpen={true} onClose={() => {}} title="Test">
        <p>Test message</p>
      </Modal>
    );

    expect(document.body.style.overflow).toBe('hidden');

    unmount();

    expect(document.body.style.overflow).toBe('');
  });

  it('should show close button even when no title is provided', () => {
    render(
      <Modal isOpen={true} onClose={() => {}} showCloseButton={true}>
        <p>Content without title</p>
      </Modal>
    );

    const closeButton = screen.getByRole('button', { name: /close modal/i });
    expect(closeButton).toBeInTheDocument();
  });

  it('should use unique modal-title IDs when multiple modals render', () => {
    render(
      <>
        <Modal isOpen={true} onClose={() => {}} title="First Modal">
          <p>First</p>
        </Modal>
        <Modal isOpen={true} onClose={() => {}} title="Second Modal">
          <p>Second</p>
        </Modal>
      </>
    );

    const dialogs = document.querySelectorAll('[role="dialog"]');
    expect(dialogs.length).toBe(2);
    const labelledByIds = [...dialogs].map((d) =>
      d.getAttribute('aria-labelledby')
    );
    expect(labelledByIds[0]).toBeTruthy();
    expect(labelledByIds[1]).toBeTruthy();
    expect(labelledByIds[0]).not.toBe(labelledByIds[1]);
  });
});

describe('ConfirmModal Component', () => {
  beforeEach(() => {
    cleanup();
  });

  it('should call onConfirm when confirm button is clicked', () => {
    let confirmCalled = false;
    let cancelCalled = false;

    render(
      <ConfirmModal
        isOpen={true}
        onConfirm={() => {
          confirmCalled = true;
        }}
        onCancel={() => {
          cancelCalled = true;
        }}
        message="Test message"
      />
    );

    const confirmButton = screen.getByText('OK');
    fireEvent.click(confirmButton);

    expect(confirmCalled).toBe(true);
    expect(cancelCalled).toBe(false);
  });

  it('should call onCancel when cancel button is clicked', () => {
    let confirmCalled = false;
    let cancelCalled = false;

    render(
      <ConfirmModal
        isOpen={true}
        onConfirm={() => {
          confirmCalled = true;
        }}
        onCancel={() => {
          cancelCalled = true;
        }}
        message="Test message"
      />
    );

    const cancelButton = screen.getByText('Cancel');
    fireEvent.click(cancelButton);

    expect(cancelCalled).toBe(true);
    expect(confirmCalled).toBe(false);
  });

  it('should display custom button text', () => {
    render(
      <ConfirmModal
        isOpen={true}
        onConfirm={() => {}}
        onCancel={() => {}}
        message="Test message"
        confirmText="Yes"
        cancelText="No"
      />
    );

    expect(screen.getByText('Yes')).toBeInTheDocument();
    expect(screen.getByText('No')).toBeInTheDocument();
  });

  it('should display message text', () => {
    const message = 'Are you sure you want to proceed?';

    render(
      <ConfirmModal
        isOpen={true}
        onConfirm={() => {}}
        onCancel={() => {}}
        message={message}
      />
    );

    expect(screen.getByText(message)).toBeInTheDocument();
  });

  it('should call onCancel when escape key is pressed', () => {
    let cancelCalled = false;

    render(
      <ConfirmModal
        isOpen={true}
        onConfirm={() => {}}
        onCancel={() => {
          cancelCalled = true;
        }}
        message="Test message"
      />
    );

    fireEvent.keyDown(document, { key: 'Escape' });

    expect(cancelCalled).toBe(true);
  });
  // Pins the focus behaviour Modal gets from useFocusTrap
  it('focuses the first control, wraps Tab, and restores focus on close', () => {
    const { rerender } = render(
      <>
        <button>Opener</button>
        <Modal isOpen={false} onClose={() => {}} title="T">
          <button>Last</button>
        </Modal>
      </>
    );
    const opener = screen.getByText('Opener');
    opener.focus();

    rerender(
      <>
        <button>Opener</button>
        <Modal isOpen={true} onClose={() => {}} title="T">
          <button>Last</button>
        </Modal>
      </>
    );
    const close = screen.getByLabelText('Close modal');
    const last = screen.getByText('Last');
    expect(close).toHaveFocus();

    last.focus();
    fireEvent.keyDown(last, { key: 'Tab' });
    expect(close).toHaveFocus();

    rerender(
      <>
        <button>Opener</button>
        <Modal isOpen={false} onClose={() => {}} title="T">
          <button>Last</button>
        </Modal>
      </>
    );
    expect(opener).toHaveFocus();
  });
});
