import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { ErrorBoundary } from '../../src/components/ErrorBoundary.jsx';

/**
 * Pins what the error boundary's fallback offers, so a restyle cannot lose the
 * message, the component stack or the Reload path.
 */

function Boom() {
  throw new Error('reactor breach');
}

describe('ErrorBoundary fallback', () => {
  const originalLocation = window.location;
  let reload;

  beforeEach(() => {
    reload = vi.fn();
    Object.defineProperty(window, 'location', {
      configurable: true,
      value: { ...originalLocation, reload },
    });
    vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    Object.defineProperty(window, 'location', {
      configurable: true,
      value: originalLocation,
    });
    vi.restoreAllMocks();
  });

  it('shows the thrown message and the component stack', () => {
    render(
      <ErrorBoundary>
        <Boom />
      </ErrorBoundary>
    );

    expect(
      screen.getByRole('heading', { name: 'Something went wrong' })
    ).toBeInTheDocument();
    expect(screen.getByText(/Error: reactor breach/)).toBeInTheDocument();
    expect(screen.getByText('Component Stack')).toBeInTheDocument();
  });

  it('Reload Application reloads the page', () => {
    render(
      <ErrorBoundary>
        <Boom />
      </ErrorBoundary>
    );

    fireEvent.click(screen.getByRole('button', { name: 'Reload Application' }));

    expect(reload).toHaveBeenCalledTimes(1);
  });

  it('with onClose, Close replaces Reload and calls it with no arguments', () => {
    const onClose = vi.fn();
    render(
      <ErrorBoundary onClose={onClose}>
        <Boom />
      </ErrorBoundary>
    );

    expect(
      screen.queryByRole('button', { name: 'Reload Application' })
    ).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Close' }));

    expect(onClose).toHaveBeenCalledWith();
    expect(reload).not.toHaveBeenCalled();
  });
});
