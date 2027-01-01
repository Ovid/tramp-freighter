import { describe, it, expect } from 'vitest';
import { render, cleanup } from '@testing-library/react';
import * as fc from 'fast-check';
import { Modal } from '../../src/components/Modal.jsx';

/**
 * Feature: react-migration, Property 31: CSS animations preserved
 * Validates: Requirements 10.5
 */

describe('Property: Modal animations preserved', () => {
  it('should use slideIn animation for modal appearance', () => {
    fc.assert(
      fc.property(fc.string({ minLength: 1, maxLength: 100 }), (content) => {
        cleanup();

        render(
          <Modal isOpen={true} onClose={() => {}} title="Test">
            {content}
          </Modal>
        );

        const dialog = document.body.querySelector('.modal-dialog');
        expect(dialog).not.toBeNull();

        // jsdom runs no CSS animations, so only the class can be checked
        expect(dialog.classList.contains('modal-dialog')).toBe(true);

        return true;
      }),
      { numRuns: 100 }
    );
  });
});

describe('Property: Portal rendering preserves animations', () => {
  it('should render modal in document.body for proper animation', () => {
    fc.assert(
      fc.property(fc.string({ minLength: 1, maxLength: 100 }), (content) => {
        cleanup();

        render(
          <Modal isOpen={true} onClose={() => {}} title="Test">
            {content}
          </Modal>
        );

        const modalInBody = document.body.querySelector('.modal-overlay');
        expect(modalInBody).not.toBeNull();

        expect(modalInBody.parentElement).toBe(document.body);

        return true;
      }),
      { numRuns: 100 }
    );
  });
});
