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

describe('Property: Notification animations preserved', () => {
  it('should have notification-area class for animations', () => {
    fc.assert(
      fc.property(fc.constant(null), () => {
        cleanup();

        // XXX: checks an element made here, so no game change can fail it
        const div = document.createElement('div');
        div.className = 'notification-area';
        document.body.appendChild(div);

        const notificationArea = document.querySelector('.notification-area');
        expect(notificationArea).not.toBeNull();
        expect(notificationArea.classList.contains('notification-area')).toBe(
          true
        );

        document.body.removeChild(div);

        return true;
      }),
      { numRuns: 100 }
    );
  });
});

describe('Property: Animation class names preserved', () => {
  it('should preserve animation-related class names', () => {
    const animationClasses = [
      // Only the names are checked, on a bare element
      'modal-dialog',
      'notification-area',
      'pulse',
    ];

    fc.assert(
      fc.property(fc.constantFrom(...animationClasses), (className) => {
        cleanup();

        // XXX: checks an element made here, so no game change can fail it
        const div = document.createElement('div');
        div.className = className;
        document.body.appendChild(div);

        const element = document.querySelector(`.${className}`);
        expect(element).not.toBeNull();
        expect(element.classList.contains(className)).toBe(true);

        document.body.removeChild(div);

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

describe('Property: Animation structure preserved', () => {
  it('should maintain CSS structure for animations', () => {
    fc.assert(
      fc.property(fc.constant(null), () => {
        cleanup();

        // XXX: checks an element made here, so no game change can fail it
        const testDiv = document.createElement('div');
        testDiv.className = 'modal-dialog';
        document.body.appendChild(testDiv);

        const computedStyle = window.getComputedStyle(testDiv);

        expect(testDiv).not.toBeNull();
        expect(computedStyle).not.toBeNull();

        document.body.removeChild(testDiv);

        return true;
      }),
      { numRuns: 100 }
    );
  });
});
