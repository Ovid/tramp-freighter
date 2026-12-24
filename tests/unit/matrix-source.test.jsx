import { act, fireEvent, render, screen } from '@testing-library/react';
import { readFileSync } from 'node:fs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import codeMap from 'virtual:code-map';

import { MatrixDialog } from '../../src/features/matrix/MatrixDialog.jsx';
import { SourceView } from '../../src/features/matrix/SourceView.jsx';
import {
  hasSource,
  loadSource,
} from '../../src/features/matrix/source-files.js';

describe('the source files', () => {
  it('can load every file on the map', () => {
    const missing = codeMap.files.filter(({ path }) => !hasSource(path));
    expect(missing.map(({ path }) => path)).toEqual([]);
  });

  it.each(['src/view-modes.js', 'src/features/matrix/source-files.js'])(
    'loads %s as it is written',
    async (path) => {
      expect(await loadSource(path)).toBe(readFileSync(path, 'utf8'));
    }
  );
});

describe('the source view', () => {
  const [first, second] = codeMap.files;

  it('shows the text where the keyboard can scroll it', async () => {
    render(<SourceView file={first} load={async () => 'const a = "<b>";'} />);
    expect(screen.getByRole('heading', { level: 2 })).toHaveFocus();
    const text = await screen.findByRole('region', { name: first.label });
    expect(text.textContent).toBe('const a = "<b>";');
    expect(text).toHaveAttribute('tabindex', '0');
  });

  it('colours the kinds of code', async () => {
    render(<SourceView file={first} load={async () => 'const a = "<b>";'} />);
    expect(await screen.findByText('const')).toHaveAttribute(
      'data-kind',
      'keyword'
    );
    expect(screen.getByText('"<b>"')).toHaveAttribute('data-kind', 'string');
  });

  it('says so when the download fails, and logs why', async () => {
    const log = vi.spyOn(console, 'error').mockImplementation(() => {});
    const reason = new Error('offline');
    render(
      <SourceView
        file={first}
        load={async () => {
          throw reason;
        }}
      />
    );
    expect(await screen.findByRole('alert')).toHaveTextContent(
      // Some browsers remember a failed download until the page is reloaded
      /could not be downloaded.*reload the page/
    );
    expect(log).toHaveBeenCalledWith(expect.any(String), reason);
    log.mockRestore();
  });

  it('ignores a file that arrives after another was opened', async () => {
    const arrive = {};
    const load = (path) =>
      new Promise((resolve) => {
        arrive[path] = resolve;
      });
    const { rerender } = render(<SourceView file={first} load={load} />);
    rerender(<SourceView file={second} load={load} />);
    await act(async () => arrive[second.path]('second'));
    await act(async () => arrive[first.path]('first'));
    expect(screen.getByText('second')).toBeInTheDocument();
    expect(screen.queryByText('first')).toBeNull();
  });
});

describe('reading a file in the viewer', () => {
  beforeEach(async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    render(<MatrixDialog onClose={() => {}} />);
    await screen.findByRole('heading', { level: 2 });
    fireEvent.click(screen.getByRole('button', { name: /^Encounters/ }));
    fireEvent.click(screen.getByRole('button', { name: /^CombatPanel\.jsx/ }));
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('opens the source, and Escape returns to the file', async () => {
    fireEvent.click(screen.getByRole('button', { name: 'Read the source' }));
    expect(
      await screen.findByRole('region', { name: 'CombatPanel.jsx' })
    ).toHaveTextContent(/export function CombatPanel/);
    expect(screen.getByText('Source')).toHaveAttribute('aria-current');

    fireEvent.keyDown(document.activeElement, { key: 'Escape' });
    expect(
      screen.queryByRole('region', { name: 'CombatPanel.jsx' })
    ).toBeNull();
    expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent(
      'CombatPanel.jsx'
    );
    expect(screen.getByRole('heading', { level: 2 })).toHaveFocus();
  });

  describe('the separator', () => {
    const separator = () =>
      screen.getByRole('separator', { name: 'Width of the source' });
    const share = () => Number(separator().getAttribute('aria-valuenow'));

    beforeEach(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'Read the source' }));
      await screen.findByRole('region', { name: 'CombatPanel.jsx' });
    });

    it('moves with the arrow keys, and stops at its limits', () => {
      const before = share();
      fireEvent.keyDown(separator(), { key: 'ArrowRight' });
      expect(share()).toBeLessThan(before);
      fireEvent.keyDown(separator(), { key: 'ArrowLeft' });
      expect(share()).toBe(before);
      for (let i = 0; i < 100; i += 1) {
        fireEvent.keyDown(separator(), { key: 'ArrowRight' });
      }
      expect(share()).toBe(Number(separator().getAttribute('aria-valuemin')));
    });

    it('follows the pointer only while it is held', () => {
      const handle = separator();
      let held = false;
      handle.setPointerCapture = () => (held = true);
      handle.hasPointerCapture = () => held;
      vi.spyOn(
        handle.closest('[data-split]'),
        'getBoundingClientRect'
      ).mockReturnValue({ right: 1000, width: 1000 });
      const before = share();
      // jsdom has no PointerEvent, so fireEvent.pointerMove loses clientX
      const point = (type, clientX) =>
        fireEvent(handle, new MouseEvent(type, { bubbles: true, clientX }));

      point('pointermove', 600);
      expect(share()).toBe(before);
      point('pointerdown', 330);
      point('pointermove', 600);
      expect(share()).toBe(40);
      point('pointermove', 5000);
      expect(share()).toBe(Number(handle.getAttribute('aria-valuemin')));
    });

    it('keeps its place from one file to the next', async () => {
      fireEvent.keyDown(separator(), { key: 'ArrowRight' });
      const chosen = share();
      fireEvent.keyDown(document.activeElement, { key: 'Escape' });
      expect(screen.queryByRole('separator')).toBeNull();
      fireEvent.click(screen.getByRole('button', { name: 'Read the source' }));
      await screen.findByRole('region', { name: 'CombatPanel.jsx' });
      expect(share()).toBe(chosen);
    });
  });
});
