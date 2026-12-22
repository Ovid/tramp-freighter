// @vitest-environment jsdom
import { describe, expect, it } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import { setLocale } from '@i18n/index.js';
import { RegionLegend } from '../../src/features/navigation/RegionLegend';

describe('RegionLegend', () => {
  it('names all five regions in order', () => {
    render(<RegionLegend />);
    const items = within(
      screen.getByRole('list', { name: 'Regions' })
    ).getAllByRole('listitem');
    expect(items.map((li) => li.textContent)).toEqual([
      'Sol Sphere',
      'Centauri Cluster',
      'Sirius Compact',
      'Eridani Federation',
      'Outer Reach (not tinted)',
    ]);
  });

  it('gives each tinted region a swatch of its colour', () => {
    render(<RegionLegend />);
    const swatch = screen
      .getByText('Sol Sphere')
      .closest('li')
      .querySelector('span[aria-hidden]');
    expect(swatch.style.backgroundColor).toBe('rgb(128, 177, 248)'); // #80b1f8
  });

  it('agrees the untinted note with the plural name in French', () => {
    setLocale('fr');
    render(<RegionLegend />);
    expect(screen.getByText(/^Confins/).textContent).toBe(
      'Confins (non teintés)'
    );
  });
});
