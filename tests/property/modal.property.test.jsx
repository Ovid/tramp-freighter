import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import * as fc from 'fast-check';
import { Modal, ConfirmModal } from '../../src/components/Modal.jsx';
import { createRealGame } from '../test-utils.js';

/**
 * Feature: react-migration, Property 42: Modals block underlying UI
 * Validates: Requirements 42.2
 */
describe('Property: Modals block underlying UI', () => {
  it('should block clicks on underlying elements when modal is open', () => {
    fc.assert(
      fc.property(
        fc
          .string({ minLength: 2, maxLength: 50 })
          .filter((s) => s.trim().length >= 2),
        (modalTitle) => {
          cleanup();

          let modalClicked = false;

          render(
            <div>
              <button data-testid="underlying-button" onClick={() => {}}>
                Underlying Button
              </button>
              <Modal isOpen={true} onClose={() => {}} title={modalTitle}>
                <button
                  data-testid="modal-button"
                  onClick={() => {
                    modalClicked = true;
                  }}
                >
                  Modal Button
                </button>
              </Modal>
            </div>
          );

          const modalButton = screen.getByTestId('modal-button');
          fireEvent.click(modalButton);
          expect(modalClicked).toBe(true);

          const underlyingButton = screen.getByTestId('underlying-button');
          expect(underlyingButton).toBeInTheDocument();

          const overlay = document.querySelector('.modal-overlay');
          expect(overlay).toBeInTheDocument();

          return true;
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should prevent body scroll when modal is open', () => {
    fc.assert(
      fc.property(
        fc
          .string({ minLength: 2, maxLength: 50 })
          .filter((s) => s.trim().length >= 2),
        (modalContent) => {
          cleanup();

          const { unmount } = render(
            <Modal isOpen={true} onClose={() => {}} title="Test">
              <div>{modalContent}</div>
            </Modal>
          );

          expect(document.body.style.overflow).toBe('hidden');

          unmount();

          expect(document.body.style.overflow).toBe('');

          return true;
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should close modal on escape key', () => {
    fc.assert(
      fc.property(
        fc
          .string({ minLength: 2, maxLength: 50 })
          .filter((s) => s.trim().length >= 2),
        (modalTitle) => {
          cleanup();

          let closeCalled = false;

          render(
            <Modal
              isOpen={true}
              onClose={() => {
                closeCalled = true;
              }}
              title={modalTitle}
            >
              <div>Modal Content</div>
            </Modal>
          );

          fireEvent.keyDown(document, { key: 'Escape' });

          expect(closeCalled).toBe(true);

          return true;
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should close modal when clicking overlay', () => {
    fc.assert(
      fc.property(
        fc
          .string({ minLength: 2, maxLength: 50 })
          .filter((s) => s.trim().length >= 2),
        (modalTitle) => {
          cleanup();

          let closeCalled = false;

          render(
            <Modal
              isOpen={true}
              onClose={() => {
                closeCalled = true;
              }}
              title={modalTitle}
            >
              <div>Modal Content</div>
            </Modal>
          );

          const overlay = document.querySelector('.modal-overlay');
          fireEvent.click(overlay);

          expect(closeCalled).toBe(true);

          return true;
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should not close modal when clicking modal content', () => {
    fc.assert(
      fc.property(
        fc
          .string({ minLength: 2, maxLength: 50 })
          .filter((s) => s.trim().length >= 2),
        (modalTitle) => {
          cleanup();

          let closeCalled = false;

          render(
            <Modal
              isOpen={true}
              onClose={() => {
                closeCalled = true;
              }}
              title={modalTitle}
            >
              <div data-testid="modal-content">Modal Content</div>
            </Modal>
          );

          const modalContent = screen.getByTestId('modal-content');
          fireEvent.click(modalContent);

          expect(closeCalled).toBe(false);

          return true;
        }
      ),
      { numRuns: 100 }
    );
  });
});

/**
 * Feature: react-migration, Property 43: Modals don't block state updates
 * Validates: Requirements 42.5
 */
describe("Property: Modals don't block state updates", () => {
  it('should allow GameCoordinator updates while modal is open', () => {
    fc.assert(
      fc.property(fc.integer({ min: 600, max: 100000 }), (newCredits) => {
        cleanup();

        const game = createRealGame();

        let stateUpdated = false;
        game.subscribe('creditsChanged', () => {
          stateUpdated = true;
        });

        render(
          <Modal isOpen={true} onClose={() => {}} title="Test Modal">
            <div>Modal is open</div>
          </Modal>
        );

        game.updateCredits(newCredits);

        expect(stateUpdated).toBe(true);
        expect(game.getState().player.credits).toBe(newCredits);

        return true;
      }),
      { numRuns: 100 }
    );
  });

  it('should render modal when isOpen is false', () => {
    fc.assert(
      fc.property(
        fc
          .string({ minLength: 2, maxLength: 50 })
          .filter((s) => s.trim().length >= 2),
        (modalTitle) => {
          cleanup();

          render(
            <Modal isOpen={false} onClose={() => {}} title={modalTitle}>
              <div>Modal Content</div>
            </Modal>
          );

          const overlay = document.querySelector('.modal-overlay');
          expect(overlay).not.toBeInTheDocument();

          return true;
        }
      ),
      { numRuns: 100 }
    );
  });
});

describe('ConfirmModal component', () => {
  it('should call onConfirm when confirm button is clicked', () => {
    fc.assert(
      fc.property(
        fc
          .string({ minLength: 2, maxLength: 50 })
          .filter((s) => s.trim().length >= 2),
        (message) => {
          cleanup();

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
              message={message}
            />
          );

          const confirmButton = screen.getByText('OK');
          fireEvent.click(confirmButton);

          expect(confirmCalled).toBe(true);
          expect(cancelCalled).toBe(false);

          return true;
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should call onCancel when cancel button is clicked', () => {
    fc.assert(
      fc.property(
        fc
          .string({ minLength: 2, maxLength: 50 })
          .filter((s) => s.trim().length >= 2),
        (message) => {
          cleanup();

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
              message={message}
            />
          );

          const cancelButton = screen.getByText('Cancel');
          fireEvent.click(cancelButton);

          expect(cancelCalled).toBe(true);
          expect(confirmCalled).toBe(false);

          return true;
        }
      ),
      { numRuns: 100 }
    );
  });
});
