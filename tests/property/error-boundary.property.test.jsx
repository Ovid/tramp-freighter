import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, screen, cleanup } from '@testing-library/react';
import * as fc from 'fast-check';
import { ErrorBoundary } from '../../src/components/ErrorBoundary.jsx';

// The boundary tests throw on purpose
beforeEach(() => {
  vi.spyOn(console, 'error').mockImplementation(() => {});
});

afterEach(() => {
  vi.restoreAllMocks();
});

function ThrowError({ message }) {
  throw new Error(message);
}

function SuccessComponent({ text }) {
  return <div data-testid="success">{text}</div>;
}

/**
 * Feature: react-migration, Property 38: Error boundaries catch component errors
 * Validates: Requirements 36.1, 36.2, 36.3
 */
describe('Property: Error boundaries catch component errors', () => {
  it('should catch errors and display fallback UI', () => {
    fc.assert(
      fc.property(
        fc.string({ minLength: 1, maxLength: 100 }),
        (errorMessage) => {
          cleanup();

          const { container } = render(
            <ErrorBoundary>
              <ThrowError message={errorMessage} />
            </ErrorBoundary>
          );

          expect(screen.getByText('Something went wrong')).toBeInTheDocument();
          expect(screen.getByText('Reload Application')).toBeInTheDocument();

          const errorText = container.textContent;
          expect(errorText).toContain('Error:');

          return true;
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should render children when no error occurs', () => {
    fc.assert(
      fc.property(
        fc
          .string({ minLength: 2, maxLength: 100 })
          .filter((s) => s.trim().length >= 2),
        (successText) => {
          cleanup();

          render(
            <ErrorBoundary>
              <SuccessComponent text={successText} />
            </ErrorBoundary>
          );

          const successElement = screen.getByTestId('success');
          expect(successElement).toBeInTheDocument();
          expect(successElement.textContent).toBe(successText);

          expect(
            screen.queryByText('Something went wrong')
          ).not.toBeInTheDocument();

          return true;
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should log error details when catching errors', () => {
    fc.assert(
      fc.property(
        fc.string({ minLength: 1, maxLength: 100 }),
        (errorMessage) => {
          cleanup();

          const errorLogs = [];
          console.error.mockImplementation((...args) => {
            errorLogs.push(args);
          });

          render(
            <ErrorBoundary>
              <ThrowError message={errorMessage} />
            </ErrorBoundary>
          );

          expect(errorLogs.length).toBeGreaterThan(0);

          // React logs every error a boundary catches, so the boundary itself
          // does not
          const loggedErrors = errorLogs
            .flat()
            .filter((arg) => arg instanceof Error);
          expect(loggedErrors.map((e) => e.message)).toContain(errorMessage);

          console.error.mockImplementation(() => {});

          return true;
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should isolate errors to the boundary scope', () => {
    fc.assert(
      fc.property(
        fc.tuple(
          fc.string({ minLength: 1, maxLength: 50 }),
          fc
            .string({ minLength: 2, maxLength: 50 })
            .filter((s) => s.trim().length >= 2)
        ),
        ([errorMessage, successText]) => {
          cleanup();

          render(
            <div>
              <ErrorBoundary>
                <ThrowError message={errorMessage} />
              </ErrorBoundary>
              <ErrorBoundary>
                <SuccessComponent text={successText} />
              </ErrorBoundary>
            </div>
          );

          const errorBoundaries = screen.getAllByText('Something went wrong');
          expect(errorBoundaries.length).toBe(1);

          const successElement = screen.getByTestId('success');
          expect(successElement).toBeInTheDocument();
          expect(successElement.textContent).toBe(successText);

          return true;
        }
      ),
      { numRuns: 100 }
    );
  });
});
