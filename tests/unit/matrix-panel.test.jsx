import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import codeMap from 'virtual:code-map';

import { MatrixDialog } from '../../src/features/matrix/MatrixDialog.jsx';
import { MATRIX_CONFIG } from '../../src/game/render-config.js';
import { TOP } from '../../src/features/matrix/matrix-navigation.js';
import { MatrixPanel } from '../../src/features/matrix/MatrixPanel.jsx';

const file = (name, extra = {}) => ({
  path: `src/${name}`,
  label: name,
  region: 'trade',
  lines: 10,
  coverage: null,
  overview: `What ${name} is for.`,
  uses: [],
  usedBy: [],
  tests: [],
  ...extra,
});

/** A small map of the given files, with the totals the build would give it. */
function mapOf(files, totals = {}) {
  const regions = [...new Set(files.map((f) => f.region))];
  return {
    files,
    regions: regions.map((id) => ({
      id,
      files: files.filter((f) => f.region === id).map((f) => f.path),
    })),
    adrs: [{ title: 'Saves are small', url: 'https://example.com/adr' }],
    totals: {
      files: files.length,
      testFiles: 7,
      coverage: null,
      unmeasured: files.length,
      untested: files.filter((f) => f.tests.length === 0).length,
      ...totals,
    },
    links: {
      built: 'https://example.com/built/',
      backlog: 'https://example.com/backlog',
      reviewBacklog: 'https://example.com/reviews',
    },
  };
}

const show = (map, place = {}) => {
  const onMove = vi.fn();
  render(
    <MatrixPanel map={map} place={{ ...TOP, ...place }} onMove={onMove} />
  );
  return onMove;
};
/** The buttons or links in the section under a heading. */
const itemsUnder = (heading, role = 'button') =>
  within(screen.getByRole('region', { name: heading }))
    .queryAllByRole(role)
    .map((item) => item.textContent);
const rgb = (hex) => `rgb(${hex >> 16}, ${(hex >> 8) & 255}, ${hex & 255})`;
const figure = (term) => screen.getByText(term).nextElementSibling;

describe('the figures for the whole codebase', () => {
  it('explains the beams, and gives each region the colour it has on the sphere', () => {
    show(mapOf([file('a.js'), file('b.js', { region: 'state' })]));
    expect(screen.getByText(/beams aren't wormholes/)).toBeInTheDocument();
    const regions = screen.getByRole('region', { name: 'Regions' });
    const swatches = [...regions.querySelectorAll('[data-swatch]')];
    expect(swatches.map((s) => s.style.backgroundColor)).toEqual(
      ['trade', 'state'].map((id) => rgb(MATRIX_CONFIG.regionColors[id]))
    );
  });

  it('says coverage was not measured, rather than showing a number', () => {
    show(mapOf([file('a.js')]));
    expect(figure('Statement coverage')).toHaveTextContent(/^Not measured/);
    expect(
      screen.getByRole('region', { name: 'Least covered files' })
    ).toHaveTextContent("Coverage wasn't measured");
  });

  it('says how many files a partly measured figure leaves out', () => {
    const files = [file('a.js', { coverage: 80 }), file('b.js'), file('c.js')];
    show(mapOf(files, { coverage: 80, unmeasured: 2 }));
    expect(figure('Statement coverage')).toHaveTextContent(
      '80%2 files were not measured and are not counted.'
    );
  });

  it('adds nothing to a figure that covers every file', () => {
    show(
      mapOf([file('a.js', { coverage: 80 })], { coverage: 80, unmeasured: 0 })
    );
    expect(figure('Statement coverage')).toHaveTextContent(/^80%$/);
  });

  it('says that a file no test imports may still be tested', () => {
    show(mapOf([file('a.js')]));
    expect(figure('Files no test imports directly')).toHaveTextContent(
      /^1.*doesn't mean they're untested/
    );
  });

  it('lists the weakest spots, leaving unmeasured files out', () => {
    const files = [90, 10, null, 50, 100, 30, 20].map((coverage, i) =>
      file(`f${i}.js`, { coverage, lines: 10 * (i + 1) })
    );
    const onMove = show(mapOf(files, { coverage: 50, unmeasured: 1 }));
    expect(itemsUnder('Least covered files')).toEqual([
      'f1.js 10%',
      'f6.js 20%',
      'f5.js 30%',
      'f3.js 50%',
      'f0.js 90%',
    ]);
    expect(itemsUnder('Largest files')).toEqual([
      'f6.js 70 lines',
      'f5.js 60 lines',
      'f4.js 50 lines',
      'f3.js 40 lines',
      'f2.js 30 lines',
    ]);
    fireEvent.click(screen.getByRole('button', { name: /f1\.js/ }));
    expect(onMove).toHaveBeenCalledWith({
      type: 'open',
      region: 'trade',
      file: 'src/f1.js',
    });
  });

  it('links the decisions and the lists of known issues', () => {
    show(mapOf([file('a.js')]));
    expect(screen.getByText('Saves are small').closest('a')).toHaveAttribute(
      'href',
      'https://example.com/adr'
    );
    const issues = screen.getByRole('region', { name: 'Known issues' });
    expect(
      within(issues)
        .getAllByRole('link')
        .map((a) => a.getAttribute('href'))
    ).toEqual(['https://example.com/backlog', 'https://example.com/reviews']);
    expect(issues).toHaveTextContent(/Nobody has checked these.*out of date/);
    expect(screen.getByText(/make cover/)).toBeInTheDocument();
  });
});

describe('a region', () => {
  const map = mapOf([
    file('a.js', { uses: ['src/b.js', 'src/c.js', 'src/d.js'] }),
    file('b.js', { region: 'state', uses: ['src/a.js'] }),
    file('c.js', { region: 'people' }),
    file('d.js', { region: 'state', uses: ['src/b.js'] }),
    file('e.js', { region: 'rules' }),
  ]);

  it('lists the regions its beams lead to, the thickest first', () => {
    const onMove = show(map, { region: 'trade' });
    expect(itemsUnder('Linked regions')).toEqual([
      'Game state and saves 3 links',
      'People and stories 1 link',
    ]);
    fireEvent.click(screen.getByRole('button', { name: /People/ }));
    expect(onMove).toHaveBeenCalledWith({ type: 'open', region: 'people' });
  });

  it('says so when no beam leads to it', () => {
    show(map, { region: 'rules' });
    expect(
      screen.getByRole('region', { name: 'Linked regions' })
    ).toHaveTextContent('No other regions.');
  });
});

describe('a file', () => {
  const map = mapOf([
    file('a.js', {
      coverage: 100,
      uses: ['src/b.js'],
      usedBy: ['src/c.js'],
      tests: ['tests/unit/a.test.js'],
    }),
    file('b.js', { region: 'state' }),
    file('c.js'),
  ]);

  it('shows what it is for, its figures, links, and tests', () => {
    show(map, { region: 'trade', file: 'src/a.js' });
    expect(screen.getByText('What a.js is for.')).toHaveAttribute('lang', 'en');
    expect(screen.getByText('src/a.js')).toBeInTheDocument();
    expect(figure('Lines')).toHaveTextContent('10');
    expect(figure('Statement coverage')).toHaveTextContent('100%');
    expect(itemsUnder('Uses')).toEqual(['b.js Game state and saves']);
    expect(itemsUnder('Used by')).toEqual(['c.js']);
    const test = screen.getByRole('link', { name: 'tests/unit/a.test.js' });
    expect(test).toHaveAttribute(
      'href',
      'https://example.com/built/tests/unit/a.test.js'
    );
  });

  it('moves to the region of a linked file', () => {
    const onMove = show(map, { region: 'trade', file: 'src/a.js' });
    fireEvent.click(screen.getByRole('button', { name: /b\.js/ }));
    expect(onMove).toHaveBeenCalledWith({
      type: 'open',
      region: 'state',
      file: 'src/b.js',
    });
  });

  it('says plainly when there is nothing to show', () => {
    show(map, { region: 'trade', file: 'src/c.js' });
    expect(figure('Statement coverage')).toHaveTextContent('Not measured');
    expect(screen.getByRole('region', { name: 'Uses' })).toHaveTextContent(
      'No files on this map.'
    );
    expect(
      screen.getByRole('region', { name: 'Tests that import it' })
    ).toHaveTextContent(
      /No test imports this file directly.*doesn't mean it's untested/
    );
  });
});

describe('moving through the real map', () => {
  const region = codeMap.regions[0];
  const start = codeMap.files.find(
    (f) => f.region === region.id && f.uses.length > 0
  );
  let onClose;

  beforeEach(async () => {
    onClose = vi.fn();
    vi.spyOn(console, 'error').mockImplementation(() => {});
    render(<MatrixDialog onClose={onClose} />);
    await screen.findByRole('heading', { level: 2 });
    await act(async () => {});
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  const heading = () => screen.getByRole('heading', { level: 2 });
  /** Finds a list's button by its first line, the name. */
  const item = (name) =>
    screen
      .getAllByRole('button')
      .find((button) => button.firstElementChild?.textContent === name);

  it.each([
    ['click', (element) => fireEvent.click(element)],
    [
      'keyboard',
      (element) => {
        element.focus();
        expect(element).toHaveFocus();
        // What a browser sends for Enter on a focused button
        if (fireEvent.keyDown(element, { key: 'Enter' })) {
          fireEvent.click(element, { detail: 0 });
        }
      },
    ],
  ])('goes down and back up by %s', (_how, press) => {
    expect(heading()).toHaveFocus();

    press(item('Encounters'));
    expect(heading()).toHaveTextContent('Encounters');
    expect(heading()).toHaveFocus();

    press(item(start.label));
    expect(heading()).toHaveTextContent(start.label);
    expect(heading()).toHaveFocus();

    press(screen.getByRole('button', { name: 'Read the source' }));
    expect(screen.getByText('Source')).toHaveAttribute('aria-current');
    expect(heading()).toHaveTextContent(start.label);
    expect(heading()).toHaveFocus();

    press(screen.getByRole('button', { name: 'Up' }));
    expect(heading()).toHaveTextContent(start.label);
    expect(heading()).toHaveFocus();

    press(screen.getByRole('button', { name: 'Up' }));
    expect(heading()).toHaveTextContent('Encounters');
    expect(heading()).toHaveFocus();

    press(screen.getByRole('button', { name: 'Code' }));
    expect(heading()).toHaveTextContent("This game's own code");
    expect(heading()).toHaveFocus();
    expect(onClose).not.toHaveBeenCalled();
  });

  it('lists every region at the top, and every file in its region', () => {
    expect(
      screen
        .getByRole('region', { name: 'Regions' })
        .querySelectorAll('li button')
    ).toHaveLength(codeMap.regions.length);
    fireEvent.click(item('Encounters'));
    expect(
      screen
        .getByRole('region', { name: 'Files' })
        .querySelectorAll('li button')
    ).toHaveLength(region.files.length);
  });
});
