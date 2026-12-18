import { describe, it, expect, afterEach, vi } from 'vitest';
import { render, fireEvent, cleanup } from '@testing-library/react';
import { useRef } from 'react';
import { useClickOutside } from '../../src/hooks/useClickOutside.js';
import { PanelContainer } from '../../src/features/station/PanelContainer.jsx';

// An unknown panel name renders an empty container, which is enough to test
// the container's own key handling without mounting game-backed panels.
const EMPTY_PANEL = 'none';

describe('PanelContainer Escape key', () => {
  afterEach(() => {
    cleanup();
  });

  it('closes the panel on Escape', () => {
    const onClose = vi.fn();
    render(<PanelContainer activePanel={EMPTY_PANEL} onClose={onClose} />);

    fireEvent.keyDown(document.body, { key: 'Escape' });

    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('ignores a held Escape repeating', () => {
    const onClose = vi.fn();
    render(<PanelContainer activePanel={EMPTY_PANEL} onClose={onClose} />);

    fireEvent.keyDown(document.body, { key: 'Escape', repeat: true });

    expect(onClose).not.toHaveBeenCalled();
  });

  it('leaves Escape to an open modal', () => {
    const onClose = vi.fn();
    render(
      <>
        <div data-modal-overlay />
        <PanelContainer activePanel={EMPTY_PANEL} onClose={onClose} />
      </>
    );

    fireEvent.keyDown(document.body, { key: 'Escape' });

    expect(onClose).not.toHaveBeenCalled();
  });

  it('leaves Escape to an open aria-modal dialog without a modal overlay', () => {
    // e.g. the Upgrades purchase confirmation
    const onClose = vi.fn();
    render(
      <>
        <div role="dialog" aria-modal="true" />
        <PanelContainer activePanel={EMPTY_PANEL} onClose={onClose} />
      </>
    );

    fireEvent.keyDown(document.body, { key: 'Escape' });

    expect(onClose).not.toHaveBeenCalled();
  });

  it('still closes a panel that is itself an aria-modal dialog', () => {
    // The NPC dialogue panel renders inside the container as a modal dialog
    const onClose = vi.fn();
    const { container } = render(
      <PanelContainer activePanel={EMPTY_PANEL} onClose={onClose} />
    );
    const dialog = document.createElement('div');
    dialog.setAttribute('aria-modal', 'true');
    container.querySelector('[data-panel]').appendChild(dialog);

    fireEvent.keyDown(document.body, { key: 'Escape' });

    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('leaves Escape to another panel that has focus', () => {
    // e.g. a CustomSelect dropdown inside the dev admin panel
    const onClose = vi.fn();
    const { getByText } = render(
      <>
        <div id="dev-admin-panel" data-panel>
          <button>Admin</button>
        </div>
        <PanelContainer activePanel={EMPTY_PANEL} onClose={onClose} />
      </>
    );
    getByText('Admin').focus();

    fireEvent.keyDown(document.activeElement, { key: 'Escape' });

    expect(onClose).not.toHaveBeenCalled();
  });

  it('closes only the panel, not the station menu that opened it', () => {
    const onClose = vi.fn();
    const onUndock = vi.fn();
    const { getByText } = render(
      <>
        <StationMenuStandIn onUndock={onUndock} />
        <PanelContainer activePanel={EMPTY_PANEL} onClose={onClose} />
      </>
    );
    // Focus stays on the menu button after clicking it to open the panel
    getByText('Trade').focus();

    fireEvent.keyDown(document.activeElement, { key: 'Escape' });

    expect(onClose).toHaveBeenCalledTimes(1);
    expect(onUndock).not.toHaveBeenCalled();
  });
});

// Same Escape wiring as StationMenu, which is mounted before any panel
function StationMenuStandIn({ onUndock }) {
  const ref = useRef(null);
  useClickOutside(ref, onUndock);
  return (
    <div id="station-interface" ref={ref} data-panel>
      <button>Trade</button>
    </div>
  );
}

describe('PanelContainer dialogue', () => {
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  // Every opener passes an NPC; rendering nothing would hide that bug
  it('names the fault when opened with no NPC', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    expect(() =>
      render(<PanelContainer activePanel="dialogue" onClose={vi.fn()} />)
    ).toThrow('Dialogue panel opened with no NPC');
  });
});
