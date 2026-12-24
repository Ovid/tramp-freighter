import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import * as fc from 'fast-check';
import { Button } from '../../src/components/Button.jsx';

/**
 * Validates: docs/plans/2026-12-04-css-modules-design.md#shared-button-contract
 */

describe('Property: Button disabled state', () => {
  it('should prevent onClick when disabled', () => {
    fc.assert(
      fc.property(fc.string({ minLength: 1, maxLength: 20 }), (buttonText) => {
        cleanup();

        let clickCount = 0;
        const handleClick = () => {
          clickCount++;
        };

        render(
          <Button onClick={handleClick} disabled={true}>
            {buttonText}
          </Button>
        );

        const button = screen.getByRole('button');

        expect(button.disabled).toBe(true);

        fireEvent.click(button);

        expect(clickCount).toBe(0);

        return true;
      }),
      { numRuns: 100 }
    );
  });

  it('should allow onClick when not disabled', () => {
    fc.assert(
      fc.property(fc.string({ minLength: 1, maxLength: 20 }), (buttonText) => {
        cleanup();

        let clickCount = 0;
        const handleClick = () => {
          clickCount++;
        };

        render(
          <Button onClick={handleClick} disabled={false}>
            {buttonText}
          </Button>
        );

        const button = screen.getByRole('button');

        expect(button.disabled).toBe(false);

        fireEvent.click(button);

        expect(clickCount).toBe(1);

        return true;
      }),
      { numRuns: 100 }
    );
  });
});

describe('Property: Button type attribute', () => {
  it('should set correct type attribute for all types', () => {
    fc.assert(
      fc.property(
        fc.constantFrom('button', 'submit', 'reset'),
        (buttonType) => {
          cleanup();

          render(<Button type={buttonType}>Test</Button>);

          const button = screen.getByRole('button');
          expect(button.type).toBe(buttonType);

          return true;
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should default to button type when not specified', () => {
    fc.assert(
      fc.property(fc.string({ minLength: 1, maxLength: 20 }), (buttonText) => {
        cleanup();

        render(<Button>{buttonText}</Button>);

        const button = screen.getByRole('button');
        expect(button.type).toBe('button');

        return true;
      }),
      { numRuns: 100 }
    );
  });
});

describe('Property: Button rest props spreading', () => {
  it('should spread additional props to button element', () => {
    fc.assert(
      fc.property(
        fc.string({ minLength: 1, maxLength: 20 }),
        fc.string({ minLength: 1, maxLength: 50 }),
        (ariaLabel, dataTestId) => {
          cleanup();

          render(
            <Button aria-label={ariaLabel} data-testid={dataTestId}>
              Test
            </Button>
          );

          const button = screen.getByRole('button');

          expect(button.getAttribute('aria-label')).toBe(ariaLabel);

          expect(button.getAttribute('data-testid')).toBe(dataTestId);

          return true;
        }
      ),
      { numRuns: 100 }
    );
  });
});

describe('Property: Button children rendering', () => {
  it('should render text children correctly', () => {
    fc.assert(
      fc.property(fc.string({ minLength: 1, maxLength: 100 }), (buttonText) => {
        cleanup();

        render(<Button>{buttonText}</Button>);

        const button = screen.getByRole('button');
        expect(button.textContent).toBe(buttonText);

        return true;
      }),
      { numRuns: 100 }
    );
  });

  it('should render complex children correctly', () => {
    fc.assert(
      fc.property(
        fc.string({ minLength: 1, maxLength: 50 }),
        fc.string({ minLength: 1, maxLength: 50 }),
        (text1, text2) => {
          cleanup();

          render(
            <Button>
              <span>{text1}</span>
              <span>{text2}</span>
            </Button>
          );

          const button = screen.getByRole('button');
          expect(button.textContent).toBe(text1 + text2);

          return true;
        }
      ),
      { numRuns: 100 }
    );
  });
});

describe('Property: Button onClick event', () => {
  it('should call onClick with valid event object', () => {
    fc.assert(
      fc.property(fc.string({ minLength: 1, maxLength: 20 }), (buttonText) => {
        cleanup();

        let receivedEvent = null;
        const handleClick = (event) => {
          receivedEvent = event;
        };

        render(<Button onClick={handleClick}>{buttonText}</Button>);

        const button = screen.getByRole('button');
        fireEvent.click(button);

        expect(receivedEvent).not.toBeNull();

        expect(receivedEvent.type).toBe('click');
        expect(receivedEvent.target).toBe(button);

        return true;
      }),
      { numRuns: 100 }
    );
  });
});
