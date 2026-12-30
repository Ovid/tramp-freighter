import { describe, it, expect, afterEach, vi } from 'vitest';
import { render, fireEvent, cleanup, screen } from '@testing-library/react';
import { useClickOutside } from '../../src/hooks/useClickOutside.js';
import { useRef } from 'react';
import {
  NotificationProvider,
  useNotificationContext,
} from '../../src/context/NotificationContext.jsx';
import { CameraControls } from '../../src/features/navigation/CameraControls.jsx';
import { HUD } from '../../src/features/hud/HUD.jsx';
import { Tutorial } from '../../src/features/tutorial/Tutorial.jsx';
import { StarmapProvider } from '../../src/context/StarmapContext.jsx';
import { createWrapper, noopStarmap } from '../react-test-utils.jsx';
import { createRealGame } from '../test-utils.js';
import { NotificationContainer } from '../../src/components/NotificationContainer.jsx';

function TestPanel({ onClose, enabled = true }) {
  const ref = useRef(null);
  useClickOutside(ref, onClose, enabled);
  return (
    <div ref={ref} data-panel data-testid="panel">
      <button data-testid="inner-btn">Inside</button>
    </div>
  );
}

describe('useClickOutside hook', () => {
  afterEach(() => {
    cleanup();
  });

  it('calls onClose when mousedown fires outside the panel', () => {
    const onClose = vi.fn();
    render(
      <div>
        <div data-testid="outside">Outside</div>
        <TestPanel onClose={onClose} />
      </div>
    );

    fireEvent.mouseDown(document.querySelector('[data-testid="outside"]'));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('does not call onClose when mousedown fires inside the panel', () => {
    const onClose = vi.fn();
    render(
      <div>
        <div data-testid="outside">Outside</div>
        <TestPanel onClose={onClose} />
      </div>
    );

    fireEvent.mouseDown(document.querySelector('[data-testid="inner-btn"]'));
    expect(onClose).not.toHaveBeenCalled();
  });

  it('does not call onClose when mousedown fires on another data-panel element', () => {
    const onClose = vi.fn();
    render(
      <div>
        <div data-panel data-testid="other-panel">
          Other Panel
        </div>
        <TestPanel onClose={onClose} />
      </div>
    );

    fireEvent.mouseDown(document.querySelector('[data-testid="other-panel"]'));
    expect(onClose).not.toHaveBeenCalled();
  });

  it('does not call onClose when mousedown lands on what works beside a panel', () => {
    const onClose = vi.fn();
    render(
      <div>
        <div data-beside-panels>
          <button data-testid="beside">Fuel</button>
        </div>
        <TestPanel onClose={onClose} />
      </div>
    );

    fireEvent.mouseDown(screen.getByTestId('beside'));
    expect(onClose).not.toHaveBeenCalled();
  });

  it.each([
    ['the HUD', false, <HUD key="hud" />, '#game-hud'],
    ['the phone HUD', true, <HUD key="hud" />, '[data-mobile-hud]'],
    [
      'the tutorial',
      false,
      <Tutorial key="tutorial" viewingSystemId={null} />,
      '[data-tutorial]',
    ],
    [
      'the settings menu',
      false,
      <CameraControls key="controls" />,
      '#camera-controls',
    ],
  ])('leaves a panel open for a click on %s', (_name, isMobile, ui, at) => {
    const onClose = vi.fn();
    const game = createRealGame();
    game.startTutorial();
    render(
      <StarmapProvider value={noopStarmap}>
        {ui}
        <TestPanel onClose={onClose} />
      </StarmapProvider>,
      { wrapper: createWrapper(game, { isMobile }) }
    );
    fireEvent.mouseDown(document.querySelector(at));
    expect(onClose).not.toHaveBeenCalled();
  });

  it('does not call onClose when mousedown fires inside a modal overlay', () => {
    const onClose = vi.fn();
    render(
      <div>
        <div data-modal-overlay data-testid="modal">
          Modal
        </div>
        <TestPanel onClose={onClose} />
      </div>
    );

    fireEvent.mouseDown(document.querySelector('[data-testid="modal"]'));
    expect(onClose).not.toHaveBeenCalled();
  });

  it('does not fire when enabled is false', () => {
    const onClose = vi.fn();
    render(
      <div>
        <div data-testid="outside">Outside</div>
        <TestPanel onClose={onClose} enabled={false} />
      </div>
    );

    fireEvent.mouseDown(document.querySelector('[data-testid="outside"]'));
    expect(onClose).not.toHaveBeenCalled();
  });

  it('calls onClose when Escape is pressed', () => {
    const onClose = vi.fn();
    render(
      <div>
        <TestPanel onClose={onClose} />
      </div>
    );

    fireEvent.keyDown(document, { key: 'Escape' });
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  // A held Escape that closed a dialog must not go on to close the panel under
  // it
  it('ignores a held Escape repeating', () => {
    const onClose = vi.fn();
    render(
      <div>
        <TestPanel onClose={onClose} />
      </div>
    );

    fireEvent.keyDown(document, { key: 'Escape', repeat: true });
    expect(onClose).not.toHaveBeenCalled();
  });

  it('does not call onClose on Escape when a modal overlay is present', () => {
    const onClose = vi.fn();
    render(
      <div>
        <div data-modal-overlay>Modal</div>
        <TestPanel onClose={onClose} />
      </div>
    );

    fireEvent.keyDown(document, { key: 'Escape' });
    expect(onClose).not.toHaveBeenCalled();
  });

  it('does not call onClose on Escape when an aria-modal dialog is open', () => {
    // e.g. the dev panel preview, which has no modal overlay
    const onClose = vi.fn();
    const { getByTestId } = render(
      <div>
        <div role="dialog" aria-modal="true" />
        <TestPanel onClose={onClose} />
      </div>
    );
    getByTestId('inner-btn').focus();

    fireEvent.keyDown(document, { key: 'Escape' });
    expect(onClose).not.toHaveBeenCalled();
  });

  it('does not call onClose on Escape when another data-panel is open', () => {
    const onClose = vi.fn();
    render(
      <div>
        <TestPanel onClose={onClose} />
        <div data-panel>Sub Panel</div>
      </div>
    );

    fireEvent.keyDown(document, { key: 'Escape' });
    expect(onClose).not.toHaveBeenCalled();
  });

  it('allows Escape when only camera-controls data-panel is present', () => {
    const onClose = vi.fn();
    render(
      <div>
        <TestPanel onClose={onClose} />
        <div id="camera-controls" data-panel>
          Camera
        </div>
      </div>
    );

    fireEvent.keyDown(document, { key: 'Escape' });
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('cleans up listener on unmount', () => {
    const onClose = vi.fn();
    const { unmount } = render(
      <div>
        <div data-testid="outside">Outside</div>
        <TestPanel onClose={onClose} />
      </div>
    );

    unmount();
    fireEvent.mouseDown(document);
    expect(onClose).not.toHaveBeenCalled();
  });

  // Closing the dev panel on mousedown would unmount its preview before the
  // button's click fires, and the preview has no modal overlay to stop it.
  it('does not call onClose when mousedown fires inside an aria-modal dialog', () => {
    const onClose = vi.fn();
    render(
      <div>
        <div role="alertdialog" aria-modal="true">
          <button data-testid="proceed-btn">Proceed</button>
        </div>
        <TestPanel onClose={onClose} />
      </div>
    );

    fireEvent.mouseDown(document.querySelector('[data-testid="proceed-btn"]'));
    expect(onClose).not.toHaveBeenCalled();
  });
});

describe('useClickOutside and notification toasts', () => {
  afterEach(() => {
    cleanup();
  });

  // Dismissing a toast must not close the panel it floats over
  function ShowError() {
    const ctx = useNotificationContext();
    return (
      <button data-testid="raise" onClick={() => ctx.showError('Save failed')}>
        raise
      </button>
    );
  }

  it('does not call onClose when the toast is dismissed', () => {
    const onClose = vi.fn();
    render(
      <NotificationProvider>
        <ShowError />
        <NotificationContainer />
        <TestPanel onClose={onClose} />
      </NotificationProvider>
    );
    fireEvent.click(screen.getByTestId('raise'));

    fireEvent.mouseDown(screen.getByRole('button', { name: /dismiss/i }));
    expect(onClose).not.toHaveBeenCalled();
  });
});
