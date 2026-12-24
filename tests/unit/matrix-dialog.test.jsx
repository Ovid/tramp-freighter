import {
  act,
  createEvent,
  fireEvent,
  render,
  screen,
} from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { Modal } from '../../src/components/Modal.jsx';
import { DOUBLE_CLICK_MS } from '../../src/components/ui-config.js';
import { MatrixDialog } from '../../src/features/matrix/MatrixDialog.jsx';

/** Stands in for the download, with a way down and a way to crash. */
const viewer = {
  labelOf: (path) => `label of ${path}`,
  MatrixViewer: ({ place, onMove }) => {
    if (place.file === 'crash') throw new Error('drawing failed');
    const open = (file) => onMove({ type: 'open', region: 'trade', file });
    return (
      <>
        <button onClick={() => open()}>open region</button>
        <button onClick={() => open('src/a.js')}>open file</button>
        <button onClick={() => onMove({ type: 'openSource' })}>
          open source
        </button>
        <button onClick={() => open('crash')}>crash</button>
      </>
    );
  },
};

const button = (name) => screen.getByRole('button', { name });
const escape = (options) =>
  fireEvent.keyDown(document.activeElement ?? document.body, {
    key: 'Escape',
    ...options,
  });

let onClose;
const open = async (load = async () => viewer) => {
  render(<MatrixDialog onClose={onClose} load={load} />);
  await act(async () => {});
};

beforeEach(() => {
  onClose = vi.fn();
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe('the code viewer dialog', () => {
  it('holds focus and offers the way back while the rest downloads', async () => {
    await open(() => new Promise(() => {}));
    expect(screen.getByRole('dialog')).toHaveAttribute('aria-modal', 'true');
    expect(screen.getByText('Loading the code...')).toBeInTheDocument();
    expect(screen.getByText('Code')).toBeInTheDocument();
    expect(button('Back to game')).toHaveFocus();
    fireEvent.click(button('Back to game'));
    expect(onClose).toHaveBeenCalledOnce();
  });

  it('says so when the download fails, and tries again when reopened', async () => {
    const load = vi
      .fn()
      .mockRejectedValueOnce(new Error('offline'))
      .mockResolvedValueOnce(viewer);
    const first = render(<MatrixDialog onClose={onClose} load={load} />);
    expect(await screen.findByRole('alert')).toHaveTextContent(
      /could not be downloaded/
    );
    expect(button('Back to game')).toBeInTheDocument();
    first.unmount();

    await open(load);
    expect(button('open region')).toBeInTheDocument();
  });

  it('ignores a download that arrives after closing', async () => {
    let arrive;
    const { unmount } = render(
      <MatrixDialog
        onClose={onClose}
        load={() => new Promise((resolve) => (arrive = resolve))}
      />
    );
    unmount();
    await act(async () => arrive(viewer));
    expect(screen.queryByText('open region')).toBeNull();
  });

  it('survives a crash inside, and one step then leads out', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    await open();
    fireEvent.click(button('crash'), { detail: 0 });
    expect(screen.getByRole('dialog')).toHaveTextContent('drawing failed');
    expect(button('Back to game')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Up' })).toBeNull();
    escape();
    expect(onClose).toHaveBeenCalledOnce();
  });

  it('shows the trail, and each step returns to its level', async () => {
    await open();
    expect(screen.queryByRole('button', { name: 'Up' })).toBeNull();
    fireEvent.click(button('open file'));
    fireEvent.click(button('open source'));
    const steps = () =>
      [...screen.getByRole('navigation').querySelectorAll('li')].map(
        (li) => li.textContent
      );
    expect(steps()).toEqual([
      'Code',
      'Trade and ship',
      'label of src/a.js',
      'Source',
    ]);
    expect(screen.getByText('Source')).toHaveAttribute('aria-current');

    fireEvent.click(button('Trade and ship'));
    expect(steps()).toEqual(['Code', 'Trade and ship']);
    fireEvent.click(button('Up'));
    expect(steps()).toEqual(['Code']);
  });

  it('goes up one level per Escape, then back to the game', async () => {
    await open();
    fireEvent.click(button('open file'));
    fireEvent.click(button('open source'));
    for (const last of ['label of src/a.js', 'Trade and ship', 'Code']) {
      escape();
      expect(screen.getByText(last)).toHaveAttribute('aria-current');
    }
    expect(onClose).not.toHaveBeenCalled();
    escape();
    expect(onClose).toHaveBeenCalledOnce();
  });

  it('takes one step for a held Escape', async () => {
    await open();
    fireEvent.click(button('open file'));
    escape();
    escape({ repeat: true });
    expect(screen.getByText('Trade and ship')).toHaveAttribute('aria-current');
  });

  it('leaves Escape to a dialog on top of it', async () => {
    await open();
    const onCloseTop = vi.fn();
    render(
      <Modal isOpen onClose={onCloseTop} title="On top">
        text
      </Modal>
    );
    escape();
    expect(onCloseTop).toHaveBeenCalledOnce();
    expect(onClose).not.toHaveBeenCalled();
  });

  it('ignores the second half of the double-click that opened it', async () => {
    vi.spyOn(performance, 'now').mockReturnValue(0);
    await open();
    const clickAt = (timeStamp) => {
      const event = new MouseEvent('click', { bubbles: true, detail: 2 });
      // jsdom's own timeStamp doesn't share a clock with performance.now()
      Object.defineProperty(event, 'timeStamp', { value: timeStamp });
      fireEvent(button('Back to game'), event);
    };
    clickAt(DOUBLE_CLICK_MS - 1);
    expect(onClose).not.toHaveBeenCalled();
    clickAt(DOUBLE_CLICK_MS);
    expect(onClose).toHaveBeenCalledOnce();
  });

  it('ignores an Enter still held from the opening button', async () => {
    await open();
    const held = createEvent.keyDown(button('Back to game'), {
      key: 'Enter',
      repeat: true,
    });
    fireEvent(button('Back to game'), held);
    // The browser turns an Enter it is not stopped from handling into a click
    expect(held.defaultPrevented).toBe(true);
  });
});
