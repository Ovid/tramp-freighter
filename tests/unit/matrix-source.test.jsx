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
    const text = await screen.findByText('const a = "<b>";');
    expect(text.closest('[tabindex="0"]')).toHaveAccessibleName(first.label);
  });

  it('says so when the download fails', async () => {
    render(
      <SourceView
        file={first}
        load={async () => {
          throw new Error('offline');
        }}
      />
    );
    expect(await screen.findByRole('alert')).toHaveTextContent(
      /could not be downloaded/
    );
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
      await screen.findByText(/export function CombatPanel/)
    ).toBeInTheDocument();
    expect(screen.getByText('Source')).toHaveAttribute('aria-current');

    fireEvent.keyDown(document.activeElement, { key: 'Escape' });
    expect(screen.queryByText(/export function CombatPanel/)).toBeNull();
    expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent(
      'CombatPanel.jsx'
    );
    expect(screen.getByRole('heading', { level: 2 })).toHaveFocus();
  });
});
