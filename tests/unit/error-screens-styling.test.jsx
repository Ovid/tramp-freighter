import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { ErrorBoundary } from '../../src/components/ErrorBoundary.jsx';

/**
 * The error screens take their look from CSS modules, where the CSS lints
 * check font sizes; inline styles slip past those checks.
 */

function Boom() {
  throw new Error('reactor breach');
}

describe('error screens styling', () => {
  beforeEach(() => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    // No .dev file, so main.jsx's real dev-mode check leaves dev mode off.
    vi.stubGlobal('fetch', () => Promise.reject(new Error('no .dev file')));
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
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
    // Import after the reset so the spy lands on the copy main.jsx will load
    const { GameCoordinator } = await import('@game/state/game-coordinator');
    vi.spyOn(GameCoordinator.prototype, 'loadGame').mockImplementation(() => {
      throw new Error('boot exploded');
    });
    document.body.innerHTML = '<div id="root"></div>';
    await import('@/main.jsx');

    await screen.findByRole('button', { name: 'Retry' });
    expect(document.querySelectorAll('#root [style]')).toHaveLength(0);
  });
});
