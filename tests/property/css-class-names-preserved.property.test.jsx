import { describe, it, expect } from 'vitest';
import { render, screen, cleanup } from '@testing-library/react';
import * as fc from 'fast-check';
import { Button } from '../../src/components/Button.jsx';
import { Modal } from '../../src/components/Modal.jsx';

/**
 * Feature: react-migration, Property 30: CSS class names preserved
 * Validates: Requirements 10.1
 */

describe('Property: Button CSS class names preserved', () => {
  it('should use btn base class for all buttons', () => {
    fc.assert(
      fc.property(fc.string({ minLength: 1, maxLength: 20 }), (label) => {
        cleanup();

        render(<Button>{label}</Button>);

        expect(screen.getByRole('button').classList.contains('btn')).toBe(true);

        return true;
      }),
      { numRuns: 100 }
    );
  });
});

describe('Property: Modal CSS class names preserved', () => {
  it('should use correct class names for modal structure', () => {
    fc.assert(
      fc.property(fc.string({ minLength: 1, maxLength: 100 }), (content) => {
        cleanup();

        render(
          <Modal isOpen={true} onClose={() => {}} title="Test Modal">
            {content}
          </Modal>
        );

        const overlay = document.body.querySelector('.modal-overlay');
        expect(overlay).not.toBeNull();

        const dialog = document.body.querySelector('.modal-dialog');
        expect(dialog).not.toBeNull();

        const modalContent = document.body.querySelector('.modal-content');
        expect(modalContent).not.toBeNull();

        return true;
      }),
      { numRuns: 100 }
    );
  });
});
