import {
  act,
  createEvent,
  fireEvent,
  render,
  screen,
  within,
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
        <a href="#test">a test</a>
        <canvas data-testid="sphere" onClick={() => open()} />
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

  it('links to the project on GitHub from the top bar, in a new tab', async () => {
    await open();
    const link = within(screen.getByRole('banner')).getByRole('link', {
      name: 'GitHub',
    });
    expect(link).toHaveAttribute(
      'href',
      'https://github.com/Ovid/tramp-freighter/'
    );
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', 'noopener noreferrer');
  });

  it('says so when the download fails, and tries again when reopened', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const reason = new Error('offline');
    const load = vi
      .fn()
      .mockRejectedValueOnce(reason)
      .mockResolvedValueOnce(viewer);
    const first = render(<MatrixDialog onClose={onClose} load={load} />);
    expect(await screen.findByRole('alert')).toHaveTextContent(
      /could not be downloaded/
    );
    expect(console.error).toHaveBeenCalledWith(expect.any(String), reason);
    expect(button('Back to game')).toBeInTheDocument();
    first.unmount();

    await open(load);
    expect(button('open region')).toBeInTheDocument();
  });

  it('ignores a download that arrives after another took its place', async () => {
    let arrive;
    const slow = () => new Promise((resolve) => (arrive = resolve));
    const quick = async () => viewer;
    const { rerender } = render(<MatrixDialog onClose={onClose} load={slow} />);
    rerender(<MatrixDialog onClose={onClose} load={quick} />);
    expect(await screen.findByText('open region')).toBeInTheDocument();
    await act(async () =>
      arrive({ ...viewer, MatrixViewer: () => 'the late one' })
    );
    expect(screen.getByText('open region')).toBeInTheDocument();
  });

  it.each([
    ['the panel', () => import('../../src/features/matrix/MatrixViewer.jsx')],
    [
      'a crash',
      async () => ({
        ...viewer,
        MatrixViewer: () => {
          throw new Error('drawing failed');
        },
      }),
    ],
  ])('leaves focus in a dialog on top when %s arrives', async (_, load) => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const loaded = await load();
    let arrive;
    await open(() => new Promise((resolve) => (arrive = resolve)));
    render(
      <Modal isOpen onClose={() => {}} title="On top">
        <button>Reload</button>
      </Modal>
    );
    act(() => button('Reload').focus());
    await act(async () => arrive(loaded));
    expect(screen.queryByText('Loading the code...')).toBeNull();
    expect(button('Reload')).toHaveFocus();
  });

  it('survives a crash inside, and one step then leads out', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    await open();
    act(() => button('crash').focus());
    fireEvent.click(button('crash'), { detail: 0 });
    expect(screen.getByRole('dialog')).toHaveTextContent('drawing failed');
    expect(button('Back to game')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Up' })).toBeNull();
    // The button that had focus went down with the viewer
    expect(button('Back to game')).toHaveFocus();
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
    // A file's name stays in English, whatever the language around it
    expect(button('label of src/a.js')).toHaveAttribute('lang', 'en');
    expect(button('Trade and ship')).not.toHaveAttribute('lang');
    fireEvent.click(button('Up'));
    expect(screen.getByText('label of src/a.js')).toHaveAttribute('lang', 'en');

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

  it.each([
    ['a region', ['open region']],
    ['a file', ['open file']],
    ['the source', ['open file', 'open source']],
  ])('goes straight back to the game from %s', async (_, path) => {
    await open();
    for (const name of path) fireEvent.click(button(name));
    expect(button('Up')).toBeInTheDocument();
    fireEvent.click(button('Back to game'));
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

  it('ignores it on a link and on the sphere, too', async () => {
    vi.spyOn(performance, 'now').mockReturnValue(0);
    await open();
    const clickAt = (element, timeStamp) => {
      const event = new MouseEvent('click', {
        bubbles: true,
        cancelable: true,
        detail: 1,
      });
      Object.defineProperty(event, 'timeStamp', { value: timeStamp });
      fireEvent(element, event);
      return event;
    };
    const link = screen.getByRole('link', { name: 'a test' });
    const sphere = screen.getByTestId('sphere');
    const early = DOUBLE_CLICK_MS - 1;
    expect(clickAt(link, early).defaultPrevented).toBe(true);
    clickAt(sphere, early);
    expect(screen.queryByRole('button', { name: 'Up' })).toBeNull();

    const later = early + DOUBLE_CLICK_MS;
    clickAt(sphere, later);
    expect(button('Up')).toBeInTheDocument();
    // The star's own double-click must not open something in the new panel
    expect(clickAt(link, later + 1).defaultPrevented).toBe(true);
    expect(clickAt(link, later + 1 + DOUBLE_CLICK_MS).defaultPrevented).toBe(
      false
    );

    // One that hit nothing is not the first half of anything
    sphere.addEventListener('click', (event) => event.preventDefault());
    clickAt(sphere, 4 * DOUBLE_CLICK_MS);
    expect(clickAt(link, 4 * DOUBLE_CLICK_MS + 1).defaultPrevented).toBe(false);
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
