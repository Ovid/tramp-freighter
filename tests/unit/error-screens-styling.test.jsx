import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { ErrorBoundary } from '../../src/components/ErrorBoundary.jsx';

/**
 * The error screens take their look from CSS modules, where the CSS lints
 * check font sizes; inline styles slip past those checks.
 */

vi.mock('@game/state/game-coordinator', () => ({
  GameCoordinator: vi.fn(() => {
    throw new Error('boot exploded');
  }),
}));
vi.mock('@game/utils/dev-mode.js', () => ({
  DEV_MODE: false,
  initDevMode: vi.fn(async () => false),
}));

function Boom() {
  throw new Error('reactor breach');
}

describe('error screens styling', () => {
  beforeEach(() => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('the error boundary fallback has no inline styles', () => {
    const { container } = render(
      <ErrorBoundary>
        <Boom />
      </ErrorBoundary>
    );

    expect(container.querySelectorAll('[style]')).toHaveLength(0);
  });

  it('the boot failure screen has no inline styles', async () => {
    vi.resetModules();
    document.body.innerHTML = '<div id="root"></div>';
    await import('@/main.jsx');

    await screen.findByRole('button', { name: 'Retry' });
    expect(document.querySelectorAll('#root [style]')).toHaveLength(0);
  });
});
